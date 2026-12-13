(() => {
  'use strict';

  const curLang = () => (document.documentElement.lang === 'ar' ? 'ar' : 'en');
  const esc = s => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  function formatCompact(num) {
    const n = Number(num);
    if (!Number.isFinite(n) || n <= 0) return '—';
    if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
    return n.toLocaleString();
  }

  /* ========================================================================
     1. Synthesized Web Audio Cyber SFX & Focus Hum (Zero External Assets)
     ======================================================================== */
  const CyberAudio = (() => {
    let ctx = null;
    let master = null;
    let padGain = null;
    let enabled = false;
    let padStarted = false;

    function ensure() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.72;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function startPad() {
      const c = ensure();
      if (!c || padStarted) return;
      padStarted = true;
      padGain = c.createGain();
      padGain.gain.setValueAtTime(0.0001, c.currentTime);
      padGain.gain.exponentialRampToValueAtTime(0.04, c.currentTime + 1.2);

      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 280;

      [55, 82.41, 110].forEach((freq, i) => {
        const osc = c.createOscillator();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        const g = c.createGain();
        g.gain.value = i === 0 ? 0.55 : 0.2;
        osc.connect(g);
        g.connect(filter);
        osc.start();
      });

      filter.connect(padGain);
      padGain.connect(master);
    }

    function tone(f1, dur, type = 'sine', vol = 0.08, f2 = null) {
      if (!enabled) return;
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now);
      if (f2) osc.frequency.exponentialRampToValueAtTime(Math.max(25, f2), now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    function toggle(next) {
      enabled = typeof next === 'boolean' ? next : !enabled;
      const btn = document.getElementById('sound-toggle');
      if (btn) {
        btn.classList.toggle('is-on', enabled);
        btn.setAttribute('aria-pressed', String(enabled));
      }
      if (enabled) {
        startPad();
        if (padGain && ctx) {
          padGain.gain.cancelScheduledValues(ctx.currentTime);
          padGain.gain.setTargetAtTime(0.04, ctx.currentTime, 0.25);
        }
        sfx.ping();
        window.GS?.toast(curLang() === 'ar' ? 'تم تشغيل المؤثرات الصوتية 🎧' : 'Cyber Audio ON 🎧');
      } else {
        if (padGain && ctx) {
          padGain.gain.cancelScheduledValues(ctx.currentTime);
          padGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.18);
        }
        window.GS?.toast(curLang() === 'ar' ? 'تم كتم الصوت 🔇' : 'Audio Muted 🔇');
      }
    }

    const sfx = {
      ping() { tone(680, 0.14, 'sine', 0.07, 980); },
      scan() {
        tone(320, 0.15, 'triangle', 0.06, 640);
        setTimeout(() => tone(640, 0.18, 'sine', 0.06, 920), 90);
      },
      alert() {
        tone(300, 0.18, 'sawtooth', 0.05, 190);
        setTimeout(() => tone(240, 0.22, 'sawtooth', 0.05, 150), 140);
      },
      badge() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'triangle', 0.08), i * 75));
      },
      laser() { tone(820, 0.08, 'square', 0.04, 240); },
      boom() { tone(165, 0.2, 'sawtooth', 0.075, 42); },
      powerup() {
        tone(540, 0.12, 'triangle', 0.075, 880);
        setTimeout(() => tone(880, 0.16, 'sine', 0.075, 1280), 70);
      },
    };

    return { get enabled() { return enabled; }, toggle, sfx };
  })();

  document.getElementById('sound-toggle')?.addEventListener('click', () => CyberAudio.toggle());

  /* ========================================================================
     2. Cyber & Dev Explorer Achievements (6 Badges)
     ======================================================================== */
  const BADGE_DEFS = [
    {
      id: 'breach',
      icon: '🔍',
      enTitle: 'Breach Hunter',
      arTitle: 'صائد التسريبات',
      enDesc: 'Scanned an email against live breach logs',
      arDesc: 'فحصت بريداً إلكترونياً في قواعد التسريبات الحية',
    },
    {
      id: 'password',
      icon: '🔐',
      enTitle: 'Crypto Auditor',
      arTitle: 'مدقق التشفير',
      enDesc: 'Audited a password via k-Anonymity or Keygen',
      arDesc: 'فحصت كلمة مرور بـ k-Anonymity أو أنشأت مفتاحاً قوياً',
    },
    {
      id: 'recon',
      icon: '🌐',
      enTitle: 'OSINT Recon',
      arTitle: 'محلل الشبكات',
      enDesc: 'Inspected live DNS / SPF / DMARC security',
      arDesc: 'فحصت أمان النطاق وسجلات DNS/DMARC مباشرة',
    },
    {
      id: 'coder',
      icon: '💻',
      enTitle: 'Code Architect',
      arTitle: 'مهندس الأكواد',
      enDesc: 'Executed code or commands in Code Lab',
      arDesc: 'شغّلت كوداً أو أمراً داخل معمل الكود',
    },
    {
      id: 'ace',
      icon: '🛡️',
      enTitle: 'Firewall Ace',
      arTitle: 'حارس الجدار الناري',
      enDesc: 'Scored 300+ in Firewall Defense',
      arDesc: 'حققت +300 نقطة في لعبة الدفاع السيبراني',
    },
    {
      id: 'cracker',
      icon: '🧠',
      enTitle: 'Cipher Master',
      arTitle: 'خبير فك الشفرات',
      enDesc: 'Cracked a Root PIN in Cipher Breach',
      arDesc: 'فككت شفرة الجذر في لعبة Cipher Breach',
    },
  ];

  const RANKS = [
    { min: 0, en: 'Script Trainee', ar: 'متدرب أمن سيبراني' },
    { min: 2, en: 'Security Analyst', ar: 'محلل أمني' },
    { min: 4, en: 'Red Team Specialist', ar: 'أخصائي اختبار اختراق' },
    { min: 6, en: 'Principal Cyber Architect', ar: 'مهندس أمن سيبراني أول' },
  ];

  const BADGE_STORE = 'gs-cyber-badges-v1';
  const unlocked = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(BADGE_STORE) || '[]');
    if (Array.isArray(saved)) saved.forEach(id => {
      if (BADGE_DEFS.some(b => b.id === id)) unlocked.add(id);
    });
  } catch {}

  const achvPop = document.getElementById('achv-pop');
  const achvQueue = [];
  let achvBusy = false;

  function drainAchv() {
    if (achvBusy || !achvQueue.length || !achvPop) return;
    achvBusy = true;
    const b = achvQueue.shift();
    const ar = curLang() === 'ar';
    const ico = achvPop.querySelector('.achv-icon');
    const sm = achvPop.querySelector('small');
    const st = achvPop.querySelector('strong');
    const sp = achvPop.querySelector('span');
    if (ico) ico.textContent = b.icon;
    if (sm) sm.textContent = ar ? 'تم فتح إنجاز أمني' : 'CYBER BADGE UNLOCKED';
    if (st) st.textContent = ar ? b.arTitle : b.enTitle;
    if (sp) sp.textContent = ar ? b.arDesc : b.enDesc;
    achvPop.classList.add('is-open');
    CyberAudio.sfx.badge();
    setTimeout(() => {
      achvPop.classList.remove('is-open');
      setTimeout(() => { achvBusy = false; drainAchv(); }, 340);
    }, 3200);
  }

  function renderBadges() {
    const ar = curLang() === 'ar';
    const cnt = unlocked.size;
    const total = BADGE_DEFS.length;
    const dockBadge = document.getElementById('badges-count');
    if (dockBadge) dockBadge.textContent = `${cnt}/${total}`;

    const rank = [...RANKS].reverse().find(r => cnt >= r.min) || RANKS[0];
    const mapText = {
      'bp-title': ar ? 'سجل الإنجازات السيبرانية' : 'Cyber & Dev Achievement Log',
      'bp-sub': ar ? 'جرّب أدوات الفحص والألعاب لفتح كل الأوسمة' : 'Test the security scanners, dev lab & arcade games to unlock all badges',
      'bp-rank-kicker': ar ? 'الرتبة الحالية' : 'CLEARANCE RANK',
      'bp-rank-name': ar ? rank.ar : rank.en,
      'bp-rank-sub': ar ? `تم فتح ${cnt} من ${total} أوسمة` : `${cnt} of ${total} badges unlocked`,
      'bp-ring-text': `${cnt}/${total}`,
      'bp-reset': ar ? 'إعادة ضبط' : 'Reset Log',
      'bp-foot-hint': ar ? 'يُحفظ التقدم تلقائياً' : 'Saved locally in browser',
    };
    Object.entries(mapText).forEach(([id, txt]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    });

    const ringBar = document.getElementById('bp-ring-bar');
    if (ringBar) {
      const circ = 163.36;
      ringBar.style.strokeDasharray = `${circ}`;
      ringBar.style.strokeDashoffset = `${circ * (1 - cnt / total)}`;
    }

    const listEl = document.getElementById('bp-list');
    if (listEl) {
      listEl.innerHTML = BADGE_DEFS.map(b => `
        <div class="bp-item${unlocked.has(b.id) ? ' is-unlocked' : ''}">
          <div class="ico" aria-hidden="true">${b.icon}</div>
          <strong>${esc(ar ? b.arTitle : b.enTitle)}</strong>
          <span>${esc(ar ? b.arDesc : b.enDesc)}</span>
        </div>`).join('');
    }
  }

  function unlockBadge(id) {
    const def = BADGE_DEFS.find(b => b.id === id);
    if (!def || unlocked.has(id)) return false;
    unlocked.add(id);
    try { localStorage.setItem(BADGE_STORE, JSON.stringify([...unlocked])); } catch {}
    renderBadges();
    achvQueue.push(def);
    drainAchv();
    return true;
  }

  const bpPanel = document.getElementById('badges-panel');
  const bpBackdrop = document.getElementById('bp-backdrop');
  function setBadgesOpen(open) {
    if (!bpPanel || !bpBackdrop) return;
    bpPanel.classList.toggle('is-open', open);
    bpPanel.setAttribute('aria-hidden', String(!open));
    bpBackdrop.classList.toggle('is-open', open);
    if (open) renderBadges();
  }

  document.getElementById('dock-badges')?.addEventListener('click', () => {
    CyberAudio.sfx.ping();
    setBadgesOpen(true);
  });
  document.getElementById('bp-close')?.addEventListener('click', () => setBadgesOpen(false));
  bpBackdrop?.addEventListener('click', () => setBadgesOpen(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && bpPanel?.classList.contains('is-open')) setBadgesOpen(false);
  });
  document.getElementById('bp-reset')?.addEventListener('click', () => {
    unlocked.clear();
    try { localStorage.removeItem(BADGE_STORE); } catch {}
    renderBadges();
    window.GS?.toast(curLang() === 'ar' ? 'تمت إعادة ضبط الإنجازات' : 'Achievement log reset');
  });

  // Unlock coder badge on Code Lab usage
  document.getElementById('ide-run-btn')?.addEventListener('click', () => unlockBadge('coder'));
  document.querySelectorAll('.ide-chip').forEach(c => c.addEventListener('click', () => unlockBadge('coder')));
  document.getElementById('ide-cmd-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') unlockBadge('coder');
  });

  /* ========================================================================
     3. Cyber Hub Main Tabs (Breach | Password | DNS Recon | Dev/JWT)
     ======================================================================== */
  const hubTabs = Array.from(document.querySelectorAll('[data-cyber-tab]'));
  const hubPanels = Array.from(document.querySelectorAll('.cyber-panel'));

  function switchCyberTab(tabId) {
    if (!tabId) return;
    hubTabs.forEach(btn => {
      const active = btn.getAttribute('data-cyber-tab') === tabId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    hubPanels.forEach(panel => {
      panel.hidden = panel.id !== `panel-${tabId}`;
    });
    CyberAudio.sfx.ping();
  }

  hubTabs.forEach(btn => {
    btn.addEventListener('click', () => switchCyberTab(btn.getAttribute('data-cyber-tab')));
  });

  /* ========================================================================
     4. LIVE EMAIL DATA BREACH SCANNER (XposedOrNot + Google DoH Domain Health)
     ======================================================================== */
  const breachForm = document.getElementById('breach-form');
  const breachEmailInput = document.getElementById('breach-email');
  const breachScanBtn = document.getElementById('breach-scan-btn');
  const breachResultsEl = document.getElementById('breach-results');
  let lastBreachState = null; // { email, analytics, checkData, dnsHealth, error }
  let breachFilterQuery = '';

  async function dohLookup(name, type) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const tid = ctrl ? setTimeout(() => ctrl.abort(), 6000) : null;
    try {
      const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`, ctrl ? { signal: ctrl.signal } : undefined);
      if (tid) clearTimeout(tid);
      if (!r.ok) return null;
      return await r.json();
    } catch {
      if (tid) clearTimeout(tid);
      return null;
    }
  }

  async function inspectEmailDomain(domain) {
    const [mx, txt, dmarc] = await Promise.all([
      dohLookup(domain, 'MX'),
      dohLookup(domain, 'TXT'),
      dohLookup(`_dmarc.${domain}`, 'TXT'),
    ]);
    const hasMx = Boolean(mx?.Answer?.length);
    const spfRecord = (txt?.Answer || []).map(a => a.data || '').find(d => /v=spf1/i.test(d)) || '';
    const dmarcRecord = (dmarc?.Answer || []).map(a => a.data || '').find(d => /v=DMARC1/i.test(d)) || '';
    const dnssec = Boolean(mx?.AD || txt?.AD);
    return { domain, hasMx, spfRecord, dmarcRecord, dnssec };
  }

  function renderBreachResults() {
    if (!breachResultsEl) return;
    const ar = curLang() === 'ar';
    if (!lastBreachState) {
      breachResultsEl.innerHTML = `
        <div class="breach-empty-state">
          <div class="be-icon" aria-hidden="true">🛡️</div>
          <h3>${ar ? 'فحص حقيقي وفوري لتسريبات البريد الإلكتروني' : 'Live Real-Time Email Breach Intelligence'}</h3>
          <p>${ar
            ? 'أدخل أي بريد إلكتروني للتحقق المباشر عبر قاعدة بيانات XposedOrNot + فحص حماية النطاق (SPF / DMARC / MX). الاستعلام يتم مباشرة من متصفحك ولا يتم حفظ أي بريد.'
            : 'Enter any email address to query the live XposedOrNot breach intelligence database plus live domain SPF/DMARC/MX anti-spoofing health. Queries run directly from your browser — zero data is stored.'}</p>
        </div>`;
      return;
    }

    if (lastBreachState.loading) {
      breachResultsEl.innerHTML = `
        <div class="breach-scanning">
          <div class="scan-bar"><span></span></div>
          <p>${ar ? `جارٍ فحص <b>${esc(lastBreachState.email)}</b> في سجلات التسريبات وDNS...` : `Querying live breach databases &amp; DNS records for <b>${esc(lastBreachState.email)}</b>...`}</p>
        </div>`;
      return;
    }

    if (lastBreachState.error) {
      breachResultsEl.innerHTML = `
        <div class="breach-alert is-warn">
          <strong>${ar ? 'تعذر إتمام الفحص حالياً' : 'Scan Temporarily Unavailable'}</strong>
          <p>${esc(lastBreachState.error)}</p>
        </div>`;
      return;
    }

    const { email, analytics, checkData, dnsHealth } = lastBreachState;
    const detailsList = analytics?.ExposedBreaches?.breaches_details || [];
    const fallbackNames = Array.isArray(checkData?.breaches?.[0]) ? checkData.breaches[0] : [];
    const totalCount = detailsList.length || fallbackNames.length;

    const domainStripHtml = dnsHealth ? `
      <div class="domain-health-bar">
        <span class="dh-title">${ar ? `أمان نطاق البريد (${esc(dnsHealth.domain)}):` : `Domain Mail Security (${esc(dnsHealth.domain)}):`}</span>
        <span class="dh-pill ${dnsHealth.hasMx ? 'is-ok' : 'is-bad'}">MX ${dnsHealth.hasMx ? '✓' : '✗'}</span>
        <span class="dh-pill ${dnsHealth.spfRecord ? 'is-ok' : 'is-bad'}">SPF ${dnsHealth.spfRecord ? '✓' : '✗'}</span>
        <span class="dh-pill ${dnsHealth.dmarcRecord ? 'is-ok' : 'is-warn'}">DMARC ${dnsHealth.dmarcRecord ? '✓' : '—'}</span>
        <span class="dh-pill ${dnsHealth.dnssec ? 'is-ok' : 'is-neutral'}">DNSSEC ${dnsHealth.dnssec ? '✓' : '—'}</span>
      </div>` : '';

    if (totalCount === 0) {
      breachResultsEl.innerHTML = `
        <div class="breach-alert is-safe">
          <div class="ba-head">
            <span class="ba-badge is-safe">✓ ${ar ? 'آمن — 0 تسريبات' : 'CLEAR — 0 BREACHES FOUND'}</span>
            <strong>${esc(email)}</strong>
          </div>
          <p>${ar
            ? 'أخبار ممتازة! لم يظهر هذا البريد الإلكتروني في أي من تسريبات البيانات المفهرسة لدى XposedOrNot حتى الآن.'
            : 'Good news! This email address did not appear in any indexed public data breaches on XposedOrNot.'}</p>
          <ul class="safe-tips">
            <li>${ar ? 'فعّل المصادقة الثنائية (2FA) على الحسابات المهمة.' : 'Keep Two-Factor Authentication (2FA) enabled on critical accounts.'}</li>
            <li>${ar ? 'تحقق من قوة كلمة المرور عبر تبويب "فحص كلمات المرور" المجاور.' : 'Verify your password isn’t leaked via the adjacent Password Auditor tab.'}</li>
          </ul>
          ${domainStripHtml}
        </div>`;
      return;
    }

    // Breached state!
    const riskScore = Number(analytics?.BreachMetrics?.risk?.[0]?.risk_score ?? analytics?.BreachMetrics?.risk?.risk_score ?? Math.min(100, totalCount * 12));
    const riskLabel = analytics?.BreachMetrics?.risk?.[0]?.risk_label || analytics?.BreachMetrics?.risk?.risk_label || (riskScore >= 75 ? 'Critical' : riskScore >= 45 ? 'High' : 'Medium');
    const riskCls = riskScore >= 75 ? 'is-crit' : riskScore >= 40 ? 'is-warn' : 'is-mod';

    const pastesCount = Number(analytics?.PastesSummary?.cnt || 0);
    const pwStats = analytics?.BreachMetrics?.passwords_strength?.[0] || {};
    const weakPwCount = Number(pwStats.PlainText || 0) + Number(pwStats.EasyToCrack || 0);

    // Collect exposed data categories
    const xposedCategories = [];
    const dataChildren = analytics?.BreachMetrics?.xposed_data?.[0]?.children || analytics?.BreachMetrics?.xposed_data?.children || [];
    dataChildren.forEach(group => {
      (group.children || []).forEach(item => {
        const cleanName = String(item.name || '').replace(/^data_/, '');
        if (cleanName) xposedCategories.push({ name: cleanName, count: Number(item.value || 1) });
      });
    });
    xposedCategories.sort((a, b) => b.count - a.count);

    // Yearwise bar chart
    const yrRaw = analytics?.BreachMetrics?.yearwise_details?.[0] || analytics?.BreachMetrics?.yearwise_details || {};
    const years = Object.entries(yrRaw)
      .map(([k, v]) => ({ year: k.replace(/^y/, ''), count: Number(v || 0) }))
      .filter(y => Number(y.year) >= 2010)
      .sort((a, b) => Number(a.year) - Number(b.year));
    const maxYr = Math.max(1, ...years.map(y => y.count));

    const yearChartHtml = years.some(y => y.count > 0) ? `
      <div class="breach-timeline-box">
        <div class="bt-head">
          <span>${ar ? 'التوزيع الزمني للتسريبات حسب السنة' : 'Breach Exposure Timeline by Year'}</span>
          <small>${esc(email)}</small>
        </div>
        <div class="bt-bars" aria-label="Breaches by year">
          ${years.map(y => {
            const pct = Math.round((y.count / maxYr) * 100);
            return `<div class="bt-col" title="${y.year}: ${y.count}">
              <div class="bt-track"><i style="height:${y.count ? Math.max(10, pct) : 0}%"></i></div>
              <span>${y.year.slice(2)}</span>
            </div>`;
          }).join('')}
        </div>
      </div>` : '';

    // Filter breaches list
    const q = breachFilterQuery.trim().toLowerCase();
    const listToShow = detailsList.length
      ? detailsList.filter(b => !q || `${b.breach} ${b.domain} ${b.xposed_data} ${b.industry}`.toLowerCase().includes(q))
      : fallbackNames.filter(n => !q || n.toLowerCase().includes(q)).map(n => ({ breach: n, domain: '', xposed_date: '', xposed_data: '', details: '' }));

    const cardsHtml = listToShow.slice(0, 36).map(b => {
      const initial = esc((b.breach || '?').charAt(0).toUpperCase());
      const fields = String(b.xposed_data || '').split(';').map(s => s.trim()).filter(Boolean);
      const pwRisk = String(b.password_risk || 'unknown');
      const pwBadgeCls = /plaintext|easytocrack/i.test(pwRisk) ? 'is-crit' : /strong/i.test(pwRisk) ? 'is-ok' : 'is-neutral';
      return `
        <article class="breach-item">
          <div class="bi-top">
            <div class="bi-id">
              <div class="bi-logo">
                ${b.logo ? `<img src="${esc(b.logo)}" alt="" loading="lazy" onerror="this.remove()" />` : ''}
                <span>${initial}</span>
              </div>
              <div>
                <h4>${esc(b.breach)}</h4>
                <small>${esc(b.domain || (ar ? 'تسريب مفهرس' : 'Indexed Incident'))}${b.xposed_date ? ` · ${esc(b.xposed_date)}` : ''}</small>
              </div>
            </div>
            <div class="bi-badges">
              ${b.xposed_records ? `<span class="mc-chip">${formatCompact(b.xposed_records)} ${ar ? 'سجل' : 'records'}</span>` : ''}
              ${b.password_risk && b.password_risk !== 'unknown' ? `<span class="dh-pill ${pwBadgeCls}">${esc(pwRisk)}</span>` : ''}
            </div>
          </div>
          ${fields.length ? `<div class="bi-fields">${fields.map(f => `<span>${esc(f)}</span>`).join('')}</div>` : ''}
          ${b.details ? `<p class="bi-desc">${esc(b.details)}</p>` : ''}
        </article>`;
    }).join('');

    breachResultsEl.innerHTML = `
      <div class="breach-summary-banner ${riskCls}">
        <div class="bsb-main">
          <div class="bsb-score">
            <strong>${riskScore}</strong>
            <small>/100</small>
          </div>
          <div>
            <span class="ba-badge ${riskCls}">${ar ? `خطورة: ${esc(riskLabel)}` : `RISK: ${esc(riskLabel.toUpperCase())}`}</span>
            <h3>${ar ? `تم العثور على ${totalCount} تسريب مرتبط بـ ${esc(email)}` : `Found ${totalCount} data breach${totalCount > 1 ? 'es' : ''} for ${esc(email)}`}</h3>
          </div>
        </div>
        <div class="bsb-kpis">
          <div class="bsb-kpi"><small>${ar ? 'التسريبات' : 'BREACHES'}</small><strong>${totalCount}</strong></div>
          <div class="bsb-kpi"><small>${ar ? 'كلمات سر ضعيفة' : 'WEAK PWDS'}</small><strong>${weakPwCount}</strong></div>
          <div class="bsb-kpi"><small>${ar ? 'بيانات مسربة' : 'DATA TYPES'}</small><strong>${xposedCategories.length || '—'}</strong></div>
          <div class="bsb-kpi"><small>${ar ? 'ملفات Pastes' : 'PASTES'}</small><strong>${pastesCount}</strong></div>
        </div>
      </div>

      ${domainStripHtml}

      ${xposedCategories.length ? `
        <div class="exposed-types-wrap">
          <span class="et-label">${ar ? 'البيانات التي انكشفت:' : 'Exposed Data Categories:'}</span>
          <div class="et-chips">
            ${xposedCategories.slice(0, 12).map(c => `<span class="et-chip">${esc(c.name)} <b>(${c.count})</b></span>`).join('')}
          </div>
        </div>` : ''}

      ${yearChartHtml}

      <div class="breach-list-toolbar">
        <strong>${ar ? `سجل الحوادث المفصّل (${listToShow.length})` : `Incident Breakdown (${listToShow.length})`}</strong>
        <input type="search" id="breach-filter-input" value="${esc(breachFilterQuery)}" placeholder="${ar ? 'فلترة المواقع أو البيانات...' : 'Filter breached sites or data...'}" aria-label="Filter breach list" />
      </div>

      <div class="breach-list-grid">
        ${cardsHtml || `<div class="mc-error">${ar ? 'لا توجد نتائج مطابقة للفلتر.' : 'No incidents match your filter.'}</div>`}
      </div>
    `;

    document.getElementById('breach-filter-input')?.addEventListener('input', e => {
      breachFilterQuery = e.target.value || '';
      renderBreachResults();
      const el = document.getElementById('breach-filter-input');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  }

  async function runBreachScan(rawEmail) {
    const email = String(rawEmail || '').trim().toLowerCase();
    const ar = curLang() === 'ar';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      window.GS?.toast(ar ? 'من فضلك أدخل بريداً إلكترونياً صحيحاً' : 'Please enter a valid email address');
      breachEmailInput?.focus();
      return;
    }

    if (breachEmailInput) breachEmailInput.value = email;
    breachFilterQuery = '';
    lastBreachState = { loading: true, email };
    renderBreachResults();
    if (breachScanBtn) breachScanBtn.disabled = true;
    CyberAudio.sfx.scan();

    const domain = email.split('@')[1];
    try {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tid = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;

      const [analyticsRes, checkRes, dnsHealth] = await Promise.all([
        fetch(`https://api.xposedornot.com/v1/breach-analytics?email=${encodeURIComponent(email)}`, ctrl ? { signal: ctrl.signal } : undefined).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(`https://api.xposedornot.com/v1/check-email/${encodeURIComponent(email)}`, ctrl ? { signal: ctrl.signal } : undefined).then(r => r.ok ? r.json() : null).catch(() => null),
        inspectEmailDomain(domain),
      ]);
      if (tid) clearTimeout(tid);

      if (!analyticsRes && !checkRes) {
        throw new Error(ar ? 'تعذر الاتصال بخادم XposedOrNot، حاول مرة أخرى بعد لحظة.' : 'Could not reach XposedOrNot API. Please try again in a moment.');
      }

      lastBreachState = { loading: false, email, analytics: analyticsRes, checkData: checkRes, dnsHealth };
      renderBreachResults();

      const count = analyticsRes?.ExposedBreaches?.breaches_details?.length || (Array.isArray(checkRes?.breaches?.[0]) ? checkRes.breaches[0].length : 0);
      if (count > 0) CyberAudio.sfx.alert();
      else CyberAudio.sfx.ping();
      unlockBadge('breach');
    } catch (err) {
      lastBreachState = { loading: false, email, error: err?.message || 'Scan error' };
      renderBreachResults();
      CyberAudio.sfx.alert();
    } finally {
      if (breachScanBtn) breachScanBtn.disabled = false;
    }
  }

  breachForm?.addEventListener('submit', e => {
    e.preventDefault();
    runBreachScan(breachEmailInput?.value);
  });

  document.querySelectorAll('[data-breach-sample]').forEach(btn => {
    btn.addEventListener('click', () => {
      runBreachScan(btn.getAttribute('data-breach-sample'));
    });
  });

  /* ========================================================================
     5. PASSWORD LEAK AUDITOR (HIBP k-Anonymity SHA-1) + KEYGEN
     ======================================================================== */
  const pwdInput = document.getElementById('pwd-audit-input');
  const pwdToggleEye = document.getElementById('pwd-toggle-eye');
  const pwdCheckBtn = document.getElementById('pwd-hibp-btn');
  const pwdGenBtn = document.getElementById('pwd-gen-btn');
  const pwdCopyBtn = document.getElementById('pwd-copy-btn');
  const pwdLenRange = document.getElementById('pwd-len-range');
  const pwdLenVal = document.getElementById('pwd-len-val');
  const pwdMetricsEl = document.getElementById('pwd-metrics');
  const pwdHibpResultEl = document.getElementById('pwd-hibp-result');

  async function sha1Hex(str) {
    const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function analyzeEntropy(pwd) {
    const ar = curLang() === 'ar';
    if (!pwd) return { entropy: 0, label: ar ? 'أدخل كلمة مرور' : 'Enter password', cls: 'is-neutral', crack: '—', pct: 0 };
    let pool = 0;
    if (/[a-z]/.test(pwd)) pool += 26;
    if (/[A-Z]/.test(pwd)) pool += 26;
    if (/[0-9]/.test(pwd)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) pool += 33;
    const entropy = Math.round(pwd.length * Math.log2(Math.max(1, pool)));
    const pct = Math.min(100, Math.round((entropy / 110) * 100));

    let label = ar ? 'ضعيفة جداً' : 'Very Weak';
    let cls = 'is-crit';
    let crack = ar ? 'أقل من ثانية' : '< 1 second';
    if (entropy >= 85) { label = ar ? 'قوية جداً' : 'Fortress'; cls = 'is-ok'; crack = ar ? 'ملايين السنين' : 'Centuries+'; }
    else if (entropy >= 62) { label = ar ? 'قوية' : 'Strong'; cls = 'is-ok'; crack = ar ? 'عدة سنوات' : 'Years'; }
    else if (entropy >= 42) { label = ar ? 'متوسطة' : 'Moderate'; cls = 'is-warn'; crack = ar ? 'ساعات إلى أيام' : 'Hours – Days'; }
    return { entropy, label, cls, crack, pct };
  }

  function renderPwdStrength() {
    if (!pwdMetricsEl) return;
    const ar = curLang() === 'ar';
    const pwd = pwdInput?.value || '';
    const st = analyzeEntropy(pwd);
    pwdMetricsEl.innerHTML = `
      <div class="pwd-meter"><i class="${st.cls}" style="width:${st.pct}%"></i></div>
      <div class="pwd-kpis">
        <span>${ar ? 'القوة:' : 'Strength:'} <b class="${st.cls}">${esc(st.label)}</b></span>
        <span>${ar ? 'الإنتروبيا:' : 'Entropy:'} <b>${st.entropy} bits</b></span>
        <span>${ar ? 'زمن الكسر:' : 'Crack est.:'} <b>${esc(st.crack)}</b></span>
      </div>`;
  }

  async function checkPasswordPwned() {
    const pwd = pwdInput?.value || '';
    const ar = curLang() === 'ar';
    if (!pwd) {
      window.GS?.toast(ar ? 'اكتب كلمة مرور لفحصها' : 'Type a password to check');
      return;
    }
    if (pwdHibpResultEl) {
      pwdHibpResultEl.innerHTML = `<div class="breach-scanning"><div class="scan-bar"><span></span></div><p>${ar ? 'جارٍ التجزئة محلياً بـ SHA-1 وفحص الحزمة...' : 'Hashing locally with SHA-1 &amp; querying k-Anonymity prefix...'}</p></div>`;
    }
    try {
      const hash = await sha1Hex(pwd);
      const prefix = hash.slice(0, 5);
      const suffix = hash.slice(5);
      const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
      if (!res.ok) throw new Error('hibp_http');
      const text = await res.text();
      const match = text.split(/\r?\n/).find(line => line.startsWith(suffix));
      const count = match ? Number(match.split(':')[1] || 0) : 0;

      if (pwdHibpResultEl) {
        if (count > 0) {
          CyberAudio.sfx.alert();
          pwdHibpResultEl.innerHTML = `
            <div class="breach-alert is-crit">
              <strong>⚠️ ${ar ? `مكشوفة! ظهرت ${count.toLocaleString()} مرة في التسريبات الحقيقية` : `COMPROMISED! Seen ${count.toLocaleString()} times in real data breaches`}</strong>
              <p>${ar ? `البادئة المرسلة فقط: ${prefix}***** (كلمة المرور لم تغادر متصفحك أبداً). غيّر هذه الكلمة فوراً.` : `Only SHA-1 prefix "${prefix}*****" left your browser. Never use this password on any account.`}</p>
            </div>`;
        } else {
          CyberAudio.sfx.ping();
          pwdHibpResultEl.innerHTML = `
            <div class="breach-alert is-safe">
              <strong>✓ ${ar ? 'نظيفة! 0 مرات ظهور في قاعدة HaveIBeenPwned' : 'CLEAN! 0 appearances in HaveIBeenPwned corpus'}</strong>
              <p>${ar ? `تم الفحص بخصوصية كاملة عبر بادئة ${prefix}***** فقط دون إرسال كلمة المرور.` : `Verified privately via k-Anonymity prefix "${prefix}*****" — your password stayed 100% local.`}</p>
            </div>`;
        }
      }
      unlockBadge('password');
    } catch {
      if (pwdHibpResultEl) {
        pwdHibpResultEl.innerHTML = `<div class="breach-alert is-warn"><p>${ar ? 'تعذر الاتصال بخدمة HIBP حالياً.' : 'Unable to reach HaveIBeenPwned API right now.'}</p></div>`;
      }
    }
  }

  function generateSecurePassword() {
    const len = Number(pwdLenRange?.value || 20);
    const useUpper = document.getElementById('pwd-opt-upper')?.checked !== false;
    const useNums = document.getElementById('pwd-opt-num')?.checked !== false;
    const useSym = document.getElementById('pwd-opt-sym')?.checked !== false;

    let chars = 'abcdefghijkmnopqrstuvwxyz';
    if (useUpper) chars += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    if (useNums) chars += '23456789';
    if (useSym) chars += '!@#$%^&*-_=+?';

    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    let out = '';
    for (let i = 0; i < len; i++) out += chars[arr[i] % chars.length];

    if (pwdInput) {
      pwdInput.value = out;
      pwdInput.type = 'text';
      if (pwdToggleEye) pwdToggleEye.textContent = curLang() === 'ar' ? 'إخفاء' : 'Hide';
    }
    renderPwdStrength();
    CyberAudio.sfx.ping();
    unlockBadge('password');
  }

  pwdInput?.addEventListener('input', renderPwdStrength);
  pwdCheckBtn?.addEventListener('click', checkPasswordPwned);
  pwdGenBtn?.addEventListener('click', generateSecurePassword);
  pwdCopyBtn?.addEventListener('click', () => {
    const val = pwdInput?.value;
    if (!val) return;
    navigator.clipboard?.writeText(val).catch(() => {});
    window.GS?.toast(curLang() === 'ar' ? 'تم نسخ كلمة المرور!' : 'Password copied!');
  });
  pwdToggleEye?.addEventListener('click', () => {
    if (!pwdInput) return;
    const isPwd = pwdInput.type === 'password';
    pwdInput.type = isPwd ? 'text' : 'password';
    pwdToggleEye.textContent = isPwd ? (curLang() === 'ar' ? 'إخفاء' : 'Hide') : (curLang() === 'ar' ? 'إظهار' : 'Show');
  });
  pwdLenRange?.addEventListener('input', () => {
    if (pwdLenVal) pwdLenVal.textContent = pwdLenRange.value;
  });
  renderPwdStrength();

  /* ========================================================================
     6. DOMAIN OSINT & DNS SECURITY SCANNER (Google DoH)
     ======================================================================== */
  const dnsForm = document.getElementById('dns-form');
  const dnsInput = document.getElementById('dns-domain-input');
  const dnsResultsEl = document.getElementById('dns-results');
  let lastDnsState = null;

  function renderDnsResults() {
    if (!dnsResultsEl) return;
    const ar = curLang() === 'ar';
    if (!lastDnsState) {
      dnsResultsEl.innerHTML = `<div class="breach-empty-state"><p>${ar ? 'أدخل أي نطاق (مثال: github.com أو google.com) لفحص سجلات A / AAAA / MX / SPF / DMARC / DNSSEC.' : 'Enter any domain (e.g. github.com, google.com) to inspect live A, AAAA, MX, SPF, DMARC, NS &amp; DNSSEC security posture.'}</p></div>`;
      return;
    }
    if (lastDnsState.loading) {
      dnsResultsEl.innerHTML = `<div class="breach-scanning"><div class="scan-bar"><span></span></div><p>${ar ? `جارٍ فحص DNS لنطاق ${esc(lastDnsState.domain)}...` : `Querying global DoH resolvers for ${esc(lastDnsState.domain)}...`}</p></div>`;
      return;
    }

    const { domain, a, aaaa, mx, txt, dmarc, ns } = lastDnsState;
    const aRecs = (a?.Answer || []).filter(r => r.type === 1).map(r => r.data);
    const aaaaRecs = (aaaa?.Answer || []).filter(r => r.type === 28).map(r => r.data);
    const mxRecs = (mx?.Answer || []).filter(r => r.type === 15).map(r => r.data);
    const nsRecs = (ns?.Answer || []).filter(r => r.type === 2).map(r => r.data);
    const txtRecs = (txt?.Answer || []).map(r => r.data);
    const spf = txtRecs.find(t => /v=spf1/i.test(t)) || '';
    const dmarcTxt = (dmarc?.Answer || []).map(r => r.data).find(t => /v=DMARC1/i.test(t)) || '';
    const dnssec = Boolean(a?.AD || mx?.AD);

    let score = 40;
    if (aRecs.length) score += 10;
    if (aaaaRecs.length) score += 10;
    if (spf) score += 15;
    if (dmarcTxt) score += 15;
    if (dnssec) score += 10;
    const grade = score >= 95 ? 'A+' : score >= 80 ? 'A' : score >= 65 ? 'B' : 'C';

    const row = (label, items) => `
      <div class="dns-row">
        <span class="dns-type">${label}</span>
        <div class="dns-vals">${items.length ? items.map(v => `<code>${esc(v)}</code>`).join('') : `<em>${ar ? 'غير مضبوط' : 'None found'}</em>`}</div>
      </div>`;

    dnsResultsEl.innerHTML = `
      <div class="dns-score-head">
        <div>
          <small>${ar ? 'تقرير النطاق المباشر' : 'LIVE DNS RECON'}</small>
          <h3>${esc(domain)}</h3>
        </div>
        <div class="dns-grade ${score >= 80 ? 'is-ok' : 'is-warn'}">${grade}<span>${score}/100</span></div>
      </div>
      <div class="domain-health-bar">
        <span class="dh-pill ${spf ? 'is-ok' : 'is-bad'}">SPF ${spf ? '✓' : '✗'}</span>
        <span class="dh-pill ${dmarcTxt ? 'is-ok' : 'is-warn'}">DMARC ${dmarcTxt ? '✓' : '—'}</span>
        <span class="dh-pill ${dnssec ? 'is-ok' : 'is-neutral'}">DNSSEC ${dnssec ? '✓' : '—'}</span>
        <span class="dh-pill ${aaaaRecs.length ? 'is-ok' : 'is-neutral'}">IPv6 ${aaaaRecs.length ? '✓' : '—'}</span>
      </div>
      <div class="dns-table">
        ${row('A (IPv4)', aRecs)}
        ${row('AAAA (IPv6)', aaaaRecs)}
        ${row('MX', mxRecs)}
        ${row('SPF', spf ? [spf] : [])}
        ${row('DMARC', dmarcTxt ? [dmarcTxt] : [])}
        ${row('NS', nsRecs)}
      </div>`;
  }

  async function runDnsRecon(raw) {
    const clean = String(raw || '').trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
    const ar = curLang() === 'ar';
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(clean)) {
      window.GS?.toast(ar ? 'أدخل اسم نطاق صحيحاً مثل github.com' : 'Enter a valid domain like github.com');
      return;
    }
    if (dnsInput) dnsInput.value = clean;
    lastDnsState = { loading: true, domain: clean };
    renderDnsResults();
    CyberAudio.sfx.scan();

    const [a, aaaa, mx, txt, dmarc, ns] = await Promise.all([
      dohLookup(clean, 'A'),
      dohLookup(clean, 'AAAA'),
      dohLookup(clean, 'MX'),
      dohLookup(clean, 'TXT'),
      dohLookup(`_dmarc.${clean}`, 'TXT'),
      dohLookup(clean, 'NS'),
    ]);
    lastDnsState = { loading: false, domain: clean, a, aaaa, mx, txt, dmarc, ns };
    renderDnsResults();
    CyberAudio.sfx.ping();
    unlockBadge('recon');
  }

  dnsForm?.addEventListener('submit', e => {
    e.preventDefault();
    runDnsRecon(dnsInput?.value);
  });
  document.querySelectorAll('[data-dns-sample]').forEach(btn => {
    btn.addEventListener('click', () => runDnsRecon(btn.getAttribute('data-dns-sample')));
  });
  renderDnsResults();

  /* ========================================================================
     7. JWT DECODER + REAL SHA-256 / SHA-512 / BASE64 WORKBENCH
     ======================================================================== */
  const jwtInput = document.getElementById('jwt-input');
  const jwtOut = document.getElementById('jwt-output');
  const hashInput = document.getElementById('hash-input');
  const hashOut = document.getElementById('hash-output');

  function b64UrlDecode(str) {
    const pad = '='.repeat((4 - (str.length % 4)) % 4);
    const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function decodeJwt() {
    if (!jwtOut) return;
    const ar = curLang() === 'ar';
    const raw = (jwtInput?.value || '').trim();
    if (!raw) {
      jwtOut.innerHTML = `<div class="mc-sub">${ar ? 'الصق رمز JWT لفك تشفير Header و Payload وفحص الصلاحية فوراً.' : 'Paste any JWT token above to inspect Header, Payload &amp; Expiration claims.'}</div>`;
      return;
    }
    const parts = raw.split('.');
    if (parts.length < 2) {
      jwtOut.innerHTML = `<div class="breach-alert is-warn"><p>${ar ? 'تنسيق JWT غير صالح (يجب أن يحتوي على أجزاء مفصولة بنقطة).' : 'Invalid JWT structure (must contain dot-separated segments).'}</p></div>`;
      return;
    }
    try {
      const header = JSON.parse(b64UrlDecode(parts[0]));
      const payload = JSON.parse(b64UrlDecode(parts[1]));
      let expBadge = '';
      if (payload.exp) {
        const expMs = Number(payload.exp) * 1000;
        const expired = Date.now() > expMs;
        expBadge = `<span class="dh-pill ${expired ? 'is-crit' : 'is-ok'}">${expired ? (ar ? 'منتهي الصلاحية' : 'EXPIRED') : (ar ? 'ساري' : 'VALID')} · ${new Date(expMs).toLocaleString()}</span>`;
      }
      jwtOut.innerHTML = `
        ${expBadge ? `<div style="margin-bottom:8px;">${expBadge}</div>` : ''}
        <div class="jwt-grid">
          <div class="jwt-box"><small>HEADER</small><pre>${esc(JSON.stringify(header, null, 2))}</pre></div>
          <div class="jwt-box"><small>PAYLOAD</small><pre>${esc(JSON.stringify(payload, null, 2))}</pre></div>
        </div>`;
    } catch {
      jwtOut.innerHTML = `<div class="breach-alert is-warn"><p>${ar ? 'تعذر فك تشفير Base64URL للرمز.' : 'Could not decode Base64URL JSON segments.'}</p></div>`;
    }
  }

  document.getElementById('jwt-sample-btn')?.addEventListener('click', () => {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).replace(/=/g, '');
    const payload = btoa(JSON.stringify({
      sub: 'usr_gerges_01',
      role: 'PRINCIPAL_ENGINEER',
      rbac_rules: 84,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400,
    })).replace(/=/g, '');
    if (jwtInput) jwtInput.value = `${header}.${payload}.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c`;
    decodeJwt();
  });
  jwtInput?.addEventListener('input', decodeJwt);
  decodeJwt();

  async function updateCryptoHashes() {
    if (!hashOut) return;
    const text = hashInput?.value || '';
    const enc = new TextEncoder().encode(text);
    const toHex = buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    const [sha256, sha512] = await Promise.all([
      crypto.subtle.digest('SHA-256', enc).then(toHex),
      crypto.subtle.digest('SHA-512', enc).then(toHex),
    ]);
    let b64 = '';
    try {
      const bin = Array.from(enc, b => String.fromCharCode(b)).join('');
      b64 = btoa(bin);
    } catch {}
    hashOut.innerHTML = `
      <div class="hash-row"><span>SHA-256</span><code>${esc(sha256)}</code></div>
      <div class="hash-row"><span>SHA-512</span><code>${esc(sha512)}</code></div>
      <div class="hash-row"><span>Base64</span><code>${esc(b64 || '—')}</code></div>`;
  }
  hashInput?.addEventListener('input', updateCryptoHashes);
  updateCryptoHashes();

  /* ========================================================================
     8. Bilingual Static Text Sync + Global window.Cyber Bridge
     ======================================================================== */
  const HUB_TEXT = {
    en: {
      eyebrow: 'Security Lab & Interactive Arcade',
      title: 'Live Breach Scanner, Hacker Tools & Cyber Games',
      desc: 'Search any email for real data breaches, verify leaked passwords privately via k-Anonymity, inspect live DNS security, or play 2 built-in games.',
      tabBreach: '🔍 Email Breach Scanner',
      tabPwd: '🔐 Password Leak & Keygen',
      tabDns: '🌐 Domain DNS Recon',
      tabDev: '⚡ JWT & Crypto Lab',
      breachPh: 'Enter email to scan (e.g. name@gmail.com)...',
      breachBtn: 'Scan Breaches',
      breachDemo: 'Try Sample Breached Email',
      pwdPh: 'Type or generate a password...',
      pwdCheck: 'Check HIBP Leaks',
      pwdGen: 'Generate Key',
      pwdCopy: 'Copy',
      pwdLen: 'Length:',
      dnsPh: 'Enter domain (e.g. github.com)...',
      dnsBtn: 'Scan DNS',
      jwtSample: 'Load Sample JWT',
      jwtPh: 'Paste a JWT token (eyJ...)...',
      hashPh: 'Type text to hash (SHA-256 / SHA-512 / Base64)...',
      arcadeEyebrow: 'Interactive Cyber Arcade',
      arcadeTitle: '2 Playable Games — Challenge Your Reflex & Logic',
      arcadeDesc: 'Switch between Firewall Defense (60 FPS Cyber Shooter) and Cipher Breach (Root PIN Cracker). Beat your high score and unlock Cyber Badges!',
      gameTabShooter: '🛡️ Firewall Defense (Action)',
      gameTabCipher: '🧠 Cipher Breach (Hacker Puzzle)',
      gameBestLbl: 'SHOOTER BEST:',
      gameStreakLbl: 'CIPHER STREAK:',
      gameFullscreen: '⛶ Fullscreen',
    },
    ar: {
      eyebrow: 'مختبر الأمن السيبراني والألعاب التفاعلية',
      title: 'فاحص تسريبات البريد، أدوات الهاك والبرمجة، وألعاب التحدي',
      desc: 'ابحث بأي إيميل عن التسريبات الحقيقية بدقة فورية، افحص كلمات المرور بخصوصية كاملة، حلّل أمان الدومين وJWT، واستمتع بلعبتين تفاعليتين داخل الموقع.',
      tabBreach: '🔍 فحص تسريبات الإيميل',
      tabPwd: '🔐 فحص الباسورد وتوليده',
      tabDns: '🌐 فحص أمان النطاق DNS',
      tabDev: '⚡ فك JWT والتشفير',
      breachPh: 'اكتب الإيميل للفحص (مثال: name@gmail.com)...',
      breachBtn: 'فحص التسريبات',
      breachDemo: 'جرّب مثال حقيقي مسرب',
      pwdPh: 'اكتب كلمة مرور أو ولّد مفتاحاً قوياً...',
      pwdCheck: 'فحص التسريبات (HIBP)',
      pwdGen: 'توليد كلمة سر',
      pwdCopy: 'نسخ',
      pwdLen: 'الطول:',
      dnsPh: 'اكتب الدومين (مثال: github.com)...',
      dnsBtn: 'فحص DNS',
      jwtSample: 'تحميل JWT تجريبي',
      jwtPh: 'الصق رمز JWT هنا (eyJ...)...',
      hashPh: 'اكتب نصاً لحساب SHA-256 / SHA-512 / Base64 فوراً...',
      arcadeEyebrow: 'صالة الألعاب السيبرانية',
      arcadeTitle: 'لعبتان تفاعليتان — اختبر سرعة رد فعلك وذكاءك البرمجي',
      arcadeDesc: 'بدّل بين لعبة الدفاع السيبراني Firewall Defense (أكشن 60fps) ولعبة فك الشفرة Cipher Breach. حقق أعلى سكور وافتح أوسمة الهاكر!',
      gameTabShooter: '🛡️ الدفاع السيبراني (أكشن)',
      gameTabCipher: '🧠 كسر الشفرة (ألغاز هاكر)',
      gameBestLbl: 'أعلى سكور:',
      gameStreakLbl: 'سلسلة الفوز:',
      gameFullscreen: '⛶ ملء الشاشة',
    },
  };

  function refreshCyberLang() {
    const ar = curLang() === 'ar';
    const t = HUB_TEXT[ar ? 'ar' : 'en'];
    document.querySelectorAll('[data-cyber-i18n]').forEach(el => {
      const k = el.getAttribute('data-cyber-i18n');
      if (k && t[k]) el.textContent = t[k];
    });
    document.querySelectorAll('[data-cyber-ph]').forEach(el => {
      const k = el.getAttribute('data-cyber-ph');
      if (k && t[k]) el.setAttribute('placeholder', t[k]);
    });
    if (pwdToggleEye && pwdInput) {
      pwdToggleEye.textContent = pwdInput.type === 'password' ? (ar ? 'إظهار' : 'Show') : (ar ? 'إخفاء' : 'Hide');
    }
    renderBreachResults();
    renderPwdStrength();
    renderDnsResults();
    decodeJwt();
    renderBadges();
    window.CyberArcade?.refreshLang?.();
  }

  new MutationObserver(refreshCyberLang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  refreshCyberLang();

  window.Cyber = {
    audio: CyberAudio,
    sfx: CyberAudio.sfx,
    unlock: unlockBadge,
    switchTab: switchCyberTab,
    scanEmail: runBreachScan,

    terminal(cmd, lang) {
      const ar = lang === 'ar';
      if (cmd.startsWith('breach ') || cmd.startsWith('scan ')) {
        const email = cmd.split(/\s+/)[1] || '';
        document.getElementById('cyber-hub')?.scrollIntoView({ behavior: 'smooth' });
        switchCyberTab('breach');
        runBreachScan(email);
        return [`<span class="ide-log-ok">🔍</span> ${ar ? `جارٍ فحص تسريبات: ${esc(email)}` : `Scanning live breach logs for ${esc(email)}...`}`];
      }
      if (cmd === 'breach' || cmd === 'scan') {
        document.getElementById('cyber-hub')?.scrollIntoView({ behavior: 'smooth' });
        switchCyberTab('breach');
        return [`<span class="ide-log-gold">→</span> ${ar ? 'تم فتح فاحص التسريبات! اكتب: breach email@domain.com' : 'Opened Breach Scanner! Tip: type "breach email@domain.com"'}`];
      }
      if (cmd === 'pass' || cmd === 'password' || cmd === 'keygen') {
        document.getElementById('cyber-hub')?.scrollIntoView({ behavior: 'smooth' });
        switchCyberTab('pwd');
        generateSecurePassword();
        return [`<span class="ide-log-ok">🔐</span> ${ar ? 'تم توليد كلمة مرور مشفرة في المختبر!' : 'Generated CSPRNG key in Password Auditor!'}`];
      }
      if (cmd === 'dns' || cmd === 'recon') {
        document.getElementById('cyber-hub')?.scrollIntoView({ behavior: 'smooth' });
        switchCyberTab('dns');
        runDnsRecon('github.com');
        return [`<span class="ide-log-cyan">🌐</span> ${ar ? 'تم فتح محلل DNS المباشر.' : 'Running live DNS recon on github.com...'}`];
      }
      if (cmd === 'jwt' || cmd === 'hash') {
        document.getElementById('cyber-hub')?.scrollIntoView({ behavior: 'smooth' });
        switchCyberTab('dev');
        return [`<span class="ide-log-cyan">⚡</span> ${ar ? 'تم فتح مفكك JWT ومولد الهاشات.' : 'Opened JWT & Crypto Hash Lab.'}`];
      }
      if (cmd === 'game' || cmd === 'play' || cmd === 'firewall') {
        document.getElementById('cyber-arcade')?.scrollIntoView({ behavior: 'smooth' });
        window.CyberArcade?.selectMode?.('shooter');
        return [`<span class="ide-log-ok">🛡️</span> ${ar ? 'الانتقال إلى لعبة Firewall Defense!' : 'Opening Firewall Defense Arcade!'}`];
      }
      if (cmd === 'cipher' || cmd === 'crack') {
        document.getElementById('cyber-arcade')?.scrollIntoView({ behavior: 'smooth' });
        window.CyberArcade?.selectMode?.('cipher');
        return [`<span class="ide-log-ok">🧠</span> ${ar ? 'الانتقال إلى تحدي كسر الشفرة Cipher Breach!' : 'Opening Cipher Breach Hacker Puzzle!'}`];
      }
      if (cmd === 'badges' || cmd === 'log') {
        setBadgesOpen(true);
        return [`<span class="ide-log-ok">🏅</span> ${ar ? `الإنجازات: ${unlocked.size}/${BADGE_DEFS.length}` : `Cyber Rank: ${unlocked.size}/${BADGE_DEFS.length} badges unlocked.`}`];
      }
      if (cmd === 'sound' || cmd === 'audio') {
        CyberAudio.toggle();
        return [`<span class="ide-log-cyan">🎧</span> ${CyberAudio.enabled ? 'Audio ON' : 'Audio OFF'}`];
      }
      return null;
    },

    commands(ar) {
      return [
        { label: ar ? 'فحص تسريبات الإيميل (Data Breach Scanner) 🔍' : 'Open Email Data Breach Scanner 🔍', hint: '#cyber-hub', run: () => { location.hash = '#cyber-hub'; switchCyberTab('breach'); } },
        { label: ar ? 'فحص وتوليد كلمة سر آمنة (HIBP) 🔐' : 'Password Leak Check & Keygen 🔐', hint: '#cyber-hub', run: () => { location.hash = '#cyber-hub'; switchCyberTab('pwd'); } },
        { label: ar ? 'فحص أمان الدومين (DNS / SPF / DMARC) 🌐' : 'Domain DNS & DMARC Security Recon 🌐', hint: '#cyber-hub', run: () => { location.hash = '#cyber-hub'; switchCyberTab('dns'); } },
        { label: ar ? 'لعب الدفاع السيبراني: Firewall Defense 🛡️' : 'Play Game: Firewall Defense (Action) 🛡️', hint: 'GAME', run: () => { location.hash = '#cyber-arcade'; window.CyberArcade?.selectMode?.('shooter'); } },
        { label: ar ? 'لعب كسر الشفرة: Cipher Breach 🧠' : 'Play Game: Cipher Breach (Puzzle) 🧠', hint: 'PUZZLE', run: () => { location.hash = '#cyber-arcade'; window.CyberArcade?.selectMode?.('cipher'); } },
        { label: ar ? 'سجل الإنجازات السيبرانية 🏅' : 'Open Cyber Achievements Log 🏅', hint: `${unlocked.size}/${BADGE_DEFS.length}`, run: () => setBadgesOpen(true) },
        { label: ar ? 'تشغيل / كتم الصوت التفاعلي 🎧' : 'Toggle Cyber Audio SFX 🎧', hint: 'AUDIO', run: () => CyberAudio.toggle() },
      ];
    },
  };
})();
