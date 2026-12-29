/**
 * Runtime Compartilhado — Avaliação Física & Composição Corporal (Melhor Forma Team)
 * Storage seguro, tema claro/escuro sem flash, modo híbrido (?modo=app),
 * carregamento centralizado do AdSense, navegação cruzada e perfil compartilhado.
 */
(() => {
  'use strict';

  const PROFILE_KEY = 'mf_tools_profile_v1';
  const THEME_KEY = 'bf_calc_theme';
  const memoryStorage = {};

  const safeStorage = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {
        memoryStorage[key] = String(value);
      }
    },
    getJSON(key, fallback = null) {
      try {
        const raw = this.get(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    setJSON(key, value) {
      try {
        this.set(key, JSON.stringify(value));
      } catch {}
    }
  };

  const urlParams = new URLSearchParams(window.location.search);
  const isAppMode = urlParams.get('modo') === 'app';
  const urlTheme = urlParams.get('tema');

  function getConfig() {
    return window.MF_TOOLS_CONFIG || { tools: [], adSlots: {}, appUrl: 'https://treinos.melhorformateam.com' };
  }

  function buildToolUrl(path) {
    const params = new URLSearchParams();
    if (isAppMode) params.set('modo', 'app');
    if (urlTheme === 'dark' || urlTheme === 'light') params.set('tema', urlTheme);
    const qs = params.toString();
    return qs ? `${path}?${qs}` : path;
  }

  function parseNum(val) {
    const cleaned = String(val ?? '').trim();
    if (!cleaned || !/^\d+([.,]\d+)?$/.test(cleaned)) return NaN;
    return parseFloat(cleaned.replace(',', '.'));
  }

  function formatBR(num, decimals = 1) {
    return Number(num).toFixed(decimals).replace('.', ',');
  }

  function formatIntBR(num) {
    return Math.round(Number(num)).toLocaleString('pt-BR');
  }

  function normalizeHeight(val) {
    if (!isNaN(val) && val >= 0.5 && val <= 2.6) {
      return Math.round(val * 100);
    }
    return val;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function classifyBMI(bmi) {
    if (bmi < 18.5) return 'Abaixo do peso';
    if (bmi < 25) return 'Peso normal';
    if (bmi < 30) return 'Sobrepeso';
    if (bmi < 35) return 'Obesidade I';
    if (bmi < 40) return 'Obesidade II';
    return 'Obesidade III';
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}

    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    document.body.removeChild(ta);
    return ok;
  }

  function getProfile() {
    const data = safeStorage.getJSON(PROFILE_KEY, {});
    return data && typeof data === 'object' ? data : {};
  }

  function saveProfilePatch(patch) {
    const current = getProfile();
    const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
    safeStorage.setJSON(PROFILE_KEY, next);
    return next;
  }

  function syncThemeIcon() {
    const icon = document.getElementById('themeIcon');
    if (!icon) return;
    const isDark = document.documentElement.classList.contains('dark');
    icon.textContent = isDark ? '☀️' : '🌙';
  }

  function applyTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    syncThemeIcon();
    safeStorage.set(THEME_KEY, dark ? 'dark' : 'light');
  }

  function initThemeToggle() {
    syncThemeIcon();
    const btn = document.getElementById('themeToggleBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      applyTheme(!document.documentElement.classList.contains('dark'));
    });
  }

  function initMonetizationAndAppMode() {
    const cfg = getConfig();
    const adSlotsEls = document.querySelectorAll('.ad-slot');
    const toggleAdsBtn = document.getElementById('toggleAdsBtn');
    const appCtaEl = document.getElementById('appCtaCard');

    if (isAppMode) {
      adSlotsEls.forEach(el => el.remove());
      if (toggleAdsBtn) toggleAdsBtn.remove();
      if (appCtaEl) appCtaEl.remove();
      return;
    }

    if (appCtaEl) {
      const badgeEl = appCtaEl.querySelector('[data-cta-badge]');
      const titleEl = appCtaEl.querySelector('[data-cta-title]');
      const descEl = appCtaEl.querySelector('[data-cta-desc]');
      const linkEl = appCtaEl.querySelector('[data-cta-link]');
      if (badgeEl && cfg.ctaBadge) badgeEl.textContent = cfg.ctaBadge;
      if (titleEl && cfg.ctaTitle) titleEl.textContent = cfg.ctaTitle;
      if (descEl && cfg.ctaDescription) descEl.textContent = cfg.ctaDescription;
      if (linkEl) {
        if (cfg.appUrl) linkEl.setAttribute('href', cfg.appUrl);
        if (cfg.ctaButtonText) linkEl.textContent = cfg.ctaButtonText;
      }
    }

    const clientId = String(cfg.adsenseClientId || '').trim();
    if (clientId) {
      if (toggleAdsBtn) toggleAdsBtn.remove();
      const adScript = document.createElement('script');
      adScript.async = true;
      adScript.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
      adScript.crossOrigin = 'anonymous';
      document.head.appendChild(adScript);

      adSlotsEls.forEach(slotEl => {
        const slotKey = slotEl.getAttribute('data-ad-slot') || 'top';
        const slotId = cfg.adSlots && cfg.adSlots[slotKey];
        if (!slotId) {
          slotEl.remove();
          return;
        }
        slotEl.classList.remove('hidden', 'border-dashed', 'border-amber-400/70', 'bg-amber-50/70', 'dark:bg-amber-950/20');
        slotEl.innerHTML = `
          <ins class="adsbygoogle"
            style="display:block"
            data-ad-client="${escapeHtml(clientId)}"
            data-ad-slot="${escapeHtml(slotId)}"
            data-ad-format="auto"
            data-full-width-responsive="true"></ins>
        `;
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch {}
      });
    } else if (toggleAdsBtn) {
      let adsVisible = false;
      toggleAdsBtn.addEventListener('click', () => {
        adsVisible = !adsVisible;
        adSlotsEls.forEach(slot => slot.classList.toggle('hidden', !adsVisible));
        toggleAdsBtn.setAttribute('aria-pressed', String(adsVisible));
        toggleAdsBtn.classList.toggle('ring-2', adsVisible);
        toggleAdsBtn.classList.toggle('ring-amber-400', adsVisible);
      });
    }
  }

  function renderToolsNav(currentSlug) {
    const navEl = document.getElementById('toolsSubNav');
    if (!navEl) return;
    const cfg = getConfig();
    const hubActive = currentSlug === 'hub';

    const items = [
      {
        slug: 'hub',
        href: buildToolUrl('/'),
        label: 'Todas',
        icon: '🧭',
        active: hubActive
      },
      ...cfg.tools.map(t => ({
        slug: t.slug,
        href: buildToolUrl(t.path),
        label: t.shortTitle,
        icon: t.icon,
        active: t.slug === currentSlug
      }))
    ];

    navEl.innerHTML = `
      <div class="max-w-3xl mx-auto px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        ${items
          .map(
            item => `
          <a href="${escapeHtml(item.href)}"
            ${item.active ? 'aria-current="page"' : ''}
            class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
              item.active
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }">
            <span aria-hidden="true">${escapeHtml(item.icon)}</span>
            <span>${escapeHtml(item.label)}</span>
          </a>`
          )
          .join('')}
      </div>
    `;
  }

  function renderRelatedTools(currentSlug) {
    const container = document.getElementById('relatedToolsSection');
    if (!container) return;
    const cfg = getConfig();
    const others = cfg.tools.filter(t => t.slug !== currentSlug);
    if (!others.length) return;

    container.innerHTML = `
      <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        <div class="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 class="text-base sm:text-lg font-bold">Outras Calculadoras Gratuitas</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Complete sua avaliação física com as ferramentas da ${escapeHtml(cfg.brandName)}.</p>
          </div>
          <a href="${escapeHtml(buildToolUrl('/'))}" class="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline shrink-0">
            Ver todas →
          </a>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${others
            .map(
              t => `
            <a href="${escapeHtml(buildToolUrl(t.path))}"
              class="group flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition">
              <div class="w-9 h-9 rounded-lg bg-gradient-to-br ${escapeHtml(t.accent)} text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-sm">
                ${escapeHtml(t.icon)}
              </div>
              <div class="min-w-0">
                <p class="text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition leading-snug">
                  ${escapeHtml(t.title)}
                </p>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">${escapeHtml(t.formula)}</p>
              </div>
            </a>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function initFaqAccordions() {
    document.querySelectorAll('.faq-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const panel = btn.nextElementSibling;
        const icon = btn.querySelector('.faq-icon');
        if (!panel) return;
        const willOpen = !panel.classList.contains('is-open');
        panel.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });
  }

  function initShell(currentSlug) {
    initThemeToggle();
    initMonetizationAndAppMode();
    renderToolsNav(currentSlug);
    if (currentSlug !== 'hub') {
      renderRelatedTools(currentSlug);
    }
    initFaqAccordions();
  }

  window.MFTools = {
    safeStorage,
    isAppMode,
    getConfig,
    buildToolUrl,
    parseNum,
    formatBR,
    formatIntBR,
    normalizeHeight,
    escapeHtml,
    generateId,
    classifyBMI,
    copyText,
    getProfile,
    saveProfilePatch,
    initShell
  };
})();
