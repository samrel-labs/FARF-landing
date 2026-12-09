/* =============================================================
   Farnam Andishan — App Logic
   Author: samrel
   Optimized for performance & Google Sheets integration
   ============================================================= */
(function () {
  'use strict';

  /* ============================================================
     CONFIG — Google Apps Script Web App URL
     ------------------------------------------------------------
     1. Create a Google Sheet.
     2. Extensions → Apps Script → paste the code from the
        "apps-script.gs" file (shown in the message below).
     3. Deploy → New deployment → Web app
        - Execute as: Me
        - Who has access: Anyone
     4. Copy the deployed URL and paste it below.
     ============================================================ */
  const SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyqaaQwOkvzHOEbmLRBwrNPEqrXhIO47Yha72LSdXmtFBfYKsjmiKvIfPi_XU-6Kq_mIw/exec';

  /* ---------- Helpers ---------- */
  const $  = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const raf = window.requestAnimationFrame || (cb => setTimeout(cb, 16));

  const LANGS = {
    fa: { dir: 'rtl', label: 'FA', htmlLang: 'fa' },
    en: { dir: 'ltr', label: 'EN', htmlLang: 'en' },
    ar: { dir: 'rtl', label: 'AR', htmlLang: 'ar' },
    zh: { dir: 'ltr', label: 'ZH', htmlLang: 'zh' }
  };

  const STORAGE = { theme: 'farnam-theme', lang: 'farnam-lang' };

  const root = document.documentElement;

  /* ---------- Performance: freeze transitions during switch ---------- */
  function freezeTransitions() {
    root.classList.add('no-anim');
    // Release after 2 frames to allow paint
    raf(() => raf(() => root.classList.remove('no-anim')));
  }

  /* ---------- 1. Theme ---------- */
  const themeBtn = $('#themeBtn');

  function applyTheme(theme) {
    freezeTransitions();
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE.theme, theme); } catch (e) {}
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  /* ---------- 2. Language ---------- */
  const langBox     = $('#langSwitch');
  const langBtn     = $('#langBtn');
  const langMenu    = $('#langMenu');
  const langCurrent = $('#langCurrent');

  // Cache translation nodes once
  const i18nNodes = $$('[data-i18n]');
  const placeholderNodes = $$('[data-i18n-placeholder]');
  const langItems = $$('.lang__item');

  function applyLang(lang) {
    const cfg = LANGS[lang] || LANGS.fa;
    freezeTransitions();

    root.setAttribute('lang', cfg.htmlLang);
    root.setAttribute('dir', cfg.dir);
    if (langCurrent) langCurrent.textContent = cfg.label;

    const dict = (window.TRANSLATIONS && window.TRANSLATIONS[lang]) || {};

    // Batch DOM writes — much faster than interleaved reads/writes
    raf(() => {
      for (let i = 0; i < i18nNodes.length; i++) {
        const el = i18nNodes[i];
        const val = dict[el.getAttribute('data-i18n')];
        if (typeof val === 'string') el.textContent = val;
      }
      for (let i = 0; i < placeholderNodes.length; i++) {
        const el = placeholderNodes[i];
        const val = dict[el.getAttribute('data-i18n-placeholder')];
        if (typeof val === 'string') el.setAttribute('placeholder', val);
      }
      for (let i = 0; i < langItems.length; i++) {
        const b = langItems[i];
        b.classList.toggle('is-active', b.dataset.lang === lang);
      }
    });

    try { localStorage.setItem(STORAGE.lang, lang); } catch (e) {}

    const titles = {
      fa: 'فرنام اندیشان راه فردا | نرم‌افزار، خدمات دیجیتال، مارکت‌پلیس و مارکتینگ',
      en: 'Farnam Andishan Rahe Farda | Software, Digital, Marketplace & Marketing',
      ar: 'فرنام انديشان راه فردا | البرمجيات والخدمات الرقمية والتسويق',
      zh: '法尔南明日之路思想者 | 软件、数字服务、电商平台与市场营销'
    };
    document.title = titles[lang] || titles.fa;

    closeLang();
  }

  function closeLang() {
    if (!langBox) return;
    langBox.classList.remove('is-open');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
  }

  if (langBtn && langBox) {
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = langBox.classList.toggle('is-open');
      langBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    if (langMenu) {
      langMenu.addEventListener('click', (e) => {
        const item = e.target.closest('.lang__item');
        if (item) applyLang(item.dataset.lang);
      });
    }

    document.addEventListener('click', (e) => {
      if (!langBox.contains(e.target)) closeLang();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLang();
    });
  }

  // Initial language
  let savedLang = 'fa';
  try { savedLang = localStorage.getItem(STORAGE.lang) || 'fa'; } catch (e) {}
  if (!LANGS[savedLang]) savedLang = 'fa';
  applyLang(savedLang);

  /* ---------- 3. Navbar scroll + progress + to-top ---------- */
  const navbar      = $('#navbar');
  const progressBar = $('#progressBar');
  const toTop       = $('#toTop');
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    raf(() => {
      const y = window.scrollY || window.pageYOffset;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? (y / docH) * 100 : 0;

      if (navbar) navbar.classList.toggle('is-scrolled', y > 20);
      if (progressBar) progressBar.style.width = pct + '%';
      if (toTop) toTop.classList.toggle('is-visible', y > 500);
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 4. Mobile menu ---------- */
  const burger = $('#burger');
  const nav    = $('#navMenu');

  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.addEventListener('click', (e) => {
      if (e.target.matches('.nav__link')) {
        nav.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 5. Reveal on scroll ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    $$('.reveal').forEach(el => io.observe(el));
  } else {
    $$('.reveal').forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- 6. Active nav link on scroll ---------- */
  const sections = $$('main section[id]');
  const navLinks = $$('.nav__link');

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting && en.intersectionRatio > 0.35) {
          const id = en.target.id;
          navLinks.forEach(a => {
            a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px', threshold: [0.35, 0.6] });
    sections.forEach(s => spy.observe(s));
  }

  /* ---------- 7. Team avatar fallback (broken images) ---------- */
  $$('.member__avatar img').forEach(img => {
    const hide = () => { img.style.display = 'none'; };
    img.addEventListener('error', hide);
    if (img.complete && img.naturalWidth === 0) hide();
  });

  /* ============================================================
     Google Sheets submission
     ============================================================ */
  async function submitToSheet(type, data) {
    if (!navigator.onLine) throw new Error('offline');

    const payload = new URLSearchParams();
    payload.append('type', type);
    payload.append('timestamp', new Date().toISOString());
    Object.keys(data).forEach(k => payload.append(k, data[k]));

    await fetch(SHEET_ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: payload.toString()
    });
    // no-cors returns opaque response; we treat successful completion as success
    return true;
  }

  function setSubmitting(btn, isSubmitting) {
    if (!btn) return;
    const label = btn.querySelector('.btn__label');
    const icon  = btn.querySelector('.btn__icon') || btn.querySelector('svg.icon:not(.btn__loader)');
    const loader = btn.querySelector('.btn__loader');
    btn.disabled = isSubmitting;
    if (label) label.style.opacity = isSubmitting ? '.6' : '1';
    if (icon)  icon.style.display = isSubmitting ? 'none' : '';
    if (loader) loader.style.display = isSubmitting ? '' : 'none';
  }

  /* ---------- Contact form ---------- */
  const contactForm = $('#contactForm');
  const contactSubmit = $('#contactSubmit');
  const formSuccess = $('#formSuccess');
  const formError   = $('#formError');

  function showMsg(el, show) {
    if (!el) return;
    el.hidden = !show;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      showMsg(formSuccess, false);
      showMsg(formError, false);

      const name    = ($('#fName')    || {}).value?.trim() || '';
      const email   = ($('#fEmail')   || {}).value?.trim() || '';
      const subject = ($('#fSubject') || {}).value?.trim() || '';
      const message = ($('#fMsg')     || {}).value?.trim() || '';

      if (!name)  { $('#fName')?.reportValidity();  return; }
      if (!email) { $('#fEmail')?.reportValidity(); return; }
      if (!message) { $('#fMsg')?.reportValidity(); return; }

      setSubmitting(contactSubmit, true);
      try {
        await submitToSheet('contact', { name, email, subject, message });
        contactForm.reset();
        showMsg(formSuccess, true);
        setTimeout(() => showMsg(formSuccess, false), 6000);
      } catch (err) {
        showMsg(formError, true);
        setTimeout(() => showMsg(formError, false), 8000);
      } finally {
        setSubmitting(contactSubmit, false);
      }
    });
  }

  /* ---------- Newsletter form ---------- */
  const newsForm = $('#newsForm');
  const newsSubmit = $('#newsSubmit');
  const newsOk = $('#newsOk');
  const newsErr = $('#newsErr');

  if (newsForm) {
    newsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      showMsg(newsOk, false);
      showMsg(newsErr, false);

      const input = $('#newsEmail');
      const email = (input?.value || '').trim();
      if (!email || !input.checkValidity()) { input?.reportValidity(); return; }

      setSubmitting(newsSubmit, true);
      try {
        await submitToSheet('newsletter', { email });
        newsForm.reset();
        showMsg(newsOk, true);
        setTimeout(() => showMsg(newsOk, false), 6000);
      } catch (err) {
        showMsg(newsErr, true);
        setTimeout(() => showMsg(newsErr, false), 8000);
      } finally {
        setSubmitting(newsSubmit, false);
      }
    });
  }

  /* ---------- Smooth scroll with offset ---------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(root).getPropertyValue('--nav-h')) || 76;
      const top = target.getBoundingClientRect().top + window.pageYOffset - navH - 8;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

})();