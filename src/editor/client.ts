import './editor.css';
import {
  buildStyleOverridesCss,
  renderMarkedHtml,
  renderMarkedLinesHtml,
  sanitizeStyleOverride,
  type MarkAccent,
  type MarkAnim,
  type StyleOverride,
  type StyleOverridesMap,
  type WordMark,
} from './styles-runtime';

interface PendingChange {
  file: string;
  field: string;
  value: string | string[];
}

interface MediaFileItem {
  path: string;
  name: string;
  kind: 'image' | 'video';
}

interface WordSelection {
  styleId: string;
  text: string;
  nth: number;
}

const STORAGE_MODE_KEY = 'mf-edit-mode';
const STORAGE_TOAST_KEY = 'mf-edit-toast';
const PALETTE_SWATCHES = ['#171717', '#363634', '#6E6E6A', '#C84B24', '#1A2238', '#F2F2F0'];
const ACCENT_SWATCHES = ['#EAB308', '#C84B24', '#171717', '#1A2238'];

const probe = document.createElement('div');
probe.setAttribute('contenteditable', 'plaintext-only');
const SUPPORTS_PLAINTEXT_ONLY = probe.contentEditable === 'plaintext-only';

let editMode = false;
let currentBranch = 'locale';
let activeMediaTarget: HTMLElement | null = null;
let cachedMediaFiles: MediaFileItem[] = [];

let selectedTextEl: HTMLElement | null = null;
let selectedBoxEl: HTMLElement | null = null;
let selectedTextStyleId: string | null = null;
let selectedBoxStyleId: string | null = null;
let activeWordSelection: WordSelection | null = null;
let overlayRaf: number | null = null;

const pendingChanges = new Map<string, PendingChange>();
let savedStyles: StyleOverridesMap = {};
let draftStyles: StyleOverridesMap = {};
const dirtyStyleIds = new Set<string>();

function makeKey(file: string, field: string): string {
  return `${file}::${field}`;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function extractPlainText(
  root: Node,
  stopNode?: Node,
  stopOffset?: number
): { text: string; stopped: boolean } {
  if (root === stopNode && root.nodeType === Node.TEXT_NODE) {
    return {
      text: (root.textContent || '').slice(0, stopOffset ?? 0),
      stopped: true,
    };
  }

  if (root instanceof Element && root.tagName.toLowerCase() === 'svg') {
    return { text: '', stopped: false };
  }

  if (root.nodeName === 'BR') {
    return { text: '\n', stopped: false };
  }

  if (root.nodeType === Node.TEXT_NODE) {
    return { text: root.textContent || '', stopped: false };
  }

  let acc = '';
  const children = root.childNodes;
  for (let i = 0; i < children.length; i++) {
    if (root === stopNode && stopOffset === i) {
      return { text: acc, stopped: true };
    }
    const res = extractPlainText(children[i], stopNode, stopOffset);
    acc += res.text;
    if (res.stopped) {
      return { text: acc, stopped: true };
    }
  }

  if (root === stopNode) {
    return { text: acc, stopped: true };
  }
  return { text: acc, stopped: false };
}

function inlineToMarkdown(node: Node): string {
  if (node instanceof Element && node.tagName.toLowerCase() === 'svg') return '';
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent || '').replace(/\u00A0/g, ' ');
  }
  if (!(node instanceof Element)) return '';

  const tag = node.tagName.toLowerCase();
  if (tag === 'br') return '\n';

  let inner = '';
  node.childNodes.forEach((child) => {
    inner += inlineToMarkdown(child);
  });

  if (tag === 'strong' || tag === 'b') {
    const t = inner.trim();
    return t ? `**${t}**` : '';
  }
  if (tag === 'em' || tag === 'i') {
    const t = inner.trim();
    return t ? `*${t}*` : '';
  }
  if (tag === 'code') {
    const t = inner.trim();
    return t ? `\`${t}\`` : '';
  }
  if (tag === 'a') {
    const href = node.getAttribute('href') || '';
    const t = inner.trim();
    return href ? `[${t}](${href})` : t;
  }
  return inner;
}

function blockToMarkdown(node: Node): string {
  if (node instanceof Element && node.tagName.toLowerCase() === 'svg') return '';
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent || '').replace(/\u00A0/g, ' ').trim();
  }
  if (!(node instanceof Element)) return '';

  const tag = node.tagName.toLowerCase();
  if (tag === 'h2') return `## ${inlineToMarkdown(node).trim()}`;
  if (tag === 'h3') return `### ${inlineToMarkdown(node).trim()}`;
  if (tag === 'h4') return `#### ${inlineToMarkdown(node).trim()}`;
  if (tag === 'blockquote') {
    return inlineToMarkdown(node)
      .trim()
      .split('\n')
      .map((l) => `> ${l.trim()}`)
      .join('\n');
  }
  if (tag === 'pre') {
    const code = node.textContent || '';
    return `\`\`\`\n${code.replace(/\n+$/, '')}\n\`\`\``;
  }
  if (tag === 'ul') {
    const items = Array.from(node.children)
      .filter((c) => c.tagName.toLowerCase() === 'li')
      .map((li) => `- ${inlineToMarkdown(li).trim()}`)
      .filter((l) => l !== '- ');
    return items.join('\n');
  }
  if (tag === 'ol') {
    const items = Array.from(node.children)
      .filter((c) => c.tagName.toLowerCase() === 'li')
      .map((li, idx) => `${idx + 1}. ${inlineToMarkdown(li).trim()}`)
      .filter((l) => !/^\d+\.\s*$/.test(l));
    return items.join('\n');
  }
  if (tag === 'p' || tag === 'div') {
    return inlineToMarkdown(node).trim();
  }
  return inlineToMarkdown(node).trim();
}

function htmlToMarkdown(root: HTMLElement): string {
  const blocks: string[] = [];
  root.childNodes.forEach((child) => {
    const md = blockToMarkdown(child).trim();
    if (md) blocks.push(md);
  });
  return blocks.join('\n\n').trim();
}

function readTextValue(el: HTMLElement): string | string[] {
  const mode = el.dataset.editMode;
  if (mode === 'markdown') {
    return htmlToMarkdown(el);
  }
  const raw = extractPlainText(el).text.replace(/\u00A0/g, ' ').replace(/\r/g, '');
  if (mode === 'lines') {
    return raw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return raw.replace(/\s+/g, ' ').trim();
}

function readNormalizedBlockString(el: HTMLElement): string {
  const val = readTextValue(el);
  return Array.isArray(val) ? val.join('\n') : val;
}

function serializeValue(value: string | string[]): string {
  return Array.isArray(value) ? JSON.stringify(value) : value;
}

function showToast(message: string, isError = false): void {
  const toast = document.getElementById('mf-ed-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.toggle('is-error', isError);
  toast.classList.add('is-visible');
  window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2600);
}

function totalDirtyCount(): number {
  return pendingChanges.size + dirtyStyleIds.size;
}

function updateBarState(): void {
  const count = totalDirtyCount();
  const statusEl = document.getElementById('mf-ed-status');
  const saveBtn = document.getElementById('mf-ed-save') as HTMLButtonElement | null;
  const resetBtn = document.getElementById('mf-ed-reset') as HTMLButtonElement | null;
  const navBtn = document.getElementById('mf-ed-mode-nav');
  const editBtn = document.getElementById('mf-ed-mode-edit');
  const branchEl = document.getElementById('mf-ed-branch');

  if (navBtn && editBtn) {
    navBtn.setAttribute('aria-pressed', String(!editMode));
    editBtn.setAttribute('aria-pressed', String(editMode));
  }

  if (statusEl) {
    statusEl.classList.toggle('is-dirty', count > 0);
    statusEl.textContent =
      count === 0
        ? 'Nessuna modifica'
        : count === 1
          ? '1 modifica non salvata'
          : `${count} modifiche non salvate`;
  }

  if (saveBtn) saveBtn.disabled = count === 0;
  if (resetBtn) resetBtn.disabled = count === 0;
  if (branchEl) branchEl.textContent = currentBranch;
}

function syncLiveStyleTag(): void {
  const css = buildStyleOverridesCss(draftStyles);
  let tag = document.getElementById('mf-style-overrides') as HTMLStyleElement | null;
  if (!css) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('style');
    tag.id = 'mf-style-overrides';
    document.head.appendChild(tag);
  }
  tag.textContent = css;
}

function applyMarksToElement(el: HTMLElement, styleId: string, animate = true): void {
  if (el.dataset.editMode === 'markdown') return;
  const marks = draftStyles[styleId]?.marks;
  const val = readTextValue(el);
  if (Array.isArray(val)) {
    el.innerHTML = renderMarkedLinesHtml(val, marks);
  } else {
    el.innerHTML = renderMarkedHtml(val, marks);
  }
  if (!animate) {
    el.querySelectorAll<HTMLElement>('.mf-mark[data-mf-mark]').forEach((m) => {
      m.dataset.mfNoAnim = '1';
    });
  }
  window.dispatchEvent(
    new CustomEvent('mf-marks-updated', { detail: animate ? { replayEl: el } : undefined })
  );
}

function setStyleOverride(styleId: string, patch: Partial<StyleOverride>): void {
  const nextRaw: Record<string, unknown> = { ...(draftStyles[styleId] || {}), ...patch };
  for (const key of Object.keys(nextRaw)) {
    if (nextRaw[key] === undefined) delete nextRaw[key];
  }
  const sanitized = sanitizeStyleOverride(nextRaw);
  if (sanitized) {
    draftStyles[styleId] = sanitized;
  } else {
    delete draftStyles[styleId];
  }

  const prevJson = JSON.stringify(savedStyles[styleId] ?? null);
  const nextJson = JSON.stringify(draftStyles[styleId] ?? null);
  if (prevJson === nextJson) {
    dirtyStyleIds.delete(styleId);
  } else {
    dirtyStyleIds.add(styleId);
  }

  syncLiveStyleTag();
  refreshInspectorUi();
  scheduleOverlaySync();
  updateBarState();
}

function findCurrentWordMark(styleId: string, sel: WordSelection): WordMark | undefined {
  const marks = draftStyles[styleId]?.marks || [];
  return marks.find((m) => m.text === sel.text && (m.nth ?? 0) === sel.nth);
}

function upsertWordMark(
  sel: WordSelection,
  patch: Partial<
    Pick<
      WordMark,
      'color' | 'accent' | 'accentColor' | 'length' | 'strokeWidth' | 'speed' | 'anim'
    >
  >,
  animate = true
): void {
  if (!selectedTextEl) return;
  const currentMarks = [...(draftStyles[sel.styleId]?.marks || [])];
  const idx = currentMarks.findIndex((m) => m.text === sel.text && (m.nth ?? 0) === sel.nth);
  const base: WordMark = idx >= 0 ? { ...currentMarks[idx] } : { text: sel.text };
  if (sel.nth > 0) base.nth = sel.nth;

  if ('color' in patch) {
    if (patch.color) base.color = patch.color;
    else delete base.color;
  }
  if ('accent' in patch) {
    if (patch.accent) base.accent = patch.accent;
    else {
      delete base.accent;
      delete base.accentColor;
      delete base.length;
      delete base.strokeWidth;
      delete base.speed;
      delete base.anim;
    }
  }
  if ('accentColor' in patch) {
    if (patch.accentColor && base.accent) base.accentColor = patch.accentColor;
    else if (!patch.accentColor) delete base.accentColor;
  }
  if ('length' in patch && base.accent) {
    if (patch.length !== undefined && patch.length !== 100) base.length = patch.length;
    else delete base.length;
  }
  if ('strokeWidth' in patch && base.accent) {
    if (patch.strokeWidth !== undefined) base.strokeWidth = patch.strokeWidth;
    else delete base.strokeWidth;
  }
  if ('speed' in patch && base.accent) {
    if (patch.speed !== undefined) base.speed = patch.speed;
    else delete base.speed;
  }
  if ('anim' in patch && base.accent) {
    if (patch.anim && patch.anim !== 'draw') base.anim = patch.anim;
    else delete base.anim;
  }

  if (!base.color && !base.accent) {
    if (idx >= 0) currentMarks.splice(idx, 1);
  } else if (idx >= 0) {
    currentMarks[idx] = base;
  } else {
    currentMarks.push(base);
  }

  setStyleOverride(sel.styleId, {
    marks: currentMarks.length > 0 ? currentMarks : undefined,
  });
  applyMarksToElement(selectedTextEl, sel.styleId, animate);
  scheduleOverlaySync();
}

function resetSelectedStyles(): void {
  if (selectedTextStyleId) {
    setStyleOverride(selectedTextStyleId, {
      color: undefined,
      fontSize: undefined,
      marks: undefined,
    });
    if (selectedTextEl) applyMarksToElement(selectedTextEl, selectedTextStyleId);
  }
  if (selectedBoxStyleId) {
    setStyleOverride(selectedBoxStyleId, {
      maxWidth: undefined,
      textWrap: undefined,
      textAlign: undefined,
      offsetX: undefined,
      offsetY: undefined,
    });
  }
}

function syncOverlayPosition(): void {
  const overlay = document.getElementById('mf-ed-overlay');
  if (!overlay || !editMode || !selectedBoxEl || !selectedBoxStyleId) {
    overlay?.classList.remove('is-visible');
    return;
  }

  const rect = selectedBoxEl.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) {
    overlay.classList.remove('is-visible');
    return;
  }

  overlay.style.left = `${rect.left}px`;
  overlay.style.top = `${rect.top}px`;
  overlay.style.width = `${rect.width}px`;
  overlay.style.height = `${rect.height}px`;
  overlay.classList.add('is-visible');
}

function scheduleOverlaySync(): void {
  if (overlayRaf !== null) cancelAnimationFrame(overlayRaf);
  overlayRaf = requestAnimationFrame(() => {
    overlayRaf = null;
    syncOverlayPosition();
  });
}

function getWordSelForCurrentTarget(): WordSelection | null {
  if (!activeWordSelection || !selectedTextStyleId) return null;
  return activeWordSelection.styleId === selectedTextStyleId ? activeWordSelection : null;
}

function refreshInspectorUi(): void {
  const inspector = document.getElementById('mf-ed-inspector');
  if (!inspector) return;

  if (!editMode || !selectedTextEl || (!selectedTextStyleId && !selectedBoxStyleId)) {
    inspector.classList.remove('is-open');
    document.body.classList.remove('mf-ed-has-inspector');
    return;
  }

  inspector.classList.add('is-open');
  document.body.classList.add('mf-ed-has-inspector');

  const textStyle: StyleOverride = selectedTextStyleId ? draftStyles[selectedTextStyleId] || {} : {};
  const boxStyle: StyleOverride = selectedBoxStyleId ? draftStyles[selectedBoxStyleId] || {} : {};
  const wordSel = getWordSelForCurrentTarget();
  const wordMark = wordSel && selectedTextStyleId ? findCurrentWordMark(selectedTextStyleId, wordSel) : undefined;

  const targetEl = document.getElementById('mf-ed-insp-target');
  if (targetEl) {
    targetEl.textContent =
      selectedBoxStyleId && selectedBoxStyleId !== selectedTextStyleId
        ? `${selectedTextStyleId} (box: ${selectedBoxStyleId})`
        : selectedTextStyleId || selectedBoxStyleId || '';
  }

  const scopePill = document.getElementById('mf-ed-scope-pill');
  const scopeLabel = document.getElementById('mf-ed-scope-label');
  const scopeClear = document.getElementById('mf-ed-scope-clear');
  const scopeHint = document.getElementById('mf-ed-scope-hint');
  if (scopePill && scopeLabel && scopeClear && scopeHint) {
    if (wordSel) {
      scopePill.classList.add('is-word');
      scopeLabel.textContent = `Parola: "${wordSel.text}"`;
      scopeClear.hidden = false;
      scopeHint.hidden = true;
    } else {
      scopePill.classList.remove('is-word');
      scopeLabel.textContent = 'Intero blocco';
      scopeClear.hidden = true;
      scopeHint.hidden = false;
    }
  }

  // Colore (parola selezionata oppure blocco intero)
  const colorPicker = document.getElementById('mf-ed-color-input') as HTMLInputElement | null;
  const activeColor = (wordSel ? wordMark?.color : textStyle.color)?.toUpperCase() || '';
  document.querySelectorAll<HTMLButtonElement>('#mf-ed-inspector .mf-ed-swatch[data-kind="text"]').forEach((btn) => {
    const sw = (btn.dataset.color || '').toUpperCase();
    btn.classList.toggle('is-active', Boolean(activeColor) && sw === activeColor);
  });
  if (colorPicker) {
    colorPicker.value = (wordSel ? wordMark?.color : textStyle.color) || '#171717';
  }

  // Segno a mano
  const activeAccent = wordMark?.accent || 'none';
  (['none', 'circle', 'underline', 'highlight', 'strike'] as const).forEach((acc) => {
    document
      .getElementById(`mf-ed-accent-${acc}`)
      ?.classList.toggle('is-active', activeAccent === acc);
  });

  const activeAccentColor = (wordMark?.accentColor || '#EAB308').toUpperCase();
  document.querySelectorAll<HTMLButtonElement>('#mf-ed-inspector .mf-ed-swatch[data-kind="accent"]').forEach((btn) => {
    const sw = (btn.dataset.color || '').toUpperCase();
    btn.classList.toggle('is-active', Boolean(wordMark?.accent) && sw === activeAccentColor);
  });
  const accentColorInput = document.getElementById('mf-ed-accent-color') as HTMLInputElement | null;
  if (accentColorInput) {
    accentColorInput.value = wordMark?.accentColor || '#EAB308';
  }

  const clearMarksBtn = document.getElementById('mf-ed-clear-marks') as HTMLButtonElement | null;
  if (clearMarksBtn) {
    clearMarksBtn.disabled = !(textStyle.marks && textStyle.marks.length > 0);
  }

  // Parametri tratto segno (lunghezza, spessore, velocità, animazione)
  const hasAccent = Boolean(wordMark?.accent);
  const lenVal = wordMark?.length ?? 100;
  const strokeVal = wordMark?.strokeWidth ?? 3.2;
  const speedVal = wordMark?.speed ?? 700;
  const activeAnim: MarkAnim = wordMark?.anim || 'draw';

  const lenInput = document.getElementById('mf-ed-mark-len') as HTMLInputElement | null;
  const lenReadout = document.getElementById('mf-ed-mark-len-val');
  if (lenInput) {
    lenInput.value = String(lenVal);
    lenInput.disabled = !hasAccent;
  }
  if (lenReadout) lenReadout.textContent = `${lenVal}%`;

  const strokeInput = document.getElementById('mf-ed-mark-stroke') as HTMLInputElement | null;
  const strokeReadout = document.getElementById('mf-ed-mark-stroke-val');
  if (strokeInput) {
    strokeInput.value = String(strokeVal);
    strokeInput.disabled = !hasAccent;
  }
  if (strokeReadout) strokeReadout.textContent = String(strokeVal);

  const speedInput = document.getElementById('mf-ed-mark-speed') as HTMLInputElement | null;
  const speedReadout = document.getElementById('mf-ed-mark-speed-val');
  if (speedInput) {
    speedInput.value = String(speedVal);
    speedInput.disabled = !hasAccent;
  }
  if (speedReadout) speedReadout.textContent = `${(speedVal / 1000).toFixed(2).replace(/\.?0+$/, '')}s`;

  (['draw', 'snap', 'wiggle', 'pulse'] as const).forEach((anim) => {
    const btn = document.getElementById(`mf-ed-anim-${anim}`) as HTMLButtonElement | null;
    if (!btn) return;
    btn.disabled = !hasAccent;
    btn.classList.toggle('is-active', hasAccent && activeAnim === anim);
  });
  const replayBtn = document.getElementById('mf-ed-anim-replay') as HTMLButtonElement | null;
  if (replayBtn) replayBtn.disabled = !hasAccent;

  // Dimensione font
  const computedSize = Math.round(parseFloat(getComputedStyle(selectedTextEl).fontSize) || 16);
  const currentSize = textStyle.fontSize ?? clamp(computedSize, 12, 110);
  const sizeRange = document.getElementById('mf-ed-size-range') as HTMLInputElement | null;
  const sizeVal = document.getElementById('mf-ed-size-val');
  if (sizeRange) sizeRange.value = String(currentSize);
  if (sizeVal) {
    sizeVal.textContent = textStyle.fontSize !== undefined ? `${textStyle.fontSize}px` : `Auto (${computedSize}px)`;
  }

  // Larghezza finestra
  const boxWidth = selectedBoxEl ? Math.round(selectedBoxEl.getBoundingClientRect().width) : 600;
  const currentWidth = boxStyle.maxWidth ?? clamp(boxWidth, 140, 1200);
  const widthRange = document.getElementById('mf-ed-width-range') as HTMLInputElement | null;
  const widthVal = document.getElementById('mf-ed-width-val');
  if (widthRange) widthRange.value = String(currentWidth);
  if (widthVal) {
    widthVal.textContent = boxStyle.maxWidth !== undefined ? `${boxStyle.maxWidth}px` : `Auto (${boxWidth}px)`;
  }

  // Wrap
  const wrapNat = document.getElementById('mf-ed-wrap-normal');
  const wrapBal = document.getElementById('mf-ed-wrap-balance');
  wrapNat?.classList.toggle('is-active', boxStyle.textWrap === 'normal');
  wrapBal?.classList.toggle('is-active', boxStyle.textWrap === 'balance');

  // Allineamento
  (['left', 'center', 'right'] as const).forEach((align) => {
    document
      .getElementById(`mf-ed-align-${align}`)
      ?.classList.toggle('is-active', boxStyle.textAlign === align);
  });

  // Posizione X / Y
  const offXInput = document.getElementById('mf-ed-offx') as HTMLInputElement | null;
  const offYInput = document.getElementById('mf-ed-offy') as HTMLInputElement | null;
  if (offXInput) offXInput.value = String(boxStyle.offsetX ?? 0);
  if (offYInput) offYInput.value = String(boxStyle.offsetY ?? 0);
}

function selectTextBlock(el: HTMLElement): void {
  if (selectedTextEl && selectedTextEl !== el) {
    selectedTextEl.classList.remove('mf-ed-selected');
    activeWordSelection = null;
  }
  selectedTextEl = el;
  selectedTextEl.classList.add('mf-ed-selected');

  selectedTextStyleId = el.dataset.sb || null;
  selectedBoxStyleId = el.dataset.sbBox || el.dataset.sb || null;
  if (el.dataset.sbBox) {
    selectedBoxEl = document.querySelector<HTMLElement>(`[data-sb="${el.dataset.sbBox}"]`) || el;
  } else {
    selectedBoxEl = el;
  }

  refreshInspectorUi();
  scheduleOverlaySync();
}

function deselectTextBlock(): void {
  if (selectedTextEl) {
    selectedTextEl.classList.remove('mf-ed-selected');
  }
  selectedTextEl = null;
  selectedBoxEl = null;
  selectedTextStyleId = null;
  selectedBoxStyleId = null;
  activeWordSelection = null;
  refreshInspectorUi();
  syncOverlayPosition();
}

function updateSelectionFromBrowser(): void {
  if (!editMode || !selectedTextEl || !selectedTextStyleId) return;
  if (selectedTextEl.dataset.editMode === 'markdown') return;
  if (document.activeElement?.closest('#mf-ed-inspector')) return;

  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
    if (activeWordSelection) {
      activeWordSelection = null;
      refreshInspectorUi();
    }
    return;
  }

  const range = sel.getRangeAt(0);
  if (
    !selectedTextEl.contains(range.startContainer) ||
    !selectedTextEl.contains(range.endContainer)
  ) {
    return;
  }

  const rawSelected = sel.toString().replace(/\u00A0/g, ' ').replace(/\r/g, '');
  if (!rawSelected || rawSelected.includes('\n')) {
    if (activeWordSelection) {
      activeWordSelection = null;
      refreshInspectorUi();
    }
    return;
  }

  const trimmed = rawSelected.trim();
  if (!trimmed || trimmed.length > 120) return;

  const leadingSpaces = rawSelected.length - rawSelected.trimStart().length;
  const preText =
    extractPlainText(selectedTextEl, range.startContainer, range.startOffset)
      .text.replace(/\u00A0/g, ' ')
      .replace(/\r/g, '') + rawSelected.slice(0, leadingSpaces);
  const startIndex = preText.length;

  const fullText = readNormalizedBlockString(selectedTextEl);
  let nth = 0;
  let searchFrom = 0;
  while (searchFrom < startIndex) {
    const found = fullText.indexOf(trimmed, searchFrom);
    if (found === -1 || found >= startIndex) break;
    nth++;
    searchFrom = found + trimmed.length;
  }

  activeWordSelection = {
    styleId: selectedTextStyleId,
    text: trimmed,
    nth,
  };
  refreshInspectorUi();
}

function setEditMode(next: boolean): void {
  editMode = next;
  sessionStorage.setItem(STORAGE_MODE_KEY, next ? '1' : '0');
  document.documentElement.classList.toggle('mf-edit-on', next);

  const textEls = document.querySelectorAll<HTMLElement>('[data-edit-file]');
  textEls.forEach((el) => {
    if (next) {
      const ceValue =
        el.dataset.editMode === 'markdown'
          ? 'true'
          : SUPPORTS_PLAINTEXT_ONLY
            ? 'plaintext-only'
            : 'true';
      el.setAttribute('contenteditable', ceValue);
      el.setAttribute('spellcheck', 'true');
    } else {
      el.removeAttribute('contenteditable');
      el.removeAttribute('spellcheck');
    }
  });

  if (!next) {
    deselectTextBlock();
  }
  updateBarState();
}

function getMediaCurrentPath(el: HTMLElement): string {
  if (el.dataset.editMediaCurrent) return el.dataset.editMediaCurrent;
  const img = el.querySelector('img');
  if (img) return img.getAttribute('src') || '';
  const video = el.querySelector('video');
  if (video) return video.getAttribute('poster') || '';
  return '';
}

function applyMediaPreview(el: HTMLElement, nextPath: string): void {
  const img = el.querySelector('img');
  if (img) {
    img.setAttribute('src', nextPath);
  }
  const video = el.querySelector('video');
  if (video) {
    video.setAttribute('poster', nextPath);
  }
  el.dataset.editMediaCurrent = nextPath;
}

function attachEditableTargets(): void {
  const textEls = document.querySelectorAll<HTMLElement>('[data-edit-file]');
  textEls.forEach((el) => {
    if (el.dataset.editBound === '1') return;
    el.dataset.editBound = '1';
    el.dataset.editInitial = serializeValue(readTextValue(el));

    el.addEventListener('focus', () => {
      if (editMode) selectTextBlock(el);
    });

    el.addEventListener('keydown', (e) => {
      if (!editMode) return;
      if (
        el.dataset.editMode !== 'lines' &&
        el.dataset.editMode !== 'markdown' &&
        e.key === 'Enter'
      ) {
        e.preventDefault();
        el.blur();
      }
    });

    if (!SUPPORTS_PLAINTEXT_ONLY) {
      el.addEventListener('paste', (e) => {
        if (!editMode || el.dataset.editMode === 'markdown') return;
        e.preventDefault();
        const plain = e.clipboardData?.getData('text/plain') || '';
        document.execCommand('insertText', false, plain);
      });
    }

    el.addEventListener('input', () => {
      const file = el.dataset.editFile;
      const field = el.dataset.editField;
      if (!file || !field) return;

      const value = readTextValue(el);
      const serialized = serializeValue(value);
      const key = makeKey(file, field);

      if (serialized === el.dataset.editInitial) {
        pendingChanges.delete(key);
        el.classList.remove('mf-ed-dirty');
      } else {
        pendingChanges.set(key, { file, field, value });
        el.classList.add('mf-ed-dirty');
      }
      scheduleOverlaySync();
      updateBarState();
    });
  });

  const mediaEls = document.querySelectorAll<HTMLElement>('[data-edit-media-file]');
  mediaEls.forEach((el) => {
    if (el.dataset.editMediaBound === '1') return;
    el.dataset.editMediaBound = '1';
    el.dataset.editMediaInitial = getMediaCurrentPath(el);
  });
}

function renderMediaGrid(filter = ''): void {
  const grid = document.getElementById('mf-ed-grid');
  if (!grid || !activeMediaTarget) return;

  const currentPath = getMediaCurrentPath(activeMediaTarget);
  const query = filter.trim().toLowerCase();

  const items = cachedMediaFiles.filter((item) => {
    if (item.kind !== 'image') return false;
    if (!query) return true;
    return item.name.toLowerCase().includes(query);
  });

  grid.innerHTML = '';
  if (items.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'Nessuna immagine trovata in public/media/.';
    grid.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mf-ed-card';
    if (item.path === currentPath) btn.classList.add('is-current');

    const img = document.createElement('img');
    img.src = item.path;
    img.alt = item.name;
    img.loading = 'lazy';

    const label = document.createElement('span');
    label.className = 'mf-ed-card__name';
    label.textContent = item.name;

    btn.append(img, label);
    btn.addEventListener('click', () => {
      selectMediaForTarget(item.path);
    });
    grid.appendChild(btn);
  });
}

function selectMediaForTarget(nextPath: string): void {
  if (!activeMediaTarget) return;
  const file = activeMediaTarget.dataset.editMediaFile;
  const field = activeMediaTarget.dataset.editMediaField;
  if (!file || !field) return;

  applyMediaPreview(activeMediaTarget, nextPath);

  const key = makeKey(file, field);
  const initial = activeMediaTarget.dataset.editMediaInitial || '';
  if (nextPath === initial) {
    pendingChanges.delete(key);
    activeMediaTarget.classList.remove('mf-ed-dirty');
  } else {
    pendingChanges.set(key, { file, field, value: nextPath });
    activeMediaTarget.classList.add('mf-ed-dirty');
  }

  closeMediaPicker();
  updateBarState();
}

async function uploadImageFile(file: File): Promise<void> {
  const dataBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Lettura file fallita.'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/__editor/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: file.name, dataBase64 }),
  });

  const data = (await res.json()) as { ok?: boolean; path?: string; name?: string; error?: string };
  if (!res.ok || !data.ok || !data.path || !data.name) {
    throw new Error(data.error || 'Upload immagine fallito.');
  }

  cachedMediaFiles.unshift({ path: data.path, name: data.name, kind: 'image' });
  selectMediaForTarget(data.path);
  showToast(`Caricata ${data.name}`);
}

async function openMediaPicker(targetEl: HTMLElement): Promise<void> {
  activeMediaTarget = targetEl;
  const modal = document.getElementById('mf-ed-modal');
  const search = document.getElementById('mf-ed-search') as HTMLInputElement | null;
  if (!modal) return;

  modal.classList.add('is-open');
  if (search) search.value = '';

  try {
    const res = await fetch('/__editor/media');
    const data = (await res.json()) as { ok?: boolean; files?: MediaFileItem[] };
    cachedMediaFiles = Array.isArray(data.files) ? data.files : [];
  } catch {
    cachedMediaFiles = [];
    showToast('Impossibile leggere public/media/', true);
  }

  renderMediaGrid('');
  search?.focus();
}

function closeMediaPicker(): void {
  const modal = document.getElementById('mf-ed-modal');
  modal?.classList.remove('is-open');
  activeMediaTarget = null;
}

async function saveChanges(): Promise<void> {
  if (totalDirtyCount() === 0) return;

  const saveBtn = document.getElementById('mf-ed-save') as HTMLButtonElement | null;
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Salvataggio...';
  }

  try {
    const changes = Array.from(pendingChanges.values());
    const styleChanges: Record<string, StyleOverride | null> = {};
    dirtyStyleIds.forEach((id) => {
      styleChanges[id] = draftStyles[id] ?? null;
    });

    const res = await fetch('/__editor/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ changes, styleChanges }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Salvataggio non riuscito.');
    }

    document.querySelectorAll<HTMLElement>('[data-edit-file]').forEach((el) => {
      el.dataset.editInitial = serializeValue(readTextValue(el));
      el.classList.remove('mf-ed-dirty');
    });
    document.querySelectorAll<HTMLElement>('[data-edit-media-file]').forEach((el) => {
      el.dataset.editMediaInitial = getMediaCurrentPath(el);
      el.classList.remove('mf-ed-dirty');
    });

    dirtyStyleIds.forEach((id) => {
      if (draftStyles[id]) {
        savedStyles[id] = structuredClone(draftStyles[id]);
      } else {
        delete savedStyles[id];
      }
    });

    pendingChanges.clear();
    dirtyStyleIds.clear();
    sessionStorage.setItem(STORAGE_TOAST_KEY, 'Modifiche salvate ✓');
    showToast('Modifiche salvate ✓');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Errore durante il salvataggio.';
    showToast(msg, true);
  } finally {
    if (saveBtn) saveBtn.textContent = 'Salva';
    updateBarState();
  }
}

function bindDragHandles(): void {
  const resizeHandle = document.getElementById('mf-ed-resize-x');
  const dragPosHandle = document.getElementById('mf-ed-drag-pos');
  const pill = document.getElementById('mf-ed-measure-pill');

  resizeHandle?.addEventListener('pointerdown', (e) => {
    if (!selectedBoxEl || !selectedBoxStyleId) return;
    e.preventDefault();
    e.stopPropagation();

    const styleId = selectedBoxStyleId;
    const startX = e.clientX;
    const startWidth = selectedBoxEl.getBoundingClientRect().width;
    const hasWrap = Boolean(draftStyles[styleId]?.textWrap);

    resizeHandle.setPointerCapture(e.pointerId);
    pill?.classList.add('is-visible');

    const onMove = (ev: PointerEvent) => {
      const nextWidth = clamp(startWidth + (ev.clientX - startX), 140, 1200);
      if (pill) pill.textContent = `${nextWidth}px`;
      setStyleOverride(styleId, {
        maxWidth: nextWidth,
        ...(hasWrap ? {} : { textWrap: 'normal' }),
      });
    };

    const onUp = () => {
      pill?.classList.remove('is-visible');
      resizeHandle.removeEventListener('pointermove', onMove);
      resizeHandle.removeEventListener('pointerup', onUp);
      resizeHandle.removeEventListener('pointercancel', onUp);
    };

    resizeHandle.addEventListener('pointermove', onMove);
    resizeHandle.addEventListener('pointerup', onUp);
    resizeHandle.addEventListener('pointercancel', onUp);
  });

  dragPosHandle?.addEventListener('pointerdown', (e) => {
    if (!selectedBoxEl || !selectedBoxStyleId) return;
    e.preventDefault();
    e.stopPropagation();

    const styleId = selectedBoxStyleId;
    const startX = e.clientX;
    const startY = e.clientY;
    const baseX = draftStyles[styleId]?.offsetX ?? 0;
    const baseY = draftStyles[styleId]?.offsetY ?? 0;

    dragPosHandle.setPointerCapture(e.pointerId);
    pill?.classList.add('is-visible');

    const onMove = (ev: PointerEvent) => {
      const nextX = clamp(baseX + (ev.clientX - startX), -240, 240);
      const nextY = clamp(baseY + (ev.clientY - startY), -160, 160);
      if (pill) pill.textContent = `X ${nextX}px · Y ${nextY}px`;
      setStyleOverride(styleId, { offsetX: nextX, offsetY: nextY });
    };

    const onUp = () => {
      pill?.classList.remove('is-visible');
      dragPosHandle.removeEventListener('pointermove', onMove);
      dragPosHandle.removeEventListener('pointerup', onUp);
      dragPosHandle.removeEventListener('pointercancel', onUp);
    };

    dragPosHandle.addEventListener('pointermove', onMove);
    dragPosHandle.addEventListener('pointerup', onUp);
    dragPosHandle.addEventListener('pointercancel', onUp);
  });
}

function createEditorUi(): void {
  if (document.getElementById('mf-ed-bar')) return;

  document.body.classList.add('mf-ed-has-bar');

  const bar = document.createElement('div');
  bar.id = 'mf-ed-bar';
  bar.className = 'mf-ed-bar';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Barra editor visuale');
  bar.innerHTML = `
    <div class="mf-ed-seg" role="group" aria-label="Modalità">
      <button type="button" id="mf-ed-mode-nav" aria-pressed="true">Naviga</button>
      <button type="button" id="mf-ed-mode-edit" aria-pressed="false">Modifica</button>
    </div>
    <span class="mf-ed-status" id="mf-ed-status">Nessuna modifica</span>
    <div class="mf-ed-actions">
      <button type="button" class="mf-ed-btn" id="mf-ed-reset" disabled>Annulla</button>
      <button type="button" class="mf-ed-btn mf-ed-btn--primary" id="mf-ed-save" disabled>Salva</button>
    </div>
    <span class="mf-ed-branch" id="mf-ed-branch" title="Branch Git attivo">locale</span>
  `;

  const swatchesHtml = PALETTE_SWATCHES.map(
    (c) => `<button type="button" class="mf-ed-swatch" data-kind="text" data-color="${c}" style="background:${c}" title="${c}"></button>`
  ).join('');

  const accentSwatchesHtml = ACCENT_SWATCHES.map(
    (c) => `<button type="button" class="mf-ed-swatch" data-kind="accent" data-color="${c}" style="background:${c}" title="${c}"></button>`
  ).join('');

  const inspector = document.createElement('div');
  inspector.id = 'mf-ed-inspector';
  inspector.className = 'mf-ed-inspector';
  inspector.setAttribute('role', 'region');
  inspector.setAttribute('aria-label', 'Controlli stile blocco testo');
  inspector.innerHTML = `
    <div class="mf-ed-insp-head">
      <div class="mf-ed-insp-scope">
        <span class="mf-ed-insp-target" id="mf-ed-insp-target">Blocco testo</span>
        <span class="mf-ed-scope-pill" id="mf-ed-scope-pill">
          <span id="mf-ed-scope-label">Intero blocco</span>
          <button type="button" class="mf-ed-scope-clear" id="mf-ed-scope-clear" title="Torna a intero blocco" hidden>×</button>
        </span>
        <span class="mf-ed-scope-hint" id="mf-ed-scope-hint">(evidenzia una parola per colorarla o aggiungere un segno)</span>
      </div>
      <div class="mf-ed-insp-head-actions">
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-style-reset">Ripristina stile</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-insp-close" aria-label="Chiudi pannello stile">×</button>
      </div>
    </div>
    <div class="mf-ed-insp-row">
      <div class="mf-ed-group">
        <span class="mf-ed-label">Colore</span>
        <div class="mf-ed-swatches">${swatchesHtml}</div>
        <input type="color" class="mf-ed-color-input" id="mf-ed-color-input" title="Colore personalizzato" />
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-color-auto">Auto</button>
      </div>
      <div class="mf-ed-group">
        <span class="mf-ed-label">Dim</span>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-size-dec">−</button>
        <input type="range" class="mf-ed-range" id="mf-ed-size-range" min="12" max="110" step="1" />
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-size-inc">+</button>
        <span class="mf-ed-val" id="mf-ed-size-val">Auto</span>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-size-auto">Auto</button>
      </div>
    </div>
    <div class="mf-ed-insp-row">
      <div class="mf-ed-group">
        <span class="mf-ed-label">Segno</span>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-accent-none">Nessuno</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-accent-circle">Cerchio</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-accent-underline">Sottolinea</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-accent-highlight">Evidenzia</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-accent-strike">Barra</button>
      </div>
      <div class="mf-ed-group">
        <span class="mf-ed-label">Tratto</span>
        <div class="mf-ed-swatches">${accentSwatchesHtml}</div>
        <input type="color" class="mf-ed-color-input" id="mf-ed-accent-color" title="Colore segno" />
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-clear-marks">Pulisci segni</button>
      </div>
    </div>
    <div class="mf-ed-insp-row">
      <div class="mf-ed-group">
        <span class="mf-ed-label">Lungh</span>
        <input type="range" class="mf-ed-range mf-ed-range--sm" id="mf-ed-mark-len" min="60" max="150" step="5" value="100" />
        <span class="mf-ed-val" id="mf-ed-mark-len-val">100%</span>
      </div>
      <div class="mf-ed-group">
        <span class="mf-ed-label">Spess</span>
        <input type="range" class="mf-ed-range mf-ed-range--sm" id="mf-ed-mark-stroke" min="1" max="10" step="0.5" value="3.2" />
        <span class="mf-ed-val" id="mf-ed-mark-stroke-val">3.2</span>
      </div>
      <div class="mf-ed-group">
        <span class="mf-ed-label">Velocità</span>
        <input type="range" class="mf-ed-range mf-ed-range--sm" id="mf-ed-mark-speed" min="150" max="2500" step="50" value="700" />
        <span class="mf-ed-val" id="mf-ed-mark-speed-val">0.7s</span>
      </div>
      <div class="mf-ed-group">
        <span class="mf-ed-label">Anim</span>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-anim-draw">Penna</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-anim-snap">Scatto</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-anim-wiggle">Vibra</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-anim-pulse">Respiro</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-anim-replay" title="Riproduci animazione">▶ Anteprima</button>
      </div>
    </div>
    <div class="mf-ed-insp-row">
      <div class="mf-ed-group">
        <span class="mf-ed-label">Finestra</span>
        <input type="range" class="mf-ed-range" id="mf-ed-width-range" min="140" max="1200" step="10" />
        <span class="mf-ed-val" id="mf-ed-width-val">Auto</span>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-width-auto">Auto</button>
      </div>
      <div class="mf-ed-group">
        <span class="mf-ed-label">A capo</span>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-wrap-normal">Naturale</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-wrap-balance">Bilanciato</button>
      </div>
      <div class="mf-ed-group">
        <span class="mf-ed-label">Allinea</span>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-align-left">Sx</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-align-center">Centro</button>
        <button type="button" class="mf-ed-chip-btn" id="mf-ed-align-right">Dx</button>
      </div>
      <div class="mf-ed-group">
        <span class="mf-ed-label">Pos X</span>
        <input type="number" class="mf-ed-num-input" id="mf-ed-offx" min="-240" max="240" step="4" value="0" />
        <span class="mf-ed-label">Y</span>
        <input type="number" class="mf-ed-num-input" id="mf-ed-offy" min="-160" max="160" step="4" value="0" />
      </div>
    </div>
  `;

  const overlay = document.createElement('div');
  overlay.id = 'mf-ed-overlay';
  overlay.className = 'mf-ed-overlay';
  overlay.innerHTML = `
    <div class="mf-ed-drag-pos" id="mf-ed-drag-pos" title="Trascina per spostare posizione X/Y">✥ Sposta</div>
    <div class="mf-ed-resize-x" id="mf-ed-resize-x" title="Trascina per allargare o stringere la finestra di testo"></div>
    <div class="mf-ed-measure-pill" id="mf-ed-measure-pill"></div>
  `;

  const toast = document.createElement('div');
  toast.id = 'mf-ed-toast';
  toast.className = 'mf-ed-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  const modal = document.createElement('div');
  modal.id = 'mf-ed-modal';
  modal.className = 'mf-ed-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Scegli o carica immagine');
  modal.innerHTML = `
    <div class="mf-ed-dialog">
      <div class="mf-ed-dialog__head">
        <h2 class="mf-ed-dialog__title">Scegli immagine da public/media o carica dal PC</h2>
        <button type="button" class="mf-ed-dialog__close" id="mf-ed-modal-close">Chiudi</button>
      </div>
      <div class="mf-ed-dialog__tools">
        <input type="search" class="mf-ed-search" id="mf-ed-search" placeholder="Cerca file per nome..." />
        <label class="mf-ed-dropzone" id="mf-ed-dropzone">
          <span>+ Carica immagine dal PC (o trascina qui)</span>
          <input type="file" id="mf-ed-upload-input" accept="image/webp,image/png,image/jpeg,image/avif,image/gif,image/svg+xml" hidden />
        </label>
      </div>
      <div class="mf-ed-grid" id="mf-ed-grid"></div>
    </div>
  `;

  document.body.append(bar, inspector, overlay, toast, modal);

  // Evita che cliccare i bottoni nell'Inspector tolga la selezione di testo attiva
  inspector.addEventListener('mousedown', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button')) {
      e.preventDefault();
    }
  });

  document.getElementById('mf-ed-mode-nav')?.addEventListener('click', () => setEditMode(false));
  document.getElementById('mf-ed-mode-edit')?.addEventListener('click', () => setEditMode(true));
  document.getElementById('mf-ed-save')?.addEventListener('click', () => {
    void saveChanges();
  });
  document.getElementById('mf-ed-reset')?.addEventListener('click', () => {
    pendingChanges.clear();
    dirtyStyleIds.clear();
    location.reload();
  });

  // Eventi Inspector
  document.getElementById('mf-ed-insp-close')?.addEventListener('click', deselectTextBlock);
  document.getElementById('mf-ed-style-reset')?.addEventListener('click', resetSelectedStyles);
  document.getElementById('mf-ed-scope-clear')?.addEventListener('click', () => {
    activeWordSelection = null;
    window.getSelection()?.removeAllRanges();
    refreshInspectorUi();
  });

  inspector.querySelectorAll<HTMLButtonElement>('.mf-ed-swatch[data-kind="text"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!selectedTextStyleId || !btn.dataset.color) return;
      const wordSel = getWordSelForCurrentTarget();
      if (wordSel) {
        upsertWordMark(wordSel, { color: btn.dataset.color });
      } else {
        setStyleOverride(selectedTextStyleId, { color: btn.dataset.color });
      }
    });
  });

  const colorInput = document.getElementById('mf-ed-color-input') as HTMLInputElement | null;
  colorInput?.addEventListener('input', () => {
    if (!selectedTextStyleId) return;
    const wordSel = getWordSelForCurrentTarget();
    if (wordSel) {
      upsertWordMark(wordSel, { color: colorInput.value });
    } else {
      setStyleOverride(selectedTextStyleId, { color: colorInput.value });
    }
  });

  document.getElementById('mf-ed-color-auto')?.addEventListener('click', () => {
    if (!selectedTextStyleId) return;
    const wordSel = getWordSelForCurrentTarget();
    if (wordSel) {
      upsertWordMark(wordSel, { color: undefined });
    } else {
      setStyleOverride(selectedTextStyleId, { color: undefined });
    }
  });

  // Eventi Segno a mano
  const warnNoWordSelection = () => {
    if (selectedTextEl?.dataset.editMode === 'markdown') {
      showToast("Su un articolo lungo modifica colore/dimensione/larghezza sull'intero blocco");
    } else {
      showToast('Prima evidenzia con il mouse la parola su cui mettere il segno');
    }
  };

  document.getElementById('mf-ed-accent-none')?.addEventListener('click', () => {
    const wordSel = getWordSelForCurrentTarget();
    if (!wordSel) {
      warnNoWordSelection();
      return;
    }
    upsertWordMark(wordSel, { accent: undefined });
  });

  (['circle', 'underline', 'highlight', 'strike'] as const).forEach((acc: MarkAccent) => {
    document.getElementById(`mf-ed-accent-${acc}`)?.addEventListener('click', () => {
      const wordSel = getWordSelForCurrentTarget();
      if (!wordSel) {
        warnNoWordSelection();
        return;
      }
      const existing = findCurrentWordMark(wordSel.styleId, wordSel);
      upsertWordMark(wordSel, { accent: existing?.accent === acc ? undefined : acc });
    });
  });

  inspector.querySelectorAll<HTMLButtonElement>('.mf-ed-swatch[data-kind="accent"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wordSel = getWordSelForCurrentTarget();
      if (!wordSel) {
        warnNoWordSelection();
        return;
      }
      if (!btn.dataset.color) return;
      const existing = findCurrentWordMark(wordSel.styleId, wordSel);
      upsertWordMark(wordSel, {
        accent: existing?.accent || 'circle',
        accentColor: btn.dataset.color,
      });
    });
  });

  const accentColorInput = document.getElementById('mf-ed-accent-color') as HTMLInputElement | null;
  accentColorInput?.addEventListener('input', () => {
    const wordSel = getWordSelForCurrentTarget();
    if (!wordSel) {
      warnNoWordSelection();
      return;
    }
    const existing = findCurrentWordMark(wordSel.styleId, wordSel);
    upsertWordMark(wordSel, {
      accent: existing?.accent || 'circle',
      accentColor: accentColorInput.value,
    });
  });

  document.getElementById('mf-ed-clear-marks')?.addEventListener('click', () => {
    if (!selectedTextStyleId || !selectedTextEl) return;
    setStyleOverride(selectedTextStyleId, { marks: undefined });
    applyMarksToElement(selectedTextEl, selectedTextStyleId);
    activeWordSelection = null;
    refreshInspectorUi();
  });

  const markLenInput = document.getElementById('mf-ed-mark-len') as HTMLInputElement | null;
  markLenInput?.addEventListener('input', () => {
    const wordSel = getWordSelForCurrentTarget();
    if (!wordSel) return;
    upsertWordMark(wordSel, { length: Number(markLenInput.value) }, false);
  });

  const markStrokeInput = document.getElementById('mf-ed-mark-stroke') as HTMLInputElement | null;
  markStrokeInput?.addEventListener('input', () => {
    const wordSel = getWordSelForCurrentTarget();
    if (!wordSel) return;
    upsertWordMark(wordSel, { strokeWidth: Number(markStrokeInput.value) }, false);
  });

  const markSpeedInput = document.getElementById('mf-ed-mark-speed') as HTMLInputElement | null;
  markSpeedInput?.addEventListener('input', () => {
    const wordSel = getWordSelForCurrentTarget();
    if (!wordSel) return;
    upsertWordMark(wordSel, { speed: Number(markSpeedInput.value) }, true);
  });

  (['draw', 'snap', 'wiggle', 'pulse'] as const).forEach((anim: MarkAnim) => {
    document.getElementById(`mf-ed-anim-${anim}`)?.addEventListener('click', () => {
      const wordSel = getWordSelForCurrentTarget();
      if (!wordSel) return;
      upsertWordMark(wordSel, { anim }, true);
    });
  });

  document.getElementById('mf-ed-anim-replay')?.addEventListener('click', () => {
    if (!selectedTextEl || !selectedTextStyleId) return;
    applyMarksToElement(selectedTextEl, selectedTextStyleId, true);
  });

  const sizeRange = document.getElementById('mf-ed-size-range') as HTMLInputElement | null;
  sizeRange?.addEventListener('input', () => {
    if (!selectedTextStyleId) return;
    setStyleOverride(selectedTextStyleId, { fontSize: Number(sizeRange.value) });
  });
  document.getElementById('mf-ed-size-dec')?.addEventListener('click', () => {
    if (!selectedTextStyleId || !selectedTextEl) return;
    const base =
      draftStyles[selectedTextStyleId]?.fontSize ??
      Math.round(parseFloat(getComputedStyle(selectedTextEl).fontSize) || 16);
    setStyleOverride(selectedTextStyleId, { fontSize: clamp(base - 2, 12, 110) });
  });
  document.getElementById('mf-ed-size-inc')?.addEventListener('click', () => {
    if (!selectedTextStyleId || !selectedTextEl) return;
    const base =
      draftStyles[selectedTextStyleId]?.fontSize ??
      Math.round(parseFloat(getComputedStyle(selectedTextEl).fontSize) || 16);
    setStyleOverride(selectedTextStyleId, { fontSize: clamp(base + 2, 12, 110) });
  });
  document.getElementById('mf-ed-size-auto')?.addEventListener('click', () => {
    if (!selectedTextStyleId) return;
    setStyleOverride(selectedTextStyleId, { fontSize: undefined });
  });

  const widthRange = document.getElementById('mf-ed-width-range') as HTMLInputElement | null;
  widthRange?.addEventListener('input', () => {
    if (!selectedBoxStyleId) return;
    const hasWrap = Boolean(draftStyles[selectedBoxStyleId]?.textWrap);
    setStyleOverride(selectedBoxStyleId, {
      maxWidth: Number(widthRange.value),
      ...(hasWrap ? {} : { textWrap: 'normal' }),
    });
  });
  document.getElementById('mf-ed-width-auto')?.addEventListener('click', () => {
    if (!selectedBoxStyleId) return;
    setStyleOverride(selectedBoxStyleId, { maxWidth: undefined });
  });

  document.getElementById('mf-ed-wrap-normal')?.addEventListener('click', () => {
    if (!selectedBoxStyleId) return;
    const cur = draftStyles[selectedBoxStyleId]?.textWrap;
    setStyleOverride(selectedBoxStyleId, { textWrap: cur === 'normal' ? undefined : 'normal' });
  });
  document.getElementById('mf-ed-wrap-balance')?.addEventListener('click', () => {
    if (!selectedBoxStyleId) return;
    const cur = draftStyles[selectedBoxStyleId]?.textWrap;
    setStyleOverride(selectedBoxStyleId, { textWrap: cur === 'balance' ? undefined : 'balance' });
  });

  (['left', 'center', 'right'] as const).forEach((align) => {
    document.getElementById(`mf-ed-align-${align}`)?.addEventListener('click', () => {
      if (!selectedBoxStyleId) return;
      const cur = draftStyles[selectedBoxStyleId]?.textAlign;
      setStyleOverride(selectedBoxStyleId, { textAlign: cur === align ? undefined : align });
    });
  });

  const offXInput = document.getElementById('mf-ed-offx') as HTMLInputElement | null;
  const offYInput = document.getElementById('mf-ed-offy') as HTMLInputElement | null;
  offXInput?.addEventListener('input', () => {
    if (!selectedBoxStyleId) return;
    const v = Number(offXInput.value);
    setStyleOverride(selectedBoxStyleId, { offsetX: Number.isFinite(v) ? clamp(v, -240, 240) : 0 });
  });
  offYInput?.addEventListener('input', () => {
    if (!selectedBoxStyleId) return;
    const v = Number(offYInput.value);
    setStyleOverride(selectedBoxStyleId, { offsetY: Number.isFinite(v) ? clamp(v, -160, 160) : 0 });
  });

  bindDragHandles();

  // Eventi Modale Media
  document.getElementById('mf-ed-modal-close')?.addEventListener('click', closeMediaPicker);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeMediaPicker();
  });

  const searchInput = document.getElementById('mf-ed-search') as HTMLInputElement | null;
  searchInput?.addEventListener('input', () => renderMediaGrid(searchInput.value));

  const uploadInput = document.getElementById('mf-ed-upload-input') as HTMLInputElement | null;
  uploadInput?.addEventListener('change', async () => {
    const file = uploadInput.files?.[0];
    uploadInput.value = '';
    if (!file) return;
    try {
      await uploadImageFile(file);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Errore upload.', true);
    }
  });

  const dropzone = document.getElementById('mf-ed-dropzone');
  dropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });
  dropzone?.addEventListener('dragleave', () => {
    dropzone.classList.remove('is-dragover');
  });
  dropzone?.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    try {
      await uploadImageFile(file);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Errore upload.', true);
    }
  });
}

function bindGlobalListeners(): void {
  document.addEventListener(
    'click',
    (e) => {
      if (!editMode) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('#mf-ed-bar, #mf-ed-inspector, #mf-ed-overlay, #mf-ed-modal')) return;

      const textEl = target.closest<HTMLElement>('[data-edit-file]');
      const mediaEl = target.closest<HTMLElement>('[data-edit-media-file]');

      if (textEl && (!mediaEl || mediaEl.contains(textEl))) {
        e.preventDefault();
        if (target.closest('form')) e.stopPropagation();
        selectTextBlock(textEl);
        return;
      }

      if (mediaEl) {
        e.preventDefault();
        e.stopPropagation();
        void openMediaPicker(mediaEl);
        return;
      }

      deselectTextBlock();

      const mainLink = target.closest<HTMLAnchorElement>('main a');
      if (mainLink) {
        e.preventDefault();
        return;
      }

      const navLink = target.closest<HTMLAnchorElement>('.site-nav a');
      if (navLink && totalDirtyCount() > 0) {
        if (!window.confirm('Hai modifiche non salvate. Vuoi uscire dalla pagina senza salvare?')) {
          e.preventDefault();
        }
      }
    },
    true
  );

  document.addEventListener('selectionchange', updateSelectionFromBrowser);

  document.addEventListener(
    'dragstart',
    (e) => {
      if (!editMode) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('main a')) {
        e.preventDefault();
      }
    },
    true
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('mf-ed-modal');
      if (modal?.classList.contains('is-open')) {
        closeMediaPicker();
        return;
      }
      if (selectedTextEl) {
        deselectTextBlock();
        return;
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (totalDirtyCount() > 0) {
        void saveChanges();
      }
    }
  });

  window.addEventListener('scroll', scheduleOverlaySync, { passive: true });
  window.addEventListener('resize', scheduleOverlaySync, { passive: true });

  window.addEventListener('beforeunload', (e) => {
    if (totalDirtyCount() > 0) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}

async function fetchInitialData(): Promise<void> {
  try {
    const [statusRes, stylesRes] = await Promise.all([
      fetch('/__editor/status'),
      fetch('/__editor/styles'),
    ]);
    const statusData = (await statusRes.json()) as { ok?: boolean; branch?: string };
    if (statusData.ok && statusData.branch) {
      currentBranch = statusData.branch;
    }

    const stylesData = (await stylesRes.json()) as { ok?: boolean; styles?: StyleOverridesMap };
    if (stylesData.ok && stylesData.styles) {
      savedStyles = stylesData.styles;
      draftStyles = structuredClone(savedStyles);
      syncLiveStyleTag();
    }
    updateBarState();
  } catch {
    // silenzioso in caso di server chiuso
  }
}

function init(): void {
  createEditorUi();
  attachEditableTargets();
  bindGlobalListeners();

  const url = new URL(window.location.href);
  if (url.searchParams.get('edit') === '1') {
    sessionStorage.setItem(STORAGE_MODE_KEY, '1');
    url.searchParams.delete('edit');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  const savedMode = sessionStorage.getItem(STORAGE_MODE_KEY) === '1';
  setEditMode(savedMode);

  const pendingToast = sessionStorage.getItem(STORAGE_TOAST_KEY);
  if (pendingToast) {
    sessionStorage.removeItem(STORAGE_TOAST_KEY);
    showToast(pendingToast);
  }

  void fetchInitialData();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
