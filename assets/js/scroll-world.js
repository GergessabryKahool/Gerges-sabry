/* ==========================================================================
   Scroll-World Action-Cinema Engine (GERGES/BUILD)
   6 Seamless Portal-Dive Action Scenes · 60 FPS Parallax + Live VFX Overlays
   Multi-Track NLE Timeline + A1 Waveform · Web Audio Synth & Portal SFX
   J / K / L Keyboard Transport · Full Bilingual EN/AR (RTL/LTR)
   ========================================================================== */
(function () {
  'use strict';

  var section = document.getElementById('scroll-world');
  var canvas = document.getElementById('sw-canvas');
  if (!section || !canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var dom = {
    curtain: document.getElementById('sw-curtain'),
    curtainStatus: document.getElementById('sw-curtain-status'),
    curtainTip: document.getElementById('sw-curtain-tip'),
    enterFilm: document.getElementById('sw-enter-film'),
    enterSilent: document.getElementById('sw-enter-silent'),
    seqFile: document.getElementById('sw-seq-file'),
    speedPill: document.getElementById('sw-speed-pill'),
    musicBtn: document.getElementById('sw-music-btn'),
    sfxBtn: document.getElementById('sw-sfx-btn'),
    hireBtn: document.getElementById('sw-hire-btn'),
    skipBtn: document.getElementById('sw-skip-btn'),
    inspLabel: document.getElementById('sw-insp-label'),
    inspSc: document.getElementById('sw-insp-sc'),
    inspRows: document.getElementById('sw-insp-rows'),
    scTag: document.getElementById('sw-sc-tag'),
    actionTitle: document.getElementById('sw-action-title'),
    actionDesc: document.getElementById('sw-action-desc'),
    actionChips: document.getElementById('sw-action-chips'),
    finaleBtns: document.getElementById('sw-finale-btns'),
    ctaHire: document.getElementById('sw-cta-hire'),
    ctaLab: document.getElementById('sw-cta-lab'),
    timecode: document.getElementById('sw-timecode'),
    playBtn: document.getElementById('sw-play-btn'),
    tracksWrap: document.getElementById('sw-tracks-wrap'),
    pipeline: document.getElementById('sw-pipeline'),
    waveCanvas: document.getElementById('sw-wave-canvas'),
    playhead: document.getElementById('sw-playhead')
  };

  var SCENES = [
    {
      imgSrc: 'assets/img/cinema/sc00.jpg',
      focalX: 0.61,
      focalY: 0.49,
      accent: '#f97316',
      seamStyle: 'screen-tunnel',
      seamColor: 'rgba(56, 189, 248, 0.92)',
      clipEn: '00 COLD OPEN',
      clipAr: '00 البداية',
      inspCode: 'SC_00_COLD_OPEN',
      tagEn: 'SC 00 · COLD OPEN · CAIRO 03:00 AM',
      tagAr: 'مشهد 00 · البداية · القاهرة 3:00 ص',
      titleEn: ['GERGES', 'SABRY.'],
      titleAr: ['جرجس', 'صبري.'],
      descEn: "I don't just write application code. I step inside the architecture and wire every layer from PostgreSQL up.",
      descAr: 'أنا مش مجرد بكتب كود عادي — أنا بدخل جوّه معمارية النظام وأربط كل طبقة من PostgreSQL لحد الواجهة.',
      chipsEn: ['Full-Stack Architect', 'Cairo · Remote', 'v27.ts'],
      chipsAr: ['مهندس Full-Stack', 'القاهرة · عن بُعد', 'v27.ts'],
      statsEn: [
        ['Location', 'Cairo 03:00 AM'],
        ['Stack', 'Next.js 15 / PG'],
        ['Portal Gain', '1.42x'],
        ['Status', 'SYSTEM ONLINE']
      ],
      statsAr: [
        ['الموقع', 'القاهرة 3:00 ص'],
        ['التقنيات', 'Next.js 15 / PG'],
        ['البوابة', '1.42x'],
        ['الحالة', 'جاهز للتشغيل']
      ]
    },
    {
      imgSrc: 'assets/img/cinema/sc01.jpg',
      focalX: 0.50,
      focalY: 0.50,
      accent: '#06b6d4',
      seamStyle: 'vortex',
      seamColor: 'rgba(6, 182, 212, 0.9)',
      clipEn: '01 INGEST',
      clipAr: '01 البيانات',
      inspCode: 'SC_01_DATA_INGEST',
      tagEn: 'SC 01 · DATA INGEST · HANGAR NODE',
      tagAr: 'مشهد 01 · تدفق البيانات · الخوادم',
      titleEn: ['CHAOS', 'STRUCTURED.'],
      titleAr: ['الفوضى', 'تتحول لنظام.'],
      descEn: 'Raw workflows, fragmented spreadsheets, and legacy tables pulled into a strict normalized TypeScript & PostgreSQL pipeline.',
      descAr: 'بيانات مبعثرة وعمليات معقدة بتتسحب لحظياً جوه جداول PostgreSQL منظمة وعقود TypeScript صارمة.',
      chipsEn: ['36 Migrations', '0 Dropped Rows', 'Strict Schema'],
      chipsAr: ['36 Migration', 'صفر أخطاء', 'Schema محكمة'],
      statsEn: [
        ['Schemas', '36 Normalized'],
        ['Payloads', '12,482 Events'],
        ['Drop Rate', '0.00%'],
        ['Type Safety', '100% Zod/TS']
      ],
      statsAr: [
        ['الجداول', '36 Migration'],
        ['الأحداث', '12,482 طلب'],
        ['نسبة الفقد', '0.00%'],
        ['أمان الأنواع', '100% Strict TS']
      ]
    },
    {
      imgSrc: 'assets/img/cinema/sc02.jpg',
      focalX: 0.50,
      focalY: 0.52,
      accent: '#f43f5e',
      seamStyle: 'laser',
      seamColor: 'rgba(249, 115, 22, 0.96)',
      clipEn: '02 COMPILE',
      clipAr: '02 البناء',
      inspCode: 'SC_02_THE_COMPILE',
      tagEn: 'SC 02 · REFACTOR & COMPILE · 1.4ms',
      tagAr: 'مشهد 02 · تسريع الكود · 1.4ms',
      titleEn: ['EVERY LINE', 'EARNS IT.'],
      titleAr: ['كل سطر كود', 'محسوب بدقة.'],
      descEn: 'Slicing through race conditions, N+1 queries, and dead weight at highway speed until zero bottlenecks survive.',
      descAr: 'تقطيع الاختناقات، استعلامات N+1، وتعطيل الأقفال بأقصى سرعة حتى يصبح التنفيذ فائق السلاسة.',
      chipsEn: ['0 N+1 Queries', '0.4ms p99', 'Edge Ready'],
      chipsAr: ['صفر N+1', 'سرعة 0.4ms', 'جاهز للإنتاج'],
      statsEn: [
        ['Query p99', '0.4 ms'],
        ['Deadlocks', '0 Active'],
        ['Bundle', '-64% Split'],
        ['Lint Score', '0 Errors']
      ],
      statsAr: [
        ['زمن الاستعلام', '0.4 ms'],
        ['التعارضات', '0 تعارض'],
        ['حجم الباندل', '-64% أخف'],
        ['الجودة', 'صفر أخطاء']
      ]
    },
    {
      imgSrc: 'assets/img/cinema/sc03.jpg',
      focalX: 0.50,
      focalY: 0.50,
      accent: '#eab308',
      seamStyle: 'iris',
      seamColor: 'rgba(250, 204, 21, 0.95)',
      clipEn: '03 ACID VAULT',
      clipAr: '03 النواة',
      inspCode: 'SC_03_ACID_CORE',
      tagEn: 'SC 03 · ACID VAULT · SERIALIZABLE',
      tagAr: 'مشهد 03 · قلب البيانات · ACID Core',
      titleEn: ['BUILT FOR', 'HIGH STAKES.'],
      titleAr: ['مصمم لتحمل', 'أقصى ضغط.'],
      descEn: 'Multi-branch ERP & POS ledgers locked inside atomic ACID transactions with real-time Redis caching and clean audits.',
      descAr: 'أنظمة محاسبة ونقاط بيع متعددة الفروع محمية بمعاملات ACID ذرية وكاش Redis فوري وسجل تدقيق كامل.',
      chipsEn: ['14,280 TX/sec', 'Multi-Branch POS', 'DR == CR'],
      chipsAr: ['14,280 عملية/ث', 'تعدد فروع', 'توازن محاسبي'],
      statsEn: [
        ['Isolation', 'SERIALIZABLE'],
        ['Throughput', '14,280 tx/s'],
        ['Cache Layer', 'Redis 0.3ms'],
        ['Ledger Sync', 'LOCKED']
      ],
      statsAr: [
        ['العزل', 'SERIALIZABLE'],
        ['الأداء', '14,280 عملية/ث'],
        ['الكاش', 'Redis 0.3ms'],
        ['توازن الدفاتر', 'متطابق']
      ]
    },
    {
      imgSrc: 'assets/img/cinema/sc04.jpg',
      focalX: 0.50,
      focalY: 0.47,
      accent: '#38bdf8',
      seamStyle: 'blast',
      seamColor: 'rgba(251, 146, 60, 0.95)',
      clipEn: '04 DEFENSE',
      clipAr: '04 الحماية',
      inspCode: 'SC_04_ZERO_TRUST',
      tagEn: 'SC 04 · FIREWALL & E2E VERIFICATION',
      tagAr: 'مشهد 04 · الدفاع السيبراني والاختبار',
      titleEn: ['TESTED', 'UNDER FIRE.'],
      titleAr: ['مختبر', 'تحت الهجوم.'],
      descEn: 'Hardened RBAC policies, rate-limiters, and automated Playwright E2E barriers deflecting SQLi, XSS, and brute force.',
      descAr: 'صلاحيات RBAC محكمة، حماية من الاختراق، واختبارات Playwright آلية تصد هجمات SQLi و XSS بلا ثغرات.',
      chipsEn: ['RBAC + JWT', '148/148 E2E Pass', 'CSP Strict'],
      chipsAr: ['حماية RBAC/JWT', '148/148 اختبار', 'صفر ثغرات'],
      statsEn: [
        ['SQLi / XSS', '403 BLOCKED'],
        ['E2E Suite', '148 / 148'],
        ['Auth Model', 'Zero-Trust'],
        ['Headset', 'Focus Locked']
      ],
      statsAr: [
        ['محاولات SQLi/XSS', 'تم الصد 403'],
        ['اختبارات E2E', '148 / 148 ناجح'],
        ['نموذج الأمن', 'Zero-Trust'],
        ['التركيز', 'مفعل']
      ]
    },
    {
      imgSrc: 'assets/img/cinema/sc05.jpg',
      focalX: 0.50,
      focalY: 0.48,
      accent: '#34d399',
      seamStyle: 'curtain-flare',
      seamColor: 'rgba(255, 255, 255, 0.96)',
      clipEn: '05 PREMIERE',
      clipAr: '05 الإطلاق',
      inspCode: 'SC_05_PRODUCTION',
      tagEn: 'SC 05 · PRODUCTION PREMIERE · 200 OK',
      tagAr: 'مشهد 05 · العرض النهائي · 200 OK',
      titleEn: ['SHIPPED', 'TO SCALE.'],
      titleAr: ['جاهز للانطلاق', 'على الإنتاج.'],
      descEn: 'Zero-downtime deployment live from Cairo to global edge — and that was just the trailer. Explore my live labs & work below.',
      descAr: 'نشر مستقر بلا توقف من القاهرة للعالم — ده كان التريلر فقط. استكشف المعمل، الألعاب، وأعمالي بالأسفل.',
      chipsEn: ['99.98% Uptime', 'Live Cyber Lab', 'Hire Open'],
      chipsAr: ['استقرار 99.98%', 'مختبر سيبراني', 'متاح للمشاريع'],
      statsEn: [
        ['Deploy', 'ZERO DOWNTIME'],
        ['Uptime SLA', '99.98%'],
        ['Origin', 'CAIRO -> EDGE'],
        ['Next Act', 'YOUR PROJECT']
      ],
      statsAr: [
        ['النشر', 'بدون توقف'],
        ['الاستقرار', '99.98%'],
        ['المصدر', 'القاهرة -> العالم'],
        ['التالي', 'مشروعك القادم']
      ]
    }
  ];

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var images = [];
  var loadedCount = 0;

  var width = 0;
  var height = 0;
  var dpr = 1;

  var targetProgress = 0;
  var smoothProgress = 0;
  var lastProgress = 0;
  var autoPlaying = false;
  var filmTime = 0;
  var lastRaf = performance.now();
  var activeIdx = -1;
  var pointerX = 0;
  var pointerY = 0;
  var smoothPX = 0;
  var smoothPY = 0;
  var curtainDismissed = false;

  // Ambient dust / speed-line particles
  var EMBERS = [];
  for (var e = 0; e < 72; e++) {
    EMBERS.push({
      angle: (e / 72) * Math.PI * 2,
      rad: 0.08 + Math.random() * 0.85,
      speed: 0.28 + Math.random() * 0.72,
      size: 1 + Math.random() * 2.2,
      phase: Math.random()
    });
  }

  // Audio Engine (Music drone + Scene-crossing Portal Whoosh SFX)
  var audio = {
    ctx: null,
    musicGain: null,
    sfxGain: null,
    filter: null,
    oscLow: null,
    oscMid: null,
    musicOn: false,
    sfxOn: false,
    lastScene: 0
  };
  var CHORDS = [
    [65.41, 130.81],
    [73.42, 146.83],
    [82.41, 164.81],
    [69.3, 138.59],
    [61.74, 123.47],
    [65.41, 196.0]
  ];

  function ensureAudio() {
    if (audio.ctx) {
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return true;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      var ac = new AC();
      var filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 460;

      var musicGain = ac.createGain();
      musicGain.gain.value = 0.0001;

      var sfxGain = ac.createGain();
      sfxGain.gain.value = 0.22;

      var oLow = ac.createOscillator();
      oLow.type = 'sawtooth';
      oLow.frequency.value = CHORDS[0][0];

      var oMid = ac.createOscillator();
      oMid.type = 'triangle';
      oMid.frequency.value = CHORDS[0][1];

      oLow.connect(filter);
      oMid.connect(filter);
      filter.connect(musicGain);
      musicGain.connect(ac.destination);
      sfxGain.connect(ac.destination);

      oLow.start();
      oMid.start();

      audio.ctx = ac;
      audio.musicGain = musicGain;
      audio.sfxGain = sfxGain;
      audio.filter = filter;
      audio.oscLow = oLow;
      audio.oscMid = oMid;
      return true;
    } catch (err) {
      return false;
    }
  }

  function setMusic(on) {
    if (on && !ensureAudio()) return;
    audio.musicOn = !!on;
    if (audio.ctx && audio.musicGain) {
      audio.musicGain.gain.setTargetAtTime(audio.musicOn ? 0.13 : 0.0001, audio.ctx.currentTime, 0.25);
    }
    if (dom.musicBtn) dom.musicBtn.setAttribute('aria-pressed', audio.musicOn ? 'true' : 'false');
  }

  function playPortalWhoosh(sceneIdx) {
    if (!audio.sfxOn || !audio.ctx) return;
    try {
      var ac = audio.ctx;
      if (ac.state === 'suspended') return;
      var now = ac.currentTime;
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = sceneIdx === 2 || sceneIdx === 4 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.38);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(gain);
      gain.connect(audio.sfxGain);
      osc.start(now);
      osc.stop(now + 0.44);
    } catch (err) {}
  }

  function shiftMusicHarmony(sceneIdx) {
    if (sceneIdx === audio.lastScene) return;
    audio.lastScene = sceneIdx;
    playPortalWhoosh(sceneIdx);
    if (!audio.musicOn || !audio.ctx) return;
    var ch = CHORDS[sceneIdx] || CHORDS[0];
    var now = audio.ctx.currentTime;
    audio.oscLow.frequency.setTargetAtTime(ch[0], now, 0.35);
    audio.oscMid.frequency.setTargetAtTime(ch[1], now, 0.35);
    audio.filter.frequency.cancelScheduledValues(now);
    audio.filter.frequency.setValueAtTime(980, now);
    audio.filter.frequency.exponentialRampToValueAtTime(sceneIdx === 4 ? 720 : 420, now + 0.75);
  }

  function isAr() {
    return document.documentElement.lang === 'ar';
  }

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function dismissCurtain() {
    if (curtainDismissed || !dom.curtain) return;
    curtainDismissed = true;
    dom.curtain.classList.add('is-dismissed');
  }

  function getRunway() {
    var top = section.offsetTop;
    var maxDist = Math.max(1, section.offsetHeight - window.innerHeight);
    return { top: top, maxDist: maxDist };
  }

  function setScrollProgress(p, smooth) {
    var rw = getRunway();
    window.scrollTo({
      top: rw.top + rw.maxDist * clamp(p, 0, 1),
      behavior: smooth && !reducedMotion ? 'smooth' : 'auto'
    });
  }

  function updatePlayUI() {
    if (dom.playBtn) {
      dom.playBtn.setAttribute('aria-pressed', autoPlaying ? 'true' : 'false');
      dom.playBtn.textContent = autoPlaying ? '❚❚' : '▶';
    }
    if (dom.speedPill) {
      dom.speedPill.hidden = !autoPlaying;
    }
  }

  function drawCoverAt(img, focalX, focalY, zoomScale, driftX, driftY, alpha, clipPortalRadius) {
    if (!img || !img.complete || !img.naturalWidth) return;

    var iw = img.naturalWidth;
    var ih = img.naturalHeight;
    var baseScale = Math.max(width / iw, height / ih) * zoomScale;
    var dw = iw * baseScale;
    var dh = ih * baseScale;

    var cx = width * focalX + driftX;
    var cy = height * focalY + driftY;
    var dx = cx - dw * focalX;
    var dy = cy - dh * focalY;

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);

    if (clipPortalRadius !== null && clipPortalRadius < Math.max(width, height)) {
      ctx.beginPath();
      ctx.arc(width * focalX, height * focalY, Math.max(4, clipPortalRadius), 0, Math.PI * 2);
      ctx.clip();
    }

    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  // Live procedural VFX per scene (never motionless!)
  function renderSceneFX(idx, sc, localT, focalPxX, focalPxY, alpha) {
    if (alpha <= 0.02 || reducedMotion) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    // 1) Center vanishing-point speed embers / optical dust
    for (var i = 0; i < EMBERS.length; i++) {
      var em = EMBERS[i];
      var cycle = (em.phase + filmTime * em.speed * (idx === 2 ? 1.55 : 0.72)) % 1;
      var dist = Math.pow(cycle, 1.45) * Math.max(width, height) * 0.78;
      var px = focalPxX + Math.cos(em.angle) * dist;
      var py = focalPxY + Math.sin(em.angle) * dist * 0.65;
      var tail = dist * (idx === 2 ? 0.14 : 0.06);
      var tx = focalPxX + Math.cos(em.angle) * (dist - tail);
      var ty = focalPxY + Math.sin(em.angle) * (dist - tail) * 0.65;

      ctx.strokeStyle = i % 3 === 0 ? sc.accent : 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = em.size * (0.4 + cycle);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(px, py);
      ctx.stroke();
    }

    // 2) Scene-specific signature FX
    if (idx === 1) {
      // Spinning concentric telemetry rings over Hangar vortex
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.34)';
      ctx.lineWidth = 1.4;
      for (var r = 0; r < 3; r++) {
        ctx.save();
        ctx.translate(width * 0.5, height * 0.25);
        ctx.rotate(filmTime * (1.2 + r * 0.5) * (r % 2 ? -1 : 1));
        ctx.beginPath();
        ctx.ellipse(0, 0, 56 + r * 28, 16 + r * 7, 0, 0, Math.PI * 1.45);
        ctx.stroke();
        ctx.restore();
      }
    } else if (idx === 2) {
      // Pulsing vertical crimson-orange Playhead Laser Beam at (0.5, 0.52)
      var bw = 18 + Math.sin(filmTime * 8) * 6;
      var lg = ctx.createLinearGradient(focalPxX - bw, 0, focalPxX + bw, 0);
      lg.addColorStop(0, 'rgba(249, 115, 22, 0)');
      lg.addColorStop(0.5, 'rgba(255, 237, 213, 0.42)');
      lg.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(focalPxX - bw, 0, bw * 2, height);
    } else if (idx === 3) {
      // Slowly rotating ACID iris measurement rings around golden core
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.34)';
      ctx.lineWidth = 1.2;
      ctx.save();
      ctx.translate(focalPxX, focalPxY);
      ctx.rotate(filmTime * 0.35);
      ctx.setLineDash([12, 16]);
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(width, height) * 0.19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (idx === 4) {
      // Live sonic defense shockwaves & dual waveforms
      var shockR = ((filmTime * 0.55) % 1) * Math.max(width, height) * 0.55;
      ctx.strokeStyle = 'rgba(251, 146, 60, ' + (1 - shockR / (Math.max(width, height) * 0.55)) * 0.5 + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(focalPxX, focalPxY, shockR, 0, Math.PI * 2);
      ctx.stroke();
    } else if (idx === 5 && localT > 0.52) {
      // Radiant cinema screen flare building toward smooth #home transition
      var flareAlpha = clamp((localT - 0.52) / 0.48, 0, 0.38);
      var rg = ctx.createRadialGradient(focalPxX, focalPxY, 10, focalPxX, focalPxY, width * 0.58);
      rg.addColorStop(0, 'rgba(255, 255, 255, ' + flareAlpha + ')');
      rg.addColorStop(0.45, 'rgba(56, 189, 248, ' + (flareAlpha * 0.45) + ')');
      rg.addColorStop(1, 'transparent');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }

  // Seam Flash / Optical Portal Iris Light Wash right between SC i -> SC i+1
  function renderSeamFlare(sc, nextSc, seamT, fx, fy) {
    var intensity = Math.sin(seamT * Math.PI); // peaks cleanly at 0.50 midpoint
    if (intensity <= 0.02) return;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    if (sc.seamStyle === 'laser') {
      // Blinding vertical crimson-orange playhead beam flooding center out
      var beamHalf = width * (0.04 + intensity * 0.55);
      var grad = ctx.createLinearGradient(fx - beamHalf, 0, fx + beamHalf, 0);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, 'rgba(251, 146, 60, ' + (intensity * 0.72) + ')');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else {
      // Radial portal flash from vanishing point
      var maxR = Math.hypot(width, height) * 0.62;
      var rg = ctx.createRadialGradient(fx, fy, 8, fx, fy, maxR * (0.28 + intensity * 0.65));
      rg.addColorStop(0, 'rgba(255, 255, 255, ' + (intensity * 0.65) + ')');
      rg.addColorStop(0.35, sc.seamColor);
      rg.addColorStop(1, 'transparent');
      ctx.globalAlpha = intensity * 0.85;
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }

  function drawAudioWaveform(progress) {
    var wc = dom.waveCanvas;
    if (!wc) return;
    var wctx = wc.getContext('2d');
    if (!wctx) return;
    var rect = wc.getBoundingClientRect();
    var w = Math.max(120, Math.round(rect.width));
    var h = 18;
    if (wc.width !== w || wc.height !== h) {
      wc.width = w;
      wc.height = h;
    }

    wctx.clearRect(0, 0, w, h);
    var ar = isAr();
    var headRatio = ar ? 1 - progress : progress;
    var barCount = Math.floor(w / 4);

    for (var i = 0; i < barCount; i++) {
      var r = i / barCount;
      var amp = 0.25 + 0.72 * Math.abs(Math.sin(r * 38 + 0.6) * Math.cos(r * 17 + filmTime * (autoPlaying ? 2.5 : 0.25)));
      var bh = Math.max(2, amp * (h - 2));
      var distFromHead = Math.abs(r - headRatio);
      wctx.fillStyle = distFromHead < 0.08 ? '#4ade80' : 'rgba(52, 211, 153, 0.36)';
      wctx.fillRect(i * 4, (h - bh) * 0.5, 2, bh);
    }
  }

  function syncSceneHUD(idx, progress, localT) {
    var ar = isAr();
    var sc = SCENES[idx];

    if (dom.timecode) {
      var totalSec = progress * 54;
      var s = Math.floor(totalSec);
      var f = Math.floor((totalSec - s) * 24);
      var fmt = function (n) { return n < 10 ? '0' + n : String(n); };
      dom.timecode.textContent = '00:00:' + fmt(s) + ':' + fmt(f);
    }

    if (dom.playhead) {
      if (ar) dom.playhead.style.right = (progress * 100).toFixed(2) + '%';
      else dom.playhead.style.left = (progress * 100).toFixed(2) + '%';
    }

    if (dom.tracksWrap) {
      dom.tracksWrap.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    }

    if (dom.finaleBtns) {
      dom.finaleBtns.hidden = !(idx === 5 && localT >= 0.35);
    }

    if (idx === activeIdx) return;
    activeIdx = idx;
    section.setAttribute('data-act', String(idx));
    section.style.setProperty('--sw-accent', sc.accent);
    shiftMusicHarmony(idx);

    if (dom.scTag) dom.scTag.textContent = ar ? sc.tagAr : sc.tagEn;
    if (dom.actionTitle) {
      var words = ar ? sc.titleAr : sc.titleEn;
      dom.actionTitle.innerHTML = '';
      var s1 = document.createElement('span');
      s1.textContent = words[0];
      var s2 = document.createElement('span');
      s2.className = 'is-accent';
      s2.textContent = words[1];
      dom.actionTitle.appendChild(s1);
      dom.actionTitle.appendChild(s2);
    }
    if (dom.actionDesc) dom.actionDesc.textContent = ar ? sc.descAr : sc.descEn;

    if (dom.actionChips) {
      var chips = ar ? sc.chipsAr : sc.chipsEn;
      dom.actionChips.innerHTML = '';
      chips.forEach(function (label) {
        var span = document.createElement('span');
        span.textContent = label;
        dom.actionChips.appendChild(span);
      });
    }

    if (dom.inspSc) dom.inspSc.textContent = sc.inspCode;
    if (dom.inspRows) {
      var rows = ar ? sc.statsAr : sc.statsEn;
      dom.inspRows.innerHTML = '';
      rows.forEach(function (pair) {
        var row = document.createElement('div');
        row.className = 'sw-insp-row';
        var k = document.createElement('span');
        k.textContent = pair[0];
        var v = document.createElement('strong');
        v.textContent = pair[1];
        row.appendChild(k);
        row.appendChild(v);
        dom.inspRows.appendChild(row);
      });
    }

    if (dom.pipeline) {
      var btns = dom.pipeline.querySelectorAll('.sw-clip-btn');
      btns.forEach(function (b, bi) {
        b.classList.toggle('is-active', bi === idx);
      });
    }
  }

  function buildTimelineClips() {
    if (!dom.pipeline) return;
    var ar = isAr();
    dom.pipeline.innerHTML = '';
    SCENES.forEach(function (sc, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sw-clip-btn';
      btn.dataset.clip = String(i);
      btn.textContent = ar ? sc.clipAr : sc.clipEn;
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        dismissCurtain();
        autoPlaying = false;
        updatePlayUI();
        jumpToScene(i);
      });
      dom.pipeline.appendChild(btn);
    });
  }

  function jumpToScene(i) {
    var target = i === 0 ? 0.01 : clamp((i + 0.32) / SCENES.length, 0, 0.96);
    setScrollProgress(target, true);
  }

  function refreshLanguage() {
    var ar = isAr();
    buildTimelineClips();
    if (dom.curtainStatus) {
      dom.curtainStatus.textContent = ar
        ? 'الأنظمة متصلة · 6 مشاهد · 00:00:54:00'
        : 'SYSTEMS ONLINE · 6 SCENES · 00:00:54:00';
    }
    if (dom.enterFilm) dom.enterFilm.textContent = ar ? '▶ شاهد الفيلم' : '▶ WATCH FILM';
    if (dom.enterSilent) dom.enterSilent.textContent = ar ? 'دخول للموقع ↓' : 'SKIP TO SITE ↓';
    if (dom.curtainTip) {
      dom.curtainTip.textContent = ar
        ? 'اسكرول للطيران داخل المشاهد · أو استخدم مفاتيح [J] [K] [L]'
        : 'SCROLL TO FLY · PRESS [J] [K] [L] FOR PLAYBACK CONTROL';
    }
    if (dom.musicBtn) dom.musicBtn.textContent = ar ? 'الموسيقى' : 'MUSIC';
    if (dom.sfxBtn) dom.sfxBtn.textContent = ar ? 'المؤثرات' : 'SFX';
    if (dom.hireBtn) dom.hireBtn.textContent = ar ? 'وظفني الآن' : 'Hire me';
    if (dom.skipBtn) dom.skipBtn.textContent = ar ? 'تخطي ↓' : 'Skip ↓';
    if (dom.inspLabel) dom.inspLabel.textContent = ar ? 'فاحص التشغيل' : 'RUNTIME INSPECTOR';
    if (dom.ctaHire) dom.ctaHire.textContent = ar ? 'ابدأ مشروعك معي ←' : 'Start a Project →';
    if (dom.ctaLab) dom.ctaLab.textContent = ar ? 'استكشف الموقع والمعمل ↓' : 'Explore Site & Lab ↓';

    var curIdx = activeIdx >= 0 ? activeIdx : 0;
    activeIdx = -1;
    syncSceneHUD(curIdx, smoothProgress, 0.5);
  }

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(320, Math.round(rect.width));
    height = Math.max(240, Math.round(rect.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  function renderFrame(progress, vel) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, width, height);

    var n = SCENES.length;
    var scaled = clamp(progress, 0, 0.9999) * n;
    var idx = Math.floor(scaled);
    var localT = scaled - idx;
    var sc = SCENES[idx];
    var img = images[idx];

    // Dwell hold -> accelerate smoothly into portal seam at localT > 0.68
    var transitionStart = 0.68;
    var inSeam = localT > transitionStart && idx < n - 1;
    var seamT = inSeam ? (localT - transitionStart) / (1 - transitionStart) : 0;
    var easedSeam = seamT * seamT * (3 - 2 * seamT);

    // Subtle Steadicam dolly zoom + pointer parallax
    var breath = reducedMotion ? 0 : Math.sin(filmTime * 0.7) * 0.012;
    var baseZoom = 1.03 + localT * 0.14 + breath + easedSeam * 1.45;
    var driftX = smoothPX * -22;
    var driftY = smoothPY * -14;

    if (inSeam) {
      var nextSc = SCENES[idx + 1];
      var nextImg = images[idx + 1];

      // 1) Outgoing scene rockets forward into its center portal
      drawCoverAt(img, sc.focalX, sc.focalY, baseZoom, driftX * (1 - easedSeam), driftY * (1 - easedSeam), 1 - easedSeam * 0.25, null);

      // 2) Incoming scene opens cleanly THROUGH the exact portal vanishing point!
      var maxRad = Math.hypot(width, height) * 0.85;
      var portalRadius = Math.pow(easedSeam, 0.75) * maxRad;
      var nextZoom = 1.24 - easedSeam * 0.21;
      drawCoverAt(nextImg, nextSc.focalX, nextSc.focalY, nextZoom, driftX * easedSeam, driftY * easedSeam, clamp(easedSeam * 1.35, 0, 1), portalRadius);

      // 3) Portal flash & VFX bridge across the seam
      var fx = width * sc.focalX;
      var fy = height * sc.focalY;
      renderSceneFX(idx, sc, localT, fx, fy, 1 - easedSeam);
      renderSceneFX(idx + 1, nextSc, 0, width * nextSc.focalX, height * nextSc.focalY, easedSeam);
      renderSeamFlare(sc, nextSc, easedSeam, fx, fy);
    } else {
      drawCoverAt(img, sc.focalX, sc.focalY, baseZoom, driftX, driftY, 1, null);
      renderSceneFX(idx, sc, localT, width * sc.focalX, height * sc.focalY, 1);
    }

    // Subtle velocity hyperspace edge lines when user scrolls quickly
    var absVel = Math.abs(vel);
    if (!reducedMotion && absVel > 0.0025) {
      var fxV = width * sc.focalX;
      var fyV = height * sc.focalY;
      ctx.save();
      ctx.strokeStyle = sc.accent;
      ctx.globalAlpha = clamp(absVel * 24, 0, 0.45);
      ctx.lineWidth = 1.5;
      for (var k = 0; k < 18; k++) {
        var ang = (k / 18) * Math.PI * 2 + filmTime * 0.5;
        ctx.beginPath();
        ctx.moveTo(fxV + Math.cos(ang) * width * 0.14, fyV + Math.sin(ang) * height * 0.14);
        ctx.lineTo(fxV + Math.cos(ang) * width * 0.65, fyV + Math.sin(ang) * height * 0.65);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
    drawAudioWaveform(progress);
    syncSceneHUD(idx, progress, localT);
  }

  function tick(now) {
    var dt = Math.min(0.05, (now - lastRaf) / 1000);
    lastRaf = now;
    if (!reducedMotion) filmTime += dt;

    if (autoPlaying && !reducedMotion) {
      var rw = getRunway();
      var nextP = smoothProgress + dt / 42;
      if (nextP >= 0.96) {
        nextP = 0.96;
        autoPlaying = false;
        updatePlayUI();
      }
      window.scrollTo({ top: rw.top + rw.maxDist * nextP, behavior: 'auto' });
    }

    var rwNow = getRunway();
    var rect = section.getBoundingClientRect();
    var scrolled = -rect.top;
    targetProgress = clamp(scrolled / rwNow.maxDist, 0, 1);

    if (targetProgress > 0.025 && !curtainDismissed) {
      dismissCurtain();
    }

    smoothProgress = reducedMotion ? targetProgress : lerp(smoothProgress, targetProgress, 0.14);
    smoothPX = lerp(smoothPX, pointerX, 0.08);
    smoothPY = lerp(smoothPY, pointerY, 0.08);

    var vel = smoothProgress - lastProgress;
    lastProgress = smoothProgress;

    renderFrame(smoothProgress, vel);
    requestAnimationFrame(tick);
  }

  // Preload 6 scene frames
  SCENES.forEach(function (sc, idx) {
    var img = new Image();
    img.decoding = 'async';
    img.onload = function () { loadedCount++; };
    img.src = sc.imgSrc;
    images[idx] = img;
  });

  // Curtain Actions (100% silent by default; sound starts only via MUSIC / SFX controls)
  if (dom.enterFilm) {
    dom.enterFilm.addEventListener('click', function () {
      dismissCurtain();
      autoPlaying = true;
      updatePlayUI();
    });
  }

  if (dom.enterSilent) {
    dom.enterSilent.addEventListener('click', function () {
      dismissCurtain();
      autoPlaying = false;
      updatePlayUI();
      var home = document.getElementById('home');
      if (home) home.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  if (dom.playBtn) {
    dom.playBtn.addEventListener('click', function () {
      dismissCurtain();
      autoPlaying = !autoPlaying;
      if (autoPlaying && smoothProgress >= 0.94) setScrollProgress(0.01, false);
      updatePlayUI();
    });
  }

  if (dom.musicBtn) {
    dom.musicBtn.addEventListener('click', function () {
      setMusic(!audio.musicOn);
    });
  }

  if (dom.sfxBtn) {
    dom.sfxBtn.addEventListener('click', function () {
      if (!audio.sfxOn) ensureAudio();
      audio.sfxOn = !audio.sfxOn;
      dom.sfxBtn.setAttribute('aria-pressed', audio.sfxOn ? 'true' : 'false');
    });
  }

  if (dom.skipBtn) {
    dom.skipBtn.addEventListener('click', function () {
      dismissCurtain();
      autoPlaying = false;
      updatePlayUI();
      var home = document.getElementById('home');
      if (home) home.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Click / scrub along bottom NLE track
  if (dom.tracksWrap) {
    var scrubFromClientX = function (cx) {
      var r = dom.tracksWrap.getBoundingClientRect();
      var raw = clamp((cx - r.left) / Math.max(1, r.width), 0, 1);
      var p = isAr() ? 1 - raw : raw;
      dismissCurtain();
      autoPlaying = false;
      updatePlayUI();
      setScrollProgress(p, false);
    };
    dom.tracksWrap.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest('.sw-clip-btn')) return;
      scrubFromClientX(ev.clientX);
    });
  }

  // Keyboard J / K / L playback control (matching NLE editor workflow)
  document.addEventListener('keydown', function (ev) {
    var tag = ev.target && ev.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (window.scrollY > section.offsetTop + section.offsetHeight - 100) return;

    var key = ev.key.toLowerCase();
    if (key === 'k' || (key === ' ' && curtainDismissed)) {
      ev.preventDefault();
      dismissCurtain();
      autoPlaying = !autoPlaying;
      updatePlayUI();
    } else if (key === 'l') {
      dismissCurtain();
      jumpToScene(clamp((activeIdx >= 0 ? activeIdx : 0) + 1, 0, SCENES.length - 1));
    } else if (key === 'j') {
      dismissCurtain();
      jumpToScene(clamp((activeIdx >= 0 ? activeIdx : 0) - 1, 0, SCENES.length - 1));
    }
  });

  // Hand back control immediately when manual wheel / touch occurs
  var yieldToManualScroll = function () {
    if (autoPlaying) {
      autoPlaying = false;
      updatePlayUI();
    }
  };
  window.addEventListener('wheel', yieldToManualScroll, { passive: true });
  window.addEventListener('touchstart', yieldToManualScroll, { passive: true });

  section.addEventListener('pointermove', function (e) {
    if (reducedMotion) return;
    pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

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
  resize();
  refreshLanguage();
  updatePlayUI();
  requestAnimationFrame(tick);
})();
