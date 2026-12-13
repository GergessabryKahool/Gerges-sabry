(() => {
  'use strict';

  const curLang = () => (document.documentElement.lang === 'ar' ? 'ar' : 'en');

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ========================================================================
     1. Mission Control Section i18n Dictionary
     ======================================================================== */
  const MC_TEXT = {
    en: {
      eyebrow: 'Live Orbital Telemetry',
      title: 'Space Mission Control Hub',
      desc: 'Track the International Space Station in real time, watch the next orbital rocket countdown, browse JWST captures, calculate your weight across planets, or defend orbit in Bug Blaster.',
      issLabel: 'LIVE ISS TELEMETRY',
      issRefresh: 'Sync',
      issLat: 'LATITUDE',
      issLon: 'LONGITUDE',
      issAlt: 'ALTITUDE',
      issVel: 'VELOCITY',
      launchLabel: 'NEXT ORBITAL LAUNCH',
      launchUpcoming: 'UPCOMING QUEUE',
      launchDays: 'DAYS',
      launchHrs: 'HRS',
      launchMin: 'MIN',
      launchSec: 'SEC',
      galleryLabel: 'DEEP-SPACE OBSERVATORY',
      galleryHint: 'Click photo for fullscreen',
      galleryPrev: '← Prev',
      galleryNext: 'Next →',
      crewLabel: 'HUMANS IN ORBIT',
      crewSub: 'Currently aboard orbital stations',
      calcLabel: 'SOLAR SYSTEM LAB',
      calcWeight: 'Your Earth Weight (kg)',
      calcAge: 'Your Earth Age (yrs)',
      moonLabel: 'LUNAR TELEMETRY',
      radioLabel: 'DEEP-SPACE RADIO',
      radioBtn: 'Next Signal 📡',
      gameLabel: 'SPACE ARCADE MISSION',
      gameTitle: 'Cosmic Bug Blaster',
      gameDesc: 'Pilot Gerges’s starfighter through deep space! Vaporize 404 Drones, Null Asteroids, Memory Leak Cruisers, and Production Outage Bosses. Supports Keyboard, Mouse & Touch.',
      gameBestPrefix: 'PERSONAL BEST:',
      gamePlayBtn: 'Launch Mission 🚀',
    },
    ar: {
      eyebrow: 'غرفة التحكم الفضائية المباشرة',
      title: 'مركز تتبع الفضاء والأقمار الصناعية',
      desc: 'تتبّع محطة الفضاء الدولية لحظة بلحظة، شاهد العد التنازلي لأقرب إطلاق صاروخ، تصفّح صور تلسكوب جيمس ويب، احسب وزنك وعمرك على الكواكب، أو العب لعبة الفضاء التفاعلية.',
      issLabel: 'التتبع الحي للمحطة الدولية ISS',
      issRefresh: 'تحديث',
      issLat: 'خط العرض',
      issLon: 'خط الطول',
      issAlt: 'الارتفاع',
      issVel: 'السرعة',
      launchLabel: 'الإطلاق الصاروخي القادم',
      launchUpcoming: 'الإطلاقات التالية',
      launchDays: 'يوم',
      launchHrs: 'ساعة',
      launchMin: 'دقيقة',
      launchSec: 'ثانية',
      galleryLabel: 'مرصد أعماق الفضاء',
      galleryHint: 'اضغط على الصورة للتكبير',
      galleryPrev: 'السابق →',
      galleryNext: '← التالي',
      crewLabel: 'رواد الفضاء حالياً',
      crewSub: 'متواجدون الآن في المدار حول الأرض',
      calcLabel: 'مختبر المجموعة الشمسية',
      calcWeight: 'وزنك على الأرض (كجم)',
      calcAge: 'عمرك على الأرض (سنة)',
      moonLabel: 'حالة القمر الآن',
      radioLabel: 'إشارة من أعماق الفضاء',
      radioBtn: 'إشارة جديدة 📡',
      gameLabel: 'لعبة أركيد فضائية',
      gameTitle: 'قاهر الباجز الفضائي · Bug Blaster',
      gameDesc: 'قُد مركبة جرجس الفضائية في أعماق المجرة! دمّر طائرات 404، نيازك Null، وسفن تسريب الذاكرة حتى تصل لزعماء الأعطال. تعمل بالكيبورد أو الماوس أو اللمس.',
      gameBestPrefix: 'أعلى سكور لك:',
      gamePlayBtn: 'ابدأ اللعب الآن 🚀',
    },
  };

  function applyMcLabels() {
    const t = MC_TEXT[curLang()];
    document.querySelectorAll('[data-mc-i18n]').forEach(el => {
      const k = el.getAttribute('data-mc-i18n');
      if (k && t[k]) el.textContent = t[k];
    });
  }

  /* ========================================================================
     2. Live ISS Telemetry & SVG Ground-Track Map
     ======================================================================== */
  const CAIRO = { lat: 30.0444, lon: 31.2357 };
  let lastIss = null;
  let lastRegion = null;
  let lastGeoAt = 0;
  let trailHistory = [];

  function toRadians(deg) { return (deg * Math.PI) / 180; }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function mapPoint(lat, lon) {
    return {
      x: Number((lon + 180).toFixed(2)),
      y: Number((90 - lat).toFixed(2)),
    };
  }

  // Approximate ISS orbital ground track polyline for ±45 mins around current point
  function buildOrbitPaths(lat, lon) {
    const inc = 51.64; // ISS inclination degrees
    const ratio = Math.max(-0.999, Math.min(0.999, lat / inc));
    const u0 = Math.asin(ratio); // orbital phase
    const pastSegs = [[]];
    const futureSegs = [[]];

    // Step backward & forward
    function trace(dir, segs) {
      let prevLon = lon;
      for (let m = 0; m <= 42; m += 2) {
        const dt = dir * m;
        const du = dt * ((2 * Math.PI) / 92.8);
        const latStep = Math.asin(Math.sin(toRadians(inc)) * Math.sin(u0 + du)) * (180 / Math.PI);
        // Simple nodal drift + earth rotation (~3.88 deg/min combined ground motion)
        let lonStep = lon + dt * 3.85;
        while (lonStep > 180) lonStep -= 360;
        while (lonStep < -180) lonStep += 360;

        if (m > 0 && Math.abs(lonStep - prevLon) > 120) {
          segs.push([]);
        }
        prevLon = lonStep;
        const pt = mapPoint(latStep, lonStep);
        segs[segs.length - 1].push(`${pt.x},${pt.y}`);
      }
    }

    trace(-1, pastSegs);
    trace(1, futureSegs);
    const pastD = pastSegs.filter(s => s.length > 1).map(s => `M${s.join(' L')}`).join(' ');
    const futureD = futureSegs.filter(s => s.length > 1).map(s => `M${s.join(' L')}`).join(' ');
    return { pastD, futureD };
  }

  function renderIssUI() {
    if (!lastIss) return;
    const ar = curLang() === 'ar';
    const { latitude, longitude, altitude, velocity, visibility, footprint } = lastIss;

    const latEl = document.getElementById('iss-lat');
    const lonEl = document.getElementById('iss-lon');
    const altEl = document.getElementById('iss-alt');
    const velEl = document.getElementById('iss-vel');
    if (latEl) latEl.textContent = `${Math.abs(latitude).toFixed(2)}° ${latitude >= 0 ? 'N' : 'S'}`;
    if (lonEl) lonEl.textContent = `${Math.abs(longitude).toFixed(2)}° ${longitude >= 0 ? 'E' : 'W'}`;
    if (altEl) altEl.textContent = `${Math.round(altitude)} km`;
    if (velEl) velEl.textContent = `${Math.round(velocity).toLocaleString()} km/h`;

    const pt = mapPoint(latitude, longitude);
    const marker = document.getElementById('iss-marker');
    const fp = document.getElementById('iss-footprint');
    const pastEl = document.getElementById('iss-trail-past');
    const futEl = document.getElementById('iss-trail-future');

    if (marker) marker.setAttribute('transform', `translate(${pt.x}, ${pt.y})`);
    if (fp) {
      fp.setAttribute('cx', pt.x);
      fp.setAttribute('cy', pt.y);
      const rDeg = ((footprint || 4500) / 2) / 111;
      fp.setAttribute('r', Math.max(8, Math.min(28, rDeg)).toFixed(1));
    }

    const { pastD, futureD } = buildOrbitPaths(latitude, longitude);
    if (pastEl) pastEl.setAttribute('d', pastD);
    if (futEl) futEl.setAttribute('d', futureD);

    const distCairo = Math.round(haversineKm(CAIRO.lat, CAIRO.lon, latitude, longitude));
    const visText = visibility === 'daylight'
      ? (ar ? 'في ضوء الشمس ☀️' : 'Daylight ☀️')
      : (ar ? 'في ظل الأرض 🌑' : 'Eclipse 🌑');
    const locLabel = lastRegion || (ar ? 'المياه الدولية / محيط' : 'Open Ocean / Orbit');

    const overEl = document.getElementById('iss-over');
    if (overEl) {
      overEl.innerHTML = ar
        ? `<span>فوق: <b>${esc(locLabel)}</b></span> · <span>الحالة: <b>${visText}</b></span> · <span>البُعد عن القاهرة: <b>${distCairo.toLocaleString()} كم</b></span>`
        : `<span>Passing over: <b>${esc(locLabel)}</b></span> · <span>Lighting: <b>${visText}</b></span> · <span>From Cairo: <b>${distCairo.toLocaleString()} km</b></span>`;
    }

    const chip = document.getElementById('iss-status-chip');
    if (chip) chip.textContent = ar ? 'بث مباشر · 6ث' : 'LIVE · 6s SYNC';

    window.Cosmos?.setSignal?.(`${Math.abs(latitude).toFixed(1)}°${latitude >= 0 ? 'N' : 'S'} ${Math.abs(longitude).toFixed(1)}°${longitude >= 0 ? 'E' : 'W'}`);
  }

  async function resolveIssRegion(lat, lon) {
    const now = Date.now();
    if (now - lastGeoAt < 18000 && lastRegion !== null) return;
    lastGeoAt = now;
    try {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tid = ctrl ? setTimeout(() => ctrl.abort(), 3500) : null;
      const r = await fetch(`https://api.wheretheiss.at/v1/coordinates/${lat.toFixed(4)},${lon.toFixed(4)}`, ctrl ? { signal: ctrl.signal } : undefined);
      if (tid) clearTimeout(tid);
      if (!r.ok) {
        lastRegion = null;
        return;
      }
      const d = await r.json();
      if (d?.country_code && d.country_code !== '??') {
        try {
          const dn = new Intl.DisplayNames([curLang() === 'ar' ? 'ar' : 'en'], { type: 'region' });
          lastRegion = dn.of(d.country_code) || d.country_code;
        } catch {
          lastRegion = d.country_code;
        }
      } else {
        lastRegion = d?.timezone_id ? d.timezone_id.replace(/_/g, ' ') : null;
      }
    } catch {
      lastRegion = null;
    }
  }

  async function fetchIss(fromUser = false) {
    try {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tid = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
      const r = await fetch('https://api.wheretheiss.at/v1/satellites/25544', ctrl ? { signal: ctrl.signal } : undefined);
      if (tid) clearTimeout(tid);
      if (!r.ok) throw new Error('iss_http');
      const data = await r.json();
      lastIss = data;
      trailHistory.push({ lat: data.latitude, lon: data.longitude });
      if (trailHistory.length > 30) trailHistory.shift();
      renderIssUI();
      if (fromUser) {
        window.Cosmos?.sfx?.ping?.();
        window.Cosmos?.unlock?.('orbit');
      }
      resolveIssRegion(data.latitude, data.longitude).then(() => renderIssUI());
    } catch {
      if (!lastIss) {
        // Fallback Keplerian orbital approximation if network is blocked
        const t = Date.now() / 60000;
        const inc = 51.64;
        const lat = Math.sin(t * ((2 * Math.PI) / 92.8)) * inc;
        let lon = ((t * 3.85) % 360) - 180;
        lastIss = { latitude: lat, longitude: lon, altitude: 419, velocity: 27594, visibility: 'daylight', footprint: 4500 };
        renderIssUI();
      }
      const chip = document.getElementById('iss-status-chip');
      if (chip) chip.textContent = curLang() === 'ar' ? 'محاكاة مدارية' : 'ORBIT ESTIMATE';
    }
  }

  function syncMapTheme() {
    const mapEl = document.getElementById('iss-map');
    if (!mapEl) return;
    const isLight = document.documentElement.dataset.theme === 'light';
    mapEl.style.backgroundImage = isLight
      ? "url('assets/img/space/earth-day.jpg')"
      : "url('assets/img/space/earth-night.jpg')";
    mapEl.style.backgroundSize = '100% 100%';
  }
  syncMapTheme();
  new MutationObserver(syncMapTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  document.getElementById('iss-refresh-btn')?.addEventListener('click', () => fetchIss(true));
  // Instant initial orbital position so telemetry never flashes blank
  {
    const t = Date.now() / 60000;
    const lat = Math.sin(t * ((2 * Math.PI) / 92.8)) * 51.64;
    const lon = ((t * 3.85) % 360) - 180;
    lastIss = { latitude: lat, longitude: lon, altitude: 419, velocity: 27594, visibility: 'daylight', footprint: 4500 };
    renderIssUI();
    const chip = document.getElementById('iss-status-chip');
    if (chip) chip.textContent = curLang() === 'ar' ? 'جاري المزامنة…' : 'SYNCING…';
  }
  fetchIss(false);
  setInterval(() => {
    if (!document.hidden) fetchIss(false);
  }, 6000);

  // Unlock ISS badge when Mission Control enters viewport
  const mcSection = document.getElementById('mission-control');
  if (mcSection && 'IntersectionObserver' in window) {
    const mcObs = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        setTimeout(() => window.Cosmos?.unlock?.('orbit'), 2000);
        mcObs.disconnect();
      }
    }, { threshold: 0.25 });
    mcObs.observe(mcSection);
  }

  /* ========================================================================
     3. Next Rocket Launch & Live 1-Second Countdown
     ======================================================================== */
  let launchesData = [];
  let countdownTimer = null;

  function formatLaunchDiff(ms) {
    if (ms <= 0) return { d: '00', h: '00', m: '00', s: '00', live: true };
    const totalS = Math.floor(ms / 1000);
    const d = Math.floor(totalS / 86400);
    const h = Math.floor((totalS % 86400) / 3600);
    const m = Math.floor((totalS % 3600) / 60);
    const s = totalS % 60;
    const pad = n => String(n).padStart(2, '0');
    return { d: pad(d), h: pad(h), m: pad(m), s: pad(s), live: false };
  }

  function renderLaunches() {
    const heroEl = document.getElementById('launch-hero');
    const listEl = document.getElementById('launch-list');
    const chipEl = document.getElementById('launch-status-chip');
    if (!launchesData.length || !heroEl || !listEl) return;

    const ar = curLang() === 'ar';
    const primary = launchesData[0];
    const imgUrl = primary.image?.thumbnail_url || primary.image?.image_url || 'assets/img/space/gallery/apollo11.jpg';
    heroEl.style.backgroundImage = `url('${imgUrl}')`;

    const statusBadge = primary.status?.abbrev || 'GO';
    const dateStr = primary.net
      ? new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }).format(new Date(primary.net))
      : '';

    heroEl.innerHTML = `
      <span class="mc-chip" style="align-self:flex-start;background:rgba(16,185,129,0.2);border-color:rgba(16,185,129,0.5);color:#6ee7b7;">● ${esc(statusBadge)}</span>
      <div class="launch-name" dir="auto">${esc(primary.name)}</div>
      <div class="launch-meta" dir="auto">${esc(primary.image?.credit || 'Orbital Launch')} · ${esc(dateStr)}</div>
    `;

    if (chipEl) chipEl.textContent = primary.status?.name || (ar ? 'مؤكد' : 'SCHEDULED');

    listEl.innerHTML = launchesData.slice(1, 4).map(item => {
      const dt = item.net ? new Date(item.net) : null;
      const shortDate = dt
        ? new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric' }).format(dt)
        : 'TBD';
      return `<li><span dir="auto" title="${esc(item.name)}">${esc(item.name)}</span><span>${esc(shortDate)}</span></li>`;
    }).join('');

    tickCountdown();
  }

  function tickCountdown() {
    if (!launchesData.length) return;
    const netMs = launchesData[0].net ? new Date(launchesData[0].net).getTime() : 0;
    const diff = formatLaunchDiff(netMs - Date.now());
    const dEl = document.getElementById('cd-days');
    const hEl = document.getElementById('cd-hrs');
    const mEl = document.getElementById('cd-min');
    const sEl = document.getElementById('cd-sec');
    if (dEl) dEl.textContent = diff.d;
    if (hEl) hEl.textContent = diff.h;
    if (mEl) mEl.textContent = diff.m;
    if (sEl) sEl.textContent = diff.s;
  }

  async function loadLaunches() {
    const cacheKey = 'gs-launches-cache-v1';
    try {
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
      if (cached && Date.now() - cached.ts < 5 * 60 * 1000 && Array.isArray(cached.results) && cached.results.length) {
        launchesData = cached.results;
        renderLaunches();
        return;
      }
    } catch {}

    try {
      const res = await fetch('https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=4&mode=list');
      if (!res.ok) throw new Error('launch_http');
      const json = await res.json();
      if (Array.isArray(json.results) && json.results.length) {
        launchesData = json.results;
        try { sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), results: launchesData })); } catch {}
        renderLaunches();
        return;
      }
      throw new Error('empty');
    } catch {
      // Polite fallback relative to now
      const now = Date.now();
      launchesData = [
        {
          name: 'Falcon 9 Block 5 | Starlink Orbital Mission',
          net: new Date(now + 18 * 3600 * 1000).toISOString(),
          status: { abbrev: 'GO', name: 'Go for Launch' },
          image: { thumbnail_url: 'assets/img/space/gallery/apollo11.jpg', credit: 'Archive Visual' },
        },
        {
          name: 'Ariane 6 | Copernicus Sentinel Payload',
          net: new Date(now + 4 * 86400 * 1000).toISOString(),
          status: { abbrev: 'TBC', name: 'TBC' },
        },
        {
          name: 'Electron | Earth Observation Micro-Sat',
          net: new Date(now + 7 * 86400 * 1000).toISOString(),
          status: { abbrev: 'TBC', name: 'TBC' },
        },
      ];
      renderLaunches();
    }
  }

  loadLaunches();
  clearInterval(countdownTimer);
  countdownTimer = setInterval(tickCountdown, 1000);

  /* ========================================================================
     4. Deep-Space Observatory Gallery + Fullscreen Viewer
     ======================================================================== */
  const GALLERY_ITEMS = [
    {
      src: 'assets/img/space/gallery/deep-field.jpg',
      tag: 'JWST · NIRCam',
      enTitle: "Webb's First Deep Field (SMACS 0723)",
      arTitle: 'أعمق صورة للكون من جيمس ويب (SMACS 0723)',
      enDesc: 'Thousands of galaxies appear in a patch of sky the size of a grain of sand held at arm’s length, bent by gravitational lensing 4.6 billion light-years away.',
      arDesc: 'آلاف المجرات في رقعة من السماء بحجم حبة رمل، تظهر ضوءاً سافر عبر الفضاء لأكثر من 13 مليار سنة مع عدسات الجاذبية.',
    },
    {
      src: 'assets/img/space/gallery/pillars-jwst.jpg',
      tag: 'JWST · Eagle Nebula',
      enTitle: 'Pillars of Creation (Infrared View)',
      arTitle: 'أعمدة الخلق بالأشعة تحت الحمراء',
      enDesc: 'Towering clouds of interstellar gas and dust 6,500 light-years away where new stars are actively igniting inside crimson knots.',
      arDesc: 'أعمدة شاهقة من الغاز والغبار الكوني على بُعد 6,500 سنة ضوئية تولد بداخلها نجوم جديدة لأول مرة.',
    },
    {
      src: 'assets/img/space/gallery/andromeda.jpg',
      tag: 'M31 · Neighbor Galaxy',
      enTitle: 'Andromeda Galaxy (M31)',
      arTitle: 'مجرة أندروميدا المجاورة (M31)',
      enDesc: 'Our closest major spiral neighbor at 2.5 million light-years away, holding roughly one trillion stars.',
      arDesc: 'أقرب مجرة حلزونية كبرى لمجرتنا درب التبانة على مسافة 2.5 مليون سنة ضوئية، وتضم قرابة تريليون نجم.',
    },
    {
      src: 'assets/img/space/gallery/helix.jpg',
      tag: 'Hubble · NGC 7293',
      enTitle: 'The Helix Nebula',
      arTitle: 'سديم هيليكس (عين السماء)',
      enDesc: 'A glowing planetary nebula 650 light-years away formed as a Sun-like star sheds its outer gaseous shell.',
      arDesc: 'سديم كوكبي متوهج على بُعد 650 سنة ضوئية تشكل بعد أن نثر نجم شبيه بالشمس طبقاته الخارجية.',
    },
    {
      src: 'assets/img/space/gallery/crab.jpg',
      tag: 'Hubble · M1 Supernova',
      enTitle: 'Crab Nebula Remnant',
      arTitle: 'سديم السرطان — بقايا مستعر أعظم',
      enDesc: 'Expanding shockwave from a supernova explosion recorded by astronomers in 1054 AD, powered by a spinning neutron pulsar at its heart.',
      arDesc: 'سحابة متمددة من انفجار نجمي رصده الفلكيون عام 1054م، يدفعها نجم نابض يدور بسرعة فائقة في قلبها.',
    },
    {
      src: 'assets/img/space/gallery/hubble-udf.jpg',
      tag: 'Hubble · HUDF',
      enTitle: 'Hubble Ultra Deep Field',
      arTitle: 'حقل هابل فائق العمق',
      enDesc: 'Over 10,000 galaxies captured across 1 million seconds of exposure, looking back to when the universe was under a billion years old.',
      arDesc: 'أكثر من 10,000 مجرة في لقطة واحدة تعود بنا بالزمن إلى أول مليار سنة من عمر الكون.',
    },
    {
      src: 'assets/img/space/gallery/blue-marble.jpg',
      tag: 'Apollo 17 · 1972',
      enTitle: 'The Blue Marble',
      arTitle: 'الرخامة الزرقاء — كوكب الأرض',
      enDesc: 'One of the most iconic photographs ever taken: Earth fully illuminated from 29,000 km away by the crew of Apollo 17.',
      arDesc: 'واحدة من أشهر الصور في تاريخ البشرية، التقطها رواد أبولو 17 لكوكب الأرض مضاءً بالكامل من الفضاء.',
    },
    {
      src: 'assets/img/space/gallery/earthrise.jpg',
      tag: 'Apollo 8 · 1968',
      enTitle: 'Earthrise Over the Lunar Horizon',
      arTitle: 'شروق الأرض فوق أفق القمر',
      enDesc: 'Captured by William Anders during the first crewed orbit of the Moon — reminding humanity of our fragile oasis in darkness.',
      arDesc: 'لقطة تاريخية أثناء أول دوران بشري حول القمر، تُظهر الأرض تشرق كجوهرة زرقاء وسط ظلام الفضاء.',
    },
    {
      src: 'assets/img/space/gallery/apollo11.jpg',
      tag: 'Apollo 11 · 1969',
      enTitle: 'Tranquility Base Footprint',
      arTitle: 'أول خطوة على سطح القمر — أبولو 11',
      enDesc: 'Buzz Aldrin standing on the Sea of Tranquility as Neil Armstrong’s camera reflects in his gold-plated visor.',
      arDesc: 'باز ألدرين على سطح القمر في مهمة أبولو 11 مع انعكاس صورة نيل أرمسترونج على خوذته الذهبية.',
    },
    {
      src: 'assets/img/space/gallery/pale-blue-dot.jpg',
      tag: 'Voyager 1 · 1990',
      enTitle: 'Pale Blue Dot (6 Billion km Away)',
      arTitle: 'النقطة الزرقاء الباهتة — فويجر 1',
      enDesc: 'Our entire planet suspended in a scattered sunbeam — a single pixel photographed by Voyager 1 before leaving the inner solar system.',
      arDesc: 'كوكب الأرض بالكامل يظهر كنقطة ضئيلة بحجم بكسل واحد وسط شعاع شمس من مسافة 6 مليارات كيلومتر.',
    },
    {
      src: 'assets/img/space/gallery/jupiter-juno.jpg',
      tag: 'Juno · Jupiter',
      enTitle: 'Jupiter & The Great Red Spot',
      arTitle: 'كوكب المشتري والعاصفة الحمراء العظمى',
      enDesc: 'Swirling ammonia clouds and a storm wider than Earth itself, photographed up close by NASA’s Juno spacecraft.',
      arDesc: 'دوامات السحب العملاقة على المشتري والعاصفة الحمراء التي تفوق حجم الأرض بمراحل، بعدسة مركبة جونو.',
    },
    {
      src: 'assets/img/space/gallery/saturn-equinox.jpg',
      tag: 'Cassini · Saturn',
      enTitle: 'Saturn Ring System at Equinox',
      arTitle: 'حلقات زحل في لحظة الاعتدال',
      enDesc: 'Sunlight strikes Saturn’s icy rings nearly edge-on, casting razor-sharp shadows across the ringed giant.',
      arDesc: 'أشعة الشمس تضرب حلقات زحل الجليدية بزاوية حادة كاشفةً تفاصيل دقيقة مذهلة في الفضاء.',
    },
  ];

  let galIdx = 0;
  let galPaused = false;
  const galImgEl = document.getElementById('gallery-img');
  const galTitleEl = document.getElementById('gallery-title');
  const galDescEl = document.getElementById('gallery-desc');
  const galTagEl = document.getElementById('gallery-tag');
  const galDotsEl = document.getElementById('gallery-dots');

  function renderGallery(index) {
    galIdx = (index + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    const item = GALLERY_ITEMS[galIdx];
    const ar = curLang() === 'ar';

    if (galImgEl) {
      galImgEl.classList.add('is-loading');
      galImgEl.onload = () => galImgEl.classList.remove('is-loading');
      galImgEl.src = item.src;
      galImgEl.alt = ar ? item.arTitle : item.enTitle;
    }
    if (galTitleEl) galTitleEl.textContent = ar ? item.arTitle : item.enTitle;
    if (galDescEl) galDescEl.textContent = ar ? item.arDesc : item.enDesc;
    if (galTagEl) galTagEl.textContent = `${item.tag} · ${galIdx + 1}/${GALLERY_ITEMS.length}`;

    if (galDotsEl) {
      if (!galDotsEl.children.length) {
        GALLERY_ITEMS.forEach((_, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('aria-label', `Image ${i + 1}`);
          btn.addEventListener('click', () => renderGallery(i));
          galDotsEl.appendChild(btn);
        });
      }
      Array.from(galDotsEl.children).forEach((dot, i) => {
        dot.classList.toggle('is-active', i === galIdx);
      });
    }
  }

  document.getElementById('gallery-prev')?.addEventListener('click', () => renderGallery(galIdx - 1));
  document.getElementById('gallery-next')?.addEventListener('click', () => renderGallery(galIdx + 1));

  const galStage = document.getElementById('gallery-stage');
  galStage?.addEventListener('mouseenter', () => { galPaused = true; });
  galStage?.addEventListener('mouseleave', () => { galPaused = false; });

  const viewerEl = document.getElementById('cosmo-viewer');
  const viewerImg = document.getElementById('cv-img');
  const viewerCap = document.getElementById('cv-caption');

  function openViewer(index) {
    if (!viewerEl || !viewerImg || !viewerCap) return;
    galIdx = (index + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    const item = GALLERY_ITEMS[galIdx];
    const ar = curLang() === 'ar';
    viewerImg.src = item.src;
    viewerImg.alt = ar ? item.arTitle : item.enTitle;
    viewerCap.innerHTML = `<strong>${esc(ar ? item.arTitle : item.enTitle)}</strong> — ${esc(ar ? item.arDesc : item.enDesc)}<small>${esc(item.tag)} · Public Domain NASA / ESA / STScI</small>`;
    viewerEl.classList.add('is-open');
    viewerEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.Cosmos?.sfx?.ping?.();
    window.Cosmos?.unlock?.('galaxy');
  }

  function closeViewer() {
    if (!viewerEl) return;
    viewerEl.classList.remove('is-open');
    viewerEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  galStage?.addEventListener('click', () => openViewer(galIdx));
  galStage?.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openViewer(galIdx);
    }
  });
  document.getElementById('cv-close')?.addEventListener('click', closeViewer);
  viewerEl?.addEventListener('click', e => {
    if (e.target === viewerEl) closeViewer();
  });
  document.addEventListener('keydown', e => {
    if (!viewerEl?.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'ArrowRight') { renderGallery(galIdx + 1); openViewer(galIdx); }
    else if (e.key === 'ArrowLeft') { renderGallery(galIdx - 1); openViewer(galIdx); }
  });

  renderGallery(0);
  setInterval(() => {
    if (!galPaused && !document.hidden && !viewerEl?.classList.contains('is-open')) {
      renderGallery(galIdx + 1);
    }
  }, 6500);

  /* ========================================================================
     5. Live Humans Currently in Space (Orbital Crew Roster)
     ======================================================================== */
  let crewData = null;

  const fallbackAvatar = name => {
    const ch = (name || 'A').trim().charAt(0).toUpperCase();
    return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#0f172a"/><text x="32" y="40" text-anchor="middle" fill="#38bdf8" font-family="sans-serif" font-size="26" font-weight="700">${ch}</text></svg>`)}`;
  };

  function renderCrew() {
    if (!crewData) return;
    const ar = curLang() === 'ar';
    const numEl = document.getElementById('crew-number');
    const expEl = document.getElementById('crew-expedition');
    const listEl = document.getElementById('crew-list');

    if (numEl) numEl.textContent = String(crewData.number || crewData.people?.length || 0);
    if (expEl && crewData.iss_expedition) {
      expEl.textContent = ar ? `البعثة ${crewData.iss_expedition}` : `EXPEDITION ${crewData.iss_expedition}`;
    }

    if (listEl && Array.isArray(crewData.people)) {
      listEl.innerHTML = crewData.people.map(p => {
        const img = p.image || fallbackAvatar(p.name);
        const days = p.days_in_space ? (ar ? `${p.days_in_space} يوم` : `${p.days_in_space}d`) : '';
        return `
          <div class="crew-item">
            <img src="${esc(img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.onerror=null;this.src='${fallbackAvatar(p.name)}'" />
            <div>
              <strong>${esc(p.name)}</strong>
              <small>${esc(p.agency || '')} · ${esc(p.spacecraft || 'ISS')}${days ? ` · ${esc(days)}` : ''}</small>
            </div>
          </div>`;
      }).join('');
    }
  }

  async function loadCrew() {
    const cacheKey = 'gs-crew-cache-v1';
    try {
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
      if (cached && Date.now() - cached.ts < 15 * 60 * 1000 && cached.data) {
        crewData = cached.data;
        renderCrew();
        return;
      }
    } catch {}

    try {
      const r = await fetch('https://corquaid.github.io/international-space-station-APIs/JSON/people-in-space.json');
      if (!r.ok) throw new Error('crew_http');
      crewData = await r.json();
      try { sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: crewData })); } catch {}
      renderCrew();
    } catch {
      const listEl = document.getElementById('crew-list');
      if (listEl) {
        listEl.innerHTML = `<div class="mc-error">${curLang() === 'ar' ? 'تعذر تحميل قائمة رواد الفضاء حالياً.' : 'Unable to reach live crew feed right now.'}</div>`;
      }
    }
  }
  loadCrew();

  /* ========================================================================
     6. Solar System Weight & Age Calculator
     ======================================================================== */
  const WORLDS = [
    { nameEn: 'Mercury', nameAr: 'عطارد', g: 0.378, yr: 0.2408, color: '#a8a29e' },
    { nameEn: 'Moon', nameAr: 'القمر', g: 0.165, yr: 0.0748, color: '#cbd5e1' },
    { nameEn: 'Mars', nameAr: 'المريخ', g: 0.377, yr: 1.8808, color: '#ef4444' },
    { nameEn: 'Jupiter', nameAr: 'المشتري', g: 2.364, yr: 11.862, color: '#f59e0b' },
    { nameEn: 'Saturn', nameAr: 'زحل', g: 0.916, yr: 29.457, color: '#fde68a' },
    { nameEn: 'Neptune', nameAr: 'نبتون', g: 1.125, yr: 164.8, color: '#38bdf8' },
  ];

  const weightInput = document.getElementById('calc-weight');
  const ageInput = document.getElementById('calc-age');
  const planetGrid = document.getElementById('planet-grid');

  function renderPlanets(fromInput = false) {
    if (!planetGrid) return;
    const ar = curLang() === 'ar';
    const w = Math.max(1, Math.min(999, Number(weightInput?.value) || 70));
    const a = Math.max(1, Math.min(200, Number(ageInput?.value) || 24));

    planetGrid.innerHTML = WORLDS.map(p => {
      const pw = (w * p.g).toFixed(1);
      const pa = (a / p.yr).toFixed(1);
      return `
        <div class="planet-tile" style="--pc:${p.color}">
          <div class="planet-ball" aria-hidden="true"></div>
          <small>${ar ? p.nameAr : p.nameEn}</small>
          <strong>${pw} ${ar ? 'كجم' : 'kg'}</strong>
          <em>${pa} ${ar ? 'سنة' : 'yrs'}</em>
        </div>`;
    }).join('');

    if (fromInput) window.Cosmos?.unlock?.('planets');
  }

  weightInput?.addEventListener('input', () => renderPlanets(true));
  ageInput?.addEventListener('input', () => renderPlanets(true));
  renderPlanets(false);

  /* ========================================================================
     7. Live Moon Phase & Astronomical Telemetry
     ======================================================================== */
  const SYNODIC_MONTH = 29.53058867;
  const ANOMALISTIC_MONTH = 27.55455;
  const REF_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14, 0);

  function computeMoonData() {
    const now = Date.now();
    const daysSince = (now - REF_NEW_MOON) / 86400000;
    const age = ((daysSince % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
    const phase = age / SYNODIC_MONTH; // 0..1
    const illum = Math.round(((1 - Math.cos(2 * Math.PI * phase)) / 2) * 100);
    const distKm = Math.round(384400 - 21000 * Math.cos(2 * Math.PI * (daysSince / ANOMALISTIC_MONTH)));
    const nextFull = (age <= SYNODIC_MONTH / 2 ? SYNODIC_MONTH / 2 - age : SYNODIC_MONTH * 1.5 - age).toFixed(1);

    const phases = [
      { max: 0.03, en: 'New Moon', ar: 'محاق' },
      { max: 0.22, en: 'Waxing Crescent', ar: 'هلال متزايد' },
      { max: 0.28, en: 'First Quarter', ar: 'تربيع أول' },
      { max: 0.47, en: 'Waxing Gibbous', ar: 'أحدب متزايد' },
      { max: 0.53, en: 'Full Moon', ar: 'بدر مكتمل' },
      { max: 0.72, en: 'Waning Gibbous', ar: 'أحدب متناقص' },
      { max: 0.78, en: 'Last Quarter', ar: 'تربيع أخير' },
      { max: 0.97, en: 'Waning Crescent', ar: 'هلال متناقص' },
      { max: 1.01, en: 'New Moon', ar: 'محاق' },
    ];
    const pName = phases.find(p => phase < p.max) || phases[0];
    return { age: age.toFixed(1), phase, illum, distKm, nextFull, pName };
  }

  function renderMoon() {
    const m = computeMoonData();
    const ar = curLang() === 'ar';
    const nameEl = document.getElementById('moon-name');
    const factsEl = document.getElementById('moon-facts');
    const chipEl = document.getElementById('moon-illum-chip');
    const litEl = document.getElementById('moon-lit-path');

    if (nameEl) nameEl.textContent = ar ? m.pName.ar : m.pName.en;
    if (chipEl) chipEl.textContent = `${m.illum}%`;
    if (factsEl) {
      factsEl.innerHTML = ar
        ? `<div>الإضاءة: <b>${m.illum}%</b></div><div>عمر القمر: <b>${m.age} يوم</b></div><div>المسافة: <b>${m.distKm.toLocaleString()} كم</b></div><div>البدر القادم: <b>${m.nextFull} يوم</b></div>`
        : `<div>Illumination: <b>${m.illum}%</b></div><div>Lunar Age: <b>${m.age} d</b></div><div>Distance: <b>${m.distKm.toLocaleString()} km</b></div><div>Next Full Moon: <b>${m.nextFull} d</b></div>`;
    }

    if (litEl) {
      // Draw accurate terminator curve inside radius 44 centered at (50,50)
      const r = 44;
      const waxing = m.phase <= 0.5;
      const sweep = waxing ? 1 : 0;
      const cosVal = Math.cos(2 * Math.PI * m.phase);
      const rx = Math.max(0.01, Math.abs(cosVal) * r);
      const termSweep = (waxing ? (cosVal > 0 ? 0 : 1) : (cosVal > 0 ? 1 : 0));
      const d = `M 50 ${50 - r} A ${r} ${r} 0 0 ${sweep} 50 ${50 + r} A ${rx.toFixed(2)} ${r} 0 0 ${termSweep} 50 ${50 - r} Z`;
      litEl.setAttribute('d', d);
    }
  }
  renderMoon();

  /* ========================================================================
     8. Deep-Space Radio Transmission (Cosmic Facts & Philosophy)
     ======================================================================== */
  const TRANSMISSIONS = [
    {
      en: 'SIGNAL // VOYAGER-1: Even at 24.5 billion km from Earth, Voyager 1 still runs on 69.63 kilobytes of memory — less than a single modern web icon.',
      ar: 'إشارة // فويجر-1: رغم ابتعادها 24.5 مليار كم عن الأرض، ما زالت المركبة تعمل بذاكرة لا تتعدى 69.63 كيلوبايت — أقل من أيقونة ويب حديثة.',
    },
    {
      en: 'SIGNAL // NEUTRON STAR: A single teaspoon of neutron star matter weighs roughly 6 billion tons — about the mass of Mount Everest compressed into a sugar cube.',
      ar: 'إشارة // النجم النيوتروني: ملعقة صغيرة واحدة من مادة النجم النيوتروني تزن نحو 6 مليارات طن — أي كتلة جبل إفرست مضغوطة في مكعب سكر.',
    },
    {
      en: 'SIGNAL // LIGHT DELAY: Light leaving our Sun takes 8 minutes and 20 seconds to reach Cairo. Light from JWST’s deep field traveled over 13 billion years.',
      ar: 'إشارة // سرعة الضوء: يستغرق ضوء الشمس 8 دقائق و20 ثانية ليصل إلى القاهرة، بينما قطع ضوء أعمق صور جيمس ويب أكثر من 13 مليار سنة.',
    },
    {
      en: 'SIGNAL // APOLLO AGC: The Apollo 11 Guidance Computer that landed humans on the Moon ran at 0.043 MHz and had automatic priority scheduling — pure mission-critical engineering.',
      ar: 'إشارة // حاسوب أبولو: الحاسوب الذي هبط بالبشر على القمر عمل بسرعة 0.043 ميجاهرتز فقط، لكنه صُمّم بهندسة أولويات لا تقبل الخطأ.',
    },
    {
      en: 'SIGNAL // VENUS DAY: A single rotation of Venus takes 243 Earth days — longer than its 225-day orbit around the Sun. Imagine debugging cron jobs there.',
      ar: 'إشارة // يوم الزهرة: اليوم الواحد على كوكب الزهرة أطول من سنته الكاملة حول الشمس (243 يوماً أرضياً مقابل 225 يوماً)!',
    },
    {
      en: 'SIGNAL // ISS ORBIT: Every 90 minutes, the 10 astronauts above us witness a full sunrise and sunset — orbiting at 27,600 km/h right over our heads.',
      ar: 'إشارة // مدار المحطة الدولية: يشهد رواد الفضاء فوقنا شروقاً وغروباً كاملاً كل 90 دقيقة أثناء دورانهم بسرعة 27,600 كم/ساعة.',
    },
    {
      en: 'SIGNAL // CARL SAGAN: "Somewhere, something incredible is waiting to be known." Clean architecture is how software engineers explore the unknown.',
      ar: 'إشارة // كارل ساجان: "في مكان ما، هناك شيء مذهل ينتظر أن نكتشفه" — والبرمجة المتقنة هي مركبتنا لاستكشاف المستقبل.',
    },
  ];

  let factIdx = Math.floor(Math.random() * TRANSMISSIONS.length);
  let factTimer = null;

  function playFact(next = true) {
    if (next) factIdx = (factIdx + 1) % TRANSMISSIONS.length;
    const el = document.getElementById('radio-transmission');
    if (!el) return;
    clearInterval(factTimer);
    const full = TRANSMISSIONS[factIdx][curLang()];
    let i = 0;
    el.innerHTML = '';
    factTimer = setInterval(() => {
      i += 2;
      el.innerHTML = `${esc(full.slice(0, i))}<span class="cursor" aria-hidden="true"></span>`;
      if (i >= full.length) clearInterval(factTimer);
    }, 22);
    return full;
  }

  document.getElementById('radio-next-btn')?.addEventListener('click', () => {
    window.Cosmos?.sfx?.ping?.();
    playFact(true);
  });
  playFact(false);

  /* ========================================================================
     9. Game Teaser Best Score & Refresh Hooks
     ======================================================================== */
  function syncGameBest() {
    const el = document.getElementById('gt-best-val');
    if (!el) return;
    let best = 0;
    try { best = Number(localStorage.getItem('gs-game-best')) || 0; } catch {}
    el.textContent = best.toLocaleString();
  }
  syncGameBest();

  document.getElementById('mc-play-game-btn')?.addEventListener('click', () => {
    window.CosmosGame?.open();
  });

  applyMcLabels();

  window.CosmosMission = {
    refreshLang() {
      applyMcLabels();
      renderIssUI();
      renderLaunches();
      renderGallery(galIdx);
      renderCrew();
      renderPlanets(false);
      renderMoon();
      playFact(false);
    },
    syncGameBest,
    nextFact() { return playFact(true); },
    issSummary() {
      if (!lastIss) return 'ISS telemetry syncing...';
      return `ISS @ ${lastIss.latitude.toFixed(2)}°, ${lastIss.longitude.toFixed(2)}° · Alt ${Math.round(lastIss.altitude)} km · ${Math.round(lastIss.velocity).toLocaleString()} km/h`;
    },
    moonSummary() {
      const m = computeMoonData();
      return `${curLang() === 'ar' ? m.pName.ar : m.pName.en} · ${m.illum}% illuminated · ${m.distKm.toLocaleString()} km`;
    },
    crewSummary() {
      if (!crewData) return 'Crew roster loading...';
      return `${crewData.number} humans currently in orbit (Expedition ${crewData.iss_expedition || 'ISS'})`;
    },
  };
})();
