(() => {
  'use strict';

  const curLang = () => (document.documentElement.lang === 'ar' ? 'ar' : 'en');
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const arcadeShell = document.getElementById('arcade-shell');
  const shooterView = document.getElementById('arcade-shooter-view');
  const cipherView = document.getElementById('arcade-cipher-view');
  const modeBtns = Array.from(document.querySelectorAll('[data-arcade-mode]'));
  const fsBtn = document.getElementById('arcade-fs-btn');

  let activeMode = 'shooter';

  function syncBestDisplays() {
    let best = 0;
    let streak = 0;
    try {
      best = Number(localStorage.getItem('gs-arcade-best')) || 0;
      streak = Number(localStorage.getItem('gs-cipher-streak')) || 0;
    } catch {}
    const bEl = document.getElementById('arcade-best-val');
    const sEl = document.getElementById('cipher-streak-val');
    if (bEl) bEl.textContent = best.toLocaleString();
    if (sEl) sEl.textContent = String(streak);
  }
  syncBestDisplays();

  function selectMode(mode) {
    activeMode = mode === 'cipher' ? 'cipher' : 'shooter';
    modeBtns.forEach(btn => {
      const on = btn.getAttribute('data-arcade-mode') === activeMode;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    if (shooterView) shooterView.hidden = activeMode !== 'shooter';
    if (cipherView) cipherView.hidden = activeMode !== 'cipher';
    if (activeMode === 'shooter') {
      resizeShooter();
      drawShooter();
    }
    window.Cyber?.sfx?.ping?.();
  }

  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => selectMode(btn.getAttribute('data-arcade-mode')));
  });

  function toggleFullscreen() {
    if (!arcadeShell) return;
    const isFs = arcadeShell.classList.toggle('is-fullscreen');
    document.body.style.overflow = isFs ? 'hidden' : '';
    const ar = curLang() === 'ar';
    if (fsBtn) fsBtn.textContent = isFs ? (ar ? '✕ خروج' : '✕ Exit') : (ar ? '⛶ ملء الشاشة' : '⛶ Fullscreen');
    setTimeout(() => { resizeShooter(); drawShooter(); }, 40);
  }
  fsBtn?.addEventListener('click', toggleFullscreen);

  /* ========================================================================
     GAME 1: FIREWALL DEFENSE (60 FPS Embedded + Fullscreen Cyber Shooter)
     ======================================================================== */
  const canvas = document.getElementById('shooter-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const overlay = document.getElementById('shooter-overlay');
  const empBtn = document.getElementById('sh-emp-btn');

  const BEST_KEY = 'gs-arcade-best';
  let bestScore = 0;
  try { bestScore = Number(localStorage.getItem(BEST_KEY)) || 0; } catch {}

  let state = 'idle'; // idle | playing | over
  let raf = 0;
  let w = 820;
  let h = 440;
  let lastT = 0;
  let gridOffset = 0;

  let score = 0;
  let lives = 3;
  let wave = 1;
  let combo = 1;
  let comboTimer = 0;
  let empCharges = 1;
  let shake = 0;
  let killsInWave = 0;
  let spawnCd = 0;
  let bossSpawned = false;

  const keys = Object.create(null);
  let pointerActive = false;
  let px = 410;
  let py = 360;

  let player = { x: 410, y: 360, speed: 400, fireCd: 0, weaponLvl: 1, weaponTimer: 0, shield: false, invuln: 0 };
  let bullets = [];
  let enemyBullets = [];
  let enemies = [];
  let powerups = [];
  let particles = [];
  let floatTexts = [];

  function resizeShooter() {
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    player.x = Math.max(24, Math.min(w - 24, player.x || w * 0.5));
    player.y = Math.max(54, Math.min(h - 30, player.y || h - 54));
  }

  function updateShooterHud() {
    const ar = curLang() === 'ar';
    const scEl = document.getElementById('sh-score');
    const wvEl = document.getElementById('sh-wave');
    const lvEl = document.getElementById('sh-lives');
    if (scEl) scEl.textContent = `${ar ? 'النقاط:' : 'SCORE:'} ${score}`;
    if (wvEl) wvEl.textContent = `${ar ? 'موجة' : 'WAVE'} ${wave}${combo > 1 ? ` · x${combo}` : ''}`;
    if (lvEl) lvEl.textContent = '♥'.repeat(Math.max(0, lives)) || '0';
    if (empBtn) {
      empBtn.textContent = `💣 EMP (${empCharges})`;
      empBtn.disabled = state !== 'playing' || empCharges <= 0;
    }
  }

  function renderShooterOverlay(mode) {
    if (!overlay) return;
    const ar = curLang() === 'ar';
    overlay.hidden = false;
    if (mode === 'over') {
      overlay.innerHTML = `
        <div class="go-box">
          <div class="go-kicker">${ar ? 'تقرير الدفاع السيبراني' : 'FIREWALL INCIDENT REPORT'}</div>
          <h3>${ar ? 'انتهت الجولة' : 'Session Terminated'}</h3>
          <div class="go-score">${score.toLocaleString()}</div>
          <p>${ar ? `أعلى سكور: ${bestScore.toLocaleString()} · الموجة ${wave}` : `Best Score: ${bestScore.toLocaleString()} · Reached Wave ${wave}`}</p>
          <div class="go-actions">
            <button type="button" class="btn btn-primary" id="shooter-start-btn">${ar ? 'العب مجدداً 🛡️' : 'Deploy Again 🛡️'}</button>
          </div>
        </div>`;
    } else {
      overlay.innerHTML = `
        <div class="go-box">
          <div class="go-kicker">${ar ? 'نظام الدفاع النشط' : 'ACTIVE CYBER DEFENSE'}</div>
          <h3>${ar ? 'الدفاع السيبراني · Firewall Defense' : 'Firewall Defense'}</h3>
          <p>${ar ? 'تصدَّ لهجمات SQLi و DDoS و Trojan وزعماء Ransomware. اجمع ⚡ للأسلحة و🛡 للدروع و💣 لقنابل EMP!' : 'Intercept SQLi Drones, DDoS Swarms, Trojans &amp; Zero-Day Bosses. Grab ⚡ triple threads, 🛡 WAF shields &amp; 💣 EMP patches!'}</p>
          <div class="go-keys">
            <span><kbd>←</kbd><kbd>→</kbd> / <kbd>WASD</kbd> ${ar ? 'تحرك' : 'Move'}</span>
            <span><kbd>Space</kbd> ${ar ? 'إطلاق' : 'Fire'}</span>
            <span><kbd>B</kbd> EMP</span>
            <span>${ar ? 'أو اسحب بالماوس / اللمس' : 'or Drag / Touch to Auto-Fire'}</span>
          </div>
          <div class="go-actions">
            <button type="button" class="btn btn-primary" id="shooter-start-btn">${ar ? 'ابدأ الدفاع الآن 🚀' : 'Start Defense 🚀'}</button>
          </div>
        </div>`;
    }
    document.getElementById('shooter-start-btn')?.addEventListener('click', startShooter);
  }

  function startShooter() {
    resizeShooter();
    score = 0;
    lives = 3;
    wave = 1;
    combo = 1;
    comboTimer = 0;
    empCharges = 1;
    killsInWave = 0;
    shake = 0;
    spawnCd = 0.35;
    bossSpawned = false;

    player = {
      x: w * 0.5,
      y: h - 52,
      speed: 410,
      fireCd: 0,
      weaponLvl: 1,
      weaponTimer: 0,
      shield: false,
      invuln: 1.0,
    };
    bullets = [];
    enemyBullets = [];
    enemies = [];
    powerups = [];
    particles = [];
    floatTexts = [];

    state = 'playing';
    if (overlay) overlay.hidden = true;
    updateShooterHud();
    window.Cyber?.sfx?.scan?.();
    lastT = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loopShooter);
  }

  function spawnParticles(x, y, color, count = 12, speed = 175) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.85) * speed;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        r: 1.5 + Math.random() * 2.4, life: 0.35 + Math.random() * 0.35, maxLife: 0.7, color,
      });
    }
  }

  function addFloat(x, y, text, color = '#fde68a') {
    floatTexts.push({ x, y, text, color, life: 0.9 });
  }

  function triggerEmp() {
    if (state !== 'playing' || empCharges <= 0) return;
    empCharges -= 1;
    shake = 16;
    enemyBullets = [];
    window.Cyber?.sfx?.powerup?.();
    spawnParticles(player.x, player.y, '#38bdf8', 32, 320);
    addFloat(w * 0.5, h * 0.45, 'EMP PATCH DEPLOYED!', '#38bdf8');

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.hp -= 5;
      if (e.hp <= 0) {
        score += e.pts;
        killsInWave += 1;
        spawnParticles(e.x, e.y, e.color, 14, 180);
        enemies.splice(i, 1);
      }
    }
    if (score >= 300) window.Cyber?.unlock?.('ace');
    updateShooterHud();
  }
  empBtn?.addEventListener('click', triggerEmp);

  function spawnThreat() {
    if (wave % 3 === 0 && !bossSpawned) {
      bossSpawned = true;
      enemies.push({
        kind: 'boss',
        label: 'ZERO-DAY',
        x: w * 0.5,
        y: -45,
        targetY: 96,
        vx: 95 + wave * 8,
        r: 34,
        hp: 16 + wave * 4,
        maxHp: 16 + wave * 4,
        shootCd: 1.3,
        pts: 250,
        color: '#f43f5e',
      });
      return;
    }

    const r = Math.random();
    let kind = 'sqli';
    let rad = 16;
    let hp = 1;
    let vy = 105 + wave * 12 + Math.random() * 40;
    let vx = (Math.random() - 0.5) * 65;
    let pts = 25;
    let color = '#fb7185';
    let label = 'SQLi';

    if (wave >= 2 && r > 0.58) {
      kind = 'ddos';
      rad = 19;
      hp = 2 + Math.floor(wave / 4);
      vy = 85 + wave * 9;
      vx = (Math.random() > 0.5 ? 1 : -1) * 75;
      pts = 40;
      color = '#fbbf24';
      label = 'DDoS';
    }
    if (wave >= 3 && r > 0.82) {
      kind = 'trojan';
      rad = 20;
      hp = 3 + Math.floor(wave / 3);
      vy = 68 + wave * 7;
      vx = (Math.random() > 0.5 ? 1 : -1) * (88 + wave * 6);
      pts = 65;
      color = '#c084fc';
      label = 'TROJ';
    }

    enemies.push({
      kind,
      label,
      x: 34 + Math.random() * Math.max(40, w - 68),
      y: -26,
      vx,
      vy,
      r: rad,
      hp,
      maxHp: hp,
      shootCd: 1.2 + Math.random() * 1.4,
      pts,
      color,
    });
  }

  function firePlayer() {
    if (player.fireCd > 0) return;
    player.fireCd = player.weaponLvl >= 3 ? 0.135 : 0.165;
    window.Cyber?.sfx?.laser?.();
    const y = player.y - 18;
    if (player.weaponLvl === 1) {
      bullets.push({ x: player.x, y, vx: 0, vy: -580, color: '#38bdf8' });
    } else if (player.weaponLvl === 2) {
      bullets.push({ x: player.x - 10, y, vx: -14, vy: -600, color: '#38bdf8' });
      bullets.push({ x: player.x + 10, y, vx: 14, vy: -600, color: '#38bdf8' });
    } else {
      bullets.push({ x: player.x, y: y - 4, vx: 0, vy: -620, color: '#10b981' });
      bullets.push({ x: player.x - 11, y, vx: -95, vy: -590, color: '#38bdf8' });
      bullets.push({ x: player.x + 11, y, vx: 95, vy: -590, color: '#38bdf8' });
    }
  }

  function hitPlayer() {
    if (player.invuln > 0) return;
    if (player.shield) {
      player.shield = false;
      player.invuln = 1.2;
      shake = 8;
      window.Cyber?.sfx?.boom?.();
      spawnParticles(player.x, player.y, '#10b981', 16, 190);
      addFloat(player.x, player.y - 22, 'WAF SHIELD BLOCKED!', '#10b981');
      return;
    }
    lives -= 1;
    combo = 1;
    player.weaponLvl = Math.max(1, player.weaponLvl - 1);
    player.invuln = 1.6;
    shake = 14;
    window.Cyber?.sfx?.boom?.();
    spawnParticles(player.x, player.y, '#fb7185', 22, 230);
    updateShooterHud();
    if (lives <= 0) endShooter();
  }

  function endShooter() {
    state = 'over';
    cancelAnimationFrame(raf);
    if (score > bestScore) {
      bestScore = score;
      try { localStorage.setItem(BEST_KEY, String(bestScore)); } catch {}
      syncBestDisplays();
    }
    if (score >= 300) window.Cyber?.unlock?.('ace');
    updateShooterHud();
    renderShooterOverlay('over');
  }

  function updateShooter(dt) {
    gridOffset = (gridOffset + 55 * dt) % 36;
    if (shake > 0) shake = Math.max(0, shake - dt * 28);
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0 && combo > 1) {
        combo = 1;
        updateShooterHud();
      }
    }

    let dx = 0;
    let dy = 0;
    if (keys.ArrowLeft || keys.KeyA) dx -= 1;
    if (keys.ArrowRight || keys.KeyD) dx += 1;
    if (keys.ArrowUp || keys.KeyW) dy -= 1;
    if (keys.ArrowDown || keys.KeyS) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const l = Math.hypot(dx, dy);
      player.x += (dx / l) * player.speed * dt;
      player.y += (dy / l) * player.speed * dt;
    } else if (pointerActive) {
      player.x += (px - player.x) * Math.min(1, dt * 15);
      player.y += (py - player.y) * Math.min(1, dt * 15);
    }

    player.x = Math.max(22, Math.min(w - 22, player.x));
    player.y = Math.max(54, Math.min(h - 26, player.y));
    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
    if (player.fireCd > 0) player.fireCd -= dt;
    if (player.weaponTimer > 0) {
      player.weaponTimer -= dt;
      if (player.weaponTimer <= 0) player.weaponLvl = 1;
    }
    if (keys.Space || pointerActive) firePlayer();

    spawnCd -= dt;
    if (spawnCd <= 0 && !enemies.some(e => e.kind === 'boss')) {
      spawnThreat();
      spawnCd = Math.max(0.3, 1.0 - wave * 0.06);
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -20 || b.x < -20 || b.x > w + 20) bullets.splice(i, 1);
    }

    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (Math.hypot(b.x - player.x, b.y - player.y) < 15) {
        enemyBullets.splice(i, 1);
        hitPlayer();
        continue;
      }
      if (b.y > h + 20 || b.x < -20 || b.x > w + 20) enemyBullets.splice(i, 1);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.kind === 'boss') {
        if (e.y < e.targetY) e.y += 70 * dt;
        e.x += e.vx * dt;
        if (e.x < e.r + 14 || e.x > w - e.r - 14) e.vx *= -1;
        e.shootCd -= dt;
        if (e.shootCd <= 0) {
          e.shootCd = Math.max(0.55, 1.3 - wave * 0.04);
          [-115, 0, 115].forEach(vx => enemyBullets.push({ x: e.x, y: e.y + e.r, vx, vy: 215 }));
        }
      } else {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.x < e.r + 8 || e.x > w - e.r - 8) e.vx *= -1;
        if (e.kind === 'trojan') {
          e.shootCd -= dt;
          if (e.shootCd <= 0 && e.y > 30 && e.y < h - 110) {
            e.shootCd = 1.9;
            enemyBullets.push({ x: e.x, y: e.y + e.r, vx: 0, vy: 225 });
          }
        }
      }

      if (Math.hypot(e.x - player.x, e.y - player.y) < e.r + 14) {
        if (e.kind !== 'boss') enemies.splice(i, 1);
        hitPlayer();
        continue;
      }
      if (e.y > h + 40) { enemies.splice(i, 1); continue; }

      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + 6) {
          bullets.splice(j, 1);
          e.hp -= 1;
          spawnParticles(b.x, b.y, '#38bdf8', 4, 85);
          if (e.hp <= 0) {
            enemies.splice(i, 1);
            combo = comboTimer > 0 ? Math.min(5, combo + 1) : 1;
            comboTimer = 1.6;
            const gained = e.pts * combo;
            score += gained;
            if (score >= 300) window.Cyber?.unlock?.('ace');
            killsInWave += 1;
            shake = e.kind === 'boss' ? 14 : 4;
            window.Cyber?.sfx?.boom?.();
            spawnParticles(e.x, e.y, e.color, e.kind === 'boss' ? 32 : 13, 210);
            addFloat(e.x, e.y, `+${gained}${combo > 1 ? ` x${combo}` : ''}`);

            if (e.kind === 'boss' || Math.random() < 0.17) {
              const pool = ['laser', 'shield', 'emp', 'life'];
              const type = pool[Math.floor(Math.random() * pool.length)];
              powerups.push({ x: e.x, y: e.y, type, vy: 95 });
            }
            if (e.kind === 'boss' || killsInWave >= 8 + wave * 2) {
              wave += 1;
              killsInWave = 0;
              bossSpawned = false;
              addFloat(w * 0.5, h * 0.38, `WAVE ${wave}!`, '#38bdf8');
            }
            updateShooterHud();
            break;
          }
        }
      }
    }

    for (let i = powerups.length - 1; i >= 0; i--) {
      const p = powerups[i];
      p.y += p.vy * dt;
      if (Math.hypot(p.x - player.x, p.y - player.y) < 25) {
        powerups.splice(i, 1);
        window.Cyber?.sfx?.powerup?.();
        if (p.type === 'laser') {
          player.weaponLvl = Math.min(3, player.weaponLvl + 1);
          player.weaponTimer = 12;
          addFloat(player.x, player.y - 22, player.weaponLvl === 3 ? 'TRIPLE THREAD!' : 'TWIN LASER!', '#38bdf8');
        } else if (p.type === 'shield') {
          player.shield = true;
          addFloat(player.x, player.y - 22, 'WAF SHIELD!', '#10b981');
        } else if (p.type === 'emp') {
          empCharges = Math.min(3, empCharges + 1);
          updateShooterHud();
          addFloat(player.x, player.y - 22, '+1 EMP PATCH', '#fde68a');
        } else {
          lives = Math.min(4, lives + 1);
          updateShooterHud();
          addFloat(player.x, player.y - 22, '+1 HOTFIX ♥', '#fb7185');
        }
        continue;
      }
      if (p.y > h + 30) powerups.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 34 * dt; ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }
  }

  function drawShooter() {
    if (!ctx) return;
    ctx.save();
    if (shake > 0.3) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, w, h);

    // Subtle cyber radar grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = gridOffset; y < h; y += 36) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    for (const b of bullets) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x - 2, b.y - 8, 4, 14);
    }
    for (const b of enemyBullets) {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.font = '700 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const p of powerups) {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = p.type === 'shield' ? '#10b981' : p.type === 'life' ? '#fb7185' : '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillText(p.type === 'shield' ? '🛡' : p.type === 'emp' ? '💣' : p.type === 'life' ? '♥' : '⚡', p.x, p.y + 1);
    }

    for (const e of enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.strokeStyle = e.color;
      ctx.lineWidth = e.kind === 'boss' ? 3 : 2;
      ctx.beginPath();
      if (e.kind === 'boss') {
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k;
          const xk = Math.cos(ang) * e.r;
          const yk = Math.sin(ang) * e.r;
          if (k === 0) ctx.moveTo(xk, yk); else ctx.lineTo(xk, yk);
        }
        ctx.closePath();
      } else {
        ctx.arc(0, 0, e.r, 0, Math.PI * 2);
      }
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = e.color;
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(e.label, 0, 0);

      if (e.kind === 'boss') {
        const bw = 64;
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(-bw / 2, -e.r - 11, bw, 5);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(-bw / 2, -e.r - 11, bw * Math.max(0, e.hp / e.maxHp), 5);
      }
      ctx.restore();
    }

    // Player Node
    ctx.save();
    if (player.invuln > 0) ctx.globalAlpha = 0.5 + 0.45 * Math.sin(player.invuln * 20);
    ctx.translate(player.x, player.y);
    if (player.shield) {
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.moveTo(-4, 15); ctx.lineTo(4, 15); ctx.lineTo(0, 23 + Math.random() * 6); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18); ctx.lineTo(16, 13); ctx.lineTo(5, 9); ctx.lineTo(0, 15); ctx.lineTo(-5, 9); ctx.lineTo(-16, 13);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0b354';
    ctx.beginPath(); ctx.arc(0, -2, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (const ft of floatTexts) {
      ctx.globalAlpha = Math.min(1, ft.life * 1.4);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function loopShooter(now) {
    if (state !== 'playing') return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    updateShooter(dt);
    drawShooter();
    if (state === 'playing') raf = requestAnimationFrame(loopShooter);
  }

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && arcadeShell?.classList.contains('is-fullscreen')) {
      toggleFullscreen();
      return;
    }
    if (activeMode === 'shooter' && state === 'playing') {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (e.code === 'KeyB' || e.code === 'ShiftLeft') triggerEmp();
      keys[e.code] = true;
    } else if (activeMode === 'cipher' && !document.activeElement?.matches('input, textarea')) {
      handleCipherKey(e.key);
    }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  function updatePtr(e) {
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    px = e.clientX - r.left;
    py = e.clientY - r.top;
  }
  canvas?.addEventListener('pointerdown', e => { pointerActive = true; updatePtr(e); });
  canvas?.addEventListener('pointermove', e => { if (pointerActive || e.buttons > 0) updatePtr(e); });
  window.addEventListener('pointerup', () => { pointerActive = false; });
  window.addEventListener('resize', () => { resizeShooter(); if (state !== 'playing') drawShooter(); });

  resizeShooter();
  updateShooterHud();
  drawShooter();
  renderShooterOverlay('idle');

  /* ========================================================================
     GAME 2: CIPHER BREACH (Root PIN / Hex Cracker Hacker Puzzle)
     ======================================================================== */
  const cipherBoardEl = document.getElementById('cipher-board');
  const cipherKeypadEl = document.getElementById('cipher-keypad');
  const cipherStatusEl = document.getElementById('cipher-status');
  const cipherTimerEl = document.getElementById('cipher-timer');
  const cipherModeBtn = document.getElementById('cipher-hex-toggle');
  const cipherResetBtn = document.getElementById('cipher-reset-btn');

  let hexMode = false;
  let secretCode = [];
  let guesses = []; // array of { chars: [...], marks: ['exact'|'near'|'miss', ...] }
  let currentGuess = [];
  let cipherOver = false;
  let cipherWon = false;
  let cipherStart = 0;
  let cipherTimerId = null;
  let streak = 0;
  try { streak = Number(localStorage.getItem('gs-cipher-streak')) || 0; } catch {}

  function cipherAlphabet() {
    return hexMode ? '0123456789ABCDEF'.split('') : '0123456789'.split('');
  }

  function newCipherGame() {
    const pool = [...cipherAlphabet()];
    secretCode = [];
    for (let i = 0; i < 4; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      secretCode.push(pool.splice(idx, 1)[0]);
    }
    guesses = [];
    currentGuess = [];
    cipherOver = false;
    cipherWon = false;
    cipherStart = Date.now();
    clearInterval(cipherTimerId);
    cipherTimerId = setInterval(() => {
      if (!cipherTimerEl || cipherOver) return;
      const secs = Math.floor((Date.now() - cipherStart) / 1000);
      const m = String(Math.floor(secs / 60)).padStart(2, '0');
      const s = String(secs % 60).padStart(2, '0');
      cipherTimerEl.textContent = `${m}:${s}`;
    }, 500);
    if (cipherTimerEl) cipherTimerEl.textContent = '00:00';
    renderCipher();
  }

  function evaluateGuess(guessChars) {
    const marks = Array(4).fill('miss');
    const usedSecret = Array(4).fill(false);
    // Exact matches first
    for (let i = 0; i < 4; i++) {
      if (guessChars[i] === secretCode[i]) {
        marks[i] = 'exact';
        usedSecret[i] = true;
      }
    }
    // Misplaced matches
    for (let i = 0; i < 4; i++) {
      if (marks[i] === 'exact') continue;
      const idx = secretCode.findIndex((ch, sIdx) => !usedSecret[sIdx] && ch === guessChars[i]);
      if (idx !== -1) {
        marks[i] = 'near';
        usedSecret[idx] = true;
      }
    }
    return marks;
  }

  function submitCipherGuess() {
    if (cipherOver || currentGuess.length !== 4) return;
    const chars = [...currentGuess];
    const marks = evaluateGuess(chars);
    guesses.push({ chars, marks });
    currentGuess = [];

    if (marks.every(m => m === 'exact')) {
      cipherOver = true;
      cipherWon = true;
      clearInterval(cipherTimerId);
      streak += 1;
      try { localStorage.setItem('gs-cipher-streak', String(streak)); } catch {}
      syncBestDisplays();
      window.Cyber?.sfx?.powerup?.();
      window.GS?.confetti?.();
      window.Cyber?.unlock?.('cracker');
    } else if (guesses.length >= 6) {
      cipherOver = true;
      cipherWon = false;
      clearInterval(cipherTimerId);
      streak = 0;
      try { localStorage.setItem('gs-cipher-streak', '0'); } catch {}
      syncBestDisplays();
      window.Cyber?.sfx?.alert?.();
    } else {
      window.Cyber?.sfx?.ping?.();
    }
    renderCipher();
  }

  function handleCipherKey(rawKey) {
    if (cipherOver) return;
    const k = String(rawKey || '').toUpperCase();
    if (k === 'BACKSPACE' || k === 'DEL') {
      currentGuess.pop();
      renderCipher();
      return;
    }
    if (k === 'ENTER') {
      submitCipherGuess();
      return;
    }
    if (cipherAlphabet().includes(k) && currentGuess.length < 4) {
      currentGuess.push(k);
      renderCipher();
    }
  }

  function renderCipher() {
    const ar = curLang() === 'ar';
    if (cipherModeBtn) {
      cipherModeBtn.textContent = hexMode
        ? (ar ? 'وضع: HEX (0-F)' : 'Mode: HEX (0-F)')
        : (ar ? 'وضع: أرقام (0-9)' : 'Mode: PIN (0-9)');
    }
    if (cipherResetBtn) {
      cipherResetBtn.textContent = ar ? 'مفتاح جديد ↻' : 'New Key ↻';
    }

    if (cipherStatusEl) {
      if (cipherWon) {
        cipherStatusEl.innerHTML = `<span class="cs-ok">🔓 ${ar ? `تم كسر الشفرة (${secretCode.join('')}) في ${guesses.length}/6 محاولات!` : `ROOT KEY CRACKED (${secretCode.join('')}) in ${guesses.length}/6 attempts!`}</span>`;
      } else if (cipherOver) {
        cipherStatusEl.innerHTML = `<span class="cs-fail">🔒 ${ar ? `فشلت المحاولة — المفتاح السري كان: ${secretCode.join('')}` : `ACCESS DENIED — Secret Key was ${secretCode.join('')}`}</span>`;
      } else {
        cipherStatusEl.textContent = ar
          ? `خمّن الكود من 4 خانات (${6 - guesses.length} محاولات متبقية) · 🟩 مكان صحيح · 🟨 رقم صحيح في مكان خطأ`
          : `Crack the 4-char key (${6 - guesses.length} tries left) · 🟩 exact · 🟨 wrong spot`;
      }
    }

    if (cipherBoardEl) {
      let rows = '';
      for (let r = 0; r < 6; r++) {
        const g = guesses[r];
        const isCur = !g && r === guesses.length && !cipherOver;
        rows += '<div class="cb-row">';
        for (let c = 0; c < 4; c++) {
          const ch = g ? g.chars[c] : (isCur ? (currentGuess[c] || '') : '');
          const cls = g ? `is-${g.marks[c]}` : (isCur && ch ? 'is-active' : '');
          rows += `<div class="cb-cell ${cls}">${esc(ch)}</div>`;
        }
        rows += '</div>';
      }
      cipherBoardEl.innerHTML = rows;
    }

    if (cipherKeypadEl) {
      // Compute best known state per char
      const charState = {};
      const rank = { exact: 3, near: 2, miss: 1 };
      guesses.forEach(g => {
        g.chars.forEach((ch, idx) => {
          const m = g.marks[idx];
          if (!charState[ch] || rank[m] > rank[charState[ch]]) charState[ch] = m;
        });
      });

      const keysList = [...cipherAlphabet(), 'DEL', 'ENTER'];
      cipherKeypadEl.innerHTML = keysList.map(k => {
        const st = charState[k] ? `is-${charState[k]}` : '';
        const wide = (k === 'DEL' || k === 'ENTER') ? ' is-wide' : '';
        const label = k === 'DEL' ? '⌫' : k === 'ENTER' ? (ar ? 'فحص ↵' : 'ENTER ↵') : k;
        return `<button type="button" class="ck-btn ${st}${wide}" data-ck="${k}">${label}</button>`;
      }).join('');

      cipherKeypadEl.querySelectorAll('.ck-btn').forEach(btn => {
        btn.addEventListener('click', () => handleCipherKey(btn.getAttribute('data-ck')));
      });
    }
  }

  cipherModeBtn?.addEventListener('click', () => {
    hexMode = !hexMode;
    newCipherGame();
  });
  cipherResetBtn?.addEventListener('click', newCipherGame);
  newCipherGame();

  // Dock quick button scrolls to arcade
  document.getElementById('dock-game')?.addEventListener('click', () => {
    document.getElementById('cyber-arcade')?.scrollIntoView({ behavior: 'smooth' });
  });

  window.CyberArcade = {
    selectMode,
    refreshLang() {
      updateShooterHud();
      if (state !== 'playing') renderShooterOverlay(state === 'over' ? 'over' : 'idle');
      renderCipher();
      if (fsBtn && arcadeShell) {
        const ar = curLang() === 'ar';
        const isFs = arcadeShell.classList.contains('is-fullscreen');
        fsBtn.textContent = isFs ? (ar ? '✕ خروج' : '✕ Exit') : (ar ? '⛶ ملء الشاشة' : '⛶ Fullscreen');
      }
    },
  };
})();
