(() => {
  'use strict';

  // 1. Theme toggle (2-state override over system preference, per modern-web-guidance)
  const meta = document.querySelector('meta[name="color-scheme"]');
  const themeBtn = document.getElementById('theme-toggle');
  const mqDark = window.matchMedia('(prefers-color-scheme: dark)');

  const getSystemScheme = () => (mqDark.matches ? 'dark' : 'light');
  const getCurrentScheme = () => {
    const content = meta ? meta.getAttribute('content') : 'light dark';
    if (content === 'dark' || content === 'light') return content;
    return getSystemScheme();
  };

  if (themeBtn && meta) {
    themeBtn.addEventListener('click', () => {
      const target = getCurrentScheme() === 'dark' ? 'light' : 'dark';
      const systemScheme = getSystemScheme();
      try {
        if (target === systemScheme) {
          localStorage.removeItem('color-scheme');
        } else {
          localStorage.setItem('color-scheme', target);
        }
      } catch {
        // Ignore storage errors
      }
      meta.setAttribute('content', target === systemScheme ? 'light dark' : target);
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme' && meta) {
      meta.setAttribute(
        'content',
        e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'light dark'
      );
    }
  });

  // 2. Fallback light-dismiss for <dialog closedby="any"> when unsupported
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    }
  }

  // 3. Mobile navigation <dialog>
  const menuBtn = document.getElementById('mobile-menu-open');
  const menuDialog = document.getElementById('mobile-menu-dialog');
  if (menuBtn && menuDialog) {
    menuBtn.addEventListener('click', () => {
      menuDialog.showModal();
      menuBtn.setAttribute('aria-expanded', 'true');
    });
    menuDialog.addEventListener('close', () => {
      menuDialog.returnValue = '';
      menuBtn.setAttribute('aria-expanded', 'false');
    });
    for (const link of menuDialog.querySelectorAll('a')) {
      link.addEventListener('click', () => menuDialog.close());
    }
  }

  // 4. Toggle Note UX (default OFF so the clean layout is visible first)
  const notesBtn = document.getElementById('toggle-notes');
  const applyNotesState = (on) => {
    document.body.setAttribute('data-notes', on ? 'on' : 'off');
    if (notesBtn) {
      notesBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      notesBtn.textContent = on ? 'Note UX: ON' : 'Note UX: OFF';
    }
  };
  let initialNotes = false;
  try {
    initialNotes = sessionStorage.getItem('wf-notes') === 'on';
  } catch {}
  applyNotesState(initialNotes);

  if (notesBtn) {
    notesBtn.addEventListener('click', () => {
      const next = document.body.getAttribute('data-notes') !== 'on';
      try {
        sessionStorage.setItem('wf-notes', next ? 'on' : 'off');
      } catch {}
      applyNotesState(next);
    });
  }

  // 5. Home simulator: "Solo Foto" vs "Foto + Video 60s" + native <dialog> facade
  const videoTrigger = document.getElementById('hero-video-trigger');
  const videoDialog = document.getElementById('video-dialog');
  const modeBtns = document.querySelectorAll('[data-hero-mode]');
  const heroCaption = document.getElementById('hero-media-caption');

  if (modeBtns.length && videoTrigger) {
    const setHeroMode = (mode) => {
      for (const b of modeBtns) {
        b.setAttribute('aria-pressed', b.dataset.heroMode === mode ? 'true' : 'false');
      }
      if (mode === 'video') {
        videoTrigger.classList.remove('is-hidden');
        if (heroCaption) heroCaption.textContent = 'Ritratto · Brescia (con video 60s attivo)';
      } else {
        videoTrigger.classList.add('is-hidden');
        if (heroCaption) heroCaption.textContent = 'Ritratto · Brescia';
      }
    };
    for (const b of modeBtns) {
      b.addEventListener('click', () => setHeroMode(b.dataset.heroMode));
    }
  }

  if (videoTrigger && videoDialog) {
    videoTrigger.addEventListener('click', () => videoDialog.showModal());
    videoDialog.addEventListener('close', () => {
      videoDialog.returnValue = '';
    });
  }

  // 6. Appunto singolo simulator: Solo testo / Video 16:9 / Immagine
  const noteModeBtns = document.querySelectorAll('[data-note-mode]');
  const noteVideo = document.getElementById('note-media-video');
  const noteImg = document.getElementById('note-media-image');
  if (noteModeBtns.length && noteVideo && noteImg) {
    const setNoteMode = (mode) => {
      for (const b of noteModeBtns) {
        b.setAttribute('aria-pressed', b.dataset.noteMode === mode ? 'true' : 'false');
      }
      noteVideo.classList.toggle('is-hidden', mode !== 'video');
      noteImg.classList.toggle('is-hidden', mode !== 'image');
    };
    for (const b of noteModeBtns) {
      b.addEventListener('click', () => setNoteMode(b.dataset.noteMode));
    }
  }

  // 7. Contact form preview handler
  const contactForm = document.getElementById('wf-contact-form');
  const formFeedback = document.getElementById('wf-form-feedback');
  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formFeedback.classList.remove('is-hidden');
      formFeedback.focus();
    });
  }
})();
