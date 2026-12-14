/* ==========================================================================
   Scroll-World 3D Coding Cinema Engine
   60 FPS 3D Perspective Camera Flight · 5 Coding Movie Acts · Auto-Play
   Interactive Timeline Scrubber · Web Audio Synth Score · EN/AR Bilingual
   ========================================================================== */
(function () {
  'use strict';

  var section = document.getElementById('scroll-world');
  var canvas = document.getElementById('sw-canvas');
  if (!section || !canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var dom = {
    recBadge: document.getElementById('sw-rec-badge'),
    timecode: document.getElementById('sw-timecode'),
    pipeline: document.getElementById('sw-pipeline'),
    playBtn: document.getElementById('sw-play-btn'),
    audioBtn: document.getElementById('sw-audio-btn'),
    skipBtn: document.getElementById('sw-skip-btn'),
    replayBtn: document.getElementById('sw-replay-btn'),
    finale: document.getElementById('sw-finale'),
    finaleCode: document.getElementById('sw-finale-code'),
    finaleTitle: document.getElementById('sw-finale-title'),
    finaleSub: document.getElementById('sw-finale-sub'),
    ctaHire: document.getElementById('sw-cta-hire'),
    ctaLab: document.getElementById('sw-cta-lab'),
    codeBeat: document.getElementById('sw-code-beat'),
    subTitle: document.getElementById('sw-subtitle-title'),
    stageChip: document.getElementById('sw-stage-chip'),
    scrollCue: document.getElementById('sw-scroll-cue'),
    scrubTrack: document.getElementById('sw-scrub-track'),
    scrubFill: document.getElementById('sw-scrub-fill')
  };

  var ACTS = [
    {
      labelEn: '01 ARCHITECT',
      labelAr: '01 المعمارية',
      codeEn: 'ACT I · SCHEMA — CREATE TABLE ledger_entries (id UUID PRIMARY KEY, balance NUMERIC NOT NULL);',
      codeAr: 'المشهد 01 · التخطيط — CREATE TABLE ledger_entries (id UUID PRIMARY KEY);',
      subEn: 'Every indestructible system begins before a single pixel — normalized PostgreSQL graphs and strict TypeScript contracts.',
      subAr: 'كل نظام قوي بيبدأ قبل رسم أي بكسل — هيكلة PostgreSQL محكمة وعقود TypeScript بدون أي ثغرات.',
      chipEn: 'PostgreSQL · TypeScript 5.8 · ER Topology',
      chipAr: 'PostgreSQL · TypeScript 5.8 · هندسة البيانات'
    },
    {
      labelEn: '02 ACID CORE',
      labelAr: '02 المحرك',
      codeEn: 'ACT II · ENGINE — BEGIN ISOLATION LEVEL SERIALIZABLE; SELECT qty FOR UPDATE SKIP LOCKED; COMMIT;',
      codeAr: 'المشهد 02 · المحرك — BEGIN SERIALIZABLE; SELECT qty FOR UPDATE; COMMIT;',
      subEn: 'Diving inside the transaction core: zero-deadlock atomic writes, Redis sub-millisecond caching, and deterministic APIs.',
      subAr: 'داخل قلب المعاملات: عمليات مالية ذرية بدون تعارض، تخزين مؤقت فائق السرعة، وواجهات برمجية دقيقة.',
      chipEn: 'ACID Transactions · Redis · 0.4ms p99',
      chipAr: 'معاملات ذرية · Redis · سرعة 0.4ms'
    },
    {
      labelEn: '03 UI MATRIX',
      labelAr: '03 الواجهات',
      codeEn: 'ACT III · COMPILE — <AppShell dir={locale === "ar" ? "rtl" : "ltr"} theme={activePalette} />',
      codeAr: 'المشهد 03 · الواجهات — <AppShell dir="rtl" responsive="320px..4K" />',
      subEn: 'Assembling modular React 19 & Next.js interfaces in real time — snapping tokens seamlessly between English LTR and Arabic RTL.',
      subAr: 'تجميع واجهات React 19 و Next.js في الزمن الحقيقي — تحوّل فوري متناغم بين العربية RTL والإنجليزية LTR.',
      chipEn: 'Next.js 15 · React 19 · Bilingual RTL/LTR',
      chipAr: 'Next.js 15 · React 19 · عربي RTL / إنجليزي'
    },
    {
      labelEn: '04 DEFENSE',
      labelAr: '04 الحماية',
      codeEn: 'ACT IV · SHIELD — BLOCKED SQLi/XSS [403] · PLAYWRIGHT E2E SUITE: 148/148 PASSED',
      codeAr: 'المشهد 04 · الدرع الأمني — صد هجمات SQLi/XSS [403] · اختبارات الجودة: 148/148 ناجح',
      subEn: 'Hardening under live fire: deflecting injection probes with layered RBAC & JWT validation while automated E2E lasers verify zero regressions.',
      subAr: 'اختبار تحت ضغط حقيقي: صد الهجمات عبر طبقات RBAC و JWT بينما تمسح اختبارات Playwright الكود للتأكد من خلوّه من الأخطاء.',
      chipEn: 'Zero-Trust RBAC · Playwright QA · Rate Limiting',
      chipAr: 'أمن Zero-Trust · فحص Playwright · حماية API'
    },
    {
      labelEn: '05 LAUNCH',
      labelAr: '05 الإطلاق',
      codeEn: 'ACT V · DEPLOY — CAIRO -> FRA -> IAD [200 OK · 99.98% UPTIME · READY FOR YOUR PROJECT]',
      codeAr: 'المشهد 05 · الإطلاق — من القاهرة للعالم [200 OK · جاهز لمشروعك القادم]',
      subEn: 'Cleared for production: global edge telemetry locked, zero-downtime deployment live from Cairo to the world.',
      subAr: 'تم الإطلاق للإنتاج الفعلي: استقرار 99.98% بدون توقف، وجاهز لتنفيذ مشروعك القادم بنفس الكفاءة.',
      chipEn: 'Production Ready · Global Edge · Full-Stack & Security',
      chipAr: 'جاهز للإنتاج · انتشار عالمي · متكامل'
    }
  ];

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var width = 0;
  var height = 0;
  var dpr = 1;

  // Timeline state
  var targetProgress = 0;
  var smoothProgress = 0;
  var lastProgress = 0;
  var autoPlaying = false;
  var lastRafTime = performance.now();
  var filmTime = 0;
  var activeActIdx = -1;
  var pointerX = 0;
  var pointerY = 0;
  var smoothPX = 0;
  var smoothPY = 0;
  var shakeIntensity = 0;

  // Pre-seeded 3D space particles (starfield / data dust)
  var PARTICLES = [];
  for (var p = 0; p < 260; p++) {
    PARTICLES.push({
      x: (Math.random() - 0.5) * 2600,
      y: (Math.random() - 0.5) * 1600,
      z: Math.random() * 2400 + 80,
      speed: 0.6 + Math.random() * 1.4,
      gold: Math.random() > 0.72
    });
  }

  // Threat streaks for Act IV
  var THREATS = [];
  var ATTACK_TAGS = ["' OR 1=1--", '<script>', 'JWT_FORGE', 'BRUTE_AUTH', 'XSS_PAYLOAD', 'CSRF_PROBE'];
  for (var th = 0; th < 14; th++) {
    var ang = (th / 14) * Math.PI * 2;
    THREATS.push({
      angle: ang,
      radius: 900 + (th % 3) * 240,
      phase: (th * 0.19) % 1,
      speed: 0.42 + (th % 4) * 0.11,
      tag: ATTACK_TAGS[th % ATTACK_TAGS.length]
    });
  }

  // Code lines typed live in Act I
  var ACT1_CODE = [
    'CREATE TABLE ledger_tx (',
    '  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),',
    '  account_id UUID REFERENCES accounts(id),',
    '  amount BIGINT NOT NULL CHECK (amount <> 0),',
    '  created_at TIMESTAMPTZ DEFAULT now()',
    ');',
    'CREATE INDEX idx_ledger_acc ON ledger_tx(account_id);'
  ];

  // SQL/TS rings for Act II tunnel
  var TUNNEL_TOKENS = [
    'BEGIN ISOLATION SERIALIZABLE',
    'SELECT * FOR UPDATE SKIP LOCKED',
    'REDIS.GET("session:rbac") -> 0.3ms',
    'COMMIT TRANSACTION :: 0 DEADLOCKS',
    'ZOD.PARSE(payload) -> VALID',
    'PG.POOL.QUERY($1, $2) -> 200 OK'
  ];

  // Synth Web Audio Score (100% self-contained, zero external files)
  var audioState = {
    enabled: false,
    ctx: null,
    master: null,
    oscLow: null,
    oscPad1: null,
    oscPad2: null,
    filter: null,
    lastAct: -1
  };
  var ACT_CHORDS = [
    [65.41, 130.81, 196.0],   // C2 minor architectural tension
    [73.42, 146.83, 220.0],   // D2 forward engine pulse
    [82.41, 164.81, 246.94],  // E2 luminous UI matrix
    [69.3, 138.59, 196.0],    // C#2 / G tritone cyber alert
    [65.41, 164.81, 261.63]   // C major open production dawn
  ];

  function startAudio() {
    if (audioState.ctx) {
      if (audioState.ctx.state === 'suspended') audioState.ctx.resume();
      if (audioState.master) {
        audioState.master.gain.setTargetAtTime(0.14, audioState.ctx.currentTime, 0.25);
      }
      audioState.enabled = true;
      updateAudioBtn();
      return;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = new AC();
      var master = ac.createGain();
      master.gain.value = 0.001;

      var filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      filter.Q.value = 2.4;

      var oscLow = ac.createOscillator();
      oscLow.type = 'sawtooth';
      oscLow.frequency.value = ACT_CHORDS[0][0];

      var osc1 = ac.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.value = ACT_CHORDS[0][1];

      var osc2 = ac.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = ACT_CHORDS[0][2];

      oscLow.connect(filter);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(master);
      master.connect(ac.destination);

      oscLow.start();
      osc1.start();
      osc2.start();

      master.gain.setTargetAtTime(0.14, ac.currentTime, 0.35);

      audioState.ctx = ac;
      audioState.master = master;
      audioState.filter = filter;
      audioState.oscLow = oscLow;
      audioState.oscPad1 = osc1;
      audioState.oscPad2 = osc2;
      audioState.enabled = true;
      updateAudioBtn();
    } catch (e) {
      audioState.enabled = false;
    }
  }

  function stopAudio() {
    audioState.enabled = false;
    if (audioState.ctx && audioState.master) {
      audioState.master.gain.setTargetAtTime(0.0001, audioState.ctx.currentTime, 0.2);
    }
    updateAudioBtn();
  }

  function shiftAudioChord(actIdx) {
    if (!audioState.enabled || !audioState.ctx || actIdx === audioState.lastAct) return;
    audioState.lastAct = actIdx;
    var chord = ACT_CHORDS[actIdx] || ACT_CHORDS[0];
    var now = audioState.ctx.currentTime;
    audioState.oscLow.frequency.setTargetAtTime(chord[0], now, 0.35);
    audioState.oscPad1.frequency.setTargetAtTime(chord[1], now, 0.35);
    audioState.oscPad2.frequency.setTargetAtTime(chord[2], now, 0.35);
    // Brief filter swell on act transition
    audioState.filter.frequency.cancelScheduledValues(now);
    audioState.filter.frequency.setValueAtTime(1150, now);
    audioState.filter.frequency.exponentialRampToValueAtTime(actIdx === 3 ? 820 : 480, now + 0.7);
  }

  function isAr() {
    return document.documentElement.lang === 'ar';
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function updateAudioBtn() {
    if (!dom.audioBtn) return;
    var ar = isAr();
    dom.audioBtn.setAttribute('aria-pressed', audioState.enabled ? 'true' : 'false');
    dom.audioBtn.textContent = audioState.enabled
      ? (ar ? '♪ الصوت: يعمل' : '♪ Score: On')
      : (ar ? '♪ الصوت: إيقاف' : '♪ Score: Off');
  }

  function updatePlayBtn() {
    if (!dom.playBtn) return;
    var ar = isAr();
    dom.playBtn.setAttribute('aria-pressed', autoPlaying ? 'true' : 'false');
    dom.playBtn.textContent = autoPlaying
      ? (ar ? '❚❚ إيقاف مؤقت' : '❚❚ Pause Film')
      : (ar ? '▶ شاهد الفيلم' : '▶ Watch Film');
  }

  function buildChapterPills() {
    if (!dom.pipeline) return;
    var ar = isAr();
    dom.pipeline.innerHTML = '';
    ACTS.forEach(function (act, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sw-step-btn';
      btn.dataset.act = String(idx);
      btn.textContent = ar ? act.labelAr : act.labelEn;
      btn.addEventListener('click', function () {
        autoPlaying = false;
        updatePlayBtn();
        jumpToAct(idx);
      });
      dom.pipeline.appendChild(btn);
    });
  }

  function getRunway() {
    var top = section.offsetTop;
    var maxDist = Math.max(1, section.offsetHeight - window.innerHeight);
    return { top: top, maxDist: maxDist };
  }

  function jumpToAct(idx) {
    var rw = getRunway();
    var targetP = idx === 0 ? 0.02 : clamp(idx * 0.2 + 0.08, 0, 0.96);
    var destY = rw.top + rw.maxDist * targetP;
    window.scrollTo({ top: destY, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  function setProgressDirect(p) {
    var rw = getRunway();
    window.scrollTo({ top: rw.top + rw.maxDist * clamp(p, 0, 1), behavior: 'auto' });
  }

  function syncTextUI(actIdx, progress) {
    var ar = isAr();
    if (dom.recBadge) {
      dom.recBadge.textContent = (ar ? 'مشهد ' : 'ACT ') + '0' + (actIdx + 1) + ' / 05';
    }
    if (dom.timecode) {
      var totalSec = progress * 60;
      var mins = Math.floor(totalSec / 60);
      var secs = Math.floor(totalSec % 60);
      var frames = Math.floor((totalSec * 24) % 24);
      var fmt = function (n) { return n < 10 ? '0' + n : String(n); };
      dom.timecode.textContent = '00:' + fmt(mins) + ':' + fmt(secs) + ':' + fmt(frames);
    }

    if (dom.scrubFill) {
      dom.scrubFill.style.width = (progress * 100).toFixed(2) + '%';
    }
    if (dom.scrubTrack) {
      dom.scrubTrack.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    }
    if (dom.scrollCue) {
      dom.scrollCue.classList.toggle('is-hidden', progress > 0.05 || autoPlaying);
      dom.scrollCue.textContent = ar
        ? 'اسكرول أو اضغط شاهد الفيلم للطيران عبر 5 مشاهد ↓'
        : 'Scroll or press Watch Film to fly through all 5 acts ↓';
    }

    if (dom.finale) {
      var showFinale = progress >= 0.87;
      dom.finale.hidden = !showFinale;
    }

    if (actIdx === activeActIdx) return;
    activeActIdx = actIdx;
    section.setAttribute('data-act', String(actIdx));
    shiftAudioChord(actIdx);

    var act = ACTS[actIdx];
    if (dom.codeBeat) dom.codeBeat.textContent = ar ? act.codeAr : act.codeEn;
    if (dom.subTitle) dom.subTitle.textContent = ar ? act.subAr : act.subEn;
    if (dom.stageChip) dom.stageChip.textContent = ar ? act.chipAr : act.chipEn;

    if (dom.pipeline) {
      var btns = dom.pipeline.querySelectorAll('.sw-step-btn');
      btns.forEach(function (b, i) {
        b.classList.toggle('is-active', i === actIdx);
      });
    }
  }

  function refreshLang() {
    var ar = isAr();
    buildChapterPills();
    updatePlayBtn();
    updateAudioBtn();
    if (dom.skipBtn) dom.skipBtn.textContent = ar ? 'تخطي للموقع ↓' : 'Skip ↓';
    if (dom.replayBtn) dom.replayBtn.textContent = ar ? '↺ إعادة الفيلم' : '↺ Replay Film';
    if (dom.finaleCode) {
      dom.finaleCode.textContent = ar
        ? 'SYS.DEPLOY // الحالة: 200 OK · تشغيل بدون توقف'
        : 'SYS.DEPLOY // STATUS: 200 OK · ZERO DOWNTIME';
    }
    if (dom.finaleTitle) {
      dom.finaleTitle.textContent = ar
        ? 'أنظمة برمجية مبنية للثبات تحت أي ضغط'
        : 'Systems Engineered To Scale Under Pressure';
    }
    if (dom.finaleSub) {
      dom.finaleSub.textContent = ar
        ? 'جرجس صبري — مهندس برمجيات Full-Stack وأمن سيبراني من القاهرة. جاهز لتحويل فكرتك لنظام إنتاجي متكامل.'
        : 'Gerges Sabry — Full-Stack & Security Architect in Cairo. Ready to ship your next production platform.';
    }
    if (dom.ctaHire) dom.ctaHire.textContent = ar ? 'ابدأ مشروعك معي ←' : 'Start a Project →';
    if (dom.ctaLab) dom.ctaLab.textContent = ar ? 'ادخل مختبر الأمن والألعاب ↓' : 'Enter Cyber Lab & Games ↓';

    var forceAct = activeActIdx >= 0 ? activeActIdx : 0;
    activeActIdx = -1;
    syncTextUI(forceAct, smoothProgress);
  }

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(320, Math.round(rect.width));
    height = Math.max(240, Math.round(rect.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  // 3D Camera projection helper
  function project(wx, wy, wz, cam) {
    var dx = wx - cam.x;
    var dy = wy - cam.y;
    var dz = wz - cam.z;

    // Yaw around Y
    var cy = Math.cos(cam.yaw);
    var sy = Math.sin(cam.yaw);
    var x1 = dx * cy - dz * sy;
    var z1 = dx * sy + dz * cy;

    // Pitch around X
    var cp = Math.cos(cam.pitch);
    var sp = Math.sin(cam.pitch);
    var y2 = dy * cp - z1 * sp;
    var z2 = dy * sp + z1 * cp;

    // Roll around Z
    var cr = Math.cos(cam.roll);
    var sr = Math.sin(cam.roll);
    var rx = x1 * cr - y2 * sr;
    var ry = x1 * sr + y2 * cr;

    if (z2 < 24) return null;
    var scale = cam.fov / z2;
    return {
      x: width * 0.5 + rx * scale,
      y: height * 0.5 + ry * scale,
      s: scale,
      z: z2
    };
  }

  function drawLine3D(a, b, cam) {
    var pa = project(a[0], a[1], a[2], cam);
    var pb = project(b[0], b[1], b[2], cam);
    if (!pa || !pb) return;
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.stroke();
  }

  function drawPerspectiveGrid(cam, colorHex, yLevel, alpha) {
    ctx.save();
    ctx.strokeStyle = colorHex;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1;
    var baseZ = Math.floor(cam.z / 220) * 220;
    for (var i = 1; i <= 14; i++) {
      var gz = baseZ + i * 220;
      drawLine3D([-1800, yLevel, gz], [1800, yLevel, gz], cam);
    }
    for (var gx = -1600; gx <= 1600; gx += 200) {
      drawLine3D([gx, yLevel, baseZ + 120], [gx, yLevel, baseZ + 3100], cam);
    }
    ctx.restore();
  }

  function drawHologramTerminal(wx, wy, wz, w, h, title, lines, localProgress, cam, accent) {
    var tl = project(wx - w * 0.5, wy - h * 0.5, wz, cam);
    var tr = project(wx + w * 0.5, wy - h * 0.5, wz, cam);
    var bl = project(wx - w * 0.5, wy + h * 0.5, wz, cam);
    var br = project(wx + w * 0.5, wy + h * 0.5, wz, cam);
    if (!tl || !tr || !bl || !br) return;

    var panelW = tr.x - tl.x;
    var panelH = bl.y - tl.y;
    if (panelW < 40 || panelH < 30) return;

    ctx.save();
    ctx.fillStyle = 'rgba(4, 10, 24, 0.78)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Terminal header strip
    var headerH = clamp(panelH * 0.14, 14, 28);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.fillRect(tl.x, tl.y, panelW, headerH);

    var fontSize = clamp(panelW * 0.036, 8, 13);
    ctx.font = '700 ' + fontSize + 'px "JetBrains Mono", monospace';
    ctx.fillStyle = '#e0f2fe';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, tl.x + 10, tl.y + headerH * 0.5);

    // Typed lines (keeps typing smoothly via filmTime even when parked at Act I)
    var totalChars = 0;
    for (var c = 0; c < lines.length; c++) totalChars += lines[c].length;
    var typePhase = Math.max(localProgress * 1.4, ((filmTime * 0.22) % 1));
    var visibleChars = Math.floor(totalChars * clamp(typePhase * 1.15 + 0.12, 0.12, 1));
    var drawn = 0;

    ctx.font = '500 ' + clamp(fontSize * 0.9, 7, 12) + 'px "JetBrains Mono", monospace';
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var y = tl.y + headerH + 12 + i * (fontSize * 1.45);
      if (y > bl.y - 8) break;
      var rem = visibleChars - drawn;
      if (rem <= 0) break;
      var slice = line.slice(0, rem);
      drawn += line.length;

      ctx.fillStyle = i === 0 || i === lines.length - 1 ? '#fde68a' : '#7dd3fc';
      ctx.fillText(slice, tl.x + 10, y);

      if (rem < line.length && Math.floor(filmTime * 4) % 2 === 0) {
        var tw = ctx.measureText(slice).width;
        ctx.fillStyle = accent;
        ctx.fillRect(tl.x + 12 + tw, y - fontSize * 0.5, 6, fontSize);
      }
    }
    ctx.restore();
  }

  // Act I: Architect Studio — ER Topology + Live Typing Terminals
  function renderAct1(cam, localT, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    drawPerspectiveGrid(cam, '#1e3a8a', 260, alpha * 0.55);

    // Volumetric searchlights from top
    var beamGrad = ctx.createLinearGradient(width * 0.5, 0, width * 0.5, height);
    beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
    beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = beamGrad;
    var sway = Math.sin(filmTime * 0.7) * width * 0.08;
    ctx.beginPath();
    ctx.moveTo(width * 0.44 + sway, 0);
    ctx.lineTo(width * 0.56 + sway, 0);
    ctx.lineTo(width * 0.76 + sway, height);
    ctx.lineTo(width * 0.24 + sway, height);
    ctx.closePath();
    ctx.fill();

    var spread = clamp(width / 960, 0.36, 1);

    // Central 3D ER Database Graph Nodes
    var nodes = [
      { id: 'USERS', x: -320 * spread, y: -115, z: cam.z + 780, color: '#38bdf8' },
      { id: 'ORDERS', x: 0, y: -165, z: cam.z + 640, color: '#eab308' },
      { id: 'LEDGER_TX', x: 330 * spread, y: -95, z: cam.z + 780, color: '#34d399' },
      { id: 'AUDIT_LOG', x: 0, y: 110, z: cam.z + 860, color: '#38bdf8' }
    ];

    // Draw edges + moving packets
    var edges = [[0, 1], [1, 2], [1, 3], [0, 3], [2, 3]];
    for (var e = 0; e < edges.length; e++) {
      var na = nodes[edges[e][0]];
      var nb = nodes[edges[e][1]];
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
      ctx.lineWidth = 1.6;
      drawLine3D([na.x, na.y, na.z], [nb.x, nb.y, nb.z], cam);

      var pt = (filmTime * 0.7 + e * 0.21) % 1;
      var px3 = lerp(na.x, nb.x, pt);
      var py3 = lerp(na.y, nb.y, pt);
      var pz3 = lerp(na.z, nb.z, pt);
      var p2 = project(px3, py3, pz3, cam);
      if (p2) {
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(p2.x, p2.y, clamp(p2.s * 6, 2, 6), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw nodes as glowing 3D cylinders/diamonds
    for (var n = 0; n < nodes.length; n++) {
      var nd = nodes[n];
      var p = project(nd.x, nd.y, nd.z, cam);
      if (!p) continue;
      var r = clamp(p.s * 42, 16, 46);
      ctx.strokeStyle = nd.color;
      ctx.fillStyle = 'rgba(7, 16, 36, 0.88)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 ' + clamp(r * 0.28, 9, 13) + 'px "JetBrains Mono", monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(nd.id, p.x, p.y);
    }

    // Floating holographic live coding editor in foreground right/left
    var termW1 = 380 * spread;
    var termW2 = 340 * spread;
    drawHologramTerminal(
      -260 * spread, 48, cam.z + 540, termW1, 195,
      'schema.sql :: POSTGRESQL 17',
      ACT1_CODE,
      localT,
      cam,
      'rgba(56, 189, 248, 0.65)'
    );

    drawHologramTerminal(
      275 * spread, 62, cam.z + 580, termW2, 175,
      'contracts.ts :: STRICT MODE',
      [
        'export interface TxOrder {',
        '  readonly id: UUID;',
        '  amountCents: bigint;',
        '  isolation: "SERIALIZABLE";',
        '}'
      ],
      localT,
      cam,
      'rgba(234, 179, 8, 0.65)'
    );
    ctx.restore();
  }

  // Act II: High-Speed 3D ACID Fiber Tunnel
  function renderAct2(cam, localT, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;

    // 16 receding octagonal tunnel rings
    var step = 160;
    var baseZ = Math.floor(cam.z / step) * step;
    for (var i = 1; i <= 16; i++) {
      var rz = baseZ + i * step;
      var fade = clamp(1 - i / 17, 0.08, 0.85) * alpha;
      var pulse = Math.sin(filmTime * 5 - i * 0.5) * 0.5 + 0.5;
      ctx.strokeStyle = i % 3 === 0
        ? 'rgba(234, 179, 8, ' + (fade * 0.75) + ')'
        : 'rgba(56, 189, 248, ' + (fade * (0.4 + pulse * 0.4)) + ')';
      ctx.lineWidth = i < 4 ? 2.2 : 1.3;

      var rad = 420;
      var rot = filmTime * 0.35 + i * 0.09;
      ctx.beginPath();
      var started = false;
      for (var s = 0; s <= 8; s++) {
        var a = rot + (s / 8) * Math.PI * 2;
        var pt = project(Math.cos(a) * rad, Math.sin(a) * rad * 0.78, rz, cam);
        if (!pt) continue;
        if (!started) {
          ctx.moveTo(pt.x, pt.y);
          started = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();

      // Floating SQL code token streaming along ring walls
      if (i % 2 === 0 && i < 12) {
        var tok = TUNNEL_TOKENS[(i / 2) % TUNNEL_TOKENS.length];
        var side = i % 4 === 0 ? -1 : 1;
        var tp = project(side * 250, Math.sin(i + filmTime) * 110, rz, cam);
        if (tp) {
          var fs = clamp(tp.s * 16, 8, 16);
          ctx.font = '700 ' + fs + 'px "JetBrains Mono", monospace';
          ctx.fillStyle = side < 0 ? 'rgba(125, 211, 252, ' + fade + ')' : 'rgba(253, 230, 138, ' + fade + ')';
          ctx.textAlign = 'center';
          ctx.fillText(tok, tp.x, tp.y);
        }
      }
    }

    // Center Reactor Core + Throughput HUD
    var coreP = project(0, 0, cam.z + 1150, cam);
    if (coreP) {
      var cr = clamp(coreP.s * 140, 26, 95);
      var cg = ctx.createRadialGradient(coreP.x, coreP.y, 4, coreP.x, coreP.y, cr * 2.2);
      cg.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
      cg.addColorStop(0.35, 'rgba(56, 189, 248, 0.55)');
      cg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(coreP.x, coreP.y, cr * 2.2, 0, Math.PI * 2);
      ctx.fill();

      var tps = Math.round(11400 + Math.sin(filmTime * 6) * 1420 + localT * 3200);
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText('ACID CORE // ' + tps.toLocaleString() + ' TX/SEC', coreP.x, coreP.y - cr - 18);
    }

    ctx.restore();
  }

  // Act III: UI Matrix — 3D Snapping Wireframes & Bilingual RTL/LTR Flip
  function renderAct3(cam, localT, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    drawPerspectiveGrid(cam, '#0e7490', 250, alpha * 0.45);

    var spread = clamp(width / 960, 0.42, 1);
    var rtlPhase = Math.sin(filmTime * 1.4) > 0;
    var cards = [
      { x: (rtlPhase ? 250 : -250) * spread, y: -80, z: cam.z + 620, w: 300 * spread, h: 170, label: rtlPhase ? '<PosArabic dir="rtl" />' : '<PosDashboard dir="ltr" />', c: '#38bdf8' },
      { x: (rtlPhase ? -235 : 235) * spread, y: -50, z: cam.z + 700, w: 280 * spread, h: 160, label: 'TOKEN MATRIX :: 60FPS', c: '#34d399' },
      { x: 0, y: 10, z: cam.z + 520, w: 390 * spread, h: 220, label: rtlPhase ? 'نظام نقاط البيع — واجهة لحظية' : 'NEXT.JS 15 :: MODULAR UI FOUNDRY', c: '#eab308' }
    ];

    for (var k = 0; k < cards.length; k++) {
      var card = cards[k];
      var wobbleY = Math.sin(filmTime * 1.8 + k * 1.4) * 12;
      var tl = project(card.x - card.w * 0.5, card.y - card.h * 0.5 + wobbleY, card.z, cam);
      var br = project(card.x + card.w * 0.5, card.y + card.h * 0.5 + wobbleY, card.z, cam);
      if (!tl || !br) continue;
      var pw = br.x - tl.x;
      var ph = br.y - tl.y;

      ctx.fillStyle = 'rgba(6, 15, 34, 0.72)';
      ctx.strokeStyle = card.c;
      ctx.lineWidth = 1.6;
      ctx.fillRect(tl.x, tl.y, pw, ph);
      ctx.strokeRect(tl.x, tl.y, pw, ph);

      // Inner UI wireframe skeleton blocks snapping
      var barY = tl.y + ph * 0.24;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.fillRect(tl.x + 12, barY, pw * 0.42, ph * 0.14);
      ctx.fillStyle = 'rgba(234, 179, 8, 0.24)';
      ctx.fillRect(tl.x + pw * 0.52, barY, pw * 0.38, ph * 0.46);
      ctx.fillStyle = 'rgba(52, 211, 153, 0.18)';
      ctx.fillRect(tl.x + 12, barY + ph * 0.22, pw * 0.34, ph * 0.38);

      ctx.font = '700 ' + clamp(pw * 0.04, 9, 13) + 'px "JetBrains Mono", monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'left';
      ctx.fillText(card.label, tl.x + 12, tl.y + 18);
    }

    // Optical RTL <-> LTR Mode Indicator Top Center
    var hudP = project(0, -175, cam.z + 520, cam);
    if (hudP) {
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillStyle = rtlPhase ? '#fde68a' : '#7dd3fc';
      ctx.textAlign = 'center';
      ctx.fillText(
        rtlPhase ? '[ MODE: RTL ARABIC LAYOUT SYNCED ]' : '[ MODE: LTR ENGLISH LAYOUT SYNCED ]',
        hudP.x,
        hudP.y
      );
    }

    ctx.restore();
  }

  // Act IV: Zero-Trust Defense Shield & Playwright QA Laser Sweep
  function renderAct4(cam, localT, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    drawPerspectiveGrid(cam, '#7f1d1d', 260, alpha * 0.5);

    var coreZ = cam.z + 640;
    var shieldP = project(0, 0, coreZ, cam);
    if (shieldP) {
      var sRad = clamp(shieldP.s * 145, 55, 130);

      // Rotating wireframe geodesic shield rings
      for (var ring = 0; ring < 3; ring++) {
        ctx.save();
        ctx.translate(shieldP.x, shieldP.y);
        ctx.rotate(filmTime * (0.6 + ring * 0.35) * (ring % 2 ? 1 : -1));
        ctx.strokeStyle = ring === 2 ? 'rgba(52, 211, 153, 0.85)' : 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (var v = 0; v <= 6; v++) {
          var va = (v / 6) * Math.PI * 2;
          var rx = Math.cos(va) * sRad * (1 - ring * 0.14);
          var ry = Math.sin(va) * sRad * (1 - ring * 0.14);
          if (v === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Incoming red cyber attacks deflected on shield perimeter
      for (var t = 0; t < THREATS.length; t++) {
        var thr = THREATS[t];
        var prog = (filmTime * thr.speed + thr.phase) % 1;
        var dist = lerp(920, 155, prog);
        var tx = Math.cos(thr.angle) * dist;
        var ty = Math.sin(thr.angle) * dist * 0.72;
        var tailDist = dist + 140;
        var kx = Math.cos(thr.angle) * tailDist;
        var ky = Math.sin(thr.angle) * tailDist * 0.72;

        var pHead = project(tx, ty, coreZ, cam);
        var pTail = project(kx, ky, coreZ, cam);
        if (pHead && pTail) {
          ctx.strokeStyle = prog > 0.85 ? '#34d399' : '#f43f5e';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(pTail.x, pTail.y);
          ctx.lineTo(pHead.x, pHead.y);
          ctx.stroke();

          if (prog < 0.78) {
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.fillStyle = '#fda4af';
            ctx.textAlign = 'center';
            ctx.fillText(thr.tag, pHead.x, pHead.y - 8);
          } else {
            // Deflection shock ripple on shield impact
            ctx.strokeStyle = 'rgba(56, 189, 248, ' + (1 - (prog - 0.85) * 6) + ')';
            ctx.beginPath();
            ctx.arc(pHead.x, pHead.y, (prog - 0.78) * 90, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // Shield status label
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillStyle = '#34d399';
      ctx.textAlign = 'center';
      ctx.fillText('RBAC SHIELD: ACTIVE · 148/148 PLAYWRIGHT PASS', shieldP.x, shieldP.y + sRad + 26);
    }

    // Sweeping Emerald QA Verification Beam
    var sweepX = ((filmTime * 280) % (width + 200)) - 100;
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sweepX, 0);
    ctx.lineTo(sweepX, height);
    ctx.stroke();

    ctx.restore();
  }

  // Act V: Cairo Skyline Silhouette & Global Edge Deployment Arcs
  function renderAct5(cam, localT, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    drawPerspectiveGrid(cam, '#854d0e', 260, alpha * 0.4);

    // Stylized 3D glowing Cairo skyline towers on the horizon
    var towers = [
      [-620, 140], [-510, 190], [-400, 130], [-280, 220], [-140, 175],
      [0, 285], // Cairo Tower spire center
      [150, 180], [290, 230], [420, 150], [540, 200], [660, 135]
    ];
    var skyZ = cam.z + 920;
    for (var i = 0; i < towers.length; i++) {
      var bx = towers[i][0];
      var bh = towers[i][1];
      var pBase = project(bx, 260, skyZ, cam);
      var pTop = project(bx, 260 - bh, skyZ, cam);
      if (!pBase || !pTop) continue;
      var bw = clamp(pBase.s * 68, 18, 62);
      ctx.fillStyle = i === 5 ? 'rgba(234, 179, 8, 0.22)' : 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = i === 5 ? 'rgba(250, 204, 21, 0.85)' : 'rgba(56, 189, 248, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.fillRect(pTop.x - bw * 0.5, pTop.y, bw, pBase.y - pTop.y);
      ctx.strokeRect(pTop.x - bw * 0.5, pTop.y, bw, pBase.y - pTop.y);
    }

    // Global Edge Deployment Arcs launching out from Cairo Hub
    var spread = clamp(width / 1000, 0.45, 1);
    var origin = project(0, -25, skyZ, cam);
    var targets = [
      { label: 'FRA // EU-CENTRAL', x: -510 * spread, y: -175, z: cam.z + 640 },
      { label: 'IAD // US-EAST', x: 510 * spread, y: -165, z: cam.z + 650 },
      { label: 'SIN // AP-SOUTH', x: 290 * spread, y: -235, z: cam.z + 760 }
    ];
    if (origin) {
      for (var t = 0; t < targets.length; t++) {
        var tg = targets[t];
        var tp = project(tg.x, tg.y, tg.z, cam);
        if (!tp) continue;
        var midX = (origin.x + tp.x) * 0.5;
        var midY = Math.min(origin.y, tp.y) - 80;
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.quadraticCurveTo(midX, midY, tp.x, tp.y);
        ctx.stroke();

        // Moving deploy packet along quadratic arc
        var pt = (filmTime * 0.65 + t * 0.3) % 1;
        var qx = (1 - pt) * (1 - pt) * origin.x + 2 * (1 - pt) * pt * midX + pt * pt * tp.x;
        var qy = (1 - pt) * (1 - pt) * origin.y + 2 * (1 - pt) * pt * midY + pt * pt * tp.y;
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(qx, qy, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'center';
        ctx.fillText(tg.label, tp.x, tp.y - 12);
      }
    }
    ctx.restore();
  }

  function renderFrame(progress, vel) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var actFloat = clamp(progress, 0, 0.9999) * 5;
    var actIdx = Math.floor(actFloat);
    var localT = actFloat - actIdx;

    // Background theatrical lighting grade per Act
    var bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.45, 30, width * 0.5, height * 0.5, width * 0.8);
    if (actIdx === 3) {
      bgGrad.addColorStop(0, '#1f0710');
      bgGrad.addColorStop(1, '#02040a');
    } else if (actIdx === 4) {
      bgGrad.addColorStop(0, '#171204');
      bgGrad.addColorStop(1, '#02040a');
    } else {
      bgGrad.addColorStop(0, '#07142b');
      bgGrad.addColorStop(1, '#02040a');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Camera flight spline across Z + subtle Steadicam breathing + pointer parallax
    shakeIntensity = lerp(shakeIntensity, (actIdx === 3 ? 3.5 : 0) + clamp(Math.abs(vel) * 180, 0, 14), 0.15);
    var cam = {
      x: smoothPX * 55 + Math.sin(filmTime * 0.55) * 18 + (Math.random() - 0.5) * shakeIntensity,
      y: smoothPY * 36 + Math.cos(filmTime * 0.42) * 12 + (Math.random() - 0.5) * shakeIntensity,
      z: progress * 4400,
      yaw: smoothPX * 0.08,
      pitch: -smoothPY * 0.05,
      roll: Math.sin(progress * Math.PI * 5) * 0.035,
      fov: 610 + clamp(Math.abs(vel) * 2600, 0, 140)
    };

    // Warp starfield / data dust streaming toward camera
    var warpStreak = 1 + clamp(Math.abs(vel) * 900, 0, 65) + (actIdx === 1 ? 14 : 0);
    for (var i = 0; i < PARTICLES.length; i++) {
      var pt = PARTICLES[i];
      var relZ = ((pt.z - cam.z * pt.speed) % 2400 + 2400) % 2400 + 60;
      var p1 = project(pt.x, pt.y, cam.z + relZ, cam);
      var p2 = project(pt.x, pt.y, cam.z + relZ + warpStreak, cam);
      if (!p1 || !p2) continue;
      ctx.strokeStyle = pt.gold
        ? 'rgba(253, 224, 71, 0.55)'
        : actIdx === 3
          ? 'rgba(251, 113, 133, 0.45)'
          : 'rgba(125, 211, 252, 0.5)';
      ctx.lineWidth = clamp(p1.s * 2.5, 0.8, 2.5);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // Render active Act (+ seamless cross-fade at scene boundaries 0.86..1.0)
    var fadeOut = localT > 0.88 && actIdx < 4 ? 1 - (localT - 0.88) / 0.12 : 1;
    var fadeIn = localT < 0.12 && actIdx > 0 ? localT / 0.12 : 1;
    var mainAlpha = Math.min(fadeIn, fadeOut);

    var renderers = [renderAct1, renderAct2, renderAct3, renderAct4, renderAct5];
    renderers[actIdx](cam, localT, mainAlpha);
    if (localT > 0.88 && actIdx < 4) {
      renderers[actIdx + 1](cam, 0, 1 - mainAlpha);
    }

    // Subtle Anamorphic Horizontal Lens Flare line across horizon
    var flareGrad = ctx.createLinearGradient(0, height * 0.5, width, height * 0.5);
    flareGrad.addColorStop(0, 'transparent');
    flareGrad.addColorStop(0.5, actIdx === 3 ? 'rgba(244, 63, 94, 0.18)' : 'rgba(56, 189, 248, 0.16)');
    flareGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = flareGrad;
    ctx.fillRect(0, height * 0.5 - 1, width, 2);

    ctx.restore();
    syncTextUI(actIdx, progress);
  }

  function tick(now) {
    var dt = Math.min(0.05, (now - lastRafTime) / 1000);
    lastRafTime = now;
    if (!reducedMotion) {
      filmTime += dt;
    }

    // Auto-Play smoothly drives page scroll down the cinema runway (~32s total film)
    if (autoPlaying && !reducedMotion) {
      var rw = getRunway();
      var nextP = smoothProgress + dt / 32;
      if (nextP >= 0.94) {
        nextP = 0.94;
        autoPlaying = false;
        updatePlayBtn();
      }
      window.scrollTo({ top: rw.top + rw.maxDist * nextP, behavior: 'auto' });
    }

    // Read current scroll progress
    var rwNow = getRunway();
    var rect = section.getBoundingClientRect();
    var scrolled = -rect.top;
    targetProgress = clamp(scrolled / rwNow.maxDist, 0, 1);

    smoothProgress = reducedMotion ? targetProgress : lerp(smoothProgress, targetProgress, 0.12);
    smoothPX = lerp(smoothPX, pointerX, 0.08);
    smoothPY = lerp(smoothPY, pointerY, 0.08);

    var vel = smoothProgress - lastProgress;
    lastProgress = smoothProgress;

    renderFrame(smoothProgress, vel);
    requestAnimationFrame(tick);
  }

  // Controls
  if (dom.playBtn) {
    dom.playBtn.addEventListener('click', function () {
      autoPlaying = !autoPlaying;
      if (autoPlaying && smoothProgress >= 0.9) {
        setProgressDirect(0.01);
      }
      if (autoPlaying && !audioState.enabled) {
        startAudio();
      }
      updatePlayBtn();
    });
  }

  if (dom.audioBtn) {
    dom.audioBtn.addEventListener('click', function () {
      if (audioState.enabled) stopAudio();
      else startAudio();
    });
  }

  if (dom.replayBtn) {
    dom.replayBtn.addEventListener('click', function () {
      setProgressDirect(0.01);
      autoPlaying = true;
      updatePlayBtn();
    });
  }

  if (dom.skipBtn) {
    dom.skipBtn.addEventListener('click', function () {
      autoPlaying = false;
      updatePlayBtn();
      var home = document.getElementById('home');
      if (home) home.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  if (dom.scrubTrack) {
    var scrubAt = function (clientX) {
      var r = dom.scrubTrack.getBoundingClientRect();
      var raw = clamp((clientX - r.left) / Math.max(1, r.width), 0, 1);
      var p = isAr() ? 1 - raw : raw;
      autoPlaying = false;
      updatePlayBtn();
      setProgressDirect(p);
    };
    dom.scrubTrack.addEventListener('click', function (e) { scrubAt(e.clientX); });
  }

  // Yield control immediately if user manually scrolls via wheel/touch
  var cancelAuto = function () {
    if (autoPlaying) {
      autoPlaying = false;
      updatePlayBtn();
    }
  };
  window.addEventListener('wheel', cancelAuto, { passive: true });
  window.addEventListener('touchstart', cancelAuto, { passive: true });

  section.addEventListener('pointermove', function (e) {
    if (reducedMotion) return;
    pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  if (window.MutationObserver) {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].attributeName === 'lang') {
          refreshLang();
          break;
        }
      }
    }).observe(document.documentElement, { attributes: true });
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  refreshLang();
  requestAnimationFrame(tick);
})();
