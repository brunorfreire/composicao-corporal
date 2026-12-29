/**
 * Runtime Compartilhado — Avaliação Física & Composição Corporal
 * Modos suportados:
 *  - Padrão público (neutro): AdSense + compartilhamento neutro no WhatsApp + Card PNG (zero conflito com outros profissionais)
 *  - Modo campanha (?origem=mf ou ?captacao=1): AdSense + captação de leads (WhatsApp + Supabase) + CTA do app
 *  - Modo app (?modo=app&tema=dark): 100% limpo sem anúncios, sem CTA e sem formulário de lead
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
  const originParam = (urlParams.get('origem') || '').toLowerCase();
  const captacaoParam = urlParams.get('captacao') === '1';

  function getConfig() {
    return window.MF_TOOLS_CONFIG || { tools: [], adSlots: {}, appUrl: 'https://treinos.melhorformateam.com' };
  }

  function isFunnelMode() {
    if (isAppMode) return false;
    const lc = getConfig().leadCapture || {};
    if (lc.enabled === false) return false;
    if (lc.requireFunnelParam === false) return true;
    return originParam === 'mf' || captacaoParam;
  }

  function buildToolUrl(path) {
    const params = new URLSearchParams();
    if (isAppMode) params.set('modo', 'app');
    if (urlTheme === 'dark' || urlTheme === 'light') params.set('tema', urlTheme);
    if (!isAppMode && originParam) params.set('origem', originParam);
    if (!isAppMode && captacaoParam) params.set('captacao', '1');
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(k => {
      const v = urlParams.get(k);
      if (v) params.set(k, v);
    });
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

  // =========================================================================
  // TELEFONE / WHATSAPP BR
  // =========================================================================
  function formatWhatsAppMask(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.startsWith('55') && d.length > 11) d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  function normalizeWhatsAppBR(raw) {
    const d = String(raw || '').replace(/\D/g, '');
    if (d.length === 10 || d.length === 11) return `55${d}`;
    if (d.length >= 12 && d.length <= 15) return d;
    return '';
  }

  // =========================================================================
  // GERAÇÃO DE CARD VISUAL PNG (100% client-side via Canvas)
  // =========================================================================
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function downloadResultCard(card) {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#020617');
    bgGrad.addColorStop(0.55, '#0f172a');
    bgGrad.addColorStop(1, '#082f49');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const rad = ctx.createRadialGradient(W / 2, 260, 40, W / 2, 260, 520);
    rad.addColorStop(0, 'rgba(6, 182, 212, 0.24)');
    rad.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, 800);

    drawRoundedRect(ctx, 72, 96, W - 144, H - 192, 42);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.35)';
    ctx.stroke();

    // Badge neutro no modo público; com marca no modo campanha/app
    const topLabel = isFunnelMode() || isAppMode
      ? 'MELHOR FORMA TEAM • AVALIAÇÃO FÍSICA'
      : 'AVALIAÇÃO FÍSICA • COMPOSIÇÃO CORPORAL';

    ctx.textAlign = 'center';
    drawRoundedRect(ctx, W / 2 - 290, 152, 580, 54, 27);
    ctx.fillStyle = 'rgba(6, 182, 212, 0.16)';
    ctx.fill();
    ctx.fillStyle = '#67e8f9';
    ctx.font = '700 23px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(topLabel, W / 2, 187);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 44px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(String(card.title || 'Resultado'), W / 2, 286);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 26px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(String(card.subtitle || new Date().toLocaleDateString('pt-BR')), W / 2, 332);

    ctx.fillStyle = '#22d3ee';
    ctx.font = '900 120px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(String(card.heroValue || '--'), W / 2, 505);

    if (card.heroBadge) {
      const badgeText = String(card.heroBadge).toUpperCase();
      const bw = Math.min(760, Math.max(300, badgeText.length * 20 + 90));
      drawRoundedRect(ctx, W / 2 - bw / 2, 545, bw, 64, 32);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
      ctx.stroke();
      ctx.fillStyle = '#6ee7b7';
      ctx.font = '800 26px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(badgeText, W / 2, 587);
    }

    const items = Array.isArray(card.metrics) ? card.metrics.slice(0, 4) : [];
    if (items.length) {
      const cols = items.length === 1 ? 1 : 2;
      const gap = 28;
      const boxW = cols === 1 ? W - 260 : (W - 260 - gap) / 2;
      const boxH = 148;
      const startX = 130;
      const startY = 665;

      items.forEach((m, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = startX + col * (boxW + gap);
        const y = startY + row * (boxH + gap);

        drawRoundedRect(ctx, x, y, boxW, boxH, 24);
        ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 22px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(String(m.label || '').toUpperCase(), x + boxW / 2, y + 52);

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 36px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(String(m.value || '--'), x + boxW / 2, y + 106);
      });
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, H - 250);
    ctx.lineTo(W - 140, H - 250);
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 26px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('Acompanhe sua evolução física com segurança', W / 2, H - 195);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 27px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('composicaocorporal.melhorformateam.com', W / 2, H - 145);

    try {
      const link = document.createElement('a');
      link.download = `${card.filename || 'avaliacao-fisica'}.png`;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch {
      return false;
    }
  }

  // =========================================================================
  // COMPARTILHAMENTO NEUTRO (Público / B2B) vs CAPTAÇÃO DE LEAD (?origem=mf) vs APP (?modo=app)
  // =========================================================================
  async function saveLeadToSupabase(lead) {
    const cfg = getConfig().leadCapture;
    if (!cfg || !cfg.enabled || !cfg.supabaseUrl || !cfg.supabasePublishableKey) {
      return { ok: false, skipped: true };
    }
    const endpoint = `${cfg.supabaseUrl.replace(/\/$/, '')}/rest/v1/${cfg.table || 'calculator_leads'}`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          apikey: cfg.supabasePublishableKey,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify(lead)
      });
      return { ok: res.ok, status: res.status };
    } catch {
      return { ok: false, networkError: true };
    }
  }

  function bindCardDownload(container, card) {
    const dlBtn = container.querySelector('[data-download-card]');
    if (!dlBtn || !card) return;
    dlBtn.addEventListener('click', () => {
      if (downloadResultCard(card)) {
        const orig = dlBtn.innerHTML;
        dlBtn.innerHTML = '<span>✓</span><span>Card baixado!</span>';
        setTimeout(() => { dlBtn.innerHTML = orig; }, 2500);
      }
    });
  }

  function renderLeadCaptureBox(containerId, data) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const cfg = getConfig();
    const lc = cfg.leadCapture || {};
    const siteUrl = cfg.siteUrl || window.location.origin;

    // 1. MODO APP (?modo=app): limpo, sem formulário e sem WhatsApp externo; só Card PNG + print
    if (isAppMode) {
      container.innerHTML = `
        <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="text-center sm:text-left">
            <p class="text-sm font-bold text-slate-900 dark:text-white">Guarde este resultado</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">Baixe o card visual em imagem ou faça um print desta tela para acompanhar sua evolução.</p>
          </div>
          <button type="button" data-download-card
            class="shrink-0 inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 transition">
            <span aria-hidden="true">🖼️</span>
            <span>Baixar Card (PNG)</span>
          </button>
        </div>
      `;
      bindCardDownload(container, data.card);
      return;
    }

    // 2. MODO PÚBLICO NEUTRO (padrão AdSense / compartilhável por outros profissionais sem conflito!)
    if (!isFunnelMode()) {
      const neutralMsg = [
        '📊 Resumo da minha Avaliação Física:',
        '',
        data.summaryText,
        '',
        `🔗 Calculadora gratuita: ${siteUrl}/${data.calculatorSlug}`
      ].join('\n');
      const neutralWaUrl = `https://wa.me/?text=${encodeURIComponent(neutralMsg)}`;

      container.innerHTML = `
        <div class="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-50/60 via-white to-slate-50 dark:from-emerald-950/25 dark:via-slate-900 dark:to-slate-900 p-5 shadow-sm space-y-3.5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                Guarde ou compartilhe seu resultado
              </h3>
              <p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Envie para o seu próprio WhatsApp, para o seu personal/nutricionista, baixe o card pronto ou faça um print desta tela.
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <a href="${escapeHtml(neutralWaUrl)}" target="_blank" rel="noopener noreferrer" data-neutral-wa-share
                class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 shadow-sm transition">
                <span aria-hidden="true">📲</span>
                <span>Enviar no WhatsApp</span>
              </a>
              <button type="button" data-download-card
                class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold px-3.5 py-2.5 transition">
                <span aria-hidden="true">🖼️</span>
                <span>Baixar Card (PNG)</span>
              </button>
            </div>
          </div>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-slate-800 pt-2.5">
            💡 <strong>Dica:</strong> nenhum dado pessoal é enviado para servidores — você escolhe livremente na sua agenda do WhatsApp para quem enviar (você mesmo ou seu profissional).
          </p>
        </div>
      `;
      bindCardDownload(container, data.card);
      return;
    }

    // 3. MODO CAMPANHA / FUNIL PRÓPRIO (?origem=mf): captação de leads no Supabase + WhatsApp
    const profile = getProfile();
    const trainerDigits = normalizeWhatsAppBR(lc.trainerWhatsApp || '');

    container.innerHTML = `
      <div class="rounded-2xl border-2 border-emerald-500/35 bg-gradient-to-br from-emerald-50/80 via-white to-cyan-50/60 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center text-lg shrink-0 shadow-sm" aria-hidden="true">
            📲
          </div>
          <div>
            <span class="inline-block text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded-full">
              Grátis • Instantâneo
            </span>
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-1 leading-snug">
              Receba este resultado no seu WhatsApp
            </h3>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Envie o resumo completo para o seu próprio WhatsApp para guardar e acompanhar sua evolução.
            </p>
          </div>
        </div>

        <form data-lead-form class="space-y-3" novalidate>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">Seu Nome *</label>
              <input type="text" name="leadName" required maxlength="120" autocomplete="name"
                value="${escapeHtml(profile.leadName || '')}"
                placeholder="Ex: Carlos Silva"
                class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>

            <div>
              <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">Seu WhatsApp (com DDD) *</label>
              <input type="tel" name="leadWhatsApp" required inputmode="tel" autocomplete="tel"
                value="${escapeHtml(profile.leadWhatsAppMasked || '')}"
                placeholder="(11) 99999-9999"
                class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
              Seu E-mail <span class="font-normal normal-case text-slate-400">(opcional)</span>
            </label>
            <input type="email" name="leadEmail" maxlength="160" autocomplete="email"
              value="${escapeHtml(profile.leadEmail || '')}"
              placeholder="voce@exemplo.com"
              class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>

          <label class="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none pt-0.5">
            <input type="checkbox" name="leadConsent" required checked
              class="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 shrink-0" />
            <span>Concordo em salvar meu contato para receber o resultado e conteúdos gratuitos da <strong>${escapeHtml(cfg.brandName)}</strong> (LGPD — você pode solicitar exclusão quando quiser).</span>
          </label>

          <div data-lead-error role="alert" class="hidden rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"></div>

          <div class="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button type="submit" data-lead-submit
              class="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 py-3 shadow-sm transition active:scale-[0.99] disabled:opacity-60">
              <span>Enviar para meu WhatsApp →</span>
            </button>

            ${trainerDigits ? `
              <button type="button" data-send-trainer
                class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/50 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs sm:text-sm px-4 py-3 transition">
                <span>👨‍🏫 Enviar p/ Treinador</span>
              </button>
            ` : ''}
          </div>
        </form>

        <div data-lead-success class="hidden rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700/60 p-4 space-y-2.5">
          <p class="text-sm font-bold text-emerald-800 dark:text-emerald-200">✓ Tudo certo! Seu resumo está pronto no WhatsApp.</p>
          <p class="text-xs text-slate-600 dark:text-slate-300">Se o WhatsApp não abriu automaticamente, toque no botão abaixo:</p>
          <div class="flex flex-wrap gap-2">
            <a data-wa-direct-link href="#" target="_blank" rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 transition">
              <span>📲 Abrir no WhatsApp agora</span>
            </a>
            ${trainerDigits ? `
              <a data-wa-trainer-link href="#" target="_blank" rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/50 text-emerald-700 dark:text-emerald-300 font-bold text-xs sm:text-sm px-4 py-2.5 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/40 transition">
                <span>👨‍🏫 Falar com o Treinador</span>
              </a>
            ` : ''}
          </div>
        </div>

        <div class="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <p class="text-xs text-slate-500 dark:text-slate-400">
            💡 Prefere não informar contato? <strong>Faça um print desta tela</strong> ou baixe o card pronto:
          </p>
          <button type="button" data-download-card
            class="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold px-3.5 py-2 transition">
            <span aria-hidden="true">🖼️</span>
            <span>Baixar Card (PNG)</span>
          </button>
        </div>
      </div>
    `;

    const form = container.querySelector('[data-lead-form]');
    const nameInput = form.querySelector('input[name="leadName"]');
    const waInput = form.querySelector('input[name="leadWhatsApp"]');
    const emailInput = form.querySelector('input[name="leadEmail"]');
    const consentInput = form.querySelector('input[name="leadConsent"]');
    const errEl = container.querySelector('[data-lead-error]');
    const submitBtn = container.querySelector('[data-lead-submit]');
    const trainerBtn = container.querySelector('[data-send-trainer]');
    const successEl = container.querySelector('[data-lead-success]');
    const waDirectLink = container.querySelector('[data-wa-direct-link]');
    const waTrainerLink = container.querySelector('[data-wa-trainer-link]');

    waInput.addEventListener('input', () => {
      waInput.value = formatWhatsAppMask(waInput.value);
    });

    bindCardDownload(container, data.card);

    async function handleLeadSubmit(targetMode) {
      errEl.classList.add('hidden');
      errEl.textContent = '';

      const name = nameInput.value.trim();
      const waDigits = normalizeWhatsAppBR(waInput.value);
      const email = emailInput.value.trim();
      const consent = consentInput.checked;

      if (name.length < 2) {
        errEl.textContent = 'Informe seu nome (pelo menos 2 letras).';
        errEl.classList.remove('hidden');
        nameInput.focus();
        return;
      }
      if (!waDigits) {
        errEl.textContent = 'Informe um número de WhatsApp válido com DDD (ex: (11) 99999-9999).';
        errEl.classList.remove('hidden');
        waInput.focus();
        return;
      }
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        errEl.textContent = 'O e-mail informado parece inválido. Corrija ou deixe em branco.';
        errEl.classList.remove('hidden');
        emailInput.focus();
        return;
      }
      if (!consent) {
        errEl.textContent = 'Marque a caixinha de concordância para enviarmos seu resultado.';
        errEl.classList.remove('hidden');
        return;
      }

      saveProfilePatch({
        leadName: name,
        leadWhatsAppMasked: formatWhatsAppMask(waInput.value),
        leadEmail: email || ''
      });

      const firstName = name.split(/\s+/)[0];
      const selfMsg = [
        `Olá, ${firstName}! Segue o resumo da sua Avaliação Física — *${cfg.brandName}*:`,
        '',
        data.summaryText,
        '',
        `🔗 Refazer ou acompanhar evolução: ${siteUrl}/${data.calculatorSlug}`
      ].join('\n');

      const trainerMsg = [
        `Olá! Meu nome é *${name}* e fiz minha Avaliação Física no site da *${cfg.brandName}*:`,
        '',
        data.summaryText,
        '',
        'Gostaria de saber como estruturar meus treinos com base nesse resultado!'
      ].join('\n');

      const selfWaUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(selfMsg)}`;
      const trainerWaUrl = trainerDigits
        ? `https://wa.me/${trainerDigits}?text=${encodeURIComponent(trainerMsg)}`
        : '';

      submitBtn.disabled = true;
      submitBtn.textContent = 'Preparando seu resultado...';

      await saveLeadToSupabase({
        name,
        whatsapp: waDigits,
        email: email || null,
        calculator_slug: data.calculatorSlug,
        primary_metric: String(data.primaryMetric || '').slice(0, 120),
        result_summary: String(data.summaryText || '').slice(0, 2000),
        result_payload: data.payload || {},
        consent_lgpd: true,
        source_url: String(window.location.href).slice(0, 300),
        utm_source: urlParams.get('utm_source') || null,
        utm_medium: urlParams.get('utm_medium') || null,
        utm_campaign: urlParams.get('utm_campaign') || null
      });

      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar novamente para meu WhatsApp →';

      waDirectLink.setAttribute('href', selfWaUrl);
      if (waTrainerLink && trainerWaUrl) {
        waTrainerLink.setAttribute('href', trainerWaUrl);
      }
      successEl.classList.remove('hidden');

      const targetUrl = targetMode === 'trainer' && trainerWaUrl ? trainerWaUrl : selfWaUrl;
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleLeadSubmit('self');
    });

    if (trainerBtn) {
      trainerBtn.addEventListener('click', () => handleLeadSubmit('trainer'));
    }
  }

  // =========================================================================
  // TEMA, MONETIZAÇÃO, NAVEGAÇÃO E FAQ
  // =========================================================================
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
    const funnelActive = isFunnelMode();

    // CTA do app: exibido SOMENTE no modo campanha (?origem=mf).
    // No acesso público neutro (outros profissionais + AdSense) e no ?modo=app, é removido.
    if (appCtaEl) {
      if (!funnelActive) {
        appCtaEl.remove();
      } else {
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
    }

    if (isAppMode) {
      adSlotsEls.forEach(el => el.remove());
      if (toggleAdsBtn) toggleAdsBtn.remove();
      return;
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
      { slug: 'hub', href: buildToolUrl('/'), label: 'Todas', icon: '🧭', active: hubActive },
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
    const subtitle = isFunnelMode() || isAppMode
      ? `Complete sua avaliação física com as ferramentas da ${cfg.brandName}.`
      : 'Complete sua avaliação física com nossas calculadoras gratuitas.';

    container.innerHTML = `
      <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        <div class="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 class="text-base sm:text-lg font-bold">Outras Calculadoras Gratuitas</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(subtitle)}</p>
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
    isFunnelMode,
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
    formatWhatsAppMask,
    normalizeWhatsAppBR,
    downloadResultCard,
    renderLeadCaptureBox,
    initShell
  };
})();
