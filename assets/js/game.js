(() => {
  'use strict';

  const curLang = () => (document.documentElement.lang === 'ar' ? 'ar' : 'en');
  const modal = document.getElementById('game-modal');
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const overlay = document.getElementById('game-overlay');

  const BEST_KEY = 'gs-game-best';
  let bestScore = 0;
  try { bestScore = Number(localStorage.getItem(BEST_KEY)) || 0; } catch {}

  let state = 'idle'; // idle | playing | over
  let raf = 0;
  let w = 800;
  let h = 520;
  let lastT = 0;

  let score = 0;
  let lives = 3;
  let wave = 1;
  let combo = 1;
  let comboTimer = 0;
  let shake = 0;
  let killsInWave = 0;
  let spawnCooldown = 0;
  let bossSpawnedForWave = false;

  const keys = Object.create(null);
  let pointerActive = false;
  let pointerX = 400;
  let pointerY = 440;

  let player = null;
  let bullets = [];
  let enemyBullets = [];
  let enemies = [];
  let powerups = [];
  let particles = [];
  let floatTexts = [];
  let bgStars = [];

  function resetStars() {
    bgStars = Array.from({ length: 75 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      s: 0.8 + Math.random() * 1.6,
      sp: 40 + Math.random() * 110,
    }));
  }

  function resizeCanvas() {
    if (!canvas || !modal) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (player) {
      player.x = Math.max(24, Math.min(w - 24, player.x));
      player.y = Math.max(60, Math.min(h - 32, player.y));
    }
    resetStars();
  }

  function updateHud() {
    const ar = curLang() === 'ar';
    const sEl = document.getElementById('gh-score');
    const wEl = document.getElementById('gh-wave');
    const lEl = document.getElementById('gh-lives');
    const bEl = document.getElementById('gh-best');
    if (sEl) sEl.textContent = `${ar ? 'النقاط:' : 'SCORE:'} ${score}`;
    if (wEl) wEl.textContent = `${ar ? 'موجة' : 'WAVE'} ${wave}${combo > 1 ? ` · x${combo}` : ''}`;
    if (lEl) lEl.textContent = '♥'.repeat(Math.max(0, lives)) || '0';
    if (bEl) bEl.textContent = `${ar ? 'الأعلى:' : 'BEST:'} ${bestScore}`;
  }

  function renderOverlay(mode) {
    if (!overlay) return;
    const ar = curLang() === 'ar';
    overlay.hidden = false;

    if (mode === 'over') {
      overlay.innerHTML = `
        <div class="go-box">
          <div class="go-kicker">${ar ? 'انتهت المهمة المدارية' : 'ORBITAL MISSION ENDED'}</div>
          <h3>${ar ? 'تقرير المعركة' : 'Mission Debrief'}</h3>
          <div class="go-score">${score.toLocaleString()}</div>
          <p>${ar ? `أعلى سكور: ${bestScore.toLocaleString()} · وصلت للموجة ${wave}` : `Personal Best: ${bestScore.toLocaleString()} · Reached Wave ${wave}`}</p>
          <div class="go-actions">
            <button type="button" class="btn btn-primary" id="game-start-btn">${ar ? 'العب مجدداً 🚀' : 'Play Again 🚀'}</button>
            <button type="button" class="btn btn-secondary" id="game-exit-btn">${ar ? 'العودة للموقع' : 'Back to Site'}</button>
          </div>
        </div>`;
    } else {
      overlay.innerHTML = `
        <div class="go-box">
          <div class="go-kicker">${ar ? 'مهمة الدفاع عن المدار' : 'ORBITAL DEFENSE ARCADE'}</div>
          <h3>${ar ? 'قاهر الباجز الفضائي' : 'Cosmic Bug Blaster'}</h3>
          <p>${ar ? 'دمّر طائرات 404 ونيازك Null وسفن تسريب الذاكرة. اجمع ⚡ للأسلحة المتعددة و🛡 للدروع!' : 'Blast 404 Drones, Null Asteroids & Memory Leak Cruisers. Grab ⚡ for triple lasers & 🛡 for ACID shields!'}</p>
          <div class="go-keys">
            <span><kbd>←</kbd><kbd>→</kbd> / <kbd>WASD</kbd> ${ar ? 'تحرك' : 'Move'}</span>
            <span><kbd>Space</kbd> ${ar ? 'إطلاق' : 'Fire'}</span>
            <span>${ar ? 'أو المس/اسحب بالماوس' : 'or Drag / Touch to Auto-Fire'}</span>
          </div>
          <div class="go-actions">
            <button type="button" class="btn btn-primary" id="game-start-btn">${ar ? 'انطلق الآن 🚀' : 'Start Mission 🚀'}</button>
          </div>
        </div>`;
    }

    document.getElementById('game-start-btn')?.addEventListener('click', startGame);
    document.getElementById('game-exit-btn')?.addEventListener('click', closeGame);
  }

  function startGame() {
    resizeCanvas();
    score = 0;
    lives = 3;
    wave = 1;
    combo = 1;
    comboTimer = 0;
    killsInWave = 0;
    shake = 0;
    spawnCooldown = 0.4;
    bossSpawnedForWave = false;

    player = {
      x: w * 0.5,
      y: h - 58,
      speed: 390,
      fireCd: 0,
      weaponLvl: 1,
      weaponTimer: 0,
      shield: false,
      invuln: 1.2,
    };

    bullets = [];
    enemyBullets = [];
    enemies = [];
    powerups = [];
    particles = [];
    floatTexts = [];

    state = 'playing';
    if (overlay) overlay.hidden = true;
    updateHud();
    window.Cosmos?.sfx?.warp?.();
    lastT = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function spawnParticles(x, y, color, count = 12, speed = 170) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.85) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 1.5 + Math.random() * 2.5,
        life: 0.4 + Math.random() * 0.4,
        maxLife: 0.8,
        color,
      });
    }
  }

  function addFloatText(x, y, text, color = '#fde68a') {
    floatTexts.push({ x, y, text, color, life: 0.9 });
  }

  function spawnEnemy() {
    if (wave % 4 === 0 && !bossSpawnedForWave) {
      bossSpawnedForWave = true;
      enemies.push({
        kind: 'boss',
        label: '500 OUTAGE',
        x: w * 0.5,
        y: -50,
        targetY: 110,
        vx: 90 + wave * 8,
        r: 36,
        hp: 18 + wave * 4,
        maxHp: 18 + wave * 4,
        shootCd: 1.4,
        pts: 250,
        color: '#f43f5e',
      });
      return;
    }

    const roll = Math.random();
    let kind = 'drone';
    let r = 16;
    let hp = 1;
    let vy = 105 + wave * 12 + Math.random() * 45;
    let vx = (Math.random() - 0.5) * 60;
    let pts = 25;
    let color = '#fb7185';
    let label = '404';

    if (wave >= 2 && roll > 0.62) {
      kind = 'rock';
      r = 21;
      hp = 2 + Math.floor(wave / 4);
      vy = 78 + wave * 9;
      vx = (Math.random() - 0.5) * 45;
      pts = 40;
      color = '#94a3b8';
      label = 'NULL';
    }
    if (wave >= 3 && roll > 0.82) {
      kind = 'cruiser';
      r = 19;
      hp = 3 + Math.floor(wave / 3);
      vy = 70 + wave * 8;
      vx = (Math.random() > 0.5 ? 1 : -1) * (85 + wave * 6);
      pts = 65;
      color = '#c084fc';
      label = 'LEAK';
    }

    enemies.push({
      kind,
      label,
      x: 36 + Math.random() * Math.max(40, w - 72),
      y: -30,
      vx,
      vy,
      r,
      hp,
      maxHp: hp,
      shootCd: 1.2 + Math.random() * 1.4,
      rot: 0,
      pts,
      color,
    });
  }

  function firePlayer() {
    if (!player || player.fireCd > 0) return;
    player.fireCd = player.weaponLvl >= 3 ? 0.14 : 0.17;
    window.Cosmos?.sfx?.laser?.();

    const y = player.y - 18;
    if (player.weaponLvl === 1) {
      bullets.push({ x: player.x, y, vx: 0, vy: -580, color: '#38bdf8' });
    } else if (player.weaponLvl === 2) {
      bullets.push({ x: player.x - 10, y, vx: -15, vy: -600, color: '#38bdf8' });
      bullets.push({ x: player.x + 10, y, vx: 15, vy: -600, color: '#38bdf8' });
    } else {
      bullets.push({ x: player.x, y: y - 4, vx: 0, vy: -620, color: '#fde68a' });
      bullets.push({ x: player.x - 11, y, vx: -95, vy: -590, color: '#38bdf8' });
      bullets.push({ x: player.x + 11, y, vx: 95, vy: -590, color: '#38bdf8' });
    }
  }

  function hitPlayer() {
    if (!player || player.invuln > 0) return;
    if (player.shield) {
      player.shield = false;
      player.invuln = 1.2;
      shake = 8;
      window.Cosmos?.sfx?.boom?.();
      spawnParticles(player.x, player.y, '#34d399', 18, 200);
      addFloatText(player.x, player.y - 24, 'SHIELD ABSORBED!', '#34d399');
      return;
    }

    lives -= 1;
    combo = 1;
    player.weaponLvl = Math.max(1, player.weaponLvl - 1);
    player.invuln = 1.8;
    shake = 14;
    window.Cosmos?.sfx?.boom?.();
    spawnParticles(player.x, player.y, '#fb7185', 24, 240);
    updateHud();

    if (lives <= 0) {
      endGame();
    }
  }

  function endGame() {
    state = 'over';
    cancelAnimationFrame(raf);
    if (score > bestScore) {
      bestScore = score;
      try { localStorage.setItem(BEST_KEY, String(bestScore)); } catch {}
      window.CosmosMission?.syncGameBest?.();
    }
    if (score >= 300) {
      window.Cosmos?.unlock?.('ace');
    }
    updateHud();
    renderOverlay('over');
  }

  function update(dt) {
    // Background stars
    for (const s of bgStars) {
      s.y += s.sp * dt;
      if (s.y > h) { s.y = -4; s.x = Math.random() * w; }
    }

    if (shake > 0) shake = Math.max(0, shake - dt * 28);
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0 && combo > 1) {
        combo = 1;
        updateHud();
      }
    }

    // Player movement
    let dx = 0;
    let dy = 0;
    if (keys.ArrowLeft || keys.KeyA) dx -= 1;
    if (keys.ArrowRight || keys.KeyD) dx += 1;
    if (keys.ArrowUp || keys.KeyW) dy -= 1;
    if (keys.ArrowDown || keys.KeyS) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      player.x += (dx / len) * player.speed * dt;
      player.y += (dy / len) * player.speed * dt;
    } else if (pointerActive) {
      player.x += (pointerX - player.x) * Math.min(1, dt * 14);
      player.y += (pointerY - player.y) * Math.min(1, dt * 14);
    }

    player.x = Math.max(22, Math.min(w - 22, player.x));
    player.y = Math.max(64, Math.min(h - 28, player.y));

    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
    if (player.fireCd > 0) player.fireCd -= dt;
    if (player.weaponTimer > 0) {
      player.weaponTimer -= dt;
      if (player.weaponTimer <= 0) player.weaponLvl = 1;
    }

    if (keys.Space || pointerActive) firePlayer();

    // Spawning
    spawnCooldown -= dt;
    const hasBoss = enemies.some(e => e.kind === 'boss');
    if (spawnCooldown <= 0 && !hasBoss) {
      spawnEnemy();
      spawnCooldown = Math.max(0.32, 1.05 - wave * 0.06);
    }

    // Player bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -20 || b.x < -20 || b.x > w + 20) bullets.splice(i, 1);
    }

    // Enemy bullets
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (Math.hypot(b.x - player.x, b.y - player.y) < 16) {
        enemyBullets.splice(i, 1);
        hitPlayer();
        continue;
      }
      if (b.y > h + 20 || b.x < -20 || b.x > w + 20) enemyBullets.splice(i, 1);
    }

    // Enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.kind === 'boss') {
        if (e.y < e.targetY) e.y += 70 * dt;
        e.x += e.vx * dt;
        if (e.x < e.r + 14 || e.x > w - e.r - 14) e.vx *= -1;
        e.shootCd -= dt;
        if (e.shootCd <= 0) {
          e.shootCd = Math.max(0.6, 1.35 - wave * 0.04);
          [-110, 0, 110].forEach(vx => {
            enemyBullets.push({ x: e.x, y: e.y + e.r, vx, vy: 210 });
          });
        }
      } else {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.x < e.r + 8 || e.x > w - e.r - 8) e.vx *= -1;
        if (e.kind === 'cruiser') {
          e.shootCd -= dt;
          if (e.shootCd <= 0 && e.y > 40 && e.y < h - 140) {
            e.shootCd = 2.0;
            enemyBullets.push({ x: e.x, y: e.y + e.r, vx: 0, vy: 220 });
          }
        }
      }

      if (Math.hypot(e.x - player.x, e.y - player.y) < e.r + 14) {
        if (e.kind !== 'boss') enemies.splice(i, 1);
        hitPlayer();
        continue;
      }

      if (e.y > h + 50) {
        enemies.splice(i, 1);
        continue;
      }

      // Bullet collision
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + 6) {
          bullets.splice(j, 1);
          e.hp -= 1;
          spawnParticles(b.x, b.y, '#38bdf8', 4, 90);
          if (e.hp <= 0) {
            enemies.splice(i, 1);
            combo = comboTimer > 0 ? Math.min(5, combo + 1) : 1;
            comboTimer = 1.6;
            const gained = e.pts * combo;
            score += gained;
            if (score >= 300) window.Cosmos?.unlock?.('ace');
            killsInWave += 1;
            shake = e.kind === 'boss' ? 14 : 4;
            window.Cosmos?.sfx?.boom?.();
            spawnParticles(e.x, e.y, e.color, e.kind === 'boss' ? 36 : 14, 210);
            addFloatText(e.x, e.y, `+${gained}${combo > 1 ? ` x${combo}` : ''}`);

            // Powerup drop
            if (e.kind === 'boss' || Math.random() < 0.16) {
              const types = ['laser', 'shield', 'life'];
              const type = types[Math.floor(Math.random() * types.length)];
              powerups.push({ x: e.x, y: e.y, type, vy: 95 });
            }

            if (e.kind === 'boss' || killsInWave >= 8 + wave * 2) {
              wave += 1;
              killsInWave = 0;
              bossSpawnedForWave = false;
              addFloatText(w * 0.5, h * 0.35, `WAVE ${wave}!`, '#38bdf8');
            }
            updateHud();
            break;
          }
        }
      }
    }

    // Powerups
    for (let i = powerups.length - 1; i >= 0; i--) {
      const p = powerups[i];
      p.y += p.vy * dt;
      if (Math.hypot(p.x - player.x, p.y - player.y) < 26) {
        powerups.splice(i, 1);
        window.Cosmos?.sfx?.powerup?.();
        if (p.type === 'laser') {
          player.weaponLvl = Math.min(3, player.weaponLvl + 1);
          player.weaponTimer = 12;
          addFloatText(player.x, player.y - 24, player.weaponLvl === 3 ? 'TRIPLE LASER!' : 'TWIN LASER!', '#38bdf8');
        } else if (p.type === 'shield') {
          player.shield = true;
          addFloatText(player.x, player.y - 24, 'ACID SHIELD!', '#34d399');
        } else {
          lives = Math.min(4, lives + 1);
          updateHud();
          addFloatText(player.x, player.y - 24, '+1 LIFE ♥', '#fb7185');
        }
        continue;
      }
      if (p.y > h + 30) powerups.splice(i, 1);
    }

    // Particles & float texts
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 36 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }
  }

  function draw() {
    if (!ctx) return;
    ctx.save();
    if (shake > 0.3) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    ctx.fillStyle = '#01030c';
    ctx.fillRect(0, 0, w, h);

    // Stars
    for (const s of bgStars) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }

    // Bullets
    for (const b of bullets) {
      ctx.fillStyle = b.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = b.color;
      ctx.fillRect(b.x - 2, b.y - 8, 4, 14);
    }
    ctx.shadowBlur = 0;

    for (const b of enemyBullets) {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Powerups
    ctx.font = '700 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const p of powerups) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = p.type === 'shield' ? '#34d399' : p.type === 'life' ? '#fb7185' : '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillText(p.type === 'shield' ? '🛡' : p.type === 'life' ? '♥' : '⚡', p.x, p.y + 1);
    }

    // Enemies
    for (const e of enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = e.color;
      ctx.lineWidth = e.kind === 'boss' ? 3 : 2;
      ctx.beginPath();
      if (e.kind === 'boss') {
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k;
          const px = Math.cos(ang) * e.r;
          const py = Math.sin(ang) * e.r;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else {
        ctx.arc(0, 0, e.r, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = e.color;
      ctx.font = e.kind === 'boss' ? '700 10px "JetBrains Mono", monospace' : '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(e.label, 0, 0);

      if (e.kind === 'boss') {
        const bw = 64;
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(-bw / 2, -e.r - 12, bw, 5);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(-bw / 2, -e.r - 12, bw * Math.max(0, e.hp / e.maxHp), 5);
      }
      ctx.restore();
    }

    // Player Starfighter (always visible; pulses softly while invulnerable)
    if (player) {
      ctx.save();
      if (player.invuln > 0) {
        ctx.globalAlpha = 0.5 + 0.45 * Math.sin(player.invuln * 20);
      }
      ctx.translate(player.x, player.y);
      if (player.shield) {
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Exhaust
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(-5, 16);
      ctx.lineTo(5, 16);
      ctx.lineTo(0, 24 + Math.random() * 7);
      ctx.closePath();
      ctx.fill();

      // Hull
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(17, 14);
      ctx.lineTo(6, 10);
      ctx.lineTo(0, 16);
      ctx.lineTo(-6, 10);
      ctx.lineTo(-17, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e0b354';
      ctx.beginPath();
      ctx.arc(0, -2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Particles
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Float texts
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

  function loop(now) {
    if (state !== 'playing') return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    update(dt);
    draw();
    if (state === 'playing') raf = requestAnimationFrame(loop);
  }

  function openGame() {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    resizeCanvas();
    updateHud();
    if (state !== 'playing') {
      state = 'idle';
      draw();
      renderOverlay('idle');
    }
  }

  function closeGame() {
    if (!modal) return;
    state = 'idle';
    cancelAnimationFrame(raf);
    pointerActive = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Controls
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal?.classList.contains('is-open')) {
      closeGame();
      return;
    }
    if (state !== 'playing') return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = true;
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  function updatePointer(e) {
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    pointerX = e.clientX - r.left;
    pointerY = e.clientY - r.top;
  }

  canvas?.addEventListener('pointerdown', e => {
    pointerActive = true;
    updatePointer(e);
  });
  canvas?.addEventListener('pointermove', e => {
    if (pointerActive || e.buttons > 0) updatePointer(e);
  });
  window.addEventListener('pointerup', () => { pointerActive = false; });
  window.addEventListener('resize', () => {
    if (modal?.classList.contains('is-open')) resizeCanvas();
  });

  document.getElementById('game-close')?.addEventListener('click', closeGame);
  document.getElementById('dock-game')?.addEventListener('click', openGame);
  modal?.addEventListener('click', e => {
    if (e.target === modal) closeGame();
  });

  window.CosmosGame = {
    open: openGame,
    close: closeGame,
    refreshLang() {
      updateHud();
      if (modal?.classList.contains('is-open') && state !== 'playing') {
        renderOverlay(state === 'over' ? 'over' : 'idle');
      }
    },
  };
})();
