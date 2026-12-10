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
    video.play().catch(() => {});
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
