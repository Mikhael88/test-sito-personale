type ViewTransitionLike = {
  skipTransition: () => void;
  updateCallbackDone: Promise<void>;
  ready: Promise<void>;
  finished: Promise<void>;
};

type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

function formatStatus(count: number): string {
  return count === 1 ? '1 elemento visibile' : `${count} elementi visibili`;
}

function applyFilter(group: string, val: string): void {
  const buttons = document.querySelectorAll<HTMLElement>(`[data-filter-group="${group}"]`);
  buttons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String((btn.dataset.filter ?? 'all') === val));
  });

  let visibleCount = 0;
  const items = document.querySelectorAll<HTMLElement>(`[data-item-group="${group}"]`);
  items.forEach((el) => {
    const isHidden = val !== 'all' && el.dataset.cat !== val;
    el.hidden = isHidden;
    if (!isHidden) {
      visibleCount += 1;
    }
  });

  const sections = document.querySelectorAll<HTMLElement>(`[data-filter-section="${group}"]`);
  sections.forEach((section) => {
    const hasVisibleItem = section.querySelector(`[data-item-group="${group}"]:not([hidden])`) !== null;
    section.hidden = !hasVisibleItem;
  });

  const emptyEl = document.querySelector<HTMLElement>(`[data-filter-empty="${group}"]`);
  if (emptyEl) {
    emptyEl.hidden = visibleCount > 0;
  }

  const statusEl = document.querySelector<HTMLElement>(`[data-filter-status="${group}"]`);
  if (statusEl) {
    statusEl.textContent = formatStatus(visibleCount);
  }
}

function handleTransitionError(err: unknown): void {
  if (err instanceof DOMException && err.name === 'AbortError') return;
  console.warn('[filters] ViewTransition errore:', err);
}

function syncUrlParam(val: string): void {
  const url = new URL(window.location.href);
  if (val === 'all') {
    url.searchParams.delete('cat');
  } else {
    url.searchParams.set('cat', val);
  }
  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState(null, '', nextUrl);
}

function initFilters(): void {
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter-group]'));
  if (filterBtns.length === 0) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const startViewTransition = (document as DocumentWithVT).startViewTransition?.bind(document);
  let activeVT: ViewTransitionLike | null = null;

  const runFilterUpdate = (group: string, val: string): void => {
    const update = () => applyFilter(group, val);
    if (!reducedMotion && startViewTransition) {
      if (activeVT) activeVT.skipTransition();
      const vt = startViewTransition(update);
      activeVT = vt;
      vt.updateCallbackDone.catch(handleTransitionError);
      vt.ready.catch(handleTransitionError);
      vt.finished
        .catch(handleTransitionError)
        .finally(() => {
          if (activeVT === vt) activeVT = null;
        });
    } else {
      update();
    }
  };

  const groups = new Map<string, Set<string>>();
  for (const btn of filterBtns) {
    const group = btn.dataset.filterGroup;
    const filterVal = btn.dataset.filter;
    if (!group || !filterVal) continue;
    let allowed = groups.get(group);
    if (!allowed) {
      allowed = new Set<string>();
      groups.set(group, allowed);
    }
    allowed.add(filterVal);
  }

  const initialCat = new URLSearchParams(window.location.search).get('cat');
  for (const [group, allowed] of groups.entries()) {
    if (initialCat) {
      if (allowed.has(initialCat)) {
        applyFilter(group, initialCat);
      } else {
        console.warn('[filters] Parametro cat non riconosciuto, ripristino "all":', initialCat);
        applyFilter(group, 'all');
      }
    } else {
      applyFilter(group, 'all');
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.filterGroup;
      const val = btn.dataset.filter ?? 'all';
      if (!group) return;

      syncUrlParam(val);
      runFilterUpdate(group, val);
    });
  });

  const resetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter-reset]'));
  resetBtns.forEach((resetBtn) => {
    resetBtn.addEventListener('click', () => {
      const group = resetBtn.dataset.filterReset;
      if (!group) return;

      syncUrlParam('all');
      runFilterUpdate(group, 'all');
      const allBtn = document.querySelector<HTMLButtonElement>(`[data-filter-group="${group}"][data-filter="all"]`);
      allBtn?.focus();
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFilters, { once: true });
} else {
  initFilters();
}
