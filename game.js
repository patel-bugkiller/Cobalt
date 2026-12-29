(() => {
  'use strict';

  const WORLD_W = 1280;
  const WORLD_H = 720;

  const $ = (id) => document.getElementById(id);

  // Canvas
  const canvas = $('game-canvas');
  const ctx = canvas.getContext('2d');

  // HUD
  const hudTop = $('hud-top');
  const hudBottom = $('hud-bottom');
  const hudLevel = $('hud-level');
  const hudObjective = $('hud-objective');
  const hudTimerBox = $('hud-timer-box');
  const hudTimer = $('hud-timer');
  const hudStabilityBar = $('hud-stability-bar');
  const hudStabilityVal = $('hud-stability-val');
  const hudProgressBar = $('hud-progress-bar');
  const hudProgressVal = $('hud-progress-val');
  const mirrorACard = $('mirror-a-card');
  const mirrorBCard = $('mirror-b-card');
  const hudAngleA = $('hud-angle-a');
  const hudAngleB = $('hud-angle-b');
  const hudAlignA = $('hud-align-a');
  const hudAlignB = $('hud-align-b');
  const hudBeamStatus = $('hud-beam-status');
  const hudChuteABar = $('hud-chute-a-bar');
  const hudChuteBBar = $('hud-chute-b-bar');
  const hudChuteAVal = $('hud-chute-a-val');
  const hudChuteBVal = $('hud-chute-b-val');
  const hudBalanceMarker = $('hud-balance-marker');
  const hudBalanceVal = $('hud-balance-val');
  const hudShoalStatus = $('hud-shoal-status');
  const hudTremorStatus = $('hud-tremor-status');
  const hudToast = $('hud-toast');

  // Screens
  const screenMenu = $('screen-main-menu');
  const screenIntro = $('screen-level-intro');
  const screenPause = $('screen-pause');
  const screenComplete = $('screen-complete');
  const screenGameOver = $('screen-gameover');

  // Buttons
  const btnPlayLvl1 = $('btn-play-lvl1');
  const btnPlayLvl2 = $('btn-play-lvl2');
  const lvl2LockBadge = $('lvl2-lock-badge');
  const btnStartLevel = $('btn-start-level');
  const btnIntroMenu = $('btn-intro-menu');
  const btnPause = $('btn-pause');
  const btnRestart = $('btn-restart');
  const btnResume = $('btn-resume');
  const btnPauseRestart = $('btn-pause-restart');
  const btnPauseMenu = $('btn-pause-menu');
  const btnNextLevel = $('btn-next-level');
  const btnCompleteRestart = $('btn-complete-restart');
  const btnCompleteMenu = $('btn-complete-menu');
  const btnGameOverRestart = $('btn-gameover-restart');
  const btnGameOverMenu = $('btn-gameover-menu');

  const LEVELS = [
    {
      id: 1,
      code: 'LVL 1',
      title: 'LEVEL 1: THE FIRST BEARING',
      objective: 'Align Mirror A & B to feed both Chutes A & B',
      desc: 'Rotate cobalt-alloy mirrors to direct the beam from the emitter through Mirror A and Mirror B into the dual output array.',
      objectives: [
        '• Align Mirror A near target angle (38°)',
        '• Align Mirror B near target angle (-24°)',
        '• Keep Chutes A & B balanced until progress reaches 100%'
      ],
      timed: false,
      timeLimit: 120,
      hasTremor: false,
      mirrors: [
        { id: 'A', x: 420, y: 260, len: 140, angle: 8, targetAngle: 38, locked: false },
        { id: 'B', x: 840, y: 420, len: 140, angle: 12, targetAngle: -24, locked: false }
      ],
      shoals: [
        { x: 640, y: 340, r: 62, speedY: 65, dir: 1, minY: 190, maxY: 510 }
      ]
    },
    {
      id: 2,
      code: 'LVL 2',
      title: 'LEVEL 2: THE MAGNETIC DIVIDE',
      objective: 'Lock both mirrors before time runs out',
      desc: 'Timed finale! Magnetic ore tremors will periodically disturb unlocked mirrors. Lock aligned mirrors quickly with Space.',
      objectives: [
        '• Align Mirror A near target angle (44°) and press Space to lock',
        '• Align Mirror B near target angle (-32°) and press Space to lock',
        '• Balance Chutes A & B before the 02:00 countdown expires'
      ],
      timed: true,
      timeLimit: 120,
      hasTremor: true,
      mirrors: [
        { id: 'A', x: 390, y: 240, len: 130, angle: 2, targetAngle: 44, locked: false },
        { id: 'B', x: 860, y: 450, len: 130, angle: 16, targetAngle: -32, locked: false }
      ],
      shoals: [
        { x: 600, y: 260, r: 58, speedY: 95, dir: 1, minY: 170, maxY: 520 },
        { x: 760, y: 480, r: 52, speedY: 85, dir: -1, minY: 190, maxY: 530 }
      ]
    }
  ];

  // State
  let mode = 'menu'; // menu | intro | playing | paused | complete | gameover
  let currentLevelIdx = 0;
  let lvl1Completed = false;
  let mirrors = [];
  let shoals = [];
  let selectedIdx = 0;
  let dragging = false;
  let stability = 100;
  let progress = 0;
  let chuteA = 0;
  let chuteB = 0;
  let timeLeft = 120;
  let elapsedTime = 0;
  let tremorTimer = 16;
  let tremorActive = 0;
  let toastTimeout = null;
  let lastTs = 0;
  const keys = {};

  function showToast(msg, ms = 2200) {
    hudToast.textContent = msg;
    hudToast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => hudToast.classList.add('hidden'), ms);
  }

  function showOnly(screen) {
    [screenMenu, screenIntro, screenPause, screenComplete, screenGameOver].forEach(s => s.classList.add('hidden'));
    if (screen) screen.classList.remove('hidden');
    const inGame = mode === 'playing' || mode === 'paused';
    hudTop.classList.toggle('hidden', !inGame);
    hudBottom.classList.toggle('hidden', !inGame);
  }

  function openIntro(idx) {
    currentLevelIdx = idx;
    const lv = LEVELS[idx];
    $('intro-title').textContent = lv.title;
    $('intro-desc').textContent = lv.desc;
    $('intro-objectives').innerHTML = lv.objectives.map(o => `<div>${o}</div>`).join('');
    mode = 'intro';
    showOnly(screenIntro);
  }

  function startLevel(idx) {
    currentLevelIdx = idx;
    const lv = LEVELS[idx];
    mirrors = lv.mirrors.map(m => ({ ...m }));
    shoals = lv.shoals.map(s => ({ ...s }));
    selectedIdx = 0;
    stability = 100;
    progress = 0;
    chuteA = 0;
    chuteB = 0;
    timeLeft = lv.timeLimit;
    elapsedTime = 0;
    tremorTimer = 16;
    tremorActive = 0;
    mode = 'playing';

    hudLevel.textContent = lv.code;
    hudObjective.textContent = lv.objective;
    hudTimerBox.classList.toggle('hidden', !lv.timed);
    showOnly(null);
    updateHUD();
    showToast('Click/Drag a mirror or use A/D / ←/→ to align. Press Space to lock.');
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function isAligned(m) {
    return Math.abs(m.angle - m.targetAngle) <= 4.5;
  }

  function updateHUD() {
    const mA = mirrors[0];
    const mB = mirrors[1];
    if (!mA || !mB) return;

    const aOk = isAligned(mA);
    const bOk = isAligned(mB);
    const beamAligned = aOk && bOk;

    mirrorACard.classList.toggle('active', selectedIdx === 0);
    mirrorBCard.classList.toggle('active', selectedIdx === 1);

    hudAngleA.textContent = `${mA.angle.toFixed(1)}°`;
    hudAngleB.textContent = `${mB.angle.toFixed(1)}°`;

    hudAlignA.textContent = mA.locked ? 'LOCKED' : aOk ? 'ALIGNED' : 'MISALIGNED';
    hudAlignA.className = `status-tag ${mA.locked || aOk ? 'ok' : ''}`;
    hudAlignB.textContent = mB.locked ? 'LOCKED' : bOk ? 'ALIGNED' : 'MISALIGNED';
    hudAlignB.className = `status-tag ${mB.locked || bOk ? 'ok' : ''}`;

    hudBeamStatus.textContent = beamAligned ? 'ALIGNED' : aOk || bOk ? 'PARTIAL' : 'MISALIGNED';
    hudBeamStatus.className = `status-tag ${beamAligned ? 'ok' : aOk || bOk ? 'warn' : ''}`;

    hudStabilityBar.style.width = `${Math.round(stability)}%`;
    hudStabilityBar.className = `meter-fill ${stability < 35 ? 'crit' : stability < 65 ? 'warn' : 'cyan'}`;
    hudStabilityVal.textContent = `${Math.round(stability)}%`;

    hudProgressBar.style.width = `${Math.round(progress)}%`;
    hudProgressVal.textContent = `${Math.round(progress)}%`;

    hudChuteABar.style.width = `${Math.round(chuteA)}%`;
    hudChuteBBar.style.width = `${Math.round(chuteB)}%`;
    hudChuteAVal.textContent = `${Math.round(chuteA)} / 100`;
    hudChuteBVal.textContent = `${Math.round(chuteB)} / 100`;

    const diff = chuteA - chuteB;
    const markerLeft = Math.max(5, Math.min(95, 50 + diff * 0.5));
    hudBalanceMarker.style.left = `${markerLeft}%`;
    hudBalanceVal.textContent = Math.abs(diff) <= 12 ? 'BALANCED' : diff > 0 ? 'A-HEAVY' : 'B-HEAVY';
    hudBalanceVal.className = `status-tag ${Math.abs(diff) <= 12 ? 'ok' : 'warn'}`;

    if (LEVELS[currentLevelIdx].timed) {
      hudTimer.textContent = formatTime(timeLeft);
    }

    hudTremorStatus.textContent = tremorActive > 0 ? 'ACTIVE!' : 'INACTIVE';
    hudTremorStatus.className = `status-tag ${tremorActive > 0 ? 'danger' : ''}`;
  }

  function step(dt) {
    if (mode !== 'playing') return;
    const lv = LEVELS[currentLevelIdx];

    // Keyboard rotation
    const m = mirrors[selectedIdx];
    if (m && !m.locked) {
      const rotSpeed = 48 * dt;
      if (keys['ArrowLeft'] || keys['KeyA']) m.angle -= rotSpeed;
      if (keys['ArrowRight'] || keys['KeyD']) m.angle += rotSpeed;
    }

    // Move shoals
    let shoalDanger = false;
    for (const sh of shoals) {
      sh.y += sh.speedY * sh.dir * dt;
      if (sh.y > sh.maxY) { sh.y = sh.maxY; sh.dir = -1; }
      if (sh.y < sh.minY) { sh.y = sh.minY; sh.dir = 1; }
      if (Math.abs(sh.y - 340) < 42) shoalDanger = true;
    }
    hudShoalStatus.textContent = shoalDanger ? 'INTERFERENCE' : 'CLEAR';
    hudShoalStatus.className = `status-tag ${shoalDanger ? 'warn' : 'ok'}`;

    // Tremors in Level 2
    if (lv.hasTremor) {
      if (tremorActive > 0) {
        tremorActive = Math.max(0, tremorActive - dt);
        for (const mr of mirrors) {
          if (!mr.locked) mr.angle += (Math.random() - 0.5) * 1.4;
        }
        stability = Math.max(0, stability - 4 * dt);
      } else {
        tremorTimer -= dt;
        if (tremorTimer <= 0) {
          tremorActive = 2.0;
          tremorTimer = 16;
          showToast('MAGNETIC TREMOR! Lock aligned mirrors with Space.', 2200);
        }
      }
    }

    // Chutes & progress
    const aOk = isAligned(mirrors[0]);
    const bOk = isAligned(mirrors[1]);
    if (aOk) chuteA = Math.min(100, chuteA + 16 * dt);
    if (bOk) chuteB = Math.min(100, chuteB + 16 * dt);
    if (aOk && bOk) {
      progress = Math.min(100, progress + (shoalDanger ? 9 : 18) * dt);
      stability = Math.min(100, stability + 2.5 * dt);
    } else if (shoalDanger) {
      stability = Math.max(0, stability - 3.5 * dt);
    }

    // Countdown
    elapsedTime += dt;
    if (lv.timed) {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        mode = 'gameover';
        $('gameover-reason').textContent = 'Countdown expired before route verification.';
        showOnly(screenGameOver);
        return;
      }
    }

    if (stability <= 0) {
      mode = 'gameover';
      $('gameover-reason').textContent = 'Sextant array stability collapsed.';
      showOnly(screenGameOver);
      return;
    }

    if (progress >= 100 && chuteA >= 80 && chuteB >= 80) {
      mode = 'complete';
      if (currentLevelIdx === 0) {
        lvl1Completed = true;
        btnPlayLvl2.disabled = false;
        btnPlayLvl2.classList.remove('locked');
        lvl2LockBadge.textContent = 'UNLOCKED';
      }
      const errA = Math.abs(mirrors[0].angle - mirrors[0].targetAngle);
      const errB = Math.abs(mirrors[1].angle - mirrors[1].targetAngle);
      const accuracy = Math.round(Math.max(0, Math.min(100, 100 - (errA + errB) * 4)));
      const balanceScore = Math.round(Math.max(0, 100 - Math.abs(chuteA - chuteB)));
      const totalScore = Math.round(accuracy * 3 + stability * 3 + balanceScore * 2 + Math.max(0, 180 - elapsedTime));
      const rank = totalScore >= 850 ? 'S' : totalScore >= 720 ? 'A' : totalScore >= 580 ? 'B' : 'C';

      $('complete-title').textContent = `${lv.code} COMPLETE`;
      $('complete-desc').textContent = `Performance Rank: ${rank} (${totalScore} pts) — Dual output chutes stabilized.`;
      $('complete-stats').innerHTML = `
        <div class="stat-card"><span class="label">ACCURACY</span><div class="value">${accuracy}%</div></div>
        <div class="stat-card"><span class="label">STABILITY</span><div class="value">${Math.round(stability)}%</div></div>
        <div class="stat-card"><span class="label">TIME</span><div class="value">${formatTime(elapsedTime)}</div></div>
        <div class="stat-card"><span class="label">BALANCE</span><div class="value">${balanceScore}%</div></div>
        <div class="stat-card"><span class="label">SCORE</span><div class="value">${totalScore}</div></div>
        <div class="stat-card"><span class="label">RANK</span><div class="value">${rank}</div></div>
      `;
      btnNextLevel.classList.toggle('hidden', currentLevelIdx >= LEVELS.length - 1);
      showOnly(screenComplete);
      return;
    }

    updateHUD();
  }

  function render(timeSec) {
    ctx.clearRect(0, 0, WORLD_W, WORLD_H);

    // Background gradient & grid
    const bg = ctx.createRadialGradient(WORLD_W / 2, WORLD_H / 2, 80, WORLD_W / 2, WORLD_H / 2, 760);
    bg.addColorStop(0, '#0d2b57');
    bg.addColorStop(1, '#020817');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    ctx.strokeStyle = 'rgba(56, 152, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= WORLD_W; x += 64) { ctx.moveTo(x, 0); ctx.lineTo(x, WORLD_H); }
    for (let y = 0; y <= WORLD_H; y += 64) { ctx.moveTo(0, y); ctx.lineTo(WORLD_W, y); }
    ctx.stroke();

    if (mode === 'menu' || mode === 'intro') return;

    ctx.save();
    if (tremorActive > 0) {
      ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
    }

    const mA = mirrors[0];
    const mB = mirrors[1];
    const aOk = mA && isAligned(mA);
    const bOk = mB && isAligned(mB);

    // Glowing beams: Emitter -> Mirror A -> Mirror B -> Chutes A & B
    const emitter = { x: 110, y: 260 };
    const chuteAPos = { x: 1150, y: 230 };
    const chuteBPos = { x: 1150, y: 490 };

    function drawBeam(x1, y1, x2, y2, ok) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = ok ? 'rgba(74, 222, 128, 0.25)' : 'rgba(76, 230, 255, 0.22)';
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = ok ? '#86efac' : '#7ee8ff';
      ctx.lineWidth = 3;
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -timeSec * 90;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.restore();
    }

    drawBeam(emitter.x, emitter.y, mA.x, mA.y, true);
    if (aOk) drawBeam(mA.x, mA.y, mB.x, mB.y, true);
    if (aOk && bOk) {
      drawBeam(mB.x, mB.y, chuteAPos.x, chuteAPos.y, true);
      drawBeam(mB.x, mB.y, chuteBPos.x, chuteBPos.y, true);
    }

    // Emitter & Chutes
    ctx.fillStyle = '#071b3a';
    ctx.strokeStyle = '#4ce6ff';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(emitter.x, emitter.y, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#eaf4ff';
    ctx.font = 'bold 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMITTER', emitter.x, emitter.y + 42);

    [[chuteAPos, 'CHUTE A', '#4ce6ff'], [chuteBPos, 'CHUTE B', '#e0b35e']].forEach(([p, label, col]) => {
      ctx.fillStyle = '#071b3a';
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col;
      ctx.fillText(label, p.x, p.y + 46);
    });

    // Moving shoals
    for (const sh of shoals) {
      const grad = ctx.createRadialGradient(sh.x, sh.y, 10, sh.x, sh.y, sh.r);
      grad.addColorStop(0, 'rgba(224, 140, 62, 0.42)');
      grad.addColorStop(1, 'rgba(224, 140, 62, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(sh.x, sh.y, sh.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.arc(sh.x, sh.y, sh.r * 0.8, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('SHOAL', sh.x, sh.y + 4);
    }

    // Mirrors
    mirrors.forEach((m, i) => {
      const rad = (m.angle * Math.PI) / 180;
      const hx = Math.cos(rad) * (m.len / 2);
      const hy = Math.sin(rad) * (m.len / 2);
      const ok = isAligned(m);
      const sel = i === selectedIdx;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = ok ? 'rgba(74, 222, 128, 0.35)' : sel ? 'rgba(76, 230, 255, 0.4)' : 'rgba(56, 152, 255, 0.25)';
      ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(m.x - hx, m.y - hy); ctx.lineTo(m.x + hx, m.y + hy); ctx.stroke();

      ctx.strokeStyle = m.locked ? '#f5d48a' : ok ? '#4ade80' : '#4ce6ff';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(m.x - hx, m.y - hy); ctx.lineTo(m.x + hx, m.y + hy); ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.fillText(`MIRROR ${m.id} (${m.angle.toFixed(1)}° / TGT ${m.targetAngle}°)`, m.x, m.y - 46);
      ctx.restore();
    });

    ctx.restore();
  }

  function loop(ts) {
    const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
    lastTs = ts;
    step(dt);
    render(ts / 1000);
    requestAnimationFrame(loop);
  }

  function canvasPoint(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * WORLD_W,
      y: ((e.clientY - r.top) / r.height) * WORLD_H
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing') return;
    const p = canvasPoint(e);
    for (let i = 0; i < mirrors.length; i++) {
      if (Math.hypot(p.x - mirrors[i].x, p.y - mirrors[i].y) < 90) {
        selectedIdx = i;
        dragging = true;
        return;
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging || mode !== 'playing') return;
    const m = mirrors[selectedIdx];
    if (!m || m.locked) return;
    const p = canvasPoint(e);
    m.angle = (Math.atan2(p.y - m.y, p.x - m.x) * 180) / Math.PI;
  });

  window.addEventListener('pointerup', () => { dragging = false; });

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (mode === 'playing') {
      if (e.code === 'Tab') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % mirrors.length;
      } else if (e.code === 'Space') {
        e.preventDefault();
        const m = mirrors[selectedIdx];
        m.locked = !m.locked;
        showToast(`Mirror ${m.id} ${m.locked ? 'LOCKED' : 'UNLOCKED'}`, 1400);
      } else if (e.code === 'KeyR') {
        startLevel(currentLevelIdx);
      } else if (e.code === 'Escape') {
        mode = 'paused';
        showOnly(screenPause);
      }
    } else if (mode === 'paused' && e.code === 'Escape') {
      mode = 'playing';
      showOnly(null);
    }
  });

  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  // Wire buttons
  btnPlayLvl1.addEventListener('click', () => openIntro(0));
  btnPlayLvl2.addEventListener('click', () => { if (lvl1Completed) openIntro(1); });
  btnStartLevel.addEventListener('click', () => startLevel(currentLevelIdx));
  btnIntroMenu.addEventListener('click', () => { mode = 'menu'; showOnly(screenMenu); });
  btnPause.addEventListener('click', () => { mode = 'paused'; showOnly(screenPause); });
  btnRestart.addEventListener('click', () => startLevel(currentLevelIdx));
  btnResume.addEventListener('click', () => { mode = 'playing'; showOnly(null); });
  btnPauseRestart.addEventListener('click', () => startLevel(currentLevelIdx));
  btnPauseMenu.addEventListener('click', () => { mode = 'menu'; showOnly(screenMenu); });
  btnNextLevel.addEventListener('click', () => openIntro(currentLevelIdx + 1));
  btnCompleteRestart.addEventListener('click', () => startLevel(currentLevelIdx));
  btnCompleteMenu.addEventListener('click', () => { mode = 'menu'; showOnly(screenMenu); });
  btnGameOverRestart.addEventListener('click', () => startLevel(currentLevelIdx));
  btnGameOverMenu.addEventListener('click', () => { mode = 'menu'; showOnly(screenMenu); });
  mirrorACard.addEventListener('click', () => { selectedIdx = 0; });
  mirrorBCard.addEventListener('click', () => { selectedIdx = 1; });

  // Start at menu
  showOnly(screenMenu);
  requestAnimationFrame(loop);
})();
