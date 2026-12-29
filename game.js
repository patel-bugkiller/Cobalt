(() => {
  'use strict';

  // Logical coordinate system (scaled cleanly to any viewport)
  const WORLD_W = 1000;
  const WORLD_H = 560;
  const GRAVITY = 520; // px / s^2
  const ORB_RADIUS = 11;
  const TARGET_RADIUS = 24;
  const STAR_RADIUS = 14;
  const MAX_SPEED = 780;
  const MIN_SPEED = 240;

  // Handcrafted nautical puzzle levels
  const LEVELS = [
    {
      name: 'I. First Bearing',
      hint: 'Drag the sextant arc to aim & set power, then press Space or Launch.',
      launcher: { x: 110, y: 420 },
      angle: 36,
      power: 72,
      target: { x: 830, y: 380 },
      stars: [
        { x: 350, y: 265 },
        { x: 520, y: 225 },
        { x: 700, y: 280 }
      ],
      walls: [
        { x: 470, y: 380, w: 40, h: 180 }
      ],
      deflectors: [],
      currents: [],
      shoals: [
        { x: 380, y: 495, r: 58, deflectDeg: -9, stabilityHit: 12 }
      ]
    },
    {
      name: 'II. Brass Deflector',
      hint: 'Drag the brass deflector ends to rotate it and bounce the orb into the beacon.',
      launcher: { x: 110, y: 430 },
      angle: 48,
      power: 78,
      target: { x: 820, y: 420 },
      stars: [
        { x: 300, y: 240 },
        { x: 530, y: 170 },
        { x: 710, y: 310 }
      ],
      walls: [
        { x: 495, y: 260, w: 36, h: 300 }
      ],
      deflectors: [
        { x: 515, y: 145, len: 130, angleDeg: 18, movable: true }
      ],
      currents: [],
      shoals: [
        { x: 320, y: 490, r: 54, deflectDeg: 8, stabilityHit: 10 },
        { x: 675, y: 500, r: 62, deflectDeg: -10, stabilityHit: 14 }
      ]
    },
    {
      name: 'III. Double Meridian',
      hint: 'Two rotatable brass deflectors guide the orb through the iron bulkhead.',
      launcher: { x: 105, y: 440 },
      angle: 55,
      power: 80,
      target: { x: 860, y: 190 },
      stars: [
        { x: 280, y: 210 },
        { x: 500, y: 320 },
        { x: 710, y: 250 }
      ],
      walls: [
        { x: 360, y: 250, w: 32, h: 310 },
        { x: 640, y: 0, w: 32, h: 210 }
      ],
      deflectors: [
        { x: 320, y: 135, len: 120, angleDeg: -10, movable: true },
        { x: 530, y: 410, len: 130, angleDeg: -22, movable: true }
      ],
      currents: [],
      shoals: [
        { x: 520, y: 515, r: 65, deflectDeg: -12, stabilityHit: 16 }
      ]
    },
    {
      name: 'IV. Trade Winds',
      hint: 'Cobalt wind currents bend your orb mid-flight. Use them to clear the wall.',
      launcher: { x: 110, y: 410 },
      angle: 28,
      power: 68,
      target: { x: 840, y: 220 },
      stars: [
        { x: 370, y: 320 },
        { x: 540, y: 230 },
        { x: 710, y: 190 }
      ],
      walls: [
        { x: 460, y: 360, w: 120, h: 200 }
      ],
      deflectors: [],
      currents: [
        { x: 390, y: 140, w: 190, h: 210, ax: 110, ay: -420 }
      ]
    },
    {
      name: 'V. The Astrolabe Arch',
      hint: 'Bank off the upper deflector and thread the needle between the bulkheads.',
      launcher: { x: 105, y: 440 },
      angle: 60,
      power: 88,
      target: { x: 850, y: 430 },
      stars: [
        { x: 310, y: 175 },
        { x: 580, y: 280 },
        { x: 760, y: 370 }
      ],
      walls: [
        { x: 410, y: 220, w: 34, h: 340 },
        { x: 650, y: 0, w: 34, h: 250 }
      ],
      deflectors: [
        { x: 430, y: 110, len: 140, angleDeg: 25, movable: true },
        { x: 715, y: 310, len: 110, angleDeg: -35, movable: true }
      ],
      currents: [
        { x: 180, y: 120, w: 140, h: 200, ax: 0, ay: -220 }
      ]
    },
    {
      name: 'VI. Polaris Finale',
      hint: 'Combine wind currents and brass deflectors to lock the final bearing.',
      launcher: { x: 100, y: 435 },
      angle: 50,
      power: 84,
      target: { x: 870, y: 155 },
      stars: [
        { x: 300, y: 250 },
        { x: 540, y: 180 },
        { x: 760, y: 255 }
      ],
      walls: [
        { x: 350, y: 310, w: 30, h: 250 },
        { x: 575, y: 230, w: 30, h: 330 },
        { x: 730, y: 0, w: 30, h: 120 }
      ],
      deflectors: [
        { x: 465, y: 115, len: 125, angleDeg: 14, movable: true },
        { x: 765, y: 350, len: 125, angleDeg: -28, movable: true }
      ],
      currents: [
        { x: 615, y: 150, w: 110, h: 240, ax: 140, ay: -360 }
      ]
    },
    {
      name: 'VII. Shoal Labyrinth',
      hint: 'Thread through dual shoal reefs and bank off two mirrors to reach the beacon.',
      launcher: { x: 95, y: 440 },
      angle: 54,
      power: 86,
      target: { x: 875, y: 420 },
      stars: [
        { x: 320, y: 195 },
        { x: 560, y: 295 },
        { x: 760, y: 215 }
      ],
      walls: [
        { x: 390, y: 250, w: 30, h: 310 },
        { x: 645, y: 0, w: 30, h: 210 }
      ],
      deflectors: [
        { x: 405, y: 110, len: 120, angleDeg: 22, movable: true },
        { x: 735, y: 310, len: 115, angleDeg: -30, movable: true }
      ],
      currents: [
        { x: 455, y: 190, w: 140, h: 160, ax: 90, ay: -280 }
      ],
      shoals: [
        { x: 265, y: 490, r: 58, deflectDeg: -10, stabilityHit: 16 },
        { x: 545, y: 500, r: 64, deflectDeg: 11, stabilityHit: 18 }
      ]
    },
    {
      name: 'VIII. Twin Horizon',
      hint: 'Master all three mirrors, opposing wind currents, and underground shoals.',
      launcher: { x: 90, y: 430 },
      angle: 58,
      power: 90,
      target: { x: 880, y: 145 },
      stars: [
        { x: 280, y: 185 },
        { x: 515, y: 265 },
        { x: 745, y: 190 }
      ],
      walls: [
        { x: 330, y: 260, w: 28, h: 300 },
        { x: 560, y: 0, w: 28, h: 220 },
        { x: 720, y: 290, w: 28, h: 270 }
      ],
      deflectors: [
        { x: 345, y: 115, len: 115, angleDeg: 16, movable: true },
        { x: 565, y: 380, len: 120, angleDeg: -24, movable: true },
        { x: 805, y: 290, len: 105, angleDeg: -42, movable: true }
      ],
      currents: [
        { x: 400, y: 150, w: 120, h: 190, ax: 120, ay: -300 },
        { x: 610, y: 130, w: 95, h: 210, ax: -80, ay: -340 }
      ],
      shoals: [
        { x: 230, y: 500, r: 54, deflectDeg: -12, stabilityHit: 16 },
        { x: 470, y: 505, r: 60, deflectDeg: 10, stabilityHit: 18 },
        { x: 825, y: 495, r: 58, deflectDeg: -11, stabilityHit: 18 }
      ]
    }
  ];

  // DOM elements
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const levelNameEl = document.getElementById('level-name');
  const levelCounterEl = document.getElementById('level-counter');
  const shotCounterEl = document.getElementById('shot-counter');
  const starCounterEl = document.getElementById('star-counter');
  const hintBannerEl = document.getElementById('hint-banner');
  const angleSlider = document.getElementById('angle-slider');
  const powerSlider = document.getElementById('power-slider');
  const angleValEl = document.getElementById('angle-val');
  const powerValEl = document.getElementById('power-val');
  const meterBeamVal = document.getElementById('meter-beam-val');
  const meterBeamFill = document.getElementById('meter-beam-fill');
  const meterMirrorVal = document.getElementById('meter-mirror-val');
  const meterMirrorFill = document.getElementById('meter-mirror-fill');
  const meterCoreVal = document.getElementById('meter-core-val');
  const meterCoreFill = document.getElementById('meter-core-fill');
  const chuteAVal = document.getElementById('chute-a-val');
  const chuteBVal = document.getElementById('chute-b-val');
  const chuteAFill = document.getElementById('chute-a-fill');
  const chuteBFill = document.getElementById('chute-b-fill');
  const chuteBalanceStatus = document.getElementById('chute-balance-status');
  const btnLaunch = document.getElementById('btn-launch');
  const btnLock = document.getElementById('btn-lock');
  const btnReset = document.getElementById('btn-reset');
  const btnLevels = document.getElementById('btn-levels');
  const btnChallenge = document.getElementById('btn-challenge');
  const timerPill = document.getElementById('timer-pill');
  const timerCounterEl = document.getElementById('timer-counter');
  const btnTutorial = document.getElementById('btn-tutorial');
  const btnMute = document.getElementById('btn-mute');
  const tutorialModal = document.getElementById('tutorial-modal');
  const btnCloseTutorial = document.getElementById('btn-close-tutorial');
  const tutBadge = document.getElementById('tutorial-step-badge');
  const tutHeading = document.getElementById('tutorial-step-heading');
  const tutBody = document.getElementById('tutorial-step-body');
  const tutDots = document.getElementById('tutorial-dots');
  const btnTutPrev = document.getElementById('btn-tut-prev');
  const btnTutNext = document.getElementById('btn-tut-next');
  const levelsModal = document.getElementById('levels-modal');
  const btnCloseLevels = document.getElementById('btn-close-levels');
  const levelGrid = document.getElementById('level-grid');
  const winModal = document.getElementById('win-modal');
  const winSubtitle = document.getElementById('win-subtitle');
  const winStars = document.getElementById('win-stars');
  const btnReplay = document.getElementById('btn-replay');
  const btnNext = document.getElementById('btn-next');

  // Audio synthesizer (Web Audio API)
  let audioCtx = null;
  let muted = false;
  let musicGain = null;
  let musicStarted = false;
  let lastMirrorTickMs = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (audioCtx && !musicStarted) {
      startBackgroundMusic();
    }
  }

  function startBackgroundMusic() {
    if (!audioCtx || musicStarted) return;
    musicStarted = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    musicGain = audioCtx.createGain();
    musicGain.gain.value = muted ? 0 : 0.025;

    // Gentle cobalt ambient chord (A2 + E3 + C4)
    [110, 164.81, 261.63].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start();
    });

    filter.connect(musicGain);
    musicGain.connect(audioCtx.destination);
  }

  function playTone(freq, dur = 0.14, type = 'triangle', gainPeak = 0.12) {
    if (muted) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playLaunch() {
    // Laser sweep sound
    if (muted) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.24);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  function playMirrorTick() {
    const nowMs = performance.now();
    if (nowMs - lastMirrorTickMs < 65) return;
    lastMirrorTickMs = nowMs;
    playTone(920, 0.035, 'triangle', 0.045);
  }

  function playWarningAlert() {
    playTone(440, 0.14, 'square', 0.055);
    setTimeout(() => playTone(330, 0.18, 'square', 0.055), 140);
  }

  function playBounce(intensity = 1) {
    const f = 260 + Math.min(intensity, 1) * 240;
    playTone(f, 0.1, 'triangle', 0.09);
  }

  function playStar() {
    playTone(587.33, 0.16, 'sine', 0.12);
    setTimeout(() => playTone(880, 0.22, 'sine', 0.1), 65);
  }

  function playWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      setTimeout(() => playTone(n, 0.28, 'sine', 0.11), i * 80);
    });
  }

  // State
  let currentLevelIdx = 0;
  let bestStars = LEVELS.map(() => 0);
  let level = null;
  let deflectors = [];
  let stars = [];
  let orb = null;
  let trail = [];
  let particles = [];
  let bgStars = [];
  let shots = 0;
  let angleDeg = 36;
  let powerPct = 72;
  let state = 'aiming'; // 'aiming' | 'flying' | 'won'
  let dragMode = null; // null | 'aim' | { type: 'deflector', index }
  let hoveredMirrorIdx = -1;
  let selectedMirrorIdx = -1;
  let beamLocked = false;
  let shoalStabilityPenalty = 0;
  let hazardStabilityPenalty = 0;
  let movementStabilityPenalty = 0;
  let nextTremorIn = 18;
  let tremorRemaining = 0;
  let challengeMode = false;
  let challengeTimeLeft = 60;
  const CHALLENGE_MAX_SHOTS = 3;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let lastTime = 0;

  // Decorative background starfield
  for (let i = 0; i < 95; i++) {
    bgStars.push({
      x: Math.random() * WORLD_W,
      y: Math.random() * WORLD_H,
      r: Math.random() * 1.4 + 0.4,
      a: Math.random() * 0.45 + 0.15,
      tw: Math.random() * Math.PI * 2
    });
  }

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    scale = Math.min(rect.width / WORLD_W, rect.height / WORLD_H);
    offsetX = (rect.width - WORLD_W * scale) / 2;
    offsetY = (rect.height - WORLD_H * scale) / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale
    };
  }

  function loadLevel(idx, keepDeflectors = false) {
    currentLevelIdx = (idx + LEVELS.length) % LEVELS.length;
    level = LEVELS[currentLevelIdx];

    if (!keepDeflectors) {
      deflectors = level.deflectors.map(d => ({ ...d }));
      angleDeg = level.angle;
      powerPct = level.power;
    }

    stars = level.stars.map(s => ({ ...s, collected: false }));
    orb = null;
    trail = [];
    particles = [];
    shots = 0;
    state = 'aiming';
    challengeTimeLeft = 60;
    if (timerCounterEl) timerCounterEl.textContent = `${Math.ceil(challengeTimeLeft)}s`;

    angleSlider.value = angleDeg;
    powerSlider.value = powerPct;
    angleValEl.textContent = `${Math.round(angleDeg)}°`;
    powerValEl.textContent = `${Math.round(powerPct)}%`;

    levelNameEl.textContent = level.name;
    levelCounterEl.textContent = `${currentLevelIdx + 1} / ${LEVELS.length}`;
    hintBannerEl.textContent = level.hint;
    winModal.classList.add('hidden');
    updateHUD();
  }

  function updateHUD() {
    shotCounterEl.textContent = challengeMode ? `${shots} / ${CHALLENGE_MAX_SHOTS}` : `${shots}`;
    const collected = stars.filter(s => s.collected).length;
    starCounterEl.textContent = `${collected} / ${stars.length}`;
    updateStabilityMeters();
  }

  function applyMeterClass(el, pct) {
    if (!el) return;
    el.classList.toggle('warn', pct < 65 && pct >= 40);
    el.classList.toggle('crit', pct < 40);
  }

  function updateStabilityMeters() {
    const totalPenalty = shoalStabilityPenalty + hazardStabilityPenalty + movementStabilityPenalty;
    const beamPct = Math.round(Math.max(12, Math.min(100, 100 - Math.abs(powerPct - 70) * 0.45 - (state === 'flying' ? 6 : 0) - totalPenalty)));
    const mirrorPct = deflectors.length === 0 ? 100 : Math.round(Math.max(25, 100 - (orb ? orb.bounces * 5 : 0) - movementStabilityPenalty * 0.6));
    const corePct = Math.round(Math.max(15, Math.min(100, 99 - Math.abs(angleDeg - 36) * 0.25 - totalPenalty * 0.85)));

    if (meterBeamVal && meterBeamFill) {
      meterBeamVal.textContent = `${beamPct}%`;
      meterBeamFill.style.width = `${beamPct}%`;
      applyMeterClass(meterBeamFill, beamPct);
    }
    if (meterMirrorVal && meterMirrorFill) {
      meterMirrorVal.textContent = `${mirrorPct}%`;
      meterMirrorFill.style.width = `${mirrorPct}%`;
      applyMeterClass(meterMirrorFill, mirrorPct);
    }
    if (meterCoreVal && meterCoreFill) {
      meterCoreVal.textContent = `${corePct}%`;
      meterCoreFill.style.width = `${corePct}%`;
      applyMeterClass(meterCoreFill, corePct);
    }

    // Real-time Chute A / B resource balance (always sums to 100%)
    const mirrorBias = deflectors.reduce((acc, d) => acc + Math.sin((d.angleDeg * Math.PI) / 180) * 6, 0);
    const angleBias = (angleDeg - 36) * 0.35;
    const rawA = 50 + angleBias + mirrorBias;
    const chuteA = Math.round(Math.max(15, Math.min(85, rawA)));
    const chuteB = 100 - chuteA;
    if (chuteAVal && chuteBVal && chuteAFill && chuteBFill) {
      chuteAVal.textContent = `${chuteA}%`;
      chuteBVal.textContent = `${chuteB}%`;
      chuteAFill.style.width = `${chuteA}%`;
      chuteBFill.style.width = `${chuteB}%`;
    }
    if (chuteBalanceStatus) {
      const diff = Math.abs(chuteA - chuteB);
      chuteBalanceStatus.textContent = diff <= 10 ? 'EVEN' : chuteA > chuteB ? 'A-HEAVY' : 'B-HEAVY';
    }
  }

  function spawnParticles(x, y, color, count = 14, speed = 150) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.65) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        r: 2 + Math.random() * 2.5,
        color
      });
    }
  }

  function launchOrb() {
    if (state === 'won') return;
    if (challengeMode && shots >= CHALLENGE_MAX_SHOTS) {
      playWarningAlert();
      loadLevel(currentLevelIdx, false);
      return;
    }
    const rad = (-angleDeg * Math.PI) / 180;
    const speed = MIN_SPEED + (powerPct / 100) * (MAX_SPEED - MIN_SPEED);
    const lx = level.launcher.x + Math.cos(rad) * 34;
    const ly = level.launcher.y + Math.sin(rad) * 34;

    stars.forEach(s => { s.collected = false; });
    orb = {
      x: lx,
      y: ly,
      vx: Math.cos(rad) * speed,
      vy: Math.sin(rad) * speed,
      life: 0,
      bounces: 0
    };
    trail = [];
    shots += 1;
    state = 'flying';
    updateHUD();
    spawnParticles(lx, ly, '#f5d48a', 12, 120);
    playLaunch();
  }

  function getDeflectorEndpoints(d) {
    const rad = (d.angleDeg * Math.PI) / 180;
    const hx = Math.cos(rad) * (d.len / 2);
    const hy = Math.sin(rad) * (d.len / 2);
    return {
      ax: d.x - hx, ay: d.y - hy,
      bx: d.x + hx, by: d.y + hy
    };
  }

  function closestPointOnSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    const t = lenSq > 0 ? Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq)) : 0;
    return { x: ax + t * abx, y: ay + t * aby, t };
  }

  function resolveOrbWall(o, w) {
    const cx = Math.max(w.x, Math.min(o.x, w.x + w.w));
    const cy = Math.max(w.y, Math.min(o.y, w.y + w.h));
    const dx = o.x - cx;
    const dy = o.y - cy;
    const distSq = dx * dx + dy * dy;
    if (distSq >= ORB_RADIUS * ORB_RADIUS) return false;

    const dist = Math.sqrt(distSq) || 0.001;
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = ORB_RADIUS - dist;
    o.x += nx * overlap;
    o.y += ny * overlap;

    const vn = o.vx * nx + o.vy * ny;
    if (vn < 0) {
      const restitution = 0.72;
      o.vx -= (1 + restitution) * vn * nx;
      o.vy -= (1 + restitution) * vn * ny;
      o.bounces++;
      hazardStabilityPenalty = Math.min(38, hazardStabilityPenalty + 10);
      spawnParticles(cx, cy, '#8ec5ff', 8, 90);
      playBounce(Math.abs(vn) / 500);
    }
    return true;
  }

  function getMirrorNormal(d, inX, inY) {
    const rad = (d.angleDeg * Math.PI) / 180;
    // Unit tangent along mirror surface
    const tx = Math.cos(rad);
    const ty = Math.sin(rad);
    // Perpendicular unit normal
    let nx = -ty;
    let ny = tx;
    // Orient normal against incoming direction so dot(in, n) < 0
    if (inX * nx + inY * ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    return { nx, ny };
  }

  function reflectVector(vx, vy, nx, ny) {
    const dot = vx * nx + vy * ny;
    return {
      rx: vx - 2 * dot * nx,
      ry: vy - 2 * dot * ny
    };
  }

  function intersectRaySegment(ox, oy, dx, dy, ax, ay, bx, by) {
    const sx = bx - ax;
    const sy = by - ay;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-6) return null;
    const t = ((ax - ox) * sy - (ay - oy) * sx) / denom;
    const u = ((ax - ox) * dy - (ay - oy) * dx) / denom;
    if (t > 1e-3 && u >= 0 && u <= 1) {
      return { t, x: ox + dx * t, y: oy + dy * t };
    }
    return null;
  }

  function intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    let disc = b * b - 4 * c;
    if (disc < 0) return null;
    disc = Math.sqrt(disc);
    const t = (-b - disc) / 2;
    if (t > 1e-3) {
      return { t, x: ox + dx * t, y: oy + dy * t };
    }
    return null;
  }

  function traceLightBeam(maxBounces = 6) {
    const rad = (-angleDeg * Math.PI) / 180;
    let ox = level.launcher.x + Math.cos(rad) * 34;
    let oy = level.launcher.y + Math.sin(rad) * 34;
    let dx = Math.cos(rad);
    let dy = Math.sin(rad);
    const segments = [];
    const hits = [];
    const impacts = [];
    let targetHit = false;

    for (let b = 0; b <= maxBounces; b++) {
      let closest = null;
      let hitType = null;
      let hitMirror = null;

      // Mirror intersections
      for (const d of deflectors) {
        const { ax, ay, bx, by } = getDeflectorEndpoints(d);
        const hit = intersectRaySegment(ox, oy, dx, dy, ax, ay, bx, by);
        if (hit && (!closest || hit.t < closest.t)) {
          closest = hit;
          hitType = 'mirror';
          hitMirror = d;
        }
      }

      // Output target beacon intersection
      const tHit = intersectRayCircle(ox, oy, dx, dy, level.target.x, level.target.y, TARGET_RADIUS);
      if (tHit && (!closest || tHit.t < closest.t)) {
        closest = tHit;
        hitType = 'target';
        hitMirror = null;
      }

      // Wall/obstacle intersections (as 4 edges)
      for (const w of level.walls) {
        const edges = [
          [w.x, w.y, w.x + w.w, w.y],
          [w.x + w.w, w.y, w.x + w.w, w.y + w.h],
          [w.x + w.w, w.y + w.h, w.x, w.y + w.h],
          [w.x, w.y + w.h, w.x, w.y]
        ];
        for (const [ax, ay, bx, by] of edges) {
          const hit = intersectRaySegment(ox, oy, dx, dy, ax, ay, bx, by);
          if (hit && (!closest || hit.t < closest.t)) {
            closest = hit;
            hitType = 'wall';
            hitMirror = null;
          }
        }
      }

      // World boundary intersections
      const bounds = [
        [0, 0, WORLD_W, 0],
        [WORLD_W, 0, WORLD_W, WORLD_H],
        [WORLD_W, WORLD_H, 0, WORLD_H],
        [0, WORLD_H, 0, 0]
      ];
      for (const [ax, ay, bx, by] of bounds) {
        const hit = intersectRaySegment(ox, oy, dx, dy, ax, ay, bx, by);
        if (hit && (!closest || hit.t < closest.t)) {
          closest = hit;
          hitType = 'bound';
          hitMirror = null;
        }
      }

      if (!closest) break;

      segments.push({ x1: ox, y1: oy, x2: closest.x, y2: closest.y });

      if (hitType === 'mirror' && hitMirror) {
        const { nx, ny } = getMirrorNormal(hitMirror, dx, dy);
        const cosI = Math.max(-1, Math.min(1, -(dx * nx + dy * ny)));
        const incidentDeg = (Math.acos(cosI) * 180) / Math.PI;
        hits.push({ x: closest.x, y: closest.y, nx, ny, incidentDeg });

        const { rx, ry } = reflectVector(dx, dy, nx, ny);
        ox = closest.x + nx * 0.5;
        oy = closest.y + ny * 0.5;
        dx = rx;
        dy = ry;
      } else if (hitType === 'target') {
        targetHit = true;
        impacts.push({ x: closest.x, y: closest.y, type: 'target' });
        break;
      } else if (hitType === 'wall') {
        impacts.push({ x: closest.x, y: closest.y, type: 'wall' });
        break;
      } else {
        break;
      }
    }

    return { segments, hits, impacts, targetHit };
  }

  function resolveOrbDeflector(o, d) {
    const { ax, ay, bx, by } = getDeflectorEndpoints(d);
    const cp = closestPointOnSegment(o.x, o.y, ax, ay, bx, by);
    const dx = o.x - cp.x;
    const dy = o.y - cp.y;
    const hitDist = ORB_RADIUS + 6;
    const distSq = dx * dx + dy * dy;
    if (distSq >= hitDist * hitDist) return false;

    const dist = Math.sqrt(distSq) || 0.001;
    // Use true mirror surface normal oriented against incoming velocity
    const { nx, ny } = getMirrorNormal(d, o.vx, o.vy);
    const overlap = hitDist - dist;
    o.x += (dx / dist) * overlap;
    o.y += (dy / dist) * overlap;

    const vn = o.vx * nx + o.vy * ny;
    if (vn < 0) {
      const { rx, ry } = reflectVector(o.vx, o.vy, nx, ny);
      const damping = 0.96;
      o.vx = rx * damping;
      o.vy = ry * damping;
      o.bounces++;
      spawnParticles(cp.x, cp.y, '#4ce6ff', 14, 150);
      playBounce(Math.abs(vn) / 400);
    }
    return true;
  }

  function stepPhysics(dt) {
    // Particles always animate
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Smooth recovery of hazard & movement stability penalties
    let meterDirty = false;
    if (hazardStabilityPenalty > 0) {
      hazardStabilityPenalty = Math.max(0, hazardStabilityPenalty - 12 * dt);
      meterDirty = true;
    }
    if (movementStabilityPenalty > 0) {
      movementStabilityPenalty = Math.max(0, movementStabilityPenalty - 14 * dt);
      meterDirty = true;
    }
    if (meterDirty) updateStabilityMeters();

    // Timed Challenge Mode countdown
    if (challengeMode && state !== 'won') {
      challengeTimeLeft = Math.max(0, challengeTimeLeft - dt);
      if (timerCounterEl) {
        timerCounterEl.textContent = `${Math.ceil(challengeTimeLeft)}s`;
      }
      if (challengeTimeLeft <= 0) {
        playWarningAlert();
        loadLevel(currentLevelIdx, false);
        return;
      }
    }

    // Timed magnetic tremors that disturb mirror alignment
    if (state !== 'won' && deflectors.length > 0) {
      if (tremorRemaining > 0) {
        tremorRemaining = Math.max(0, tremorRemaining - dt);
        for (const d of deflectors) {
          if (d.movable) d.angleDeg += (Math.random() - 0.5) * 1.1;
        }
        hazardStabilityPenalty = Math.min(30, hazardStabilityPenalty + 6 * dt);
        updateStabilityMeters();
      } else {
        nextTremorIn -= dt;
        if (nextTremorIn <= 0) {
          tremorRemaining = 1.4;
          nextTremorIn = 18;
          playWarningAlert();
        }
      }
    }

    if (state !== 'flying' || !orb) return;

    const subSteps = 4;
    const sdt = dt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      let ax = 0;
      let ay = GRAVITY;

      // Apply wind currents
      for (const c of level.currents) {
        if (orb.x >= c.x && orb.x <= c.x + c.w && orb.y >= c.y && orb.y <= c.y + c.h) {
          ax += c.ax;
          ay += c.ay;
        }
      }

      // Apply underground shoal disturbance
      let inShoal = false;
      for (const sh of (level.shoals || [])) {
        if (Math.hypot(orb.x - sh.x, orb.y - sh.y) <= sh.r) {
          inShoal = true;
          const drad = (sh.deflectDeg * Math.PI) / 180;
          const speed = Math.hypot(orb.vx, orb.vy);
          const curA = Math.atan2(orb.vy, orb.vx) + drad * sdt * 2.5;
          orb.vx = Math.cos(curA) * speed;
          orb.vy = Math.sin(curA) * speed;
          shoalStabilityPenalty = Math.min(35, sh.stabilityHit);
        }
      }
      if (!inShoal && shoalStabilityPenalty > 0) {
        shoalStabilityPenalty = Math.max(0, shoalStabilityPenalty - 18 * sdt);
      }

      orb.vx += ax * sdt;
      orb.vy += ay * sdt;
      orb.x += orb.vx * sdt;
      orb.y += orb.vy * sdt;
      orb.life += sdt;

      // World bounds (soft top/sides, reset on bottom)
      if (orb.x - ORB_RADIUS < 0) {
        orb.x = ORB_RADIUS;
        orb.vx = Math.abs(orb.vx) * 0.72;
        playBounce(0.5);
      } else if (orb.x + ORB_RADIUS > WORLD_W) {
        orb.x = WORLD_W - ORB_RADIUS;
        orb.vx = -Math.abs(orb.vx) * 0.72;
        playBounce(0.5);
      }
      if (orb.y - ORB_RADIUS < 0) {
        orb.y = ORB_RADIUS;
        orb.vy = Math.abs(orb.vy) * 0.72;
        playBounce(0.5);
      }

      // Collisions
      for (const w of level.walls) resolveOrbWall(orb, w);
      for (const d of deflectors) resolveOrbDeflector(orb, d);

      // Stars
      for (const st of stars) {
        if (st.collected) continue;
        const dx = orb.x - st.x;
        const dy = orb.y - st.y;
        if (dx * dx + dy * dy <= (ORB_RADIUS + STAR_RADIUS) ** 2) {
          st.collected = true;
          updateHUD();
          spawnParticles(st.x, st.y, '#66d9ff', 18, 160);
          playStar();
        }
      }

      // Target beacon
      const tdx = orb.x - level.target.x;
      const tdy = orb.y - level.target.y;
      if (tdx * tdx + tdy * tdy <= (ORB_RADIUS + TARGET_RADIUS - 4) ** 2) {
        state = 'won';
        const collected = stars.filter(st => st.collected).length;
        bestStars[currentLevelIdx] = Math.max(bestStars[currentLevelIdx], collected);
        spawnParticles(level.target.x, level.target.y, '#f5d48a', 34, 240);
        spawnParticles(level.target.x, level.target.y, '#66d9ff', 22, 180);
        playWin();
        showWinModal(collected);
        return;
      }

      // Out of bounds / stalled
      if (orb.y > WORLD_H + 80 || orb.life > 12) {
        state = 'aiming';
        orb = null;
        return;
      }
    }

    trail.push({ x: orb.x, y: orb.y });
    if (trail.length > 48) trail.shift();
  }

  function showWinModal(collected) {
    winSubtitle.textContent = `Target captured in ${shots} ${shots === 1 ? 'shot' : 'shots'}.`;
    winStars.textContent = '★'.repeat(collected) + '☆'.repeat(stars.length - collected);
    btnNext.textContent = currentLevelIdx === LEVELS.length - 1 ? 'Play Again' : 'Next Chart';
    setTimeout(() => {
      if (state === 'won') winModal.classList.remove('hidden');
    }, 450);
  }

  function computePreviewPoints() {
    const rad = (-angleDeg * Math.PI) / 180;
    const speed = MIN_SPEED + (powerPct / 100) * (MAX_SPEED - MIN_SPEED);
    let x = level.launcher.x + Math.cos(rad) * 34;
    let y = level.launcher.y + Math.sin(rad) * 34;
    let vx = Math.cos(rad) * speed;
    let vy = Math.sin(rad) * speed;
    const pts = [];
    const dt = 0.032;
    for (let i = 0; i < 24; i++) {
      let ax = 0;
      let ay = GRAVITY;
      for (const c of level.currents) {
        if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) {
          ax += c.ax;
          ay += c.ay;
        }
      }
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      pts.push({ x, y });
    }
    return pts;
  }

  function render(timeSec) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    const shakeX = tremorRemaining > 0 ? (Math.random() - 0.5) * 6 : 0;
    const shakeY = tremorRemaining > 0 ? (Math.random() - 0.5) * 6 : 0;
    ctx.translate(offsetX + shakeX, offsetY + shakeY);
    ctx.scale(scale, scale);

    // Chart background frame
    ctx.fillStyle = 'rgba(7, 21, 44, 0.72)';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Subtle nautical grid
    ctx.strokeStyle = 'rgba(102, 163, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= WORLD_W; x += 50) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD_H);
    }
    for (let y = 0; y <= WORLD_H; y += 50) {
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_W, y);
    }
    ctx.stroke();

    // Decorative astrolabe rings
    ctx.strokeStyle = 'rgba(224, 179, 94, 0.09)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(WORLD_W / 2, WORLD_H / 2, 220, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(WORLD_W / 2, WORLD_H / 2, 340, 0, Math.PI * 2);
    ctx.stroke();

    // Twinkling stars
    for (const bs of bgStars) {
      const alpha = bs.a + Math.sin(timeSec * 1.6 + bs.tw) * 0.1;
      ctx.fillStyle = `rgba(215, 232, 255, ${Math.max(0.05, alpha)})`;
      ctx.beginPath();
      ctx.arc(bs.x, bs.y, bs.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wind currents
    for (const c of level.currents) {
      ctx.fillStyle = 'rgba(102, 217, 255, 0.08)';
      ctx.strokeStyle = 'rgba(102, 217, 255, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.strokeRect(c.x, c.y, c.w, c.h);
      ctx.setLineDash([]);

      // Animated wind arrows
      const len = Math.hypot(c.ax, c.ay) || 1;
      const ux = c.ax / len;
      const uy = c.ay / len;
      ctx.strokeStyle = 'rgba(102, 217, 255, 0.48)';
      ctx.lineWidth = 2;
      for (let gx = c.x + 30; gx < c.x + c.w - 15; gx += 48) {
        for (let gy = c.y + 30; gy < c.y + c.h - 15; gy += 48) {
          const shift = ((timeSec * 36) % 24) - 12;
          const px = gx + ux * shift;
          const py = gy + uy * shift;
          ctx.beginPath();
          ctx.moveTo(px - ux * 10, py - uy * 10);
          ctx.lineTo(px + ux * 10, py + uy * 10);
          ctx.stroke();
        }
      }
    }

    // Underground shoal obstacles (refract beam & lower stability)
    for (const sh of (level.shoals || [])) {
      const pulse = 1 + Math.sin(timeSec * 2.2 + sh.x * 0.03) * 0.05;
      ctx.save();
      ctx.translate(sh.x, sh.y);
      const sGrad = ctx.createRadialGradient(0, 0, sh.r * 0.15, 0, 0, sh.r);
      sGrad.addColorStop(0, 'rgba(224, 140, 62, 0.28)');
      sGrad.addColorStop(0.65, 'rgba(130, 72, 28, 0.18)');
      sGrad.addColorStop(1, 'rgba(130, 72, 28, 0)');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(0, 0, sh.r * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(245, 178, 92, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, sh.r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(245, 198, 128, 0.78)';
      ctx.font = 'bold 9px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SHOAL', 0, 4);
      ctx.textAlign = 'left';
      ctx.restore();
    }

    // Walls (iron bulkheads)
    for (const wall of level.walls) {
      const grad = ctx.createLinearGradient(wall.x, wall.y, wall.x + wall.w, wall.y + wall.h);
      grad.addColorStop(0, '#2a4166');
      grad.addColorStop(1, '#162642');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#6285ba';
      ctx.lineWidth = 2;
      ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
      ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
    }

    // Optical cobalt mirrors (deflectors)
    for (let i = 0; i < deflectors.length; i++) {
      const d = deflectors[i];
      const { ax, ay, bx, by } = getDeflectorEndpoints(d);
      const isHovered = i === hoveredMirrorIdx;
      const isSelected = i === selectedMirrorIdx;
      ctx.lineCap = 'round';

      // Interactive rotation ring when hovered or selected
      if (isHovered || isSelected) {
        ctx.save();
        ctx.strokeStyle = isSelected ? 'rgba(245, 212, 138, 0.45)' : 'rgba(76, 230, 255, 0.35)';
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.len / 2 + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Outer cyan aura
      ctx.strokeStyle = isSelected ? 'rgba(245, 212, 138, 0.32)' : isHovered ? 'rgba(76, 230, 255, 0.4)' : 'rgba(76, 230, 255, 0.24)';
      ctx.lineWidth = isHovered || isSelected ? 26 : 22;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Cobalt housing
      ctx.strokeStyle = isSelected ? '#2864b8' : '#1b4f9c';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Reflective glass core
      ctx.strokeStyle = isSelected ? '#fff3c4' : '#8ef0ff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Handles
      ctx.fillStyle = '#041026';
      ctx.strokeStyle = isSelected ? '#f5d48a' : '#4ce6ff';
      ctx.lineWidth = 2.5;
      for (const [hx, hy] of [[ax, ay], [bx, by]]) {
        ctx.beginPath();
        ctx.arc(hx, hy, isHovered || isSelected ? 8 : 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Pivot
      ctx.fillStyle = '#e8f9ff';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 4, 0, Math.PI * 2);
      ctx.fill();

      // Angle badge & precision alignment indicator for hovered/selected mirror
      if (isHovered || isSelected) {
        const displayAngle = (((d.angleDeg % 360) + 360) % 360).toFixed(1);
        const nearest15 = Math.round(d.angleDeg / 15) * 15;
        const alignDiff = Math.abs(d.angleDeg - nearest15);
        const isAligned = alignDiff <= 0.6;

        // Protractor ticks around rotation ring
        ctx.save();
        ctx.translate(d.x, d.y);
        const tickR = d.len / 2 + 10;
        for (let deg = 0; deg < 360; deg += 15) {
          const tr = (deg * Math.PI) / 180;
          const major = deg % 45 === 0;
          ctx.strokeStyle = major ? 'rgba(245, 212, 138, 0.55)' : 'rgba(76, 230, 255, 0.28)';
          ctx.lineWidth = major ? 1.5 : 1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(tr) * (tickR - (major ? 5 : 3)), Math.sin(tr) * (tickR - (major ? 5 : 3)));
          ctx.lineTo(Math.cos(tr) * (tickR + (major ? 4 : 2)), Math.sin(tr) * (tickR + (major ? 4 : 2)));
          ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = 'rgba(4, 16, 38, 0.9)';
        ctx.strokeStyle = isAligned ? '#66ffcc' : isSelected ? 'rgba(245, 212, 138, 0.7)' : 'rgba(76, 230, 255, 0.6)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(d.x - 32, d.y - 34, 64, 22, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isAligned ? '#66ffcc' : isSelected ? '#f5d48a' : '#8ef0ff';
        ctx.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${displayAngle}°${isAligned ? ' ✓' : ''}`, d.x, d.y - 20);
        ctx.textAlign = 'left';
      }
    }

    // Collectible stars
    for (const st of stars) {
      if (st.collected) continue;
      const pulse = 1 + Math.sin(timeSec * 3.5 + st.x * 0.02) * 0.1;
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(102, 217, 255, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, STAR_RADIUS + 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#66d9ff';
      ctx.strokeStyle = '#e8f9ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? STAR_RADIUS : STAR_RADIUS * 0.42;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Target beacon
    const t = level.target;
    const tPulse = 1 + Math.sin(timeSec * 2.8) * 0.08;
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.strokeStyle = 'rgba(245, 212, 138, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, TARGET_RADIUS * 1.45 * tPulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(224, 179, 94, 0.18)';
    ctx.strokeStyle = '#f5d48a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, TARGET_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#66d9ff';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Real-time reflected light beam with surface normals & incident angles
    const { segments, hits, impacts, targetHit } = traceLightBeam(6);
    const beamOnTarget = targetHit;

    if (segments.length > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const seg of segments) {
        // Wide laser halo
        ctx.strokeStyle = beamOnTarget ? 'rgba(102, 255, 204, 0.14)' : 'rgba(56, 152, 255, 0.14)';
        ctx.lineWidth = beamOnTarget ? 14 : 11;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();

        // Mid glow
        ctx.strokeStyle = beamOnTarget ? 'rgba(102, 255, 204, 0.34)' : 'rgba(76, 230, 255, 0.28)';
        ctx.lineWidth = beamOnTarget ? 6 : 5;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();

        // Animated flowing energy pulses along laser
        ctx.strokeStyle = beamOnTarget ? 'rgba(220, 255, 242, 0.95)' : 'rgba(210, 248, 255, 0.85)';
        ctx.lineWidth = beamOnTarget ? 2.2 : 1.6;
        ctx.setLineDash([12, 10]);
        ctx.lineDashOffset = -timeSec * 85;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw surface normal vector, animated reflection pulse & incident angle readout
      ctx.font = '10px "Segoe UI", system-ui, sans-serif';
      for (let i = 0; i < hits.length; i++) {
        const h = hits[i];
        const ringPhase = (timeSec * 1.8 + i * 0.35) % 1;
        ctx.strokeStyle = `rgba(142, 240, 255, ${(1 - ringPhase) * 0.65})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(h.x, h.y, 4 + ringPhase * 18, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(245, 212, 138, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(h.x, h.y);
        ctx.lineTo(h.x + h.nx * 36, h.y + h.ny * 36);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#e8fbff';
        ctx.beginPath();
        ctx.arc(h.x, h.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5d48a';
        ctx.fillText(`θi ${Math.round(h.incidentDeg)}°`, h.x + h.nx * 40 - 16, h.y + h.ny * 40 + 3);
      }

      // Beam collision markers on obstacles and output target
      for (const imp of impacts) {
        ctx.fillStyle = imp.type === 'target' ? '#66ffcc' : '#ff9c6b';
        ctx.beginPath();
        ctx.arc(imp.x, imp.y, imp.type === 'target' ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Aiming glowing beam preview
    if (state === 'aiming') {
      const pts = computePreviewPoints();
      if (pts.length > 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(76, 230, 255, 0.28)';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(142, 240, 255, 0.72)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Sextant launcher & navigation bearing arc
    const l = level.launcher;
    const rad = (-angleDeg * Math.PI) / 180;
    const targetBearingRad = Math.atan2(t.y - l.y, t.x - l.x);
    const targetBearingDeg = Math.round((-targetBearingRad * 180) / Math.PI);
    const targetDist = Math.round(Math.hypot(t.x - l.x, t.y - l.y));
    const deltaDeg = Math.round(angleDeg - targetBearingDeg);

    ctx.save();
    ctx.translate(l.x, l.y);
    // Sextant arc
    ctx.strokeStyle = 'rgba(224, 179, 94, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 44, -Math.PI * 0.52, Math.PI * 0.15);
    ctx.stroke();

    // Target bearing tick on sextant arc
    const tx = Math.cos(targetBearingRad) * 44;
    const ty = Math.sin(targetBearingRad) * 44;
    ctx.strokeStyle = beamOnTarget ? '#66ffcc' : '#4ce6ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(targetBearingRad) * 37, Math.sin(targetBearingRad) * 37);
    ctx.lineTo(Math.cos(targetBearingRad) * 51, Math.sin(targetBearingRad) * 51);
    ctx.stroke();
    ctx.fillStyle = beamOnTarget ? '#66ffcc' : '#8ef0ff';
    ctx.font = '9px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`TGT ${targetBearingDeg}°`, tx + 8, ty + 3);

    // Barrel
    ctx.rotate(rad);
    ctx.fillStyle = '#e0b35e';
    ctx.strokeStyle = '#fff0c2';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(0, -8, 36, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sextant navigation readout pill near bottom-left of chart
    ctx.save();
    ctx.fillStyle = 'rgba(4, 16, 38, 0.8)';
    ctx.strokeStyle = beamOnTarget ? 'rgba(102, 255, 204, 0.65)' : 'rgba(76, 230, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(14, WORLD_H - 36, 258, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = beamOnTarget ? '#66ffcc' : '#8ef0ff';
    ctx.font = '10px "Segoe UI", system-ui, sans-serif';
    const navStatus = beamOnTarget
      ? `SEXTANT LOCKED • BRG ${targetBearingDeg}° • ${targetDist}m`
      : `BRG ${targetBearingDeg}° • Δ${deltaDeg >= 0 ? '+' : ''}${deltaDeg}° • ${targetDist}m`;
    ctx.fillText(navStatus, 24, WORLD_H - 21);
    ctx.restore();

    // Base hub
    ctx.fillStyle = '#11294d';
    ctx.strokeStyle = beamLocked ? '#4ce6ff' : '#f5d48a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(l.x, l.y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = beamLocked ? '#4ce6ff' : '#66d9ff';
    ctx.beginPath();
    ctx.arc(l.x, l.y, 6, 0, Math.PI * 2);
    ctx.fill();
    if (beamLocked) {
      ctx.fillStyle = '#4ce6ff';
      ctx.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCK', l.x, l.y + 32);
      ctx.textAlign = 'left';
    }

    // Visual glowing orb beam trail (outer bloom + inner filament)
    if (trail.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) {
        const a = i / trail.length;
        ctx.strokeStyle = `rgba(56, 180, 255, ${a * 0.34})`;
        ctx.lineWidth = a * 13;
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();

        ctx.strokeStyle = `rgba(210, 250, 255, ${a * 0.78})`;
        ctx.lineWidth = a * 3.5;
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Active orb
    if (orb) {
      const grad = ctx.createRadialGradient(orb.x - 4, orb.y - 4, 2, orb.x, orb.y, ORB_RADIUS);
      grad.addColorStop(0, '#fff7d6');
      grad.addColorStop(0.55, '#e0b35e');
      grad.addColorStop(1, '#8c5d19');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, ORB_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }

    // Particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Border frame
    ctx.strokeStyle = tremorRemaining > 0 ? 'rgba(255, 107, 107, 0.8)' : 'rgba(224, 179, 94, 0.35)';
    ctx.lineWidth = tremorRemaining > 0 ? 3.5 : 2;
    ctx.strokeRect(1, 1, WORLD_W - 2, WORLD_H - 2);

    if (tremorRemaining > 0) {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.22)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.fillStyle = '#ff9c9c';
      ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ MAGNETIC TREMOR — MIRRORS DISTURBED', WORLD_W / 2, 28);
      ctx.textAlign = 'left';
    }

    ctx.restore();
  }

  function loop(ts) {
    const now = ts * 0.001;
    const dt = Math.min(0.05, Math.max(0, lastTime ? now - lastTime : 0.016));
    lastTime = now;
    stepPhysics(dt);
    render(now);
    requestAnimationFrame(loop);
  }

  function findMirrorAtPoint(pt) {
    for (let i = 0; i < deflectors.length; i++) {
      const d = deflectors[i];
      if (!d.movable) continue;
      const { ax, ay, bx, by } = getDeflectorEndpoints(d);
      const cp = closestPointOnSegment(pt.x, pt.y, ax, ay, bx, by);
      if (Math.hypot(pt.x - cp.x, pt.y - cp.y) < 18) {
        return i;
      }
    }
    return -1;
  }

  // Pointer interactions (rotate mirrors OR aim sextant)
  canvas.addEventListener('pointerdown', (e) => {
    const pt = screenToWorld(e.clientX, e.clientY);

    // Check any point along movable mirrors
    const mIdx = findMirrorAtPoint(pt);
    if (mIdx !== -1) {
      selectedMirrorIdx = mIdx;
      dragMode = { type: 'deflector', index: mIdx };
      canvas.setPointerCapture(e.pointerId);
      return;
    }

    // Otherwise clear mirror selection and aim sextant (unless beam is locked)
    selectedMirrorIdx = -1;
    if (!beamLocked && (state === 'aiming' || state === 'flying')) {
      dragMode = { type: 'aim' };
      canvas.setPointerCapture(e.pointerId);
      updateAimFromPoint(pt);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const pt = screenToWorld(e.clientX, e.clientY);
    if (!dragMode) {
      hoveredMirrorIdx = findMirrorAtPoint(pt);
      canvas.style.cursor = hoveredMirrorIdx !== -1 ? 'grab' : 'crosshair';
      return;
    }
    if (dragMode.type === 'deflector') {
      const d = deflectors[dragMode.index];
      const nextAngle = (Math.atan2(pt.y - d.y, pt.x - d.x) * 180) / Math.PI;
      const delta = Math.abs(nextAngle - d.angleDeg);
      if (delta > 3) {
        movementStabilityPenalty = Math.min(28, movementStabilityPenalty + delta * 0.25);
      }
      d.angleDeg = nextAngle;
      canvas.style.cursor = 'grabbing';
      playMirrorTick();
      updateStabilityMeters();
    } else if (dragMode.type === 'aim') {
      updateAimFromPoint(pt);
    }
  });

  canvas.addEventListener('pointerup', () => {
    dragMode = null;
    canvas.style.cursor = hoveredMirrorIdx !== -1 ? 'grab' : 'crosshair';
  });

  canvas.addEventListener('wheel', (e) => {
    const idx = hoveredMirrorIdx !== -1 ? hoveredMirrorIdx : selectedMirrorIdx;
    if (idx === -1 || !deflectors[idx] || !deflectors[idx].movable) return;
    e.preventDefault();
    const step = e.deltaY > 0 ? 2 : -2;
    deflectors[idx].angleDeg += step;
    selectedMirrorIdx = idx;
    updateStabilityMeters();
  }, { passive: false });

  function updateAimFromPoint(pt) {
    const l = level.launcher;
    const dx = pt.x - l.x;
    const dy = l.y - pt.y;
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    angleDeg = Math.max(-15, Math.min(85, deg));
    const dist = Math.hypot(dx, dy);
    powerPct = Math.max(25, Math.min(100, (dist / 260) * 100));
    angleSlider.value = Math.round(angleDeg);
    powerSlider.value = Math.round(powerPct);
    angleValEl.textContent = `${Math.round(angleDeg)}°`;
    powerValEl.textContent = `${Math.round(powerPct)}%`;
  }

  // Controls
  angleSlider.addEventListener('input', () => {
    angleDeg = Number(angleSlider.value);
    angleValEl.textContent = `${angleDeg}°`;
    updateStabilityMeters();
  });

  powerSlider.addEventListener('input', () => {
    powerPct = Number(powerSlider.value);
    powerValEl.textContent = `${powerPct}%`;
    updateStabilityMeters();
  });

  function toggleBeamLock() {
    beamLocked = !beamLocked;
    angleSlider.disabled = beamLocked;
    powerSlider.disabled = beamLocked;
    if (btnLock) {
      btnLock.classList.toggle('locked', beamLocked);
      btnLock.textContent = beamLocked ? '🔒 Locked' : '🔓 Lock Beam';
    }
  }

  btnLaunch.addEventListener('click', launchOrb);
  if (btnChallenge) {
    btnChallenge.addEventListener('click', () => {
      challengeMode = !challengeMode;
      btnChallenge.classList.toggle('locked', challengeMode);
      btnChallenge.textContent = challengeMode ? 'Challenge ON' : 'Challenge';
      if (timerPill) timerPill.classList.toggle('hidden', !challengeMode);
      loadLevel(currentLevelIdx, false);
    });
  }
  if (btnLock) btnLock.addEventListener('click', toggleBeamLock);
  btnReset.addEventListener('click', () => loadLevel(currentLevelIdx, false));
  btnReplay.addEventListener('click', () => loadLevel(currentLevelIdx, true));
  btnNext.addEventListener('click', () => loadLevel(currentLevelIdx + 1, false));

  btnMute.addEventListener('click', () => {
    muted = !muted;
    btnMute.textContent = muted ? '🔇' : '🔊';
    if (musicGain && audioCtx) {
      musicGain.gain.setTargetAtTime(muted ? 0 : 0.025, audioCtx.currentTime, 0.08);
    }
  });

  function buildLevelGrid() {
    levelGrid.innerHTML = '';
    LEVELS.forEach((lv, i) => {
      const tile = document.createElement('button');
      tile.className = `level-tile${i === currentLevelIdx ? ' active' : ''}`;
      const st = bestStars[i];
      tile.innerHTML = `
        <div class="num">${i + 1}</div>
        <div class="name">${lv.name.replace(/^[IVX]+\.\s*/, '')}</div>
        <div class="stars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</div>
      `;
      tile.addEventListener('click', () => {
        loadLevel(i, false);
        levelsModal.classList.add('hidden');
      });
      levelGrid.appendChild(tile);
    });
  }

  btnLevels.addEventListener('click', () => {
    buildLevelGrid();
    levelsModal.classList.remove('hidden');
  });

  btnCloseLevels.addEventListener('click', () => levelsModal.classList.add('hidden'));

  // Interactive tutorial steps
  const TUTORIAL_STEPS = [
    {
      title: 'Beam Reflection & Normals',
      body: 'Cobalt Sextant traces realistic specular reflections off every optical mirror using the surface normal (dashed gold line). The live θi readout shows the exact incident angle at each bounce.'
    },
    {
      title: 'Mirror Selection & Rotation',
      body: 'Click and drag anywhere along a mirror to rotate it, or use the mouse wheel. Press Tab or 1–9 to select mirrors, and ArrowLeft/ArrowRight or Q/E to rotate (hold Shift for fine 0.5° steps). A ✓ marks exact 15° alignments.'
    },
    {
      title: 'Sextant Bearing & Beam Lock',
      body: 'Drag anywhere on the chart or use the sliders to aim your beam toward the target bearing (TGT). Press L or click Lock Beam to freeze the launcher while you fine-tune mirrors. Press Space to launch.'
    },
    {
      title: 'Hazards, Tremors & Stability',
      body: 'Underground shoals bend your orb and lower stability. Timed magnetic tremors briefly shake mirrors. Keep an eye on the Beam, Mirrors, and Core stability meters and Chute A / B resource balance.'
    }
  ];
  let tutIdx = 0;

  function renderTutorialStep() {
    const step = TUTORIAL_STEPS[tutIdx];
    tutBadge.textContent = `Step ${tutIdx + 1} of ${TUTORIAL_STEPS.length}`;
    tutHeading.textContent = step.title;
    tutBody.textContent = step.body;
    tutDots.innerHTML = '';
    TUTORIAL_STEPS.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = `tutorial-dot${i === tutIdx ? ' active' : ''}`;
      tutDots.appendChild(dot);
    });
    btnTutPrev.disabled = tutIdx === 0;
    btnTutNext.textContent = tutIdx === TUTORIAL_STEPS.length - 1 ? 'Got It' : 'Next';
  }

  if (btnTutorial) {
    btnTutorial.addEventListener('click', () => {
      tutIdx = 0;
      renderTutorialStep();
      tutorialModal.classList.remove('hidden');
    });
  }
  if (btnCloseTutorial) {
    btnCloseTutorial.addEventListener('click', () => tutorialModal.classList.add('hidden'));
  }
  if (btnTutPrev) {
    btnTutPrev.addEventListener('click', () => {
      if (tutIdx > 0) {
        tutIdx--;
        renderTutorialStep();
      }
    });
  }
  if (btnTutNext) {
    btnTutNext.addEventListener('click', () => {
      if (tutIdx < TUTORIAL_STEPS.length - 1) {
        tutIdx++;
        renderTutorialStep();
      } else {
        tutorialModal.classList.add('hidden');
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.5 : 2;
    if (e.code === 'Space') {
      e.preventDefault();
      if (state === 'won') loadLevel(currentLevelIdx + 1, false);
      else launchOrb();
    } else if (e.key.toLowerCase() === 'r') {
      loadLevel(currentLevelIdx, false);
    } else if (e.key.toLowerCase() === 'l') {
      toggleBeamLock();
    } else if (e.key === 'Tab' && deflectors.length > 0) {
      e.preventDefault();
      selectedMirrorIdx = (selectedMirrorIdx + (e.shiftKey ? -1 : 1) + deflectors.length) % deflectors.length;
    } else if (/^[1-9]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < deflectors.length) selectedMirrorIdx = idx;
    } else if ((e.key.toLowerCase() === 'q' || e.key === '[' || e.key === 'ArrowLeft') && selectedMirrorIdx !== -1) {
      deflectors[selectedMirrorIdx].angleDeg -= step;
      updateStabilityMeters();
    } else if ((e.key.toLowerCase() === 'e' || e.key === ']' || e.key === 'ArrowRight') && selectedMirrorIdx !== -1) {
      deflectors[selectedMirrorIdx].angleDeg += step;
      updateStabilityMeters();
    }
  });

  window.addEventListener('resize', resizeCanvas);

  // Boot
  resizeCanvas();
  loadLevel(0, false);
  requestAnimationFrame(loop);
})();
