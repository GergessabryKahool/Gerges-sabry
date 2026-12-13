(() => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const lang = () => document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const fxOn = () => !document.documentElement.classList.contains('fx-off');

  /* ========================================================================
     1. Web Audio Synthesizer (Zero External Files — Ambient Drone + SFX)
     ======================================================================== */
  const SpaceAudio = (() => {
    let ctx = null;
    let masterGain = null;
    let droneGain = null;
    let enabled = false;
    let droneRunning = false;

    function ensureContext() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.7;
        masterGain.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function startDrone() {
      const c = ensureContext();
      if (!c || droneRunning) return;
      droneRunning = true;

      droneGain = c.createGain();
      droneGain.gain.setValueAtTime(0.0001, c.currentTime);
      droneGain.gain.exponentialRampToValueAtTime(0.055, c.currentTime + 1.6);

      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 2.2;

      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      lfo.frequency.value = 0.08;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      // Warm deep space triad (C2, G2, D3)
      const freqs = [65.41, 98.0, 146.83];
      freqs.forEach((f, idx) => {
        const osc = c.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = (idx - 1) * 4;
        const oscG = c.createGain();
        oscG.gain.value = idx === 0 ? 0.55 : 0.22;
        osc.connect(oscG);
        oscG.connect(filter);
        osc.start();
      });

      filter.connect(droneGain);
      droneGain.connect(masterGain);
    }

    function setEnabled(next) {
      enabled = Boolean(next);
      const btn = document.getElementById('sound-toggle');
      if (btn) {
        btn.classList.toggle('is-on', enabled);
        btn.setAttribute('aria-pressed', String(enabled));
      }
      if (enabled) {
        startDrone();
        if (droneGain && ctx) {
          droneGain.gain.cancelScheduledValues(ctx.currentTime);
          droneGain.gain.setTargetAtTime(0.055, ctx.currentTime, 0.35);
        }
        sfx.ping();
        window.GS?.toast(lang() === 'ar' ? 'تم تشغيل صوت الفضاء المحيطي 🎧' : 'Cosmic Ambient Soundscape ON 🎧');
      } else {
        if (droneGain && ctx) {
          droneGain.gain.cancelScheduledValues(ctx.currentTime);
          droneGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
        }
        window.GS?.toast(lang() === 'ar' ? 'تم كتم الصوت المحيطي 🔇' : 'Cosmic Audio Muted 🔇');
      }
    }

    function tone(freq, dur, type = 'sine', vol = 0.1, endFreq = null) {
      if (!enabled) return;
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    const sfx = {
      ping() { tone(660, 0.18, 'sine', 0.08, 990); },
      warp() {
        tone(110, 0.75, 'sawtooth', 0.06, 620);
        setTimeout(() => tone(440, 0.45, 'sine', 0.07, 140), 120);
      },
      badge() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          setTimeout(() => tone(f, 0.24, 'triangle', 0.09), i * 85);
        });
      },
      ufo() {
        tone(420, 0.55, 'sine', 0.09, 1180);
        setTimeout(() => tone(920, 0.35, 'triangle', 0.07, 360), 160);
      },
      laser() { tone(780, 0.09, 'square', 0.045, 220); },
      boom() { tone(160, 0.22, 'sawtooth', 0.08, 38); },
      powerup() {
        tone(520, 0.14, 'triangle', 0.08, 880);
        setTimeout(() => tone(880, 0.18, 'sine', 0.08, 1240), 75);
      },
    };

    return {
      get enabled() { return enabled; },
      toggle() { setEnabled(!enabled); },
      setEnabled,
      sfx,
    };
  })();

  document.getElementById('sound-toggle')?.addEventListener('click', () => SpaceAudio.toggle());

  /* ========================================================================
     2. Explorer Badges & Achievements System
     ======================================================================== */
  const BADGE_DEFS = [
    {
      id: 'liftoff',
      icon: '🚀',
      titleEn: 'Mission Liftoff',
      titleAr: 'إطلاق المهمة',
      descEn: 'Entered Gerges Cosmic Orbit',
      descAr: 'دخول المدار الفضائي للموقع',
    },
    {
      id: 'orbit',
      icon: '🛰️',
      titleEn: 'ISS Tracker',
      titleAr: 'متتبّع المحطة',
      descEn: 'Tracked the live ISS telemetry',
      descAr: 'تتبع موقع محطة الفضاء الدولية مباشرة',
    },
    {
      id: 'galaxy',
      icon: '🔭',
      titleEn: 'Deep Field Gazer',
      titleAr: 'راصد الأعماق',
      descEn: 'Inspected a deep-space capture',
      descAr: 'فتح صورة فضائية بدقة عالية',
    },
    {
      id: 'planets',
      icon: '🪐',
      titleEn: 'Planetary Traveler',
      titleAr: 'رحّالة الكواكب',
      descEn: 'Computed weight & age off-Earth',
      descAr: 'حساب الوزن والعمر على الكواكب',
    },
    {
      id: 'warp',
      icon: '⚡',
      titleEn: 'Hyperdrive Pilot',
      titleAr: 'قائد السرعة الفائقة',
      descEn: 'Engaged Warp Drive speed',
      descAr: 'تشغيل قفزة الـ Warp الفضائية',
    },
    {
      id: 'coder',
      icon: '💻',
      titleEn: 'Space Hacker',
      titleAr: 'مبرمج المدار',
      descEn: 'Executed code or terminal cmd',
      descAr: 'تشغيل كود أو أمر في معمل الكود',
    },
    {
      id: 'ace',
      icon: '👾',
      titleEn: 'Bug Blaster Ace',
      titleAr: 'قناص الباجز',
      descEn: 'Scored 300+ in Bug Blaster',
      descAr: 'تحقيق +300 نقطة في لعبة الفضاء',
    },
    {
      id: 'ufo',
      icon: '🛸',
      titleEn: 'First Contact',
      titleAr: 'أول تواصل',
      descEn: 'Caught the rogue UFO!',
      descAr: 'اصطياد الطبق الطائر الخفي!',
    },
  ];

  const RANKS = [
    { min: 0, en: 'Space Cadet', ar: 'طالب فضاء' },
    { min: 2, en: 'Flight Engineer', ar: 'مهندس رحلات' },
    { min: 4, en: 'Mission Specialist', ar: 'أخصائي مهام' },
    { min: 6, en: 'Orbit Commander', ar: 'قائد مداري' },
    { min: 8, en: 'Galactic Legend', ar: 'أسطورة المجرة' },
  ];

  const BADGE_STORAGE = 'gs-cosmos-badges-v1';
  let unlockedBadges = new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(BADGE_STORAGE) || '[]');
    if (Array.isArray(raw)) {
      raw.forEach(id => {
        if (BADGE_DEFS.some(b => b.id === id)) unlockedBadges.add(id);
      });
    }
  } catch {}

  const achvPopEl = document.getElementById('achv-pop');
  const achvQueue = [];
  let achvShowing = false;

  function showNextAchievement() {
    if (achvShowing || !achvQueue.length || !achvPopEl) return;
    achvShowing = true;
    const badge = achvQueue.shift();
    const ar = lang() === 'ar';
    const iconEl = achvPopEl.querySelector('.achv-icon');
    const kickerEl = achvPopEl.querySelector('small');
    const titleEl = achvPopEl.querySelector('strong');
    const descEl = achvPopEl.querySelector('span');
    if (iconEl) iconEl.textContent = badge.icon;
    if (kickerEl) kickerEl.textContent = ar ? 'تم فتح وسام مستكشف' : 'EXPLORER BADGE UNLOCKED';
    if (titleEl) titleEl.textContent = ar ? badge.titleAr : badge.titleEn;
    if (descEl) descEl.textContent = ar ? badge.descAr : badge.descEn;

    achvPopEl.classList.add('is-open');
    SpaceAudio.sfx.badge();
    setTimeout(() => {
      achvPopEl.classList.remove('is-open');
      setTimeout(() => {
        achvShowing = false;
        showNextAchievement();
      }, 360);
    }, 3400);
  }

  function renderBadgesUI() {
    const ar = lang() === 'ar';
    const count = unlockedBadges.size;
    const total = BADGE_DEFS.length;

    const dockBadge = document.getElementById('badges-count');
    if (dockBadge) dockBadge.textContent = `${count}/${total}`;

    const panel = document.getElementById('badges-panel');
    if (!panel) return;

    const rankObj = [...RANKS].reverse().find(r => count >= r.min) || RANKS[0];
    const titleEl = document.getElementById('bp-title');
    const subEl = document.getElementById('bp-sub');
    const rankKicker = document.getElementById('bp-rank-kicker');
    const rankName = document.getElementById('bp-rank-name');
    const rankSub = document.getElementById('bp-rank-sub');
    const ringText = document.getElementById('bp-ring-text');
    const ringBar = document.getElementById('bp-ring-bar');
    const listEl = document.getElementById('bp-list');
    const resetBtn = document.getElementById('bp-reset');
    const footHint = document.getElementById('bp-foot-hint');

    if (titleEl) titleEl.textContent = ar ? 'سجل المستكشف الفضائي' : 'Explorer Mission Log';
    if (subEl) subEl.textContent = ar ? 'تفاعل مع أقسام الموقع لفتح كل الأوسمة' : 'Explore features across the site to unlock all badges';
    if (rankKicker) rankKicker.textContent = ar ? 'الرتبة الحالية' : 'CURRENT RANK';
    if (rankName) rankName.textContent = ar ? rankObj.ar : rankObj.en;
    if (rankSub) {
      rankSub.textContent = ar
        ? `تم فتح ${count} من ${total} أوسمة`
        : `${count} of ${total} badges discovered`;
    }
    if (ringText) ringText.textContent = `${count}/${total}`;
    if (ringBar) {
      const circ = 163.36;
      ringBar.style.strokeDasharray = `${circ}`;
      ringBar.style.strokeDashoffset = `${circ * (1 - count / total)}`;
    }
    if (resetBtn) resetBtn.textContent = ar ? 'إعادة ضبط' : 'Reset Log';
    if (footHint) footHint.textContent = ar ? 'التقدّم محفوظ محلياً' : 'Saved automatically in browser';

    if (listEl) {
      listEl.innerHTML = BADGE_DEFS.map(b => {
        const has = unlockedBadges.has(b.id);
        return `
          <div class="bp-item${has ? ' is-unlocked' : ''}">
            <div class="ico" aria-hidden="true">${b.icon}</div>
            <strong>${ar ? b.titleAr : b.titleEn}</strong>
            <span>${ar ? b.descAr : b.descEn}</span>
          </div>`;
      }).join('');
    }
  }

  function unlockBadge(id) {
    const def = BADGE_DEFS.find(b => b.id === id);
    if (!def || unlockedBadges.has(id)) return false;
    unlockedBadges.add(id);
    try { localStorage.setItem(BADGE_STORAGE, JSON.stringify([...unlockedBadges])); } catch {}
    renderBadgesUI();
    achvQueue.push(def);
    showNextAchievement();
    return true;
  }

  const badgesPanel = document.getElementById('badges-panel');
  const bpBackdrop = document.getElementById('bp-backdrop');
  function setBadgesOpen(open) {
    if (!badgesPanel || !bpBackdrop) return;
    badgesPanel.classList.toggle('is-open', open);
    badgesPanel.setAttribute('aria-hidden', String(!open));
    bpBackdrop.classList.toggle('is-open', open);
    if (open) renderBadgesUI();
  }

  document.getElementById('dock-badges')?.addEventListener('click', () => {
    SpaceAudio.sfx.ping();
    setBadgesOpen(true);
  });
  document.getElementById('bp-close')?.addEventListener('click', () => setBadgesOpen(false));
  bpBackdrop?.addEventListener('click', () => setBadgesOpen(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && badgesPanel?.classList.contains('is-open')) setBadgesOpen(false);
  });
  document.getElementById('bp-reset')?.addEventListener('click', () => {
    unlockedBadges.clear();
    try { localStorage.removeItem(BADGE_STORAGE); } catch {}
    renderBadgesUI();
    window.GS?.toast(lang() === 'ar' ? 'تمت إعادة ضبط سجل المستكشف' : 'Explorer log reset');
  });

  // Unlock "coder" automatically when interacting with Code Lab buttons or inputs
  document.getElementById('ide-run-btn')?.addEventListener('click', () => unlockBadge('coder'));
  document.querySelectorAll('.ide-chip').forEach(c => c.addEventListener('click', () => unlockBadge('coder')));
  document.getElementById('ide-cmd-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') unlockBadge('coder');
  });

  /* ========================================================================
     3. Deep-Space Starfield Canvas + Shooting Stars + Warp Drive
     ======================================================================== */
  const cosmosCanvas = document.getElementById('cosmos-canvas');
  const warpFlashEl = document.getElementById('warp-flash');
  let warpLevel = 0;
  let warpTarget = 0;
  let warpTimeout = null;

  function engageWarp(durationMs = 1100, silent = false) {
    if (prefersReducedMotion || !fxOn()) {
      window.GS?.toast(lang() === 'ar' ? 'تم تنفيذ القفزة الفضائية ⚡' : 'Hyperspace Jump Complete ⚡');
      return;
    }
    warpTarget = 1;
    if (warpFlashEl) {
      warpFlashEl.classList.remove('is-on');
      void warpFlashEl.offsetWidth;
      warpFlashEl.classList.add('is-on');
    }
    if (!silent) SpaceAudio.sfx.warp();
    clearTimeout(warpTimeout);
    warpTimeout = setTimeout(() => { warpTarget = 0; }, durationMs);
    unlockBadge('warp');
  }

  function initCosmosCanvas() {
    if (!cosmosCanvas || prefersReducedMotion) return;
    const ctx = cosmosCanvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let stars = [];
    let meteors = [];
    let raf = 0;
    let ptrX = 0;
    let ptrY = 0;
    let nextMeteorAt = performance.now() + 3500;
    const starColors = [
      [255, 255, 255],
      [186, 230, 253],
      [253, 230, 138],
      [221, 214, 254],
      [254, 215, 170],
    ];

    function buildStars() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cosmosCanvas.width = Math.floor(w * dpr);
      cosmosCanvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = w < 640 ? 110 : w < 1100 ? 185 : 260;
      stars = Array.from({ length: count }, () => {
        const depth = 0.25 + Math.random() * 0.95;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          px: 0,
          py: 0,
          r: (0.45 + Math.random() * 1.4) * depth,
          depth,
          alpha: 0.35 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.015 + Math.random() * 0.035,
          color: starColors[Math.floor(Math.random() * starColors.length)],
        };
      });
    }

    function spawnMeteor() {
      const fromRight = Math.random() > 0.35;
      meteors.push({
        x: fromRight ? w * (0.4 + Math.random() * 0.6) : w * (Math.random() * 0.4),
        y: -20,
        vx: (fromRight ? -1 : 1) * (9 + Math.random() * 6),
        vy: 6 + Math.random() * 5,
        len: 75 + Math.random() * 65,
        alpha: 1,
      });
    }

    buildStars();
    window.addEventListener('resize', buildStars, { passive: true });
    window.addEventListener('pointermove', e => {
      ptrX = (e.clientX / Math.max(1, w) - 0.5) * 26;
      ptrY = (e.clientY / Math.max(1, h) - 0.5) * 26;
    }, { passive: true });

    function draw(now) {
      if (!fxOn() || document.hidden) {
        raf = 0;
        return;
      }

      warpLevel += (warpTarget - warpLevel) * 0.1;
      const isLight = document.documentElement.dataset.theme === 'light';
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const scrollRatio = window.scrollY * 0.14;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.twinkleSpeed;

        if (warpLevel > 0.04) {
          const dx = s.x - cx;
          const dy = s.y - cy;
          const dist = Math.hypot(dx, dy) || 1;
          const speed = (2.5 + warpLevel * 24) * s.depth;
          s.px = s.x;
          s.py = s.y;
          s.x += (dx / dist) * speed;
          s.y += (dy / dist) * speed;

          if (s.x < -20 || s.x > w + 20 || s.y < -20 || s.y > h + 20) {
            const ang = Math.random() * Math.PI * 2;
            const r0 = 8 + Math.random() * 60;
            s.x = cx + Math.cos(ang) * r0;
            s.y = cy + Math.sin(ang) * r0;
            s.px = s.x;
            s.py = s.y;
          }

          ctx.strokeStyle = `rgba(${s.color[0]},${s.color[1]},${s.color[2]},${(isLight ? 0.45 : 0.85) * warpLevel})`;
          ctx.lineWidth = s.r * 1.15;
          ctx.beginPath();
          ctx.moveTo(s.px, s.py);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
          continue;
        }

        // Gentle orbital drift + parallax
        s.x -= 0.06 * s.depth;
        if (s.x < -4) s.x = w + 4;

        const drawX = ((s.x - ptrX * s.depth) % w + w) % w;
        const drawY = ((s.y - scrollRatio * s.depth - ptrY * s.depth) % h + h) % h;
        const tw = 0.6 + 0.4 * Math.sin(s.phase);
        const a = s.alpha * tw * (isLight ? 0.35 : 0.92);

        ctx.fillStyle = `rgba(${s.color[0]},${s.color[1]},${s.color[2]},${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Periodic shooting stars
      if (now > nextMeteorAt && warpLevel < 0.08) {
        spawnMeteor();
        nextMeteorAt = now + 4500 + Math.random() * 6500;
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= 0.02;
        if (m.alpha <= 0 || m.y > h + 80) {
          meteors.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 5, m.y - m.vy * 5);
        grad.addColorStop(0, `rgba(224,242,254,${m.alpha})`);
        grad.addColorStop(0.5, `rgba(56,189,248,${m.alpha * 0.55})`);
        grad.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 5, m.y - m.vy * 5);
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    }

    function start() {
      if (!raf && fxOn() && !document.hidden) raf = requestAnimationFrame(draw);
    }

    start();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) start();
    });

    // Sync with portfolio FX toggle
    const fxObserver = new MutationObserver(() => {
      if (fxOn()) start();
    });
    fxObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }

  initCosmosCanvas();

  /* ========================================================================
     4. Launch Intro Countdown Sequence (First Visit + Replayable)
     ======================================================================== */
  const launchIntroEl = document.getElementById('launch-intro');
  const liCountEl = document.getElementById('li-count');
  const liLogEl = document.getElementById('li-log');
  const liBarFill = document.getElementById('li-bar-fill');
  let introTimer = null;

  function finishIntro(withWarp = true) {
    clearTimeout(introTimer);
    if (!launchIntroEl) return;
    launchIntroEl.classList.add('is-leaving');
    document.documentElement.classList.add('intro-seen');
    try { sessionStorage.setItem('gs-intro', '1'); } catch {}
    if (withWarp) engageWarp(950, true);
    setTimeout(() => {
      launchIntroEl.hidden = true;
      unlockBadge('liftoff');
    }, 650);
  }

  function playLaunchIntro() {
    if (!launchIntroEl || prefersReducedMotion) {
      unlockBadge('liftoff');
      return;
    }
    document.documentElement.classList.remove('intro-seen', 'no-intro');
    launchIntroEl.hidden = false;
    launchIntroEl.classList.remove('is-leaving');

    const ar = lang() === 'ar';
    const steps = [
      { n: '3', pct: 28, log: `<span class="ok">[OK]</span> ${ar ? 'معايرة مصفوفة النجوم والمدار...' : 'Calibrating starfield & orbital grid...'}` },
      { n: '2', pct: 60, log: `<span class="ok">[OK]</span> ${ar ? 'ربط محطة القاهرة الأرضية...' : 'Linking Cairo Ground Station telemetry...'}` },
      { n: '1', pct: 88, log: `<span class="ok">[OK]</span> ${ar ? 'تجهيز محركات الـ Warp...' : 'Priming hyperdrive thrusters...'}` },
      { n: '🚀', pct: 100, log: `<span class="ok">[GO]</span> ${ar ? 'إقلاع! أهلاً بك في مدار جرجس صبري' : 'IGNITION! Entering Gerges Sabry Orbit'}` },
    ];

    if (liLogEl) liLogEl.innerHTML = '';
    let i = 0;

    function nextStep() {
      if (i >= steps.length) {
        introTimer = setTimeout(() => finishIntro(true), 320);
        return;
      }
      const s = steps[i++];
      if (liCountEl) {
        liCountEl.textContent = s.n;
        liCountEl.classList.remove('is-tick');
        void liCountEl.offsetWidth;
        liCountEl.classList.add('is-tick');
      }
      if (liBarFill) liBarFill.style.width = `${s.pct}%`;
      if (liLogEl) liLogEl.innerHTML += `<div>${s.log}</div>`;
      introTimer = setTimeout(nextStep, 520);
    }

    nextStep();
  }

  document.getElementById('li-skip')?.addEventListener('click', () => finishIntro(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && launchIntroEl && !launchIntroEl.hidden && !launchIntroEl.classList.contains('is-leaving')) {
      finishIntro(false);
    }
  });

  if (!document.documentElement.classList.contains('intro-seen') &&
      !document.documentElement.classList.contains('no-intro')) {
    playLaunchIntro();
  } else {
    setTimeout(() => unlockBadge('liftoff'), 1200);
  }

  /* ========================================================================
     5. Rocket Altitude HUD (Scroll = Orbital Ascent)
     ======================================================================== */
  const rocketHud = document.getElementById('rocket-hud');
  const rhAlt = document.getElementById('rh-alt');
  const rhZone = document.getElementById('rh-zone');

  function updateRocketHud() {
    if (!rocketHud) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    rocketHud.style.setProperty('--p', p.toFixed(4));

    const ar = lang() === 'ar';
    let altStr = '0 km';
    let zone = ar ? 'منصة الإطلاق' : 'LAUNCHPAD';

    if (p < 0.12) {
      altStr = `${Math.round((p / 0.12) * 85)} km`;
      zone = ar ? 'الغلاف الجوي' : 'TROPOSPHERE';
    } else if (p < 0.28) {
      altStr = `${Math.round(85 + ((p - 0.12) / 0.16) * 165)} km`;
      zone = ar ? 'خط كارمان' : 'KÁRMÁN LINE';
    } else if (p < 0.5) {
      altStr = `${Math.round(250 + ((p - 0.28) / 0.22) * 180)} km`;
      zone = ar ? 'مدار المحطة' : 'ISS ORBIT';
    } else if (p < 0.72) {
      altStr = `${Math.round(430 + ((p - 0.5) / 0.22) * 35356).toLocaleString()} km`;
      zone = ar ? 'المدار الثابت' : 'GEO ORBIT';
    } else if (p < 0.9) {
      altStr = `${Math.round(35786 + ((p - 0.72) / 0.18) * 348614).toLocaleString()} km`;
      zone = ar ? 'مدار القمر' : 'LUNAR TRANSIT';
    } else {
      altStr = `${(0.38 + ((p - 0.9) / 0.1) * 1.12).toFixed(2)}M km`;
      zone = ar ? 'أعماق الفضاء' : 'L2 DEEP SPACE';
    }

    if (rhAlt) rhAlt.textContent = altStr;
    if (rhZone) rhZone.textContent = zone;
  }

  window.addEventListener('scroll', updateRocketHud, { passive: true });
  window.addEventListener('resize', updateRocketHud, { passive: true });
  updateRocketHud();

  /* ========================================================================
     6. Earth Horizon "Return to Orbit" Rocket Launch
     ======================================================================== */
  document.getElementById('return-orbit-btn')?.addEventListener('click', () => {
    SpaceAudio.sfx.warp();
    engageWarp(1000, true);
    const rocket = document.createElement('div');
    rocket.className = 'launch-rocket';
    rocket.setAttribute('aria-hidden', 'true');
    rocket.innerHTML = `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 4C29 12 31 20 31 30H17C17 20 19 12 24 4Z" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/>
      <circle cx="24" cy="18" r="3.5" fill="#38bdf8"/>
      <path d="M17 24L10 31L17 30Z" fill="#e0b354"/>
      <path d="M31 24L38 31L31 30Z" fill="#e0b354"/>
      <path d="M20 31L24 44L28 31Z" fill="#fb923c"/>
    </svg>`;
    document.body.appendChild(rocket);
    setTimeout(() => rocket.remove(), 1400);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  // Hero warp button
  document.getElementById('hero-warp-btn')?.addEventListener('click', () => {
    engageWarp(1200);
  });

  /* ========================================================================
     7. Rogue UFO Easter Egg
     ======================================================================== */
  const ufoBtn = document.createElement('button');
  ufoBtn.type = 'button';
  ufoBtn.className = 'ufo';
  ufoBtn.hidden = true;
  ufoBtn.setAttribute('aria-label', 'Catch the UFO');
  ufoBtn.innerHTML = `<svg viewBox="0 0 64 38" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 15C20 8 25 4 32 4C39 4 44 8 44 15" fill="rgba(125,211,252,0.75)" stroke="#bae6fd" stroke-width="1.6"/>
    <ellipse cx="32" cy="18" rx="28" ry="8" fill="#1e293b" stroke="#34d399" stroke-width="1.8"/>
    <circle cx="16" cy="18" r="2.2" fill="#fde68a"/>
    <circle cx="26" cy="20" r="2.2" fill="#38bdf8"/>
    <circle cx="38" cy="20" r="2.2" fill="#f472b6"/>
    <circle cx="48" cy="18" r="2.2" fill="#fde68a"/>
  </svg>`;
  document.body.appendChild(ufoBtn);

  let ufoRaf = 0;
  let ufoActive = false;

  function launchUfo() {
    if (ufoActive || prefersReducedMotion || !fxOn()) return;
    ufoActive = true;
    ufoBtn.hidden = false;
    ufoBtn.classList.remove('is-caught');

    const w = window.innerWidth;
    const h = window.innerHeight;
    const fromLeft = Math.random() > 0.5;
    const startX = fromLeft ? -70 : w + 70;
    const endX = fromLeft ? w + 70 : -70;
    const baseY = 100 + Math.random() * Math.max(120, h - 240);
    const ampY = 28 + Math.random() * 40;
    const startT = performance.now();
    const dur = 9500;

    function step(now) {
      if (!ufoActive) return;
      const t = Math.min(1, (now - startT) / dur);
      const x = startX + (endX - startX) * t;
      const y = baseY + Math.sin(t * Math.PI * 3) * ampY;
      ufoBtn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (t < 1) {
        ufoRaf = requestAnimationFrame(step);
      } else {
        ufoActive = false;
        ufoBtn.hidden = true;
      }
    }
    ufoRaf = requestAnimationFrame(step);
  }

  ufoBtn.addEventListener('click', e => {
    if (!ufoActive) return;
    ufoActive = false;
    cancelAnimationFrame(ufoRaf);
    ufoBtn.classList.add('is-caught');
    SpaceAudio.sfx.ufo();
    window.GS?.confetti(e.clientX, e.clientY);
    window.GS?.toast(lang() === 'ar' ? '🛸 تم رصد الطبق الطائر! وسام سري جديد!' : '🛸 UFO Intercepted! Secret badge unlocked!');
    unlockBadge('ufo');
    setTimeout(() => { ufoBtn.hidden = true; }, 720);
  });

  setTimeout(() => launchUfo(), 16000);
  setInterval(() => launchUfo(), 45000);

  /* ========================================================================
     8. Language Sync Observer & Global Cosmos API (Terminal + Ctrl+K)
     ======================================================================== */
  let cachedSignalCoord = null;
  function updateSignalPill(label) {
    const el = document.getElementById('signal-text');
    if (!el) return;
    if (label) cachedSignalCoord = label;
    const ar = lang() === 'ar';
    if (cachedSignalCoord) {
      el.textContent = ar ? `المحطة الدولية · ${cachedSignalCoord}` : `ISS LIVE · ${cachedSignalCoord}`;
    } else {
      el.textContent = ar ? 'محطة القاهرة الفضائية · 30.04°N 31.23°E' : 'CAIRO GROUND LINK · 30.04°N 31.23°E';
    }
  }

  function applyStaticCosmicI18n() {
    const ar = lang() === 'ar';
    const map = {
      navMission: ar ? 'غرفة الفضاء' : 'Mission Control',
      heroWarpBtn: ar ? '⚡ قفزة Warp' : '⚡ Engage Warp',
      returnOrbitBtn: ar ? 'العودة للمدار 🚀' : 'Return to Orbit 🚀',
      earthCtaLabel: ar ? 'أنت تنظر الآن إلى الأرض من مدار قريب' : 'VIEWING EARTH FROM LOW ORBIT',
      footerCredits: ar ? 'بيانات الفضاء الحية: WhereTheISS · Launch Library 2 · صور NASA/JWST في النطاق العام' : 'Live Space Telemetry: WhereTheISS · Launch Library 2 · Public-Domain NASA/ESA/JWST Imagery',
    };
    Object.entries(map).forEach(([k, v]) => {
      document.querySelectorAll(`[data-cosmos-i18n="${k}"]`).forEach(el => {
        el.textContent = v;
      });
    });

    const skipBtn = document.getElementById('li-skip');
    if (skipBtn) skipBtn.textContent = ar ? 'تخطي الإقلاع ←' : 'SKIP LAUNCH →';
    const liTitle = document.getElementById('li-title');
    if (liTitle) liTitle.textContent = ar ? 'محطة جرجس صبري الفضائية · جاهز للإقلاع' : 'GERGES SABRY ORBITAL STATION · PRE-LAUNCH';

    updateRocketHud();
    updateSignalPill();
    renderBadgesUI();
    window.CosmosMission?.refreshLang?.(lang());
    window.CosmosGame?.refreshLang?.(lang());
  }

  const langObserver = new MutationObserver(() => applyStaticCosmicI18n());
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  applyStaticCosmicI18n();

  /* Public API connected to portfolio.js */
  window.Cosmos = {
    warp: engageWarp,
    unlock: unlockBadge,
    audio: SpaceAudio,
    sfx: SpaceAudio.sfx,
    setSignal: updateSignalPill,
    launchUfo,
    replayIntro: playLaunchIntro,

    terminal(cmd, curLang) {
      const ar = curLang === 'ar';
      if (cmd === 'game' || cmd === 'play' || cmd === 'arcade') {
        window.CosmosGame?.open();
        return [`<span class="ide-log-ok">👾</span> ${ar ? 'جارٍ تشغيل لعبة Bug Blaster...' : 'Launching Cosmic Bug Blaster arcade...'}`];
      }
      if (cmd === 'warp' || cmd === 'hyperdrive') {
        engageWarp(1300);
        return [`<span class="ide-log-ok">⚡</span> ${ar ? 'تم تفعيل السرعة الفائقة Warp Drive!' : 'Warp Drive engaged! Jumping across star sector.'}`];
      }
      if (cmd === 'iss' || cmd === 'orbit') {
        document.getElementById('mission-control')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        unlockBadge('orbit');
        return [
          `<span class="ide-log-ok">🛰️</span> ${window.CosmosMission?.issSummary?.() || (ar ? 'الانتقال إلى متتبع محطة الفضاء الدولية...' : 'Navigating to live ISS Tracker...')}`,
        ];
      }
      if (cmd === 'launch' || cmd === 'intro') {
        playLaunchIntro();
        return [`<span class="ide-log-ok">🚀</span> ${ar ? 'إعادة تشغيل تسلسل الإقلاع!' : 'Replaying orbital launch sequence!'}`];
      }
      if (cmd === 'moon' || cmd === 'lunar') {
        document.getElementById('mc-moon-card')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        return [`<span class="ide-log-gold">🌙</span> ${window.CosmosMission?.moonSummary?.() || 'Lunar telemetry synced.'}`];
      }
      if (cmd === 'crew' || cmd === 'astronauts') {
        document.getElementById('mc-crew-card')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        return [`<span class="ide-log-cyan">👨‍🚀</span> ${window.CosmosMission?.crewSummary?.() || 'Fetching orbital crew roster...'}`];
      }
      if (cmd === 'fact' || cmd === 'radio') {
        const line = window.CosmosMission?.nextFact?.();
        return [`<span class="ide-log-gold">📡</span> ${line || 'Transmission received.'}`];
      }
      if (cmd === 'badges' || cmd === 'log') {
        setBadgesOpen(true);
        return [`<span class="ide-log-ok">🏅</span> ${ar ? `سجل المستكشف: ${unlockedBadges.size}/${BADGE_DEFS.length}` : `Explorer Log: ${unlockedBadges.size}/${BADGE_DEFS.length} badges unlocked.`}`];
      }
      if (cmd === 'sound' || cmd === 'audio' || cmd === 'mute') {
        SpaceAudio.toggle();
        return [`<span class="ide-log-cyan">🎧</span> ${SpaceAudio.enabled ? (ar ? 'تم تشغيل صوت الفضاء' : 'Cosmic soundscape ON') : (ar ? 'تم كتم الصوت' : 'Cosmic soundscape OFF')}`];
      }
      if (cmd === 'ufo' || cmd === 'alien') {
        launchUfo();
        return [`<span class="ide-log-ok">🛸</span> ${ar ? 'تحذير: جسم طائر مجهول يدخل المدار!' : 'Alert: Unidentified flying saucer entering orbit!'}`];
      }
      if (cmd === 'planets' || cmd === 'gravity') {
        document.getElementById('mc-calc-card')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        unlockBadge('planets');
        return [`<span class="ide-log-gold">🪐</span> ${ar ? 'الانتقال إلى حاسبة الوزن والعمر الفضائية...' : 'Jumping to Solar System Weight & Age Calculator...'}`];
      }
      if (cmd === 'gallery' || cmd === 'jwst') {
        document.getElementById('mc-gallery-card')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        return [`<span class="ide-log-cyan">🔭</span> ${ar ? 'الانتقال إلى معرض تلسكوب جيمس ويب وناسا...' : 'Opening Deep-Space JWST & NASA Observatory...'}`];
      }
      return null;
    },

    commands(ar) {
      return [
        { label: ar ? 'الانتقال إلى: غرفة التحكم الفضائية (ISS + إطلاق الصواريخ)' : 'Jump to: Space Mission Control (Live ISS & Launches)', hint: '#mission-control', run: () => { location.hash = '#mission-control'; } },
        { label: ar ? 'تشغيل لعبة: Bug Blaster الفضائية 👾' : 'Play Arcade Game: Cosmic Bug Blaster 👾', hint: 'GAME', run: () => window.CosmosGame?.open() },
        { label: ar ? 'قفزة فضائية سريعة (Warp Drive) ⚡' : 'Engage Warp Drive Jump ⚡', hint: 'WARP', run: () => engageWarp(1300) },
        { label: ar ? 'فتح سجل أوسمة المستكشف 🏅' : 'Open Explorer Badges Log 🏅', hint: `${unlockedBadges.size}/${BADGE_DEFS.length}`, run: () => setBadgesOpen(true) },
        { label: ar ? 'تشغيل / إيقاف صوت الفضاء المحيطي 🎧' : 'Toggle Cosmic Ambient Soundscape 🎧', hint: 'AUDIO', run: () => SpaceAudio.toggle() },
        { label: ar ? 'إعادة مشاهدة عدّ الإقلاع الفضائي 🚀' : 'Replay Orbital Launch Countdown 🚀', hint: 'INTRO', run: () => playLaunchIntro() },
        { label: ar ? 'استدعاء الطبق الطائر الخفي 🛸' : 'Summon Secret Flying UFO 🛸', hint: 'SECRET', run: () => launchUfo() },
      ];
    },
  };
})();
