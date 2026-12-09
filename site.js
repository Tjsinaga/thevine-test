const header = document.querySelector('#site-header');
const toggle = document.querySelector('#menu-toggle');
const nav = document.querySelector('#main-nav');

const backgroundAudio = document.querySelector('#background-audio');
const heroVideo = document.querySelector('.hero--video .hero__media');
const mediaToggle = document.querySelector('#hero-media-toggle');
const mediaLabel = mediaToggle?.querySelector('.hero-media-toggle__label');
const mediaStatus = document.querySelector('#media-playback-status');

if (
  backgroundAudio instanceof HTMLAudioElement
  && heroVideo instanceof HTMLVideoElement
  && mediaToggle
  && mediaLabel
  && mediaStatus
) {
  backgroundAudio.volume = 0.35;
  let isStarting = false;
  let playAttempt = 0;

  const updateMediaToggle = () => {
    if (isStarting) {
      return;
    }

    const isPlaying = !backgroundAudio.paused && !heroVideo.paused;
    mediaToggle.setAttribute('aria-pressed', String(isPlaying));
    mediaToggle.setAttribute('aria-label', isPlaying ? 'Pause video and sound' : 'Play video with sound');
    mediaLabel.textContent = isPlaying ? 'Pause video and sound' : 'Play video with sound';
  };

  mediaToggle.addEventListener('click', async () => {
    mediaStatus.textContent = '';

    if (isStarting || !backgroundAudio.paused || !heroVideo.paused) {
      playAttempt += 1;
      isStarting = false;
      mediaToggle.removeAttribute('aria-busy');
      backgroundAudio.pause();
      heroVideo.pause();
      updateMediaToggle();
      return;
    }

    isStarting = true;
    mediaToggle.setAttribute('aria-busy', 'true');
    mediaToggle.setAttribute('aria-label', 'Starting video and sound');
    mediaLabel.textContent = 'Starting...';
    const currentAttempt = ++playAttempt;

    try {
      await Promise.all([heroVideo.play(), backgroundAudio.play()]);
    } catch (error) {
      if (currentAttempt !== playAttempt) {
        return;
      }

      backgroundAudio.pause();
      heroVideo.pause();
      mediaStatus.textContent = 'The video and audio could not be played. Please try again.';
      console.error('Homepage video and audio playback failed.', error);
    } finally {
      if (currentAttempt === playAttempt) {
        isStarting = false;
        mediaToggle.removeAttribute('aria-busy');
        updateMediaToggle();
      }
    }
  });

  backgroundAudio.addEventListener('play', updateMediaToggle);
  backgroundAudio.addEventListener('pause', updateMediaToggle);
  heroVideo.addEventListener('play', updateMediaToggle);
  heroVideo.addEventListener('pause', updateMediaToggle);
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

document.querySelectorAll('.nav-dropdown').forEach(dropdown => {
  const dropdownToggle = dropdown.querySelector('.nav-dropdown__toggle');

  if (!dropdownToggle) {
    return;
  }

  const setDropdownOpen = isOpen => {
    dropdown.classList.toggle('is-open', isOpen);
    dropdownToggle.setAttribute('aria-expanded', String(isOpen));
  };

  dropdownToggle.addEventListener('click', () => {
    setDropdownOpen(dropdownToggle.getAttribute('aria-expanded') !== 'true');
  });

  dropdown.addEventListener('focusin', event => {
    if (event.target !== dropdownToggle) {
      setDropdownOpen(true);
    }
  });

  dropdown.addEventListener('focusout', event => {
    if (!(event.relatedTarget instanceof Node) || !dropdown.contains(event.relatedTarget)) {
      setDropdownOpen(false);
    }
  });

  document.addEventListener('click', event => {
    if (event.target instanceof Node && !dropdown.contains(event.target)) {
      setDropdownOpen(false);
    }
  });

  dropdown.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setDropdownOpen(false);
      dropdownToggle.focus();
    }
  });
});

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
