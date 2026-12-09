type FormControl = HTMLInputElement | HTMLTextAreaElement;

const CONTROL_SELECTOR = 'input:not([type="hidden"]):not([name="_honey"]), textarea';

function updateDescribedBy(el: FormControl, errorId: string | undefined, showError: boolean): void {
  if (!errorId) return;

  const existing = (el.getAttribute('aria-describedby') ?? '')
    .split(/\s+/)
    .filter((token) => token.length > 0 && token !== errorId);

  if (showError) {
    existing.push(errorId);
  }

  if (existing.length > 0) {
    el.setAttribute('aria-describedby', existing.join(' '));
  } else {
    el.removeAttribute('aria-describedby');
  }
}

function getOrCreateLiveRegion(): HTMLElement {
  const existing = document.getElementById('contact-form-live');
  if (existing) return existing;

  const region = document.createElement('div');
  region.id = 'contact-form-live';
  region.className = 'visually-hidden';
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'true');
  document.body.appendChild(region);
  return region;
}

function initContactFormA11y(): void {
  const form = document.querySelector<HTMLFormElement>('.contact-form');
  if (!form) return;

  const controls = Array.from(form.querySelectorAll<FormControl>(CONTROL_SELECTOR));
  const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const liveRegion = getOrCreateLiveRegion();
  const supportsUserInvalid =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('selector(:user-invalid)');
  const interacted = new WeakMap<FormControl, boolean>();

  for (const el of controls) {
    el.setAttribute('aria-invalid', 'false');
    updateDescribedBy(el, el.dataset.error, false);
  }

  const syncControl = (el: FormControl, options: { markInteracted?: boolean; announce?: boolean } = {}): void => {
    const isValid = el.validity.valid;
    const wasInvalid = el.getAttribute('aria-invalid') === 'true';

    if (options.markInteracted) {
      interacted.set(el, true);
    }

    el.setAttribute('aria-invalid', String(!isValid));
    updateDescribedBy(el, el.dataset.error, !isValid);

    if (!supportsUserInvalid) {
      el.classList.toggle('user-invalid-fallback', Boolean(interacted.get(el)) && !isValid);
    }

    if (options.announce && !isValid && !wasInvalid && el.dataset.error) {
      const errorEl = document.getElementById(el.dataset.error);
      const message = errorEl?.textContent?.trim();
      if (message) {
        liveRegion.textContent = message;
      }
    }
  };

  for (const el of controls) {
    el.addEventListener('blur', () => {
      syncControl(el, { markInteracted: true, announce: true });
    });

    el.addEventListener('change', () => {
      syncControl(el, { markInteracted: true, announce: true });
    });

    el.addEventListener('input', () => {
      if (el.validity.valid || el.getAttribute('aria-invalid') === 'true') {
        syncControl(el);
      }
    });

    el.addEventListener('invalid', () => {
      syncControl(el, { markInteracted: true });
    });
  }

  form.addEventListener('reset', () => {
    for (const el of controls) {
      interacted.delete(el);
      el.setAttribute('aria-invalid', 'false');
      updateDescribedBy(el, el.dataset.error, false);
      if (!supportsUserInvalid) {
        el.classList.remove('user-invalid-fallback');
      }
    }
    liveRegion.textContent = '';
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.removeAttribute('aria-disabled');
    }
  });

  form.addEventListener('submit', () => {
    if (!form.checkValidity()) return;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-disabled', 'true');
    }
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted && submitBtn) {
      submitBtn.disabled = false;
      submitBtn.removeAttribute('aria-disabled');
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContactFormA11y, { once: true });
} else {
  initContactFormA11y();
}
