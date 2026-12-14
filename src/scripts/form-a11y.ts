type FormControl = HTMLInputElement | HTMLTextAreaElement;

const CONTROL_SELECTOR = 'input:not([type="hidden"]):not([name="_honey"]), textarea';
const MIN_FILL_MS = 3000;

function decodeFormEndpoint(encoded: string | undefined): string {
  if (!encoded) return '';
  try {
    const decoded = atob(encoded).trim();
    return decoded.startsWith('https://formsubmit.co/') ? decoded : '';
  } catch {
    return '';
  }
}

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
  const honeyInput = form.querySelector<HTMLInputElement>('input[name="_honey"]');
  const guardError = document.getElementById('err-form-guard');
  const liveRegion = getOrCreateLiveRegion();
  const supportsUserInvalid =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('selector(:user-invalid)');
  const interacted = new WeakMap<FormControl, boolean>();
  const resolvedEndpoint = decodeFormEndpoint(form.dataset.formEndpoint) || form.getAttribute('action') || '';
  const loadedAt = Date.now();
  let hasHumanInteraction = false;

  const hideGuardError = (): void => {
    if (!guardError) return;
    guardError.hidden = true;
    guardError.style.display = '';
    guardError.textContent = '';
  };

  const showGuardError = (message: string): void => {
    if (guardError) {
      guardError.textContent = message;
      guardError.hidden = false;
      guardError.style.display = 'block';
    }
    liveRegion.textContent = message;
  };

  const armFormAction = (): void => {
    if (!hasHumanInteraction) {
      hasHumanInteraction = true;
      if (resolvedEndpoint && !form.getAttribute('action')) {
        form.setAttribute('action', resolvedEndpoint);
      }
    }
    if (guardError && !guardError.hidden) {
      hideGuardError();
    }
  };

  form.addEventListener('pointerdown', armFormAction, { passive: true });
  form.addEventListener('keydown', armFormAction, { passive: true });
  form.addEventListener('input', armFormAction, { passive: true });
  form.addEventListener('focusin', armFormAction, { passive: true });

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
    hideGuardError();
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.removeAttribute('aria-disabled');
    }
  });

  form.addEventListener('submit', (event) => {
    if (!form.checkValidity()) return;

    if (honeyInput && honeyInput.value.trim().length > 0) {
      event.preventDefault();
      return;
    }

    if (!resolvedEndpoint) {
      event.preventDefault();
      return;
    }

    if (Date.now() - loadedAt < MIN_FILL_MS) {
      event.preventDefault();
      showGuardError('Attendi ancora un secondo e riprova a inviare.');
      return;
    }

    if (!hasHumanInteraction) {
      event.preventDefault();
      return;
    }

    hideGuardError();
    if (!form.getAttribute('action')) {
      form.setAttribute('action', resolvedEndpoint);
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-disabled', 'true');
    }
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      hideGuardError();
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-disabled');
      }
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContactFormA11y, { once: true });
} else {
  initContactFormA11y();
}
