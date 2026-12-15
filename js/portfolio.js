(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function closeMobileDrawer() {
    if (!navToggle || !mobileDrawer) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const open = !mobileDrawer.classList.contains('is-open');
      mobileDrawer.classList.toggle('is-open', open);
      mobileDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeMobileDrawer();
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Active Nav Link Highlighting on Scroll
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link, .mobile-drawer .nav-link'));
  const observedSections = ['home', 'about', 'qualification', 'service', 'portfolio', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (observedSections.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    observedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Interactive 3D-Tilt Cards (#about + [data-tilt-3d])
     ------------------------------------------------------------------------ */
  function attachTilt3D(el, maxTilt) {
    if (!el) return;
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const rotateY = (nx - 0.5) * (maxTilt * 2);
      const rotateX = (0.5 - ny) * (maxTilt * 2);

      el.style.transform = `perspective(960px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      el.style.setProperty('--sheen-x', `${(nx * 100).toFixed(1)}%`);
      el.style.setProperty('--sheen-y', `${(ny * 100).toFixed(1)}%`);
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = 'perspective(960px) rotateX(0deg) rotateY(0deg)';
    });
  }

  if (finePointer && !reducedMotion) {
    attachTilt3D(document.getElementById('staff-card'), 5);
    document.querySelectorAll('[data-tilt-3d]').forEach((card) => {
      attachTilt3D(card, 3.5);
    });
  }

  /* ------------------------------------------------------------------------
     4. Helpdesk Triage Runbook Switcher (#qualification)
     ------------------------------------------------------------------------ */
  const runbookTabs = Array.from(document.querySelectorAll('.runbook-tab'));
  const runbookPanels = Array.from(document.querySelectorAll('.runbook-panel'));

  function selectRunbookStep(stepId) {
    runbookTabs.forEach((tab) => {
      const active = tab.dataset.step === stepId;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    runbookPanels.forEach((panel) => {
      const active = panel.dataset.panel === stepId;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  }

  runbookTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectRunbookStep(tab.dataset.step));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = runbookTabs[(idx + 1) % runbookTabs.length];
        selectRunbookStep(next.dataset.step);
        next.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = runbookTabs[(idx - 1 + runbookTabs.length) % runbookTabs.length];
        selectRunbookStep(prev.dataset.step);
        prev.focus();
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Portfolio Filter & Accessible Lightbox
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const featuredGrid = document.getElementById('portfolio-featured');
  const standardGrid = document.getElementById('portfolio-grid');
  const portfolioCountEl = document.getElementById('portfolio-count');

  function applyPortfolioFilter(filterValue) {
    let visibleCount = 0;
    let featuredVisible = 0;
    let standardVisible = 0;

    projectCards.forEach((card) => {
      const matches = filterValue === 'all' || card.dataset.category === filterValue;
      card.hidden = !matches;
      if (matches) {
        visibleCount += 1;
        if (featuredGrid && featuredGrid.contains(card)) featuredVisible += 1;
        if (standardGrid && standardGrid.contains(card)) standardVisible += 1;
      }
    });

    if (featuredGrid) featuredGrid.hidden = featuredVisible === 0;
    if (standardGrid) standardGrid.hidden = standardVisible === 0;

    if (portfolioCountEl) {
      portfolioCountEl.textContent = `Showing ${visibleCount} of ${projectCards.length}`;
    }

    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === filterValue;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyPortfolioFilter(btn.dataset.filter));
  });

  // Lightbox Modal
  const lightbox = document.getElementById('portfolio-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxId = document.getElementById('lightbox-id');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxMeta = document.getElementById('lightbox-meta');
  const lightboxLiveLink = document.getElementById('lightbox-live-link');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeLightboxIndex = 0;
  let lastFocusedTrigger = null;

  function getVisibleCards() {
    return projectCards.filter((card) => !card.hidden);
  }

  function renderLightboxCard(card) {
    if (!card || !lightboxImg) return;
    lightboxImg.src = card.dataset.src || '';
    lightboxImg.alt = card.dataset.title || 'Project preview';
    if (lightboxId) lightboxId.textContent = card.dataset.id || '';
    if (lightboxTitle) lightboxTitle.textContent = card.dataset.title || '';
    if (lightboxDesc) lightboxDesc.textContent = card.dataset.desc || '';
    if (lightboxMeta) lightboxMeta.textContent = `${card.dataset.origin || ''} · ${card.dataset.label || ''}`;
    if (lightboxLiveLink) {
      const liveUrl = card.dataset.liveUrl || '';
      if (liveUrl) {
        lightboxLiveLink.href = liveUrl;
        lightboxLiveLink.textContent = `Visit ${new URL(liveUrl).hostname}`;
        lightboxLiveLink.hidden = false;
      } else {
        lightboxLiveLink.hidden = true;
        lightboxLiveLink.removeAttribute('href');
      }
    }
  }

  function openLightbox(card, triggerEl) {
    if (!lightbox) return;
    const visible = getVisibleCards();
    activeLightboxIndex = Math.max(0, visible.indexOf(card));
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderLightboxCard(visible[activeLightboxIndex] || card);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  function stepLightbox(delta) {
    const visible = getVisibleCards();
    if (!visible.length) return;
    activeLightboxIndex = (activeLightboxIndex + delta + visible.length) % visible.length;
    renderLightboxCard(visible[activeLightboxIndex]);
  }

  projectCards.forEach((card) => {
    card.querySelectorAll('[data-open-lightbox]').forEach((trigger) => {
      trigger.addEventListener('click', () => openLightbox(card, trigger));
    });
  });

  if (lightbox) {
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    });
  }

  /* ------------------------------------------------------------------------
     6. Copy-to-Clipboard Channels (#contact)
     ------------------------------------------------------------------------ */
  function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(value);
    }
    const tmp = document.createElement('textarea');
    tmp.value = value;
    tmp.setAttribute('readonly', '');
    tmp.style.position = 'fixed';
    tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(tmp);
    }
    return Promise.resolve();
  }

  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    const defaultLabel = btn.querySelector('.copy-label')?.textContent || 'Copy';
    let timer = null;

    btn.addEventListener('click', () => {
      const value = btn.dataset.copy || '';
      copyText(value).then(() => {
        btn.classList.add('is-copied');
        const labelEl = btn.querySelector('.copy-label');
        if (labelEl) labelEl.textContent = 'Copied';
        clearTimeout(timer);
        timer = setTimeout(() => {
          btn.classList.remove('is-copied');
          if (labelEl) labelEl.textContent = defaultLabel;
        }, 2000);
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Helpdesk Inquiry Form Validation & Static Dispatch (#contact)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const confirmationBox = document.getElementById('ticket-confirmation');
  const confTicketId = document.getElementById('conf-ticket-id');
  const confSummary = document.getElementById('conf-summary');
  const confGmailBtn = document.getElementById('conf-gmail-btn');
  const confMailtoBtn = document.getElementById('conf-mailto-btn');
  const confCopyBtn = document.getElementById('conf-copy-btn');

  let lastTicketSummary = '';

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (err) err.textContent = message || '';
  }

  if (contactForm) {
    ['ticket-name', 'ticket-email', 'ticket-subject', 'ticket-message'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => {
          setFieldError(id, `${id}-error`, '');
        });
      }
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameVal = (document.getElementById('ticket-name')?.value || '').trim();
      const emailVal = (document.getElementById('ticket-email')?.value || '').trim();
      const subjectVal = (document.getElementById('ticket-subject')?.value || '').trim();
      const messageVal = (document.getElementById('ticket-message')?.value || '').trim();
      const topicVal =
        contactForm.querySelector('input[name="topic"]:checked')?.value || 'IT Helpdesk support';

      let valid = true;

      if (nameVal.length < 2) {
        setFieldError('ticket-name', 'ticket-name-error', 'Enter your name');
        valid = false;
      } else {
        setFieldError('ticket-name', 'ticket-name-error', '');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailVal)) {
        setFieldError('ticket-email', 'ticket-email-error', 'Enter a valid email address');
        valid = false;
      } else {
        setFieldError('ticket-email', 'ticket-email-error', '');
      }

      if (subjectVal.length < 3) {
        setFieldError('ticket-subject', 'ticket-subject-error', 'Enter a short subject');
        valid = false;
      } else {
        setFieldError('ticket-subject', 'ticket-subject-error', '');
      }

      if (messageVal.length < 8) {
        setFieldError('ticket-message', 'ticket-message-error', 'Describe your request briefly');
        valid = false;
      } else {
        setFieldError('ticket-message', 'ticket-message-error', '');
      }

      if (!valid) return;

      const reqNum = Math.floor(1000 + Math.random() * 9000);
      const refCode = `REQ-${reqNum}`;
      const mailSubject = `[${refCode}] [${topicVal}] ${subjectVal}`;
      const mailBody = [
        `Reference: ${refCode}`,
        `Topic: ${topicVal}`,
        `From: ${nameVal} (${emailVal})`,
        '',
        messageVal
      ].join('\n');

      lastTicketSummary = `Subject: ${mailSubject}\n\n${mailBody}`;

      const gmailUrl =
        'https://mail.google.com/mail/?view=cm&fs=1&to=ivan.hirawan@gmail.com' +
        `&su=${encodeURIComponent(mailSubject)}` +
        `&body=${encodeURIComponent(mailBody)}`;
      const mailtoUrl =
        'mailto:ivan.hirawan@gmail.com' +
        `?subject=${encodeURIComponent(mailSubject)}` +
        `&body=${encodeURIComponent(mailBody)}`;

      if (confTicketId) confTicketId.textContent = refCode;
      if (confSummary) {
        confSummary.textContent = `Prepared ticket for ${nameVal} under ${topicVal}. Send it via Gmail or your mail app, or copy the formatted request below`;
      }
      if (confGmailBtn) confGmailBtn.setAttribute('href', gmailUrl);
      if (confMailtoBtn) confMailtoBtn.setAttribute('href', mailtoUrl);
      if (confirmationBox) confirmationBox.classList.add('is-visible');
    });
  }

  if (confCopyBtn) {
    let copyTimer = null;
    confCopyBtn.addEventListener('click', () => {
      if (!lastTicketSummary) return;
      copyText(lastTicketSummary).then(() => {
        confCopyBtn.textContent = 'Copied summary';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          confCopyBtn.textContent = 'Copy summary';
        }, 2000);
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Subtle Once-Only Entrance Reveal
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  }
})();
