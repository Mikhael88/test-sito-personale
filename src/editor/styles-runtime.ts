export type MarkAccent = 'circle' | 'underline' | 'highlight' | 'strike';
export type MarkAnim = 'draw' | 'snap' | 'wiggle' | 'pulse';

export interface WordMark {
  text: string;
  nth?: number;
  color?: string;
  accent?: MarkAccent;
  accentColor?: string;
  length?: number;
  strokeWidth?: number;
  speed?: number;
  anim?: MarkAnim;
}

export interface StyleOverride {
  color?: string;
  fontSize?: number;
  maxWidth?: number;
  textWrap?: 'normal' | 'balance';
  textAlign?: 'left' | 'center' | 'right';
  offsetX?: number;
  offsetY?: number;
  marks?: WordMark[];
}

export type StyleOverridesMap = Record<string, StyleOverride>;

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const VALID_ACCENTS = new Set<MarkAccent>(['circle', 'underline', 'highlight', 'strike']);
const VALID_ANIMS = new Set<MarkAnim>(['draw', 'snap', 'wiggle', 'pulse']);
export const VALID_STYLE_ID_RE = /^[a-zA-Z0-9._-]+$/;

function clampInt(val: unknown, min: number, max: number): number | undefined {
  if (typeof val !== 'number' || !Number.isFinite(val)) return undefined;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function clampOneDecimal(val: unknown, min: number, max: number): number | undefined {
  if (typeof val !== 'number' || !Number.isFinite(val)) return undefined;
  return Math.max(min, Math.min(max, Math.round(val * 10) / 10));
}

function sanitizeMarks(raw: unknown): WordMark[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: WordMark[] = [];

  for (const item of raw) {
    if (out.length >= 24) break;
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const m = item as Record<string, unknown>;
    if (typeof m.text !== 'string' || /[\r\n]/.test(m.text)) continue;

    const text = m.text.trim();
    if (!text || text.length > 120) continue;

    const color =
      typeof m.color === 'string' && HEX_COLOR_RE.test(m.color.trim())
        ? m.color.trim()
        : undefined;
    const accent =
      typeof m.accent === 'string' && VALID_ACCENTS.has(m.accent as MarkAccent)
        ? (m.accent as MarkAccent)
        : undefined;
    const accentColor =
      typeof m.accentColor === 'string' && HEX_COLOR_RE.test(m.accentColor.trim())
        ? m.accentColor.trim()
        : undefined;

    if (!color && !accent) continue;

    const nth =
      typeof m.nth === 'number' && Number.isFinite(m.nth) && m.nth >= 0
        ? Math.floor(m.nth)
        : 0;

    const mark: WordMark = { text };
    if (nth > 0) mark.nth = nth;
    if (color) mark.color = color;
    if (accent) {
      mark.accent = accent;
      if (accentColor) mark.accentColor = accentColor;
      const length = clampInt(m.length, 60, 150);
      if (length !== undefined && length !== 100) mark.length = length;
      const strokeWidth = clampOneDecimal(m.strokeWidth, 1, 10);
      if (strokeWidth !== undefined) mark.strokeWidth = strokeWidth;
      const speed = clampInt(m.speed, 150, 2500);
      if (speed !== undefined) mark.speed = speed;
      if (typeof m.anim === 'string' && VALID_ANIMS.has(m.anim as MarkAnim) && m.anim !== 'draw') {
        mark.anim = m.anim as MarkAnim;
      }
    }
    out.push(mark);
  }

  return out.length > 0 ? out : undefined;
}

export function sanitizeStyleOverride(raw: unknown): StyleOverride | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const input = raw as Record<string, unknown>;
  const out: StyleOverride = {};

  if (typeof input.color === 'string') {
    const trimmed = input.color.trim();
    if (HEX_COLOR_RE.test(trimmed)) {
      out.color = trimmed;
    }
  }

  const fontSize = clampInt(input.fontSize, 10, 140);
  if (fontSize !== undefined) out.fontSize = fontSize;

  const maxWidth = clampInt(input.maxWidth, 120, 1600);
  if (maxWidth !== undefined) out.maxWidth = maxWidth;

  if (input.textWrap === 'normal' || input.textWrap === 'balance') {
    out.textWrap = input.textWrap;
  }

  if (input.textAlign === 'left' || input.textAlign === 'center' || input.textAlign === 'right') {
    out.textAlign = input.textAlign;
  }

  const offsetX = clampInt(input.offsetX, -240, 240);
  if (offsetX !== undefined && offsetX !== 0) out.offsetX = offsetX;

  const offsetY = clampInt(input.offsetY, -160, 160);
  if (offsetY !== undefined && offsetY !== 0) out.offsetY = offsetY;

  const marks = sanitizeMarks(input.marks);
  if (marks) out.marks = marks;

  return Object.keys(out).length > 0 ? out : null;
}

export function buildStyleOverridesCss(overrides: StyleOverridesMap | undefined | null): string {
  if (!overrides || typeof overrides !== 'object') return '';

  const rules: string[] = [];
  const desktopRules: string[] = [];

  for (const [id, raw] of Object.entries(overrides)) {
    if (!VALID_STYLE_ID_RE.test(id)) continue;
    const ov = sanitizeStyleOverride(raw);
    if (!ov) continue;

    const decls: string[] = [];
    if (ov.color) {
      decls.push(`color: ${ov.color};`);
    }
    if (ov.fontSize !== undefined) {
      const s = ov.fontSize;
      if (s <= 18) {
        decls.push(`font-size: ${s}px;`);
      } else {
        const minPx = Math.round(Math.max(16, s * 0.52));
        const vw = (s / 8.5).toFixed(2);
        decls.push(`font-size: clamp(${minPx}px, ${vw}vw, ${s}px);`);
      }
    }
    if (ov.maxWidth !== undefined) {
      decls.push(`max-width: min(100%, ${ov.maxWidth}px);`);
      decls.push(`width: min(100%, ${ov.maxWidth}px);`);
    }
    if (ov.textWrap) {
      decls.push(`text-wrap: ${ov.textWrap};`);
    }
    if (ov.textAlign) {
      decls.push(`text-align: ${ov.textAlign};`);
    }

    if (decls.length > 0) {
      rules.push(`[data-sb="${id}"] { ${decls.join(' ')} }`);
    }

    if (ov.offsetX !== undefined || ov.offsetY !== undefined) {
      const x = ov.offsetX ?? 0;
      const y = ov.offsetY ?? 0;
      desktopRules.push(`[data-sb="${id}"] { translate: ${x}px ${y}px; }`);
    }
  }

  if (desktopRules.length > 0) {
    rules.push(`@media (min-width: 681px) { ${desktopRules.join(' ')} }`);
  }

  return rules.join('\n');
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function defaultAccentColor(accent: MarkAccent): string {
  return accent === 'circle' || accent === 'highlight' ? '#EAB308' : '#C84B24';
}

export function buildAccentSvg(accent: MarkAccent): string {
  switch (accent) {
    case 'circle':
      return `<svg class="mf-mark__svg mf-mark__svg--circle" viewBox="0 0 200 72" preserveAspectRatio="none" aria-hidden="true" contenteditable="false"><path pathLength="100" d="M 16 26 C 12 8, 62 4, 112 6 C 168 8, 196 20, 193 40 C 190 61, 146 69, 92 67 C 36 65, 5 55, 8 34 C 10 18, 42 10, 74 11" /></svg>`;
    case 'underline':
      return `<svg class="mf-mark__svg mf-mark__svg--underline" viewBox="0 0 200 22" preserveAspectRatio="none" aria-hidden="true" contenteditable="false"><path pathLength="100" d="M 2 15 Q 70 6, 136 11 T 198 10" /></svg>`;
    case 'highlight':
      return `<svg class="mf-mark__svg mf-mark__svg--highlight" viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true" contenteditable="false"><path pathLength="100" d="M 6 24 C 58 18, 136 26, 194 20" /></svg>`;
    case 'strike':
      return `<svg class="mf-mark__svg mf-mark__svg--strike" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true" contenteditable="false"><path pathLength="100" d="M 2 24 C 60 19, 132 18, 198 14" /></svg>`;
  }
}

function findNthOccurrence(haystack: string, needle: string, nth: number): number {
  let idx = -1;
  let from = 0;
  for (let i = 0; i <= nth; i++) {
    idx = haystack.indexOf(needle, from);
    if (idx === -1) return -1;
    from = idx + needle.length;
  }
  return idx;
}

export function renderMarkedHtml(plainText: string, marks?: WordMark[]): string {
  if (!marks || marks.length === 0) {
    return escapeHtml(plainText);
  }

  const matches: Array<{ start: number; end: number; mark: WordMark }> = [];
  for (const mark of marks) {
    if (!mark.text || (!mark.color && !mark.accent)) continue;
    const start = findNthOccurrence(plainText, mark.text, mark.nth ?? 0);
    if (start === -1) continue;
    matches.push({ start, end: start + mark.text.length, mark });
  }

  if (matches.length === 0) {
    return escapeHtml(plainText);
  }

  matches.sort((a, b) => a.start - b.start || b.end - a.end);

  let html = '';
  let cursor = 0;

  for (const item of matches) {
    if (item.start < cursor) continue;
    html += escapeHtml(plainText.slice(cursor, item.start));

    const styles: string[] = [];
    if (item.mark.color) {
      styles.push(`color: ${item.mark.color}`);
    }
    if (item.mark.accent) {
      styles.push(`--mf-accent: ${item.mark.accentColor || defaultAccentColor(item.mark.accent)}`);
      if (item.mark.length !== undefined) {
        styles.push(`--mf-len: ${(item.mark.length / 100).toFixed(2)}`);
      }
      if (item.mark.strokeWidth !== undefined) {
        styles.push(`--mf-stroke: ${item.mark.strokeWidth}`);
      }
      if (item.mark.speed !== undefined) {
        styles.push(`--mf-speed: ${item.mark.speed}ms`);
      }
    }

    const styleAttr = styles.length > 0 ? ` style="${styles.join('; ')}"` : '';
    const accentAttr = item.mark.accent ? ` data-mark-accent="${item.mark.accent}"` : '';
    const animAttr = item.mark.accent ? ` data-mark-anim="${item.mark.anim || 'draw'}"` : '';
    const svg = item.mark.accent ? buildAccentSvg(item.mark.accent) : '';

    html += `<span class="mf-mark" data-mf-mark="1"${accentAttr}${animAttr}${styleAttr}>${escapeHtml(
      plainText.slice(item.start, item.end)
    )}${svg}</span>`;
    cursor = item.end;
  }

  html += escapeHtml(plainText.slice(cursor));
  return html;
}

export function renderMarkedLinesHtml(lines: string[], marks?: WordMark[]): string {
  const joined = lines.join('\n');
  return renderMarkedHtml(joined, marks).replace(/\n/g, '<br />');
}
