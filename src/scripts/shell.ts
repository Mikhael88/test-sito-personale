/**
 * Comportamenti globali dello shell: orologio Brescia, fallback CSS scroll-driven
 * per header e barra di avanzamento lettura, e anteprima video sulle righe Work.
 */

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

const clockEl = document.getElementById('brescia-clock');
if (clockEl) {
  const locationLabel = clockEl.dataset.location || 'BRESCIA, IT';
  const timeFormatter = new Intl.DateTimeFormat('it-IT', {
    timeZone: 'Europe/Rome',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const compactViewportQuery = window.matchMedia('(max-width: 680px)');
  let clockTimer: number | null = null;

  const tick = (): void => {
    const now = new Date();
    clockEl.textContent = `${locationLabel} · ${timeFormatter.format(now)}`;
    if (clockEl instanceof HTMLTimeElement) {
      clockEl.dateTime = now.toISOString();
    } else {
      clockEl.setAttribute('datetime', now.toISOString());
    }
  };

  const stopClock = (): void => {
    if (clockTimer !== null) {
      window.clearInterval(clockTimer);
      clockTimer = null;
    }
  };

  const syncClock = (): void => {
    if (document.hidden || compactViewportQuery.matches) {
      stopClock();
      return;
    }
    tick();
    if (clockTimer === null) {
      clockTimer = window.setInterval(tick, 1000);
    }
  };

  syncClock();
  document.addEventListener('visibilitychange', syncClock);
  compactViewportQuery.addEventListener('change', syncClock);
}

const supportsCssApi = typeof CSS !== 'undefined' && typeof CSS.supports === 'function';

const nav = document.getElementById('site-nav') ?? document.querySelector<HTMLElement>('.site-nav');
const supportsScrollNav =
  supportsCssApi && CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');

if (nav && !supportsScrollNav) {
  const onScrollNav = (): void => {
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });
}

const progress = document.getElementById('post-progress');
const supportsScrollTimeline =
  supportsCssApi && CSS.supports('animation-timeline', 'scroll()');

if (progress && !supportsScrollTimeline) {
  let progressListenerAttached = false;

  const updateProgress = (): void => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = `scaleX(${ratio})`;
  };

  const syncProgress = (): void => {
    if (reducedMotionQuery.matches) {
      if (progressListenerAttached) {
        window.removeEventListener('scroll', updateProgress);
        progressListenerAttached = false;
      }
      progress.style.transform = '';
      return;
    }
    updateProgress();
    if (!progressListenerAttached) {
      window.addEventListener('scroll', updateProgress, { passive: true });
      progressListenerAttached = true;
    }
  };

  syncProgress();
  reducedMotionQuery.addEventListener('change', syncProgress);
}

const workVideos = Array.from(document.querySelectorAll<HTMLVideoElement>('.work-row video'));
if (workVideos.length > 0) {
  const playVideo = (video: HTMLVideoElement): void => {
    if (reducedMotionQuery.matches) return;
    video.play().catch((err: unknown) => {
      if (err instanceof DOMException && (err.name === 'AbortError' || err.name === 'NotAllowedError')) {
        return;
      }
      console.warn('[video] Errore avvio anteprima:', err);
    });
  };

  const pauseVideo = (video: HTMLVideoElement): void => {
    video.pause();
  };

  workVideos.forEach((video) => {
    const row = video.closest('.work-row');
    if (!row) return;
    row.addEventListener('pointerenter', () => playVideo(video));
    row.addEventListener('pointerleave', () => pauseVideo(video));
    row.addEventListener('focusin', () => playVideo(video));
    row.addEventListener('focusout', (event: Event) => {
      const nextTarget = (event as FocusEvent).relatedTarget;
      if (nextTarget instanceof Node && row.contains(nextTarget)) return;
      pauseVideo(video);
    });
  });

  reducedMotionQuery.addEventListener('change', (event) => {
    if (event.matches) {
      workVideos.forEach((video) => video.pause());
    }
  });
}

const initMarkAnimations = (event?: Event): void => {
  const customDetail = (event as CustomEvent<{ replayEl?: HTMLElement }> | undefined)?.detail;
  const replayRoot = customDetail?.replayEl;
  if (replayRoot) {
    replayRoot.querySelectorAll<HTMLElement>('.mf-mark[data-mf-mark]').forEach((el) => {
      delete el.dataset.mfMarkInit;
      el.classList.remove('is-drawn', 'mf-mark--anim');
    });
  }

  const marks = Array.from(document.querySelectorAll<HTMLElement>('.mf-mark[data-mf-mark]'));
  if (marks.length === 0) return;

  if (reducedMotionQuery.matches || typeof IntersectionObserver === 'undefined') {
    marks.forEach((el) => {
      el.classList.remove('mf-mark--anim');
      el.classList.add('is-drawn');
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target as HTMLElement;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            target.classList.add('is-drawn');
          });
        });
        observer.unobserve(target);
      });
    },
    { threshold: 0.15 }
  );

  marks.forEach((el, idx) => {
    if (el.dataset.mfNoAnim === '1') {
      el.dataset.mfMarkInit = '1';
      el.classList.remove('mf-mark--anim');
      el.classList.add('is-drawn');
      return;
    }
    if (el.dataset.mfMarkInit === '1') return;
    el.dataset.mfMarkInit = '1';
    el.classList.add('mf-mark--anim');
    const delay = replayRoot && replayRoot.contains(el) ? 20 : Math.min(600, 160 + idx * 140);
    el.style.setProperty('--mf-delay', `${delay}ms`);
    observer.observe(el);
  });
};

initMarkAnimations();
window.addEventListener('mf-marks-updated', (e) => initMarkAnimations(e));
reducedMotionQuery.addEventListener('change', (event) => {
  if (event.matches) {
    document.querySelectorAll<HTMLElement>('.mf-mark--anim').forEach((el) => {
      el.classList.remove('mf-mark--anim');
      el.classList.add('is-drawn');
    });
  }
});

function getCopyLiveRegion(): HTMLElement {
  const existing = document.getElementById('copy-status-live');
  if (existing) return existing;

  const region = document.createElement('div');
  region.id = 'copy-status-live';
  region.className = 'visually-hidden';
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'true');
  document.body.appendChild(region);
  return region;
}

async function copyTextToClipboard(value: string): Promise<boolean> {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch (err) {
      console.warn('[copy] Clipboard API fallita, passo al fallback DOM:', err);
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.insetBlockStart = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  try {
    textarea.select();
    textarea.setSelectionRange(0, value.length);
    const ok = document.execCommand('copy');
    if (!ok) {
      console.error('[copy] Fallback execCommand("copy") ha restituito false.');
    }
    return ok;
  } catch (err) {
    console.error('[copy] Copia automatica fallita:', err);
    return false;
  } finally {
    textarea.remove();
  }
}

function triggerLabelMorph(label: HTMLElement, nextText: string): void {
  label.classList.remove('is-morphing');
  label.textContent = nextText;
  void label.offsetWidth;
  label.classList.add('is-morphing');
}

function initCopyButtons(): void {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-copy-text]'));
  if (buttons.length === 0) return;

  const liveRegion = getCopyLiveRegion();
  const resetTimers = new WeakMap<HTMLButtonElement, number>();

  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const textToCopy = btn.dataset.copyText?.trim();
      if (!textToCopy) {
        console.error('[copy] Attributo data-copy-text vuoto.');
        return;
      }

      const prevTimer = resetTimers.get(btn);
      if (prevTimer !== undefined) {
        window.clearTimeout(prevTimer);
      }

      const labelEl = btn.querySelector<HTMLElement>('.copy-btn__label') ?? btn;
      const defaultLabel = btn.dataset.copyDefault || 'Copia';
      const doneLabel = btn.dataset.copyDone || 'Copiata ✓';
      const failLabel = btn.dataset.copyFail || 'Copia manuale';

      const ok = await copyTextToClipboard(textToCopy);
      if (ok) {
        btn.dataset.copyState = 'done';
        triggerLabelMorph(labelEl, doneLabel);
        liveRegion.textContent = 'Indirizzo copiato negli appunti.';
      } else {
        btn.dataset.copyState = 'error';
        triggerLabelMorph(labelEl, failLabel);
        liveRegion.textContent = 'Copia automatica non disponibile: seleziona e copia l\'indirizzo manualmente.';
      }

      const timer = window.setTimeout(() => {
        delete btn.dataset.copyState;
        triggerLabelMorph(labelEl, defaultLabel);
        resetTimers.delete(btn);
      }, 2200);
      resetTimers.set(btn, timer);
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCopyButtons, { once: true });
} else {
  initCopyButtons();
}
