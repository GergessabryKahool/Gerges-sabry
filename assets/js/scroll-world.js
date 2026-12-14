(() => {
  'use strict';

  const curLang = () => (document.documentElement.lang === 'ar' ? 'ar' : 'en');
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const worldEl = document.getElementById('scroll-world');
  const canvas = document.getElementById('sw-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  if (!worldEl || !canvas || !ctx) return;

  const SCENES = [
    {
      id: 'arch',
      imgSrc: 'assets/img/world/scene-01.jpg',
      stepLabelEn: '01 SCHEMA',
      stepLabelAr: '01 التخطيط',
      eyebrowEn: '01 // DISCOVERY & ARCHITECTURE',
      eyebrowAr: '01 // التحليل وتصميم البنية الهندسية',
      titleEn: 'Every Reliable System Starts With Clean Architecture',
      titleAr: 'كل نظام ناجح يبدأ بتصميم هندسي وقواعد بيانات محكمة',
      bodyEn: 'Translating business operations into normalized PostgreSQL schemas, TypeScript contracts, and zero-ambiguity APIs.',
      bodyAr: 'تحويل متطلبات العمل المعقدة إلى جداول PostgreSQL منظمة وعقود TypeScript دقيقة.',
      tags: ['PostgreSQL', '36 Migrations', 'TypeScript 5.8'],
      cta: false,
    },
    {
      id: 'db',
      imgSrc: 'assets/img/world/scene-02.jpg',
      stepLabelEn: '02 ACID CORE',
      stepLabelAr: '02 المحرك',
      eyebrowEn: '02 // TRANSACTIONAL BACKEND & LEDGER',
      eyebrowAr: '02 // الخادم والمعاملات المالية الذرية',
      titleEn: 'Atomic Financial Accuracy & Real-Time Throughput',
      titleAr: 'دقة محاسبية ذرية وأداء فائق على الخادم',
      bodyEn: 'Double-entry accounting triggers (DR == CR), advisory row locks for concurrent sales, and 90+ hardened API routes.',
      bodyAr: 'محركات محاسبة بالقيد المزدوج وأقفال تزامن تضمن سلامة البيانات في أعلى ضغط.',
      tags: ['Node.js', 'ACID Locks', '90+ APIs'],
      cta: false,
    },
    {
      id: 'ui',
      imgSrc: 'assets/img/world/scene-03.jpg',
      stepLabelEn: '03 UI / UX',
      stepLabelAr: '03 الواجهات',
      eyebrowEn: '03 // BILINGUAL INTERFACE CRAFT',
      eyebrowAr: '03 // واجهات ثنائية اللغة سريعة الاستجابة',
      titleEn: 'Interfaces Engineered for Speed, Clarity & RTL/LTR',
      titleAr: 'واجهات Next.js وReact مصممة للوضوح والسرعة بالعربية والإنجليزية',
      bodyEn: 'Modular React 19 & Next.js App Router interfaces that adapt effortlessly from 320px phones to 4K POS terminals.',
      bodyAr: 'تجربة مستخدم سلسة من الموبايل حتى شاشات الكاشير الكبيرة بدعم كامل للعربية RTL.',
      tags: ['Next.js 15', 'React 19', 'RTL / LTR'],
      cta: false,
    },
    {
      id: 'sec',
      imgSrc: 'assets/img/world/scene-04.jpg',
      stepLabelEn: '04 SECURITY',
      stepLabelAr: '04 الأمان',
      eyebrowEn: '04 // RBAC SECURITY & AUTOMATED QA',
      eyebrowAr: '04 // الأمان الصارم والاختبارات الآلية',
      titleEn: 'Hardened Access Control & Real-Browser Verification',
      titleAr: 'حماية بالصلاحيات الدقيقة واختبارات آلية شاملة قبل الإطلاق',
      bodyEn: '84 granular RBAC rules, scrypt hashing, Ed25519 licensing, and 244+ automated unit, integration & Playwright E2E tests.',
      bodyAr: '84 صلاحية دقيقة، تشفير قوي، وأكثر من 244 اختبار أوتوماتيكي بـ Playwright.',
      tags: ['84 RBAC Rules', 'Playwright E2E', '244/244 PASS'],
      cta: false,
    },
    {
      id: 'launch',
      imgSrc: 'assets/img/world/scene-05.jpg',
      stepLabelEn: '05 DEPLOY',
      stepLabelAr: '05 الإطلاق',
      eyebrowEn: '05 // PRODUCTION LAUNCH FROM CAIRO',
      eyebrowAr: '05 // جاهز لبناء مشروعك القادم من القاهرة للعالم',
      titleEn: 'Let’s Engineer Your Next Production System',
      titleAr: 'جاهز لتحويل فكرتك إلى نظام إنتاجي متكامل',
      bodyEn: 'Explore the live Cyber Security Lab, play 2 built-in games, inspect my projects, or send your brief directly below.',
      bodyAr: 'جرّب مختبر الأمن السيبراني الحي، العب داخل الموقع، استعرض أعمالي، أو تواصل معي مباشرة.',
      tags: ['Full-Time', 'Freelance', 'Cairo · Remote'],
      cta: true,
    },
  ];

  // Preload all 5 scenes
  const imgs = SCENES.map(s => {
    const im = new Image();
    im.src = s.imgSrc;
    return im;
  });

  // Build pipeline step buttons
  const pipeEl = document.getElementById('sw-pipeline');
  if (pipeEl) {
    pipeEl.innerHTML = SCENES.map((s, idx) =>
      `<button type="button" class="sw-step-btn${idx === 0 ? ' is-active' : ''}" data-sw-jump="${idx}">${s.stepLabelEn}</button>`
    ).join('');
  }

  const eyebrowEl = document.getElementById('sw-eyebrow');
  const titleEl = document.getElementById('sw-title');
  const bodyEl = document.getElementById('sw-body');
  const tagsEl = document.getElementById('sw-tags');
  const ctaRowEl = document.getElementById('sw-cta-row');
  const scrubFillEl = document.getElementById('sw-scrub-fill');
  const scrollCueEl = document.getElementById('sw-scroll-cue');

  let w = 0;
  let h = 0;
  let targetP = 0;
  let smoothP = 0;
  let activeSceneIdx = -1;
  let ptrX = 0;
  let ptrY = 0;
  let raf = 0;

  // Ambient flight dust particles for Z-depth sensation
  const specks = Array.from({ length: 42 }, () => ({
    ang: Math.random() * Math.PI * 2,
    dist: 0.08 + Math.random() * 0.65,
    sp: 0.3 + Math.random() * 0.8,
    size: 1 + Math.random() * 1.8,
  }));

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function computeScrollProgress() {
    const rect = worldEl.getBoundingClientRect();
    const scrollable = Math.max(1, worldEl.offsetHeight - window.innerHeight);
    const passed = Math.min(scrollable, Math.max(0, -rect.top));
    targetP = passed / scrollable;
  }

  function updateCopyUI(idx) {
    if (idx === activeSceneIdx) return;
    activeSceneIdx = idx;
    const s = SCENES[idx];
    const ar = curLang() === 'ar';

    if (eyebrowEl) eyebrowEl.textContent = ar ? s.eyebrowAr : s.eyebrowEn;
    if (titleEl) titleEl.textContent = ar ? s.titleAr : s.titleEn;
    if (bodyEl) bodyEl.textContent = ar ? s.bodyAr : s.bodyEn;
    if (tagsEl) tagsEl.innerHTML = s.tags.map(t => `<span>${t}</span>`).join('');
    if (ctaRowEl) ctaRowEl.hidden = !s.cta;

    document.querySelectorAll('.sw-step-btn').forEach((b, i) => {
      b.classList.toggle('is-active', i === idx);
    });
  }

  function drawCover(img, scale, alpha, offsetX, offsetY) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const viewRatio = w / h;
    let dw = w;
    let dh = h;
    if (viewRatio > imgRatio) {
      dw = w;
      dh = w / imgRatio;
    } else {
      dh = h;
      dw = h * imgRatio;
    }
    dw *= scale;
    dh *= scale;
    const dx = (w - dw) * 0.5 + offsetX;
    const dy = (h - dh) * 0.5 + offsetY;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  // Linger curve: slows camera in first 45% of each scene, then accelerates dive into center portal
  function easeDive(t) {
    if (t < 0.45) return (t / 0.45) * 0.14;
    const u = (t - 0.45) / 0.55;
    return 0.14 + Math.pow(u, 2.2) * 0.86;
  }

  function renderFrame() {
    smoothP += (targetP - smoothP) * (prefersReducedMotion ? 1 : 0.12);
    if (Math.abs(targetP - smoothP) < 0.0004) smoothP = targetP;

    const total = SCENES.length - 1; // 4 transitions across 5 scenes
    const scaled = smoothP * total;
    const idx = Math.min(total - 1, Math.max(0, Math.floor(scaled)));
    const localT = smoothP >= 1 ? 1 : scaled - idx;

    // Active story scene switches around 58% through the dive
    const storyIdx = localT > 0.58 ? Math.min(SCENES.length - 1, idx + 1) : idx;
    updateCopyUI(storyIdx);

    if (scrubFillEl) scrubFillEl.style.width = `${(smoothP * 100).toFixed(2)}%`;
    if (scrollCueEl) scrollCueEl.classList.toggle('is-hidden', smoothP > 0.06);

    ctx.fillStyle = '#02050f';
    ctx.fillRect(0, 0, w, h);

    if (prefersReducedMotion) {
      drawCover(imgs[storyIdx], 1, 1, 0, 0);
    } else {
      const dive = easeDive(localT);
      const scaleA = 1.0 + dive * 1.45;
      const alphaA = localT < 0.52 ? 1 : 1 - (localT - 0.52) / 0.48;
      drawCover(imgs[idx], scaleA, alphaA, -ptrX * 0.5, -ptrY * 0.5);

      if (localT > 0.42 && idx + 1 < SCENES.length) {
        const enterT = (localT - 0.42) / 0.58;
        const scaleB = 0.84 + enterT * 0.16;
        drawCover(imgs[idx + 1], scaleB, enterT, -ptrX * 0.35, -ptrY * 0.35);
      }

      // Subtle motion depth specks during camera flight
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#bae6fd';
      const speed = 0.004 + Math.abs(targetP - smoothP) * 0.4;
      for (const sp of specks) {
        sp.dist += speed * sp.sp;
        if (sp.dist > 0.85) sp.dist = 0.04;
        const sx = w * 0.5 + Math.cos(sp.ang) * sp.dist * w * 0.6;
        const sy = h * 0.5 + Math.sin(sp.ang) * sp.dist * h * 0.6;
        ctx.beginPath();
        ctx.arc(sx, sy, sp.size * sp.dist, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    if (worldEl.getBoundingClientRect().bottom > -100) {
      raf = requestAnimationFrame(renderFrame);
    } else {
      raf = 0;
    }
  }

  function kick() {
    computeScrollProgress();
    if (!raf && !document.hidden) raf = requestAnimationFrame(renderFrame);
  }

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', () => { resize(); kick(); }, { passive: true });
  window.addEventListener('pointermove', e => {
    ptrX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 22;
    ptrY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 16;
  }, { passive: true });

  // Pipeline jump buttons
  document.querySelectorAll('[data-sw-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-sw-jump') || 0);
      const scrollable = Math.max(1, worldEl.offsetHeight - window.innerHeight);
      const targetY = worldEl.offsetTop + (idx / (SCENES.length - 1)) * scrollable;
      window.scrollTo({ top: targetY, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  document.getElementById('sw-skip-btn')?.addEventListener('click', () => {
    document.getElementById('home')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  function refreshWorldLang() {
    const ar = curLang() === 'ar';
    document.querySelectorAll('.sw-step-btn').forEach((b, i) => {
      b.textContent = ar ? SCENES[i].stepLabelAr : SCENES[i].stepLabelEn;
    });
    const skip = document.getElementById('sw-skip-btn');
    if (skip) skip.textContent = ar ? 'تخطي للموقع ↓' : 'Skip Film ↓';
    const brandTxt = document.getElementById('sw-brand-text');
    if (brandTxt) brandTxt.textContent = ar ? 'رحلة العمل الهندسية · السكرول يقود الكاميرا' : 'ENGINEERING WORKFLOW · SCROLL TO FLY';
    const cue = document.getElementById('sw-scroll-cue');
    if (cue) cue.textContent = ar ? 'انزل بالسكرول للطيران داخل المراحل ↓' : 'Scroll to Fly Through Workflow ↓';
    const ctaHire = document.getElementById('sw-cta-hire');
    if (ctaHire) ctaHire.textContent = ar ? 'ابدأ مشروعك معي ←' : 'Start a Project →';
    const ctaLab = document.getElementById('sw-cta-lab');
    if (ctaLab) ctaLab.textContent = ar ? 'جرّب مختبر الأمن والألعاب ↓' : 'Explore Cyber Lab & Games ↓';

    const cur = activeSceneIdx >= 0 ? activeSceneIdx : 0;
    activeSceneIdx = -1;
    updateCopyUI(cur);
  }

  new MutationObserver(refreshWorldLang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  resize();
  refreshWorldLang();
  computeScrollProgress();
  smoothP = targetP;
  raf = requestAnimationFrame(renderFrame);
})();
