/* ==========================================================================
   Self-Playing Interactive 3D Architecture & Global Cyber Showreel
   2,000 Additive 3D Particles · 5 Morphing Sculptures (Cairo Globe, Code Helix,
   ACID Torus Reactor, 3-Tier App Stack, Geodesic Cyber Dome)
   Instant 0ms Auto-Play · 360° Drag Orbit · Live Cyber Attack & Surge Toys
   100% Muted by Default · Full Bilingual EN/AR (RTL/LTR)
   ========================================================================== */
(function () {
  'use strict';

  var section = document.getElementById('scroll-world');
  var canvas = document.getElementById('sw-canvas');
  if (!section || !canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var dom = {
    liveLabel: document.getElementById('sw-live-label'),
    playBtn: document.getElementById('sw-play-btn'),
    audioBtn: document.getElementById('sw-audio-btn'),
    skipBtn: document.getElementById('sw-skip-btn'),
    chapterBadge: document.getElementById('sw-chapter-badge'),
    headline: document.getElementById('sw-headline'),
    summary: document.getElementById('sw-summary'),
    attackBtn: document.getElementById('sw-attack-btn'),
    surgeBtn: document.getElementById('sw-surge-btn'),
    hireCta: document.getElementById('sw-hire-cta'),
    teleTitle: document.getElementById('sw-tele-title'),
    teleMode: document.getElementById('sw-tele-mode'),
    lblRps: document.getElementById('sw-lbl-rps'),
    valRps: document.getElementById('sw-val-rps'),
    lblLat: document.getElementById('sw-lbl-lat'),
    valLat: document.getElementById('sw-val-lat'),
    lblSec: document.getElementById('sw-lbl-sec'),
    valSec: document.getElementById('sw-val-sec'),
    teleLogs: document.getElementById('sw-tele-logs'),
    storyRail: document.getElementById('sw-story-rail')
  };

  var STAGES = [
    {
      accent: '#38bdf8',
      tabEn: '01 GLOBAL EDGE',
      tabAr: '01 شبكة عالمية',
      badgeEn: '01 / 05 · CAIRO TO GLOBAL EDGE',
      badgeAr: '01 / 05 · من القاهرة إلى العالم',
      titleEn: ['From Raw Code', 'To Global Production.'],
      titleAr: ['من أول سطر كود', 'لإنتاج عالمي حي.'],
      descEn: 'High-speed Next.js, TypeScript, and PostgreSQL platforms engineered in Cairo and serving global users with sub-millisecond precision.',
      descAr: 'منصات Next.js و TypeScript و PostgreSQL مبنية في القاهرة وتخدم المستخدمين عالمياً بسرعة واستقرار فائق.',
      logEn: '[EDGE] Cairo -> Frankfurt & NYC fiber routes active (99.98% SLA)',
      logAr: '[شبكة] مسارات القاهرة -> أوروبا وأمريكا والخليج متصلة (99.98%)'
    },
    {
      accent: '#a78bfa',
      tabEn: '02 CODE HELIX',
      tabAr: '02 هندسة الكود',
      badgeEn: '02 / 05 · STRICT TYPESCRIPT ARCHITECTURE',
      badgeAr: '02 / 05 · معمارية برمجية صارمة',
      titleEn: ['Clean Contracts.', 'Zero Ambiguity.'],
      titleAr: ['كود نظيف.', 'بدون أي عشوائية.'],
      descEn: 'End-to-end type safety with TypeScript 5.8, Zod validation schemas, and modular domain boundaries built to stay maintainable.',
      descAr: 'أمان كامل للأنواع عبر TypeScript 5.8 و Zod مع تقسيم معماري منظم يضمن سهولة التوسع والصيانة.',
      logEn: '[AST] Type-checked 94 API endpoints & Zod contracts · 0 errors',
      logAr: '[بناء] فحص 94 نقطة API وعقود البيانات بنجاح · صفر أخطاء'
    },
    {
      accent: '#f59e0b',
      tabEn: '03 ACID REACTOR',
      tabAr: '03 محرك البيانات',
      badgeEn: '03 / 05 · POSTGRESQL & REDIS CORE',
      badgeAr: '03 / 05 · نواة PostgreSQL و Redis',
      titleEn: ['Atomic Ledgers.', 'Built For Load.'],
      titleAr: ['معاملات ذرية.', 'ثبات تحت الضغط.'],
      descEn: 'Double-entry financial engines and multi-branch inventory transactions locked inside serializable PostgreSQL schemas.',
      descAr: 'محركات مالية مزدوجة القيد ومخازن متعددة الفروع محمية داخل معاملات PostgreSQL الذرية بدون تعارض.',
      logEn: '[ACID] Committed batch #8492 · DR == CR verified in 0.4ms',
      logAr: '[قاعدة البيانات] تأكيد دفعة المعاملات #8492 · توازن محاسبي في 0.4ms'
    },
    {
      accent: '#34d399',
      tabEn: '04 APP STACK',
      tabAr: '04 طبقات النظام',
      badgeEn: '04 / 05 · FULL-STACK BILINGUAL ERP & POS',
      badgeAr: '04 / 05 · أنظمة ERP وواجهات ثنائية اللغة',
      titleEn: ['Database To UI.', 'Synced Live.'],
      titleAr: ['من الداتابيز للواجهة.', 'تناغم لحظي.'],
      descEn: 'Three synchronized layers — PostgreSQL storage, hardened REST APIs, and responsive React 19 interfaces in Arabic RTL & English LTR.',
      descAr: 'ثلاث طبقات متزامنة — قواعد PostgreSQL، واجهات API محمية، وتجربة مستخدم React 19 بالعربية والإنجليزية.',
      logEn: '[UI] Hydrated RTL/LTR POS workspace across 12 live branches',
      logAr: '[واجهات] مزامنة لوحة نقاط البيع عربي/إنجليزي عبر 12 فرعاً'
    },
    {
      accent: '#f43f5e',
      tabEn: '05 CYBER DOME',
      tabAr: '05 الدرع الأمني',
      badgeEn: '05 / 05 · ZERO-TRUST SECURITY & QA',
      badgeAr: '05 / 05 · حماية سيبرانية واختبار آلي',
      titleEn: ['Hardened Shield.', 'Tested Under Fire.'],
      titleAr: ['درع سيبراني.', 'مُختبر ضد الاختراق.'],
      descEn: 'Role-based access control, JWT rotation, rate limiting, and 148 automated Playwright E2E checks blocking exploits before deploy.',
      descAr: 'صلاحيات RBAC دقيقة، حماية من الهجمات، و148 اختبار Playwright آلي يصد الثغرات قبل الوصول للإنتاج.',
      logEn: '[WAF] Zero-Trust shield active · 148/148 Playwright suite green',
      logAr: '[حماية] تفعيل درع Zero-Trust · نجاح 148/148 اختبار آلي'
    }
  ];

  var STAGE_DURATION = 5.8; // seconds per auto-playing chapter
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PARTICLE_COUNT = window.innerWidth < 760 ? 1150 : 1900;

  var width = 0;
  var height = 0;
  var dpr = 1;
  var isVisible = true;

  var autoPlay = !reducedMotion;
  var stageIndex = 0;
  var stageTimer = 0;
  var clock = 0;
  var lastTick = performance.now();

  // Interactive 3D camera rotation (pre-aimed straight at Cairo on Globe!)
  var rotY = -0.56;
  var rotX = 0.24;
  var velY = 0;
  var velX = 0;
  var dragging = false;
  var lastDragX = 0;
  var lastDragY = 0;
  var hoverX = -9999;
  var hoverY = -9999;

  // Interactive Stress-Test State
  var surgeTimer = 0;
  var shakeMag = 0;
  var blockedCount = 1492;
  var baseRps = 14280;
  var missiles = [];
  var explosions = [];
  var logItems = [];

  // Optional Web Audio (100% OFF by default — never auto-starts!)
  var sound = {
    enabled: false,
    ctx: null,
    master: null,
    osc1: null,
    osc2: null,
    filter: null
  };

  function isAr() {
    return document.documentElement.lang === 'ar';
  }

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // Pre-render glowing bokeh sprites once for ultra-fast 60 FPS additive drawing
  var SPRITES = {};
  function makeSprite(r, g, b) {
    var sc = document.createElement('canvas');
    sc.width = 32;
    sc.height = 32;
    var sctx = sc.getContext('2d');
    var grad = sctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(' + r + ',' + g + ',' + b + ', 0.88)');
    grad.addColorStop(0.65, 'rgba(' + r + ',' + g + ',' + b + ', 0.22)');
    grad.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ', 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 32, 32);
    return sc;
  }
  SPRITES.cyan = makeSprite(56, 189, 248);
  SPRITES.gold = makeSprite(250, 204, 21);
  SPRITES.emerald = makeSprite(52, 211, 153);
  SPRITES.violet = makeSprite(167, 139, 250);
  SPRITES.crimson = makeSprite(244, 63, 94);
  SPRITES.ocean = makeSprite(30, 64, 175);

  // Simplified recognizable continent landmass check (lat in deg -90..90, lon in deg -180..180)
  function isContinent(lat, lon) {
    // Africa & Egypt
    if (lat > -35 && lat < 37 && lon > -17 && lon < 51) {
      if (lat > 5 || lon > 8) return true;
    }
    // Europe
    if (lat >= 36 && lat < 71 && lon > -10 && lon < 60) return true;
    // Middle East & Arabian Peninsula
    if (lat > 12 && lat < 42 && lon >= 34 && lon < 63) return true;
    // Asia & India & Japan
    if (lat > 8 && lat < 73 && lon >= 60 && lon < 145) return true;
    if (lat > -10 && lat <= 22 && lon > 95 && lon < 142) return true;
    // Australia
    if (lat > -40 && lat < -11 && lon > 113 && lon < 154) return true;
    // North America
    if (lat > 15 && lat < 72 && lon > -165 && lon < -53) {
      if (lat > 28 || (lon > -118 && lon < -77)) return true;
    }
    // South America
    if (lat > -55 && lat <= 13 && lon > -82 && lon < -34) return true;
    return false;
  }

  function latLonToXYZ(latDeg, lonDeg, radius) {
    var lat = (latDeg * Math.PI) / 180;
    var lon = (lonDeg * Math.PI) / 180;
    return {
      x: radius * Math.cos(lat) * Math.sin(lon),
      y: -radius * Math.sin(lat),
      z: radius * Math.cos(lat) * Math.cos(lon)
    };
  }

  // Global Hub Cities connected to Cairo HQ (30.04N, 31.23E)
  var CAIRO = { name: 'CAIRO HQ', lat: 30.04, lon: 31.23 };
  var HUBS = [
    { name: 'RUH', lat: 24.71, lon: 46.67 },
    { name: 'DXB', lat: 25.20, lon: 55.27 },
    { name: 'FRA', lat: 50.11, lon: 8.68 },
    { name: 'LDN', lat: 51.50, lon: -0.12 },
    { name: 'NYC', lat: 40.71, lon: -74.00 },
    { name: 'SGP', lat: 1.35, lon: 103.82 },
    { name: 'TYO', lat: 35.67, lon: 139.65 }
  ];

  // Build 5 target formations for every particle
  var particles = [];
  var R_GLOBE = 225;

  function initParticles() {
    particles = [];
    var goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (var i = 0; i < PARTICLE_COUNT; i++) {
      var frac = i / PARTICLE_COUNT;

      // Formation 0: 3D Earth Globe (Fibonacci sphere mapped to real continents!)
      var yNorm = 1 - frac * 2;
      var radXZ = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      var theta = goldenAngle * i;
      var gx = Math.cos(theta) * radXZ;
      var gz = Math.sin(theta) * radXZ;
      var gy = yNorm;
      var latDeg = Math.asin(clamp(-gy, -1, 1)) * (180 / Math.PI);
      var lonDeg = Math.atan2(gx, gz) * (180 / Math.PI);
      var land = isContinent(latDeg, lonDeg);
      var nearCairo = Math.hypot(latDeg - CAIRO.lat, lonDeg - CAIRO.lon) < 7.5;

      var f0 = {
        x: gx * R_GLOBE,
        y: gy * R_GLOBE,
        z: gz * R_GLOBE,
        sprite: nearCairo ? 'gold' : land ? 'cyan' : 'ocean',
        size: nearCairo ? 1.55 : land ? 1.15 : 0.62
      };

      // Formation 1: 3D Double-Strand Code Helix + Rungs
      var hT = frac * Math.PI * 8;
      var strand = i % 3;
      var hY = (frac - 0.5) * 450;
      var hRad = 135;
      var f1;
      if (strand < 2) {
        var phase = strand === 0 ? 0 : Math.PI;
        f1 = {
          x: Math.cos(hT + phase) * hRad,
          y: hY,
          z: Math.sin(hT + phase) * hRad,
          sprite: strand === 0 ? 'violet' : 'cyan',
          size: 1.25
        };
      } else {
        // Horizontal syntax rung connecting the two strands
        var rungLerp = ((i * 17) % 100) / 100 * 2 - 1;
        f1 = {
          x: Math.cos(hT) * hRad * rungLerp,
          y: hY,
          z: Math.sin(hT) * hRad * rungLerp,
          sprite: 'gold',
          size: 0.9
        };
      }

      // Formation 2: 3D Toroidal PostgreSQL ACID Reactor + Inner Sun
      var f2;
      if (i < PARTICLE_COUNT * 0.2) {
        // Dense blazing inner core
        var cr = Math.cbrt(Math.random()) * 62;
        f2 = {
          x: gx * cr,
          y: gy * cr,
          z: gz * cr,
          sprite: 'gold',
          size: 1.45
        };
      } else {
        var u = frac * Math.PI * 2 * 29;
        var v = frac * Math.PI * 2;
        var majorR = 185;
        var minorR = 64;
        var tr = majorR + minorR * Math.cos(u);
        f2 = {
          x: tr * Math.cos(v),
          y: minorR * Math.sin(u) * 1.15,
          z: tr * Math.sin(v),
          sprite: i % 4 === 0 ? 'gold' : 'cyan',
          size: 1.1
        };
      }

      // Formation 3: 3D Exploded 3-Tier Isometric App Stack (DB / API / UI)
      var tier = i % 3;
      var tierY = tier === 0 ? 135 : tier === 1 ? 0 : -135;
      var gridIdx = Math.floor(i / 3);
      var tierTotal = Math.ceil(PARTICLE_COUNT / 3);
      var cols = Math.round(Math.sqrt(tierTotal));
      var gxIdx = (gridIdx % cols) / Math.max(1, cols - 1) - 0.5;
      var gzIdx = Math.floor(gridIdx / cols) / Math.max(1, cols - 1) - 0.5;
      var planeSpan = 310;
      var f3 = {
        x: gxIdx * planeSpan,
        y: tierY + Math.sin(gxIdx * 6 + gzIdx * 6) * 8,
        z: gzIdx * planeSpan,
        sprite: tier === 0 ? 'gold' : tier === 1 ? 'cyan' : 'emerald',
        size: 1.12
      };

      // Formation 4: 3D Geodesic Zero-Trust Hexagonal Cyber Dome
      var quant = 14;
      var qLat = Math.round(latDeg / quant) * quant * (Math.PI / 180);
      var qLon = Math.round(lonDeg / quant) * quant * (Math.PI / 180);
      var domeR = 232;
      var f4 = {
        x: domeR * Math.cos(qLat) * Math.sin(qLon) + (gx * 8),
        y: -domeR * Math.sin(qLat) + (gy * 8),
        z: domeR * Math.cos(qLat) * Math.cos(qLon) + (gz * 8),
        sprite: i % 5 === 0 ? 'emerald' : i % 7 === 0 ? 'crimson' : 'cyan',
        size: 1.18
      };

      particles.push({
        x: f0.x * 1.4,
        y: f0.y * 1.4,
        z: f0.z * 1.4,
        targets: [f0, f1, f2, f3, f4],
        sprite: f0.sprite,
        size: f0.size,
        seed: Math.random() * Math.PI * 2
      });
    }
  }

  // Optional subtle synth sound (only created when user explicitly clicks Sound button!)
  function toggleSound() {
    if (!sound.enabled) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!sound.ctx) {
          var ac = new AC();
          var filter = ac.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 420;
          var master = ac.createGain();
          master.gain.value = 0.0001;

          var o1 = ac.createOscillator();
          o1.type = 'sine';
          o1.frequency.value = 65.41;
          var o2 = ac.createOscillator();
          o2.type = 'triangle';
          o2.frequency.value = 130.81;

          o1.connect(filter);
          o2.connect(filter);
          filter.connect(master);
          master.connect(ac.destination);
          o1.start();
          o2.start();

          sound.ctx = ac;
          sound.master = master;
          sound.filter = filter;
          sound.osc1 = o1;
          sound.osc2 = o2;
        }
        if (sound.ctx.state === 'suspended') sound.ctx.resume();
        sound.master.gain.setTargetAtTime(0.09, sound.ctx.currentTime, 0.25);
        sound.enabled = true;
      } catch (e) {
        sound.enabled = false;
      }
    } else {
      sound.enabled = false;
      if (sound.ctx && sound.master) {
        sound.master.gain.setTargetAtTime(0.0001, sound.ctx.currentTime, 0.2);
      }
    }
    syncTopButtons();
  }

  function playLaserPing(freq) {
    if (!sound.enabled || !sound.ctx) return;
    try {
      var now = sound.ctx.currentTime;
      var osc = sound.ctx.createOscillator();
      var g = sound.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq || 620, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
      osc.connect(g);
      g.connect(sound.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } catch (e) {}
  }

  function pushTelemetryLog(htmlText, toneClass) {
    logItems.unshift({ html: htmlText, cls: toneClass || '' });
    if (logItems.length > 3) logItems.length = 3;
    if (!dom.teleLogs) return;
    dom.teleLogs.innerHTML = '';
    for (var i = 0; i < logItems.length; i++) {
      var row = document.createElement('div');
      row.className = 'sw-log-line' + (logItems[i].cls ? ' ' + logItems[i].cls : '');
      row.innerHTML = logItems[i].html;
      dom.teleLogs.appendChild(row);
    }
  }

  // Interactive Toy 1: Spawn incoming 3D red cyber-attack missiles
  var ATTACK_NAMES = ['SQLi Probe', 'XSS Vector', 'JWT Tamper', 'DDoS Flood', 'SSRF Attempt', 'Brute Auth'];
  function spawnAttackWave(count) {
    for (var i = 0; i < count; i++) {
      var a1 = Math.random() * Math.PI * 2;
      var a2 = (Math.random() - 0.5) * Math.PI * 0.85;
      var startR = 460 + Math.random() * 180;
      missiles.push({
        x: Math.cos(a1) * Math.cos(a2) * startR,
        y: Math.sin(a2) * startR,
        z: Math.sin(a1) * Math.cos(a2) * startR,
        progress: 0,
        speed: 0.65 + Math.random() * 0.45,
        label: ATTACK_NAMES[i % ATTACK_NAMES.length]
      });
    }
    if (dom.teleMode) {
      dom.teleMode.textContent = isAr() ? 'صد هجوم سيبراني حي!' : 'INTERCEPTING ATTACK!';
      dom.teleMode.className = 'sw-tele-mode is-alert';
    }
    pushTelemetryLog(
      isAr()
        ? '<b>[إنذار WAF]</b> رصد ' + count + ' هجمات سيبرانية وتفعيل الليزر الدفاعي'
        : '<b>[WAF ALERT]</b> Inbound ' + count + '-vector attack detected · Counter-lasers live',
      'is-warn'
    );
  }

  // Interactive Toy 2: Trigger 10x Golden Traffic Surge
  function triggerSurge() {
    surgeTimer = 5.5;
    velY += (isAr() ? -1 : 1) * 0.045;
    if (dom.teleMode) {
      dom.teleMode.textContent = isAr() ? 'تدفق فائق 10× نشط' : '10× HYPER-SURGE LIVE';
      dom.teleMode.className = 'sw-tele-mode is-surge';
    }
    pushTelemetryLog(
      isAr()
        ? '<b>[توسع تلقائي]</b> رفع القدرة إلى 142,800 طلب/ث بزمن 0.3ms'
        : '<b>[AUTOSCALE]</b> Scaled edge pool -> 142,800 req/s · p99 steady at 0.3ms',
      'is-gold'
    );
    playLaserPing(880);
  }

  function buildStoryTabs() {
    if (!dom.storyRail) return;
    var ar = isAr();
    dom.storyRail.innerHTML = '';
    STAGES.forEach(function (st, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sw-story-tab' + (idx === stageIndex ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === stageIndex ? 'true' : 'false');
      btn.textContent = ar ? st.tabAr : st.tabEn;

      var bar = document.createElement('span');
      bar.className = 'sw-story-bar';
      bar.setAttribute('aria-hidden', 'true');
      btn.appendChild(bar);

      btn.addEventListener('click', function () {
        activateStage(idx, true);
      });
      dom.storyRail.appendChild(btn);
    });
  }

  function activateStage(idx, resetTimer) {
    stageIndex = (idx + STAGES.length) % STAGES.length;
    if (resetTimer) stageTimer = 0;

    var st = STAGES[stageIndex];
    var ar = isAr();
    section.setAttribute('data-stage', String(stageIndex));
    section.style.setProperty('--sw-stage-accent', st.accent);

    if (dom.chapterBadge) dom.chapterBadge.textContent = ar ? st.badgeAr : st.badgeEn;
    if (dom.headline) {
      var lines = ar ? st.titleAr : st.titleEn;
      dom.headline.innerHTML = '';
      var l1 = document.createElement('span');
      l1.textContent = lines[0];
      var l2 = document.createElement('span');
      l2.className = 'sw-accent-line';
      l2.textContent = lines[1];
      dom.headline.appendChild(l1);
      dom.headline.appendChild(l2);
    }
    if (dom.summary) dom.summary.textContent = ar ? st.descAr : st.descEn;

    if (dom.storyRail) {
      var tabs = dom.storyRail.querySelectorAll('.sw-story-tab');
      tabs.forEach(function (t, ti) {
        var active = ti === stageIndex;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
        var b = t.querySelector('.sw-story-bar');
        if (b) b.style.width = ti < stageIndex ? '100%' : '0%';
      });
    }

    var rawLog = ar ? st.logAr : st.logEn;
    var formatted = rawLog.replace(/^\[([^\]]+)\]/, '<b>[$1]</b>');
    pushTelemetryLog(formatted, '');

    // On Stage 05 (Cyber Dome), automatically fire a live demo intercept wave!
    if (stageIndex === 4 && missiles.length === 0) {
      spawnAttackWave(5);
    }
  }

  function syncTopButtons() {
    var ar = isAr();
    if (dom.playBtn) {
      dom.playBtn.setAttribute('aria-pressed', autoPlay ? 'true' : 'false');
      dom.playBtn.textContent = autoPlay
        ? (ar ? '❚❚ تشغيل تلقائي' : '❚❚ Auto-Play')
        : (ar ? '▶ استئناف العرض' : '▶ Play Reel');
    }
    if (dom.audioBtn) {
      dom.audioBtn.setAttribute('aria-pressed', sound.enabled ? 'true' : 'false');
      dom.audioBtn.textContent = sound.enabled
        ? (ar ? '♪ الصوت: يعمل' : '♪ Sound: On')
        : (ar ? '♪ الصوت: صامت' : '♪ Sound: Off');
    }
  }

  function refreshLanguage() {
    var ar = isAr();
    if (dom.liveLabel) {
      dom.liveLabel.textContent = ar
        ? 'عرض ثلاثي الأبعاد حي · اسحب لتدوير المجسم 360°'
        : 'LIVE 3D SYSTEM REEL · DRAG STAGE TO ROTATE 360°';
    }
    if (dom.skipBtn) dom.skipBtn.textContent = ar ? 'المحتوى ↓' : 'Portfolio ↓';
    if (dom.attackBtn) dom.attackBtn.textContent = ar ? '⚡ محاكاة هجوم سيبراني' : '⚡ Simulate Cyber Attack';
    if (dom.surgeBtn) dom.surgeBtn.textContent = ar ? '🚀 مضاعفة الضغط 10×' : '🚀 10× Traffic Surge';
    if (dom.hireCta) dom.hireCta.textContent = ar ? 'ابدأ مشروعك ←' : 'Start a Project →';
    if (dom.teleTitle) dom.teleTitle.textContent = ar ? 'القياسات الحية' : 'LIVE TELEMETRY';
    if (dom.teleMode && missiles.length === 0 && surgeTimer <= 0) {
      dom.teleMode.textContent = ar ? 'مستقر · 60 FPS' : 'NOMINAL · 60 FPS';
    }
    if (dom.lblRps) dom.lblRps.textContent = ar ? 'معدل الطلبات' : 'Throughput';
    if (dom.lblLat) dom.lblLat.textContent = ar ? 'زمن الاستجابة' : 'Query p99';
    if (dom.lblSec) dom.lblSec.textContent = ar ? 'هجمات مصدودة' : 'Threats Blocked';

    syncTopButtons();
    buildStoryTabs();
    logItems = [];
    activateStage(stageIndex, false);
  }

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(320, Math.round(rect.width));
    height = Math.max(360, Math.round(rect.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  // 3D rotation + perspective projection centered on hologram focal zone
  function project3D(x, y, z, cx, cy, fov) {
    var cosY = Math.cos(rotY);
    var sinY = Math.sin(rotY);
    var x1 = x * cosY + z * sinY;
    var z1 = -x * sinY + z * cosY;

    var cosX = Math.cos(rotX);
    var sinX = Math.sin(rotX);
    var y2 = y * cosX - z1 * sinX;
    var z2 = y * sinX + z1 * cosX;

    var camDist = 660;
    var depth = camDist - z2;
    if (depth < 80) return null;
    var scale = fov / depth;
    return {
      x: cx + x1 * scale,
      y: cy + y2 * scale,
      s: scale,
      z: z2
    };
  }

  function renderStageExtras(cx, cy, fov) {
    // Stage 0: Great-circle parabolic fiber arcs from Cairo HQ to 7 global cities!
    if (stageIndex === 0) {
      var pCairo3 = latLonToXYZ(CAIRO.lat, CAIRO.lon, R_GLOBE + 3);
      var projCairo = project3D(pCairo3.x, pCairo3.y, pCairo3.z, cx, cy, fov);

      for (var h = 0; h < HUBS.length; h++) {
        var hub = HUBS[h];
        var pHub3 = latLonToXYZ(hub.lat, hub.lon, R_GLOBE + 3);
        var midX = (pCairo3.x + pHub3.x) * 0.5;
        var midY = (pCairo3.y + pHub3.y) * 0.5;
        var midZ = (pCairo3.z + pHub3.z) * 0.5;
        var midLen = Math.hypot(midX, midY, midZ) || 1;
        var lift = R_GLOBE * (1.28 + (h % 3) * 0.08);
        var ctrl3 = {
          x: (midX / midLen) * lift,
          y: (midY / midLen) * lift,
          z: (midZ / midLen) * lift
        };

        ctx.save();
        ctx.strokeStyle = surgeTimer > 0 ? 'rgba(250, 204, 21, 0.55)' : 'rgba(56, 189, 248, 0.38)';
        ctx.lineWidth = surgeTimer > 0 ? 1.8 : 1.3;
        ctx.beginPath();
        var started = false;
        for (var seg = 0; seg <= 18; seg++) {
          var t = seg / 18;
          var omt = 1 - t;
          var ax = omt * omt * pCairo3.x + 2 * omt * t * ctrl3.x + t * t * pHub3.x;
          var ay = omt * omt * pCairo3.y + 2 * omt * t * ctrl3.y + t * t * pHub3.y;
          var az = omt * omt * pCairo3.z + 2 * omt * t * ctrl3.z + t * t * pHub3.z;
          var pr = project3D(ax, ay, az, cx, cy, fov);
          if (!pr) continue;
          if (!started) {
            ctx.moveTo(pr.x, pr.y);
            started = true;
          } else {
            ctx.lineTo(pr.x, pr.y);
          }
        }
        ctx.stroke();

        // Streaking data comet along arc
        var speedMult = surgeTimer > 0 ? 2.6 : 0.85;
        var ct = (clock * speedMult + h * 0.17) % 1;
        var oc = 1 - ct;
        var cx3 = oc * oc * pCairo3.x + 2 * oc * ct * ctrl3.x + ct * ct * pHub3.x;
        var cy3 = oc * oc * pCairo3.y + 2 * oc * ct * ctrl3.y + ct * ct * pHub3.y;
        var cz3 = oc * oc * pCairo3.z + 2 * oc * ct * ctrl3.z + ct * ct * pHub3.z;
        var cProj = project3D(cx3, cy3, cz3, cx, cy, fov);
        if (cProj && cProj.z > -120) {
          var cSize = 18 * cProj.s;
          ctx.drawImage(SPRITES.gold, cProj.x - cSize * 0.5, cProj.y - cSize * 0.5, cSize, cSize);
        }

        // Hub city callout tag when on front hemisphere
        var hubProj = project3D(pHub3.x, pHub3.y, pHub3.z, cx, cy, fov);
        if (hubProj && hubProj.z > 25) {
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillStyle = 'rgba(224, 242, 254, 0.82)';
          ctx.fillText(hub.name, hubProj.x + 7, hubProj.y + 3);
        }
        ctx.restore();
      }

      if (projCairo && projCairo.z > -30) {
        var pulseR = (14 + Math.sin(clock * 5) * 4) * projCairo.s;
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(projCairo.x, projCairo.y, pulseR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '800 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('● CAIRO HQ', projCairo.x + pulseR + 6, projCairo.y + 4);
        ctx.restore();
      }
    }

    // Stage 3: Vertical laser data elevators connecting DB -> API -> UI planes
    if (stageIndex === 3) {
      var pillars = [[-110, -110], [110, -110], [-110, 110], [110, 110], [0, 0]];
      ctx.save();
      for (var p = 0; p < pillars.length; p++) {
        var px = pillars[p][0];
        var pz = pillars[p][1];
        var bot = project3D(px, 135, pz, cx, cy, fov);
        var top = project3D(px, -135, pz, cx, cy, fov);
        if (bot && top) {
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.32)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(bot.x, bot.y);
          ctx.lineTo(top.x, top.y);
          ctx.stroke();

          var elevT = (clock * (surgeTimer > 0 ? 2.4 : 0.9) + p * 0.22) % 1;
          var ey = lerp(135, -135, elevT);
          var ep = project3D(px, ey, pz, cx, cy, fov);
          if (ep) {
            var es = 20 * ep.s;
            ctx.drawImage(SPRITES.gold, ep.x - es * 0.5, ep.y - es * 0.5, es, es);
          }
        }
      }
      ctx.restore();
    }
  }

  function renderMissilesAndSparks(dt, cx, cy, fov) {
    // Advance & render incoming red cyber-attack missiles + automated defense lasers
    for (var m = missiles.length - 1; m >= 0; m--) {
      var ms = missiles[m];
      ms.progress += dt * ms.speed;
      var curX = lerp(ms.x, 0, ms.progress);
      var curY = lerp(ms.y, 0, ms.progress);
      var curZ = lerp(ms.z, 0, ms.progress);

      var tailT = Math.max(0, ms.progress - 0.14);
      var tx = lerp(ms.x, 0, tailT);
      var ty = lerp(ms.y, 0, tailT);
      var tz = lerp(ms.z, 0, tailT);

      var pHead = project3D(curX, curY, curZ, cx, cy, fov);
      var pTail = project3D(tx, ty, tz, cx, cy, fov);

      if (pHead && pTail) {
        ctx.save();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(pTail.x, pTail.y);
        ctx.lineTo(pHead.x, pHead.y);
        ctx.stroke();

        var hs = 22 * pHead.s;
        ctx.drawImage(SPRITES.crimson, pHead.x - hs * 0.5, pHead.y - hs * 0.5, hs, hs);

        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fda4af';
        ctx.fillText(ms.label, pHead.x + 8, pHead.y - 6);
        ctx.restore();
      }

      // Intercept at perimeter (progress >= 0.54) with emerald defense laser + explosion!
      if (ms.progress >= 0.54) {
        var pOrigin = project3D(curX * 0.35, curY * 0.35, curZ * 0.35, cx, cy, fov);
        if (pOrigin && pHead) {
          ctx.save();
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(pOrigin.x, pOrigin.y);
          ctx.lineTo(pHead.x, pHead.y);
          ctx.stroke();
          ctx.restore();
        }

        // Spawn 20 3D spark particles at impact point
        for (var s = 0; s < 20; s++) {
          explosions.push({
            x: curX,
            y: curY,
            z: curZ,
            vx: (Math.random() - 0.5) * 260,
            vy: (Math.random() - 0.5) * 260,
            vz: (Math.random() - 0.5) * 260,
            life: 1,
            sprite: s % 2 === 0 ? 'emerald' : 'gold'
          });
        }

        blockedCount++;
        shakeMag = 5.5;
        playLaserPing(540);
        missiles.splice(m, 1);

        if (missiles.length === 0) {
          pushTelemetryLog(
            isAr()
              ? '<b>[درع نشط]</b> تم تدمير جميع الهجمات بنجاح · 0 اختراق'
              : '<b>[SHIELD]</b> All attack vectors neutralized · 0 breaches',
            ''
          );
          if (dom.teleMode && surgeTimer <= 0) {
            dom.teleMode.textContent = isAr() ? 'مستقر · 60 FPS' : 'NOMINAL · 60 FPS';
            dom.teleMode.className = 'sw-tele-mode';
          }
        }
      }
    }

    // Render 3D explosion sparks
    for (var e = explosions.length - 1; e >= 0; e--) {
      var ex = explosions[e];
      ex.x += ex.vx * dt;
      ex.y += ex.vy * dt;
      ex.z += ex.vz * dt;
      ex.life -= dt * 1.65;
      if (ex.life <= 0) {
        explosions.splice(e, 1);
        continue;
      }
      var ep = project3D(ex.x, ex.y, ex.z, cx, cy, fov);
      if (ep) {
        ctx.save();
        ctx.globalAlpha = ex.life;
        var sz = 18 * ep.s * ex.life;
        ctx.drawImage(SPRITES[ex.sprite], ep.x - sz * 0.5, ep.y - sz * 0.5, sz, sz);
        ctx.restore();
      }
    }
  }

  function updateTelemetryNumbers(dt) {
    if (surgeTimer > 0) {
      surgeTimer = Math.max(0, surgeTimer - dt);
      if (surgeTimer === 0 && dom.teleMode && missiles.length === 0) {
        dom.teleMode.textContent = isAr() ? 'مستقر · 60 FPS' : 'NOMINAL · 60 FPS';
        dom.teleMode.className = 'sw-tele-mode';
      }
    }

    var targetRps = surgeTimer > 0 ? 142800 : 14280;
    baseRps = lerp(baseRps, targetRps + Math.sin(clock * 3.2) * 420, 0.1);

    if (dom.valRps) {
      dom.valRps.textContent = Math.round(baseRps).toLocaleString() + (isAr() ? ' طلب/ث' : ' req/s');
    }
    if (dom.valLat) {
      dom.valLat.textContent = (surgeTimer > 0 ? '0.3' : '0.4') + ' ms';
    }
    if (dom.valSec) {
      dom.valSec.textContent = blockedCount.toLocaleString();
    }
  }

  var projectedBuffer = [];

  function tick(now) {
    requestAnimationFrame(tick);
    if (!isVisible) {
      lastTick = now;
      return;
    }

    var dt = Math.min(0.05, (now - lastTick) / 1000);
    lastTick = now;
    if (!reducedMotion) clock += dt;

    // Auto-advance 5-stage showreel smoothly!
    if (autoPlay && !dragging) {
      stageTimer += dt;
      if (dom.storyRail) {
        var activeTab = dom.storyRail.querySelectorAll('.sw-story-tab')[stageIndex];
        var bar = activeTab && activeTab.querySelector('.sw-story-bar');
        if (bar) {
          bar.style.width = clamp((stageTimer / STAGE_DURATION) * 100, 0, 100).toFixed(1) + '%';
        }
      }
      if (stageTimer >= STAGE_DURATION) {
        activateStage(stageIndex + 1, true);
      }
    }

    // Smooth 360° orbit rotation + inertia
    if (!dragging && !reducedMotion) {
      var spinBase = surgeTimer > 0 ? 0.62 : 0.22;
      rotY += spinBase * dt + velY;
      rotX = lerp(rotX, 0.22, 0.03) + velX;
      velY *= 0.93;
      velX *= 0.93;
    }

    shakeMag = lerp(shakeMag, 0, 0.16);
    var shakeX = (Math.random() - 0.5) * shakeMag;
    var shakeY = (Math.random() - 0.5) * shakeMag;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Deep theatrical dark-space background + soft canvas core illumination
    ctx.fillStyle = '#030611';
    ctx.fillRect(0, 0, width, height);

    var desktopOffset = width > 960 ? (isAr() ? -width * 0.11 : width * 0.11) : 0;
    var cx = width * 0.5 + desktopOffset + shakeX;
    var cy = height * 0.5 + shakeY;
    var fov = Math.min(width, height) * (width < 760 ? 0.76 : 0.72);

    // Soft atmospheric core glow painted directly inside canvas
    var coreGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(width, height) * 0.48);
    if (missiles.length > 0) {
      coreGlow.addColorStop(0, 'rgba(244, 63, 94, 0.18)');
    } else if (surgeTimer > 0) {
      coreGlow.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
    } else {
      coreGlow.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    }
    coreGlow.addColorStop(1, 'rgba(3, 6, 17, 0)');
    ctx.fillStyle = coreGlow;
    ctx.fillRect(0, 0, width, height);

    // Morph particles smoothly toward current stage's 3D sculpture & project
    projectedBuffer.length = 0;
    var morphLerp = reducedMotion ? 1 : 0.085;

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var tgt = p.targets[stageIndex];
      var floatWave = reducedMotion ? 0 : Math.sin(clock * 2.1 + p.seed) * 2.4;

      p.x = lerp(p.x, tgt.x, morphLerp);
      p.y = lerp(p.y, tgt.y + floatWave, morphLerp);
      p.z = lerp(p.z, tgt.z, morphLerp);
      p.sprite = tgt.sprite;
      p.size = lerp(p.size, tgt.size, 0.1);

      var pr = project3D(p.x, p.y, p.z, cx, cy, fov);
      if (!pr) continue;

      // Subtle magnetic cursor ripple when visitor hovers over the 3D hologram
      var dx = pr.x - hoverX;
      var dy = pr.y - hoverY;
      var distSq = dx * dx + dy * dy;
      if (distSq < 8100 && distSq > 1) {
        var push = (1 - Math.sqrt(distSq) / 90) * 18;
        var inv = 1 / Math.sqrt(distSq);
        pr.x += dx * inv * push;
        pr.y += dy * inv * push;
      }

      projectedBuffer.push({
        x: pr.x,
        y: pr.y,
        s: pr.s * p.size,
        z: pr.z,
        sprite: surgeTimer > 0 && i % 3 === 0 ? 'gold' : p.sprite
      });
    }

    // Additive volumetric bokeh rendering
    ctx.globalCompositeOperation = 'lighter';
    for (var j = 0; j < projectedBuffer.length; j++) {
      var item = projectedBuffer[j];
      var drawSize = clamp(item.s * 14, 3, 28);
      var alpha = clamp((item.z + 280) / 520, 0.16, 0.95);
      ctx.globalAlpha = alpha;
      ctx.drawImage(
        SPRITES[item.sprite] || SPRITES.cyan,
        item.x - drawSize * 0.5,
        item.y - drawSize * 0.5,
        drawSize,
        drawSize
      );
    }

    ctx.globalAlpha = 1;
    renderStageExtras(cx, cy, fov);
    renderMissilesAndSparks(dt, cx, cy, fov);

    ctx.restore();
    updateTelemetryNumbers(dt);
  }

  // Pointer drag-to-orbit & hover magnetic wave
  canvas.addEventListener('pointerdown', function (e) {
    dragging = true;
    lastDragX = e.clientX;
    lastDragY = e.clientY;
    canvas.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', function (e) {
    var rect = canvas.getBoundingClientRect();
    hoverX = e.clientX - rect.left;
    hoverY = e.clientY - rect.top;

    if (!dragging) return;
    var dx = e.clientX - lastDragX;
    var dy = e.clientY - lastDragY;
    lastDragX = e.clientX;
    lastDragY = e.clientY;

    rotY += dx * 0.0065;
    rotX = clamp(rotX + dy * 0.005, -1.1, 1.1);
    velY = dx * 0.0012;
    velX = dy * 0.0008;
  }, { passive: true });

  var endDrag = function () {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove('is-dragging');
  };
  window.addEventListener('pointerup', endDrag, { passive: true });
  window.addEventListener('pointercancel', endDrag, { passive: true });

  // Interactive Buttons
  if (dom.playBtn) {
    dom.playBtn.addEventListener('click', function () {
      autoPlay = !autoPlay;
      syncTopButtons();
    });
  }

  if (dom.audioBtn) {
    dom.audioBtn.addEventListener('click', toggleSound);
  }

  if (dom.attackBtn) {
    dom.attackBtn.addEventListener('click', function () {
      spawnAttackWave(10);
    });
  }

  if (dom.surgeBtn) {
    dom.surgeBtn.addEventListener('click', triggerSurge);
  }

  // Pause RAF rendering when scrolled completely out of viewport
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      if (entries[0]) isVisible = entries[0].isIntersecting;
    }, { threshold: 0.02 }).observe(section);
  }

  if (window.MutationObserver) {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].attributeName === 'lang') {
          refreshLanguage();
          break;
        }
      }
    }).observe(document.documentElement, { attributes: true });
  }

  window.addEventListener('resize', resize, { passive: true });
  initParticles();
  resize();
  refreshLanguage();
  requestAnimationFrame(tick);
})();
