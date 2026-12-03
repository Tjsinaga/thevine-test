const header = document.querySelector('#site-header');
const toggle = document.querySelector('#menu-toggle');
const nav = document.querySelector('#main-nav');

const backgroundAudio = document.querySelector('#background-audio');
const soundToggle = document.querySelector('#sound-toggle');
const soundLabel = soundToggle?.querySelector('.sound-toggle__label');
const soundStatus = document.querySelector('#sound-status');

if (backgroundAudio instanceof HTMLAudioElement && soundToggle && soundLabel && soundStatus) {
  backgroundAudio.volume = 0.35;
  let playRequested = false;

  const updateSoundToggle = isPlaying => {
    soundToggle.setAttribute('aria-pressed', String(isPlaying));
    soundToggle.setAttribute(
      'aria-label',
      isPlaying ? 'Turn background sound off' : 'Turn background sound on',
    );
    soundLabel.textContent = isPlaying ? 'Sound on' : 'Sound off';
  };

  soundToggle.addEventListener('click', async () => {
    if (!backgroundAudio.paused || playRequested) {
      playRequested = false;
      updateSoundToggle(false);
      backgroundAudio.pause();
      soundStatus.textContent = '';
      return;
    }

    playRequested = true;
    updateSoundToggle(true);
    soundStatus.textContent = '';

    try {
      await backgroundAudio.play();
    } catch (error) {
      if (!playRequested) {
        return;
      }

      playRequested = false;
      updateSoundToggle(false);
      soundStatus.textContent = 'Background sound could not be played. Please try again.';
      console.error('Background sound playback failed.', error);
    }
  });

  backgroundAudio.addEventListener('play', () => {
    playRequested = true;
    updateSoundToggle(true);
  });
  backgroundAudio.addEventListener('pause', () => {
    playRequested = false;
    updateSoundToggle(false);
  });
}

if (header && toggle && nav) {
  const isMenuOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  const closeMenu = ({ restoreFocus = false } = {}) => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
    header.classList.remove('menu-open');

    if (restoreFocus) {
      toggle.focus();
    }
  };

  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  toggle.addEventListener('click', () => {
    if (isMenuOpen()) {
      closeMenu();
      return;
    }

    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation');
    nav.classList.add('is-open');
    header.classList.add('menu-open');
  });

  nav.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a')) {
      closeMenu();
    }
  });

  document.addEventListener('click', event => {
    if (isMenuOpen() && event.target instanceof Node && !header.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isMenuOpen()) {
      closeMenu({ restoreFocus: true });
    }
  });

  const desktopViewport = window.matchMedia('(min-width: 961px)');
  desktopViewport.addEventListener('change', event => {
    if (event.matches) {
      closeMenu();
    }
  });

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

const directorModal = document.querySelector('#director-modal');

if (directorModal instanceof HTMLDialogElement) {
  const directorModalTriggers = document.querySelectorAll('[data-director-modal-trigger]');
  const directorModalClose = directorModal.querySelector('.director-modal__close');
  let previousFocus = null;
  let previousBodyOverflow = '';
  let closeFallbackTimer = 0;
  let closeAnimationEndHandler = null;

  directorModalTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      if (directorModal.open) {
        return;
      }

      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      previousBodyOverflow = document.body.style.overflow;
      document.body.classList.add('director-modal-open');
      directorModal.showModal();
      directorModalClose?.focus();
    });

    trigger.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        trigger.click();
      }
    });
  });

  const closeDirectorModal = () => {
    if (!directorModal.open || directorModal.classList.contains('is-closing')) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      directorModal.close();
      return;
    }

    directorModal.classList.add('is-closing');
    const finishClose = () => {
      window.clearTimeout(closeFallbackTimer);
      if (closeAnimationEndHandler) {
        directorModal.removeEventListener('animationend', closeAnimationEndHandler);
        closeAnimationEndHandler = null;
      }

      if (directorModal.open) {
        directorModal.close();
      }
    };

    closeAnimationEndHandler = event => {
      if (event.target === directorModal) {
        finishClose();
      }
    };
    directorModal.addEventListener('animationend', closeAnimationEndHandler);
    closeFallbackTimer = window.setTimeout(finishClose, 220);
  };

  directorModalClose?.addEventListener('click', () => {
    closeDirectorModal();
  });

  directorModal.addEventListener('click', event => {
    if (event.target === directorModal) {
      closeDirectorModal();
    }
  });

  directorModal.addEventListener('cancel', event => {
    event.preventDefault();
    closeDirectorModal();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && directorModal.open) {
      event.preventDefault();
      closeDirectorModal();
    }
  });

  directorModal.addEventListener('close', () => {
    window.clearTimeout(closeFallbackTimer);
    if (closeAnimationEndHandler) {
      directorModal.removeEventListener('animationend', closeAnimationEndHandler);
      closeAnimationEndHandler = null;
    }

    directorModal.classList.remove('is-closing');
    document.body.classList.remove('director-modal-open');
    document.body.style.overflow = previousBodyOverflow;

    if (previousFocus?.isConnected) {
      previousFocus.focus();
    }

    previousFocus = null;
  });
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroVideo = document.querySelector('.hero--video .hero__media');

if (heroVideo) {
  heroVideo.play().catch(error => {
    console.error('Unable to start homepage hero video playback.', error);
  });
}

if (!reducedMotion && 'IntersectionObserver' in window) {
  const revealTargets = document.querySelectorAll(
    '.story-card, .destination-card, .health-concern-card, .contact-concept, .contact-intro__visual, .contact-sanctuary__visual, .contact-inquiry__panel, .team-principle, .team-profile-card, .comfort-list li, .booking-step, .faq-list details, .philosophy-image-wrap, .director-portrait, .setting-copy',
  );

  if (revealTargets.length > 0) {
    const revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.12 },
    );

    revealTargets.forEach(target => {
      target.setAttribute('data-reveal', '');
      revealObserver.observe(target);
    });

    document.documentElement.classList.add('motion-ready');
  }
}

const contactFaq = document.querySelector('[data-contact-faq]');

if (contactFaq) {
  const reducedMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  contactFaq.setAttribute('data-enhanced', '');

  contactFaq.querySelectorAll('.contact-faq__item').forEach(item => {
    const summary = item.querySelector('summary');
    const answer = item.querySelector('.contact-faq__answer');

    if (!summary || !answer) {
      return;
    }

    answer.style.height = item.open ? 'auto' : '0px';

    summary.addEventListener('click', event => {
      event.preventDefault();

      if (item.dataset.animating === 'true') {
        return;
      }

      if (reducedMotionPreference.matches) {
        item.open = !item.open;
        answer.style.height = item.open ? 'auto' : '0px';
        return;
      }

      item.dataset.animating = 'true';
      const opening = !item.open;

      if (opening) {
        item.open = true;
        answer.style.height = '0px';
        answer.getBoundingClientRect();
        answer.style.height = `${answer.scrollHeight}px`;
      } else {
        answer.style.height = `${answer.scrollHeight}px`;
        answer.getBoundingClientRect();
        answer.style.height = '0px';
      }

      answer.addEventListener(
        'transitionend',
        transitionEvent => {
          if (transitionEvent.propertyName !== 'height') {
            return;
          }

          if (!opening) {
            item.open = false;
          } else {
            answer.style.height = 'auto';
          }

          delete item.dataset.animating;
        },
        { once: true },
      );
    });
  });
}
