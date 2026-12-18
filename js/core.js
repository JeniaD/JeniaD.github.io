(function () {
  'use strict';

  /* ========================================================================
     1. SITE CONFIGURATION — EDIT YOUR GOOGLE ANALYTICS ID & EMAIL HERE
     ======================================================================== */
  const SITE_CONFIG = {
    gaMeasurementId: 'G-4HNBTJQWT3', // Replace with your GA4 Measurement ID
    email: 'jeniadeshchenko@gmail.com'
  };

  /* ========================================================================
     2. GOOGLE ANALYTICS 4 LOADER
     Only loads when a real Measurement ID is configured.
     ======================================================================== */
  function initAnalytics() {
    const id = SITE_CONFIG.gaMeasurementId;
    if (!id || id === 'G-XXXXXXXXXX') return;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id);

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(script);
  }

  function trackVirtualPage(title, pathWithQuery) {
    if (typeof window.gtag === 'function' && SITE_CONFIG.gaMeasurementId !== 'G-XXXXXXXXXX') {
      window.gtag('event', 'page_view', {
        page_title: title,
        page_path: pathWithQuery,
        page_location: window.location.href
      });
    }
  }

  /* ========================================================================
     3. SHARED UI DICTIONARY (NAVBAR, FOOTER, COMMON LABELS)
     ======================================================================== */
  const COMMON_UI = {
    en: {
      handle: 'eigenkernel',
      navPortfolio: 'Portfolio',
      navBlog: 'Blog',
      navAbout: 'About me',
      catAll: 'All',
      catSecurity: 'Security',
      catSystems: 'Systems',
      catAI: 'AI',
      catNotes: 'Notes',
      colophonLeft: '© 2026 eigenkernel',
      colophonRight: 'Personal page',
      allPostsLink: 'All posts →',
      backToBlog: '← All posts',
      searchPlaceholder: 'Search posts by title, topic, or date...',
      noPostsFound: 'No matching posts found.',
      fallbackNotice: 'Ukrainian translation is not available yet — showing the English version.'
    },
    uk: {
      handle: 'eigenkernel',
      navPortfolio: 'Портфоліо',
      navBlog: 'Блог',
      navAbout: 'Про мене',
      catAll: 'Усе',
      catSecurity: 'Безпека',
      catSystems: 'Системи',
      catAI: 'ШІ',
      catNotes: 'Нотатки',
      colophonLeft: '© 2026 eigenkernel',
      colophonRight: 'Особиста сторінка',
      allPostsLink: 'Усі записи →',
      backToBlog: '← До блогу',
      searchPlaceholder: 'Пошук за назвою, темою або датою...',
      noPostsFound: 'Записів не знайдено.',
      fallbackNotice: 'Український переклад ще не додано — показано англійську версію.'
    }
  };

  /* ========================================================================
     4. LANGUAGE STATE (PERSISTED IN localStorage + ?lang= OVERRIDE)
     ======================================================================== */
  function getInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang === 'en' || urlLang === 'uk') {
      try { localStorage.setItem('site_lang', urlLang); } catch (_) {}
      return urlLang;
    }
    try {
      const saved = localStorage.getItem('site_lang');
      if (saved === 'en' || saved === 'uk') return saved;
    } catch (_) {}
    return 'en';
  }

  let currentLang = getInitialLang();
  const langListeners = [];

  const GLYPHS_EN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_';
  const GLYPHS_UK = 'АБВГДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ0123456789';

  function scrambleText(el, targetText, lang) {
    if (!el || el.textContent === targetText) return;
    const pool = lang === 'uk' ? GLYPHS_UK : GLYPHS_EN;
    const totalFrames = 9;
    let frame = 0;

    if (el._scrambleTimer) clearInterval(el._scrambleTimer);

    el._scrambleTimer = setInterval(function () {
      frame++;
      const revealLen = Math.floor(targetText.length * (frame / totalFrames));
      let out = '';
      for (let i = 0; i < targetText.length; i++) {
        const ch = targetText[i];
        out += (i < revealLen || ch === ' ' || ch === '\n')
          ? ch
          : pool[Math.floor(Math.random() * pool.length)];
      }
      el.textContent = out;
      if (frame >= totalFrames) {
        clearInterval(el._scrambleTimer);
        el.textContent = targetText;
      }
    }, 18);
  }

  function applyTranslations(pageDict, animate) {
    const merged = Object.assign({}, COMMON_UI[currentLang], pageDict ? pageDict[currentLang] : {});
    document.documentElement.lang = currentLang === 'uk' ? 'uk' : 'en';

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (!Object.prototype.hasOwnProperty.call(merged, key)) return;
      const next = merged[key];
      if (animate && next.length <= 42) {
        scrambleText(el, next, currentLang);
      } else {
        el.textContent = next;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-placeholder');
      if (Object.prototype.hasOwnProperty.call(merged, key)) {
        el.setAttribute('placeholder', merged[key]);
      }
    });
  }

  function setLang(nextLang) {
    if (nextLang !== 'en' && nextLang !== 'uk') return;
    if (nextLang === currentLang) return;
    currentLang = nextLang;
    try { localStorage.setItem('site_lang', currentLang); } catch (_) {}
    syncLangButtons();
    langListeners.forEach(function (fn) { fn(currentLang, true); });
  }

  function syncLangButtons() {
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      const active = btn.getAttribute('data-lang') === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function getCategoryLabel(catKey) {
    const dict = COMMON_UI[currentLang];
    const map = {
      SECURITY: dict.catSecurity,
      SYSTEMS: dict.catSystems,
      AI: dict.catAI,
      NOTES: dict.catNotes
    };
    return map[catKey] || catKey;
  }

  function copyTextSafe(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch (_) {
      return false;
    }
  }

  /* ========================================================================
     5. FETCH POSTS MANIFEST (posts/index.json)
     ======================================================================== */
  async function fetchPostsIndex() {
    const res = await fetch('posts/index.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('Could not load posts/index.json (' + res.status + ')');
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  }

  /* ========================================================================
     6. MARGIN MAGNETIC VECTOR FIELD & TELEMETRY
     ======================================================================== */
  function initVectorField() {
    const canvas = document.getElementById('field-canvas');
    const pageShell = document.getElementById('page-shell');
    const telCoords = document.getElementById('tel-coords');
    const telScroll = document.getElementById('tel-scroll');
    if (!canvas || !pageShell) return;

    const ctx = canvas.getContext('2d');
    const mouse = { x: -1000, y: -1000, active: false };
    let nodes = [];

    function buildGrid() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes = [];
      if (w <= 960) return;

      const rect = pageShell.getBoundingClientRect();
      const leftBound = rect.left - 28;
      const rightBound = rect.right + 28;
      const spacing = 42;

      for (let y = 36; y < h - 20; y += spacing) {
        for (let x = 36; x < w - 20; x += spacing) {
          if (x > leftBound && x < rightBound) continue;
          nodes.push({ x: x, y: y, angle: 0, targetAngle: 0 });
        }
      }
    }

    function updateScroll() {
      if (!telScroll) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      telScroll.textContent = 'SCROLL ' + ratio.toFixed(2);
    }

    window.addEventListener('mousemove', function (e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      if (telCoords) {
        const px = String(Math.round(e.clientX)).padStart(4, '0');
        const py = String(Math.round(e.clientY)).padStart(4, '0');
        telCoords.textContent = 'X ' + px + ' / Y ' + py;
      }
    }, { passive: true });

    window.addEventListener('mouseleave', function () { mouse.active = false; });
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', function () { buildGrid(); updateScroll(); });

    function animate() {
      const w = window.innerWidth;
      const h = window.innerHeight;

      if (w > 960 && nodes.length > 0) {
        ctx.clearRect(0, 0, w, h);
        ctx.lineWidth = 1;

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          let alpha = 0.14;
          let halfLen = 5;

          if (mouse.active) {
            const dx = mouse.x - n.x;
            const dy = mouse.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 280) {
              n.targetAngle = Math.atan2(dy, dx);
              const proximity = 1 - dist / 280;
              alpha = 0.14 + proximity * 0.34;
              halfLen = 5 + proximity * 3;
            } else {
              n.targetAngle = 0;
            }
          } else {
            n.targetAngle = 0;
          }

          let diff = n.targetAngle - n.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          n.angle += diff * 0.12;

          const cos = Math.cos(n.angle) * halfLen;
          const sin = Math.sin(n.angle) * halfLen;

          ctx.strokeStyle = 'rgba(17, 17, 17, ' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(n.x - cos, n.y - sin);
          ctx.lineTo(n.x + cos, n.y + sin);
          ctx.stroke();
        }
      }
      requestAnimationFrame(animate);
    }

    buildGrid();
    updateScroll();
    animate();
  }

  /* ========================================================================
     7. BOOTSTRAP & PUBLIC API
     ======================================================================== */
  window.SiteCore = {
    config: SITE_CONFIG,
    commonUI: COMMON_UI,
    getLang: function () { return currentLang; },
    onLangChange: function (fn) { langListeners.push(fn); },
    applyTranslations: applyTranslations,
    getCategoryLabel: getCategoryLabel,
    copyTextSafe: copyTextSafe,
    fetchPostsIndex: fetchPostsIndex,
    trackVirtualPage: trackVirtualPage
  };

  window.addEventListener('DOMContentLoaded', function () {
    initAnalytics();
    syncLangButtons();
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLang(btn.getAttribute('data-lang'));
      });
    });
  });

  window.addEventListener('load', initVectorField);
})();
