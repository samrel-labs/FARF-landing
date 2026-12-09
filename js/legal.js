/* =============================================================
   Farnam Andishan — Legal Pages Logic
   Lightweight version of app.js for legal & 404 pages
   ============================================================= */
(function () {
  'use strict';

  const $  = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const raf = window.requestAnimationFrame || (cb => setTimeout(cb, 16));
  const root = document.documentElement;

  const LANGS = {
    fa: { dir: 'rtl', label: 'FA', htmlLang: 'fa' },
    en: { dir: 'ltr', label: 'EN', htmlLang: 'en' },
    ar: { dir: 'rtl', label: 'AR', htmlLang: 'ar' },
    zh: { dir: 'ltr', label: 'ZH', htmlLang: 'zh' }
  };

  const STORAGE = { theme: 'farnam-theme', lang: 'farnam-lang' };

  function freezeTransitions() {
    root.classList.add('no-anim');
    raf(() => raf(() => root.classList.remove('no-anim')));
  }

  /* ---------- Theme ---------- */
  const themeBtn = $('#themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      freezeTransitions();
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(STORAGE.theme, next); } catch (e) {}
    });
  }

  /* ---------- Language ---------- */
  const langBox     = $('#langSwitch');
  const langBtn     = $('#langBtn');
  const langMenu    = $('#langMenu');
  const langCurrent = $('#langCurrent');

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

    // Update title per page
    const page = document.body.classList.contains('page-404') ? '404'
               : location.pathname.includes('terms') ? 'terms'
               : 'privacy';
    const titles = {
      privacy: {
        fa: 'حریم خصوصی | فرنام اندیشان راه فردا',
        en: 'Privacy Policy | Farnam Andishan',
        ar: 'سياسة الخصوصية | فرنام انديشان',
        zh: '隐私政策 | 法尔南'
      },
      terms: {
        fa: 'قوانین و مقررات | فرنام اندیشان راه فردا',
        en: 'Terms of Service | Farnam Andishan',
        ar: 'الشروط والأحكام | فرنام انديشان',
        zh: '服务条款 | 法尔南'
      },
      '404': {
        fa: 'صفحه پیدا نشد | فرنام اندیشان راه فردا',
        en: 'Page Not Found | Farnam Andishan',
        ar: 'الصفحة غير موجودة | فرنام انديشان',
        zh: '页面未找到 | 法尔南'
      }
    };
    document.title = (titles[page] && titles[page][lang]) || document.title;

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

  let savedLang = 'fa';
  try { savedLang = localStorage.getItem(STORAGE.lang) || 'fa'; } catch (e) {}
  if (!LANGS[savedLang]) savedLang = 'fa';
  applyLang(savedLang);

  /* ---------- Scroll progress + to-top ---------- */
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

  /* ---------- Reveal ---------- */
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

})();