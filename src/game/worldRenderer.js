// Medium-detail stylized 2D Canvas renderer for Bucketlistt destinations.
// Uses biome profiles and real landmarks from destinationsAdapter.js.

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

const BIOME_PALETTES = {
  'river-twilight': {
    skyTop: '#0f172a',
    skyBottom: '#1e293b',
    groundTop: '#162436',
    groundBottom: '#0f1a28',
    road: '#334155',
    roadEdge: '#475569',
    water: '#0c4a6e',
    horizon: '#1e293b',
    propColor: '#fbbf24',
  },
  'forest-canopy': {
    skyTop: '#052e16',
    skyBottom: '#14532d',
    groundTop: '#166534',
    groundBottom: '#0d3b20',
    road: '#785a3c',
    roadEdge: '#9a7b56',
    water: null,
    horizon: '#064e3b',
    propColor: '#34d399',
  },
  'mountain-ridge': {
    skyTop: '#0c4a6e',
    skyBottom: '#38bdf8',
    groundTop: '#1e3a4c',
    groundBottom: '#0f2533',
    road: '#475569',
    roadEdge: '#64748b',
    water: null,
    horizon: '#1e3a5f',
    propColor: '#bae6fd',
  },
  'canyon-park': {
    skyTop: '#2e1065',
    skyBottom: '#7c2d12',
    groundTop: '#3b1d2a',
    groundBottom: '#1f101a',
    road: '#57534e',
    roadEdge: '#78716c',
    water: null,
    horizon: '#4c1d3d',
    propColor: '#f97316',
  },
  'alpine-snow': {
    skyTop: '#0f172a',
    skyBottom: '#334155',
    groundTop: '#cbd5e1',
    groundBottom: '#94a3b8',
    road: '#475569',
    roadEdge: '#64748b',
    water: null,
    horizon: '#475569',
    propColor: '#e2e8f0',
  },
  'sandstone-sunset': {
    skyTop: '#4c0519',
    skyBottom: '#ea580c',
    groundTop: '#9a3412',
    groundBottom: '#431407',
    road: '#d97706',
    roadEdge: '#f59e0b',
    water: null,
    horizon: '#7c2d12',
    propColor: '#fde68a',
  },
  'savanna-dusk': {
    skyTop: '#422006',
    skyBottom: '#a16207',
    groundTop: '#713f12',
    groundBottom: '#3f2309',
    road: '#a8a29e',
    roadEdge: '#d6d3d1',
    water: null,
    horizon: '#573311',
    propColor: '#facc15',
  },
  'cloud-summit': {
    skyTop: '#0369a1',
    skyBottom: '#7dd3fc',
    groundTop: '#334155',
    groundBottom: '#1e293b',
    road: '#64748b',
    roadEdge: '#94a3b8',
    water: null,
    horizon: '#0284c7',
    propColor: '#e0f2fe',
  },
  'granite-sunset': {
    skyTop: '#3b0764',
    skyBottom: '#db2777',
    groundTop: '#57534e',
    groundBottom: '#292524',
    road: '#78716c',
    roadEdge: '#a8a29e',
    water: '#1e3a5f',
    horizon: '#44403c',
    propColor: '#fb923c',
  },
  'river-canyon': {
    skyTop: '#083344',
    skyBottom: '#0e7490',
    groundTop: '#164e63',
    groundBottom: '#082f49',
    road: '#475569',
    roadEdge: '#64748b',
    water: '#0284c7',
    horizon: '#155e75',
    propColor: '#22d3ee',
  },
  'alpine-lake': {
    skyTop: '#0f172a',
    skyBottom: '#0284c7',
    groundTop: '#115e59',
    groundBottom: '#042f2e',
    road: '#475569',
    roadEdge: '#64748b',
    water: '#0369a1',
    horizon: '#0f766e',
    propColor: '#38bdf8',
  },
};

export function createParticles(particleType, count = 48) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      size: 1.8 + Math.random() * 3.5,
      speedX: (Math.random() - 0.5) * 0.8,
      speedY:
        particleType === 'embers' || particleType === 'fireflies'
          ? -(0.3 + Math.random() * 0.7)
          : particleType === 'rain'
            ? 5 + Math.random() * 4
            : 0.4 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.55,
    });
  }
  return particles;
}

export function drawBackdrop(ctx, destination, timeSec) {
  const palette =
    BIOME_PALETTES[destination.biome] || BIOME_PALETTES['river-canyon'];

  // Sky band (top 22% of world)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 175);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, 175);

  // Sun / Moon glow
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = destination.accent || '#fbbf24';
  ctx.beginPath();
  ctx.arc(WORLD_WIDTH * 0.82, 74, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.arc(WORLD_WIDTH * 0.82, 74, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Stylized mountain / fort / canopy ridge silhouette
  ctx.fillStyle = palette.horizon;
  ctx.beginPath();
  ctx.moveTo(0, 175);
  const peaks = [0, 140, 290, 440, 610, 790, 950, 1120, 1280];
  const heights = [150, 108, 138, 92, 132, 98, 140, 104, 152];
  for (let i = 0; i < peaks.length; i++) {
    ctx.lineTo(peaks[i], heights[i]);
  }
  ctx.lineTo(WORLD_WIDTH, 175);
  ctx.closePath();
  ctx.fill();

  // Playable ground plane
  const groundGrad = ctx.createLinearGradient(0, 165, 0, WORLD_HEIGHT);
  groundGrad.addColorStop(0, palette.groundTop);
  groundGrad.addColorStop(1, palette.groundBottom);
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, 165, WORLD_WIDTH, WORLD_HEIGHT - 165);

  // Optional animated river / lake band for water biomes
  if (palette.water) {
    ctx.save();
    ctx.fillStyle = palette.water;
    ctx.beginPath();
    ctx.moveTo(0, 405);
    ctx.bezierCurveTo(320, 365, 640, 455, 960, 390);
    ctx.bezierCurveTo(1100, 360, 1200, 385, WORLD_WIDTH, 395);
    ctx.lineTo(WORLD_WIDTH, 468);
    ctx.bezierCurveTo(1160, 460, 1040, 440, 920, 465);
    ctx.bezierCurveTo(600, 525, 300, 440, 0, 475);
    ctx.closePath();
    ctx.fill();

    // Subtle animated water shimmer lines
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const rx = ((i * 230 + timeSec * 28) % (WORLD_WIDTH + 120)) - 60;
      const ry = 425 + Math.sin(i * 1.7) * 18;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 46, ry);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Stylized winding roads connecting landmarks
  const landmarks = destination.mapLandmarks || [];
  if (landmarks.length > 0) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawRoadPath = () => {
      ctx.beginPath();
      ctx.moveTo(640, 380);
      for (const lm of landmarks) {
        ctx.lineTo(lm.x, lm.y);
        ctx.moveTo(640, 380);
      }
    };

    ctx.strokeStyle = palette.roadEdge;
    ctx.lineWidth = 34;
    drawRoadPath();
    ctx.stroke();

    ctx.strokeStyle = palette.road;
    ctx.lineWidth = 24;
    drawRoadPath();
    ctx.stroke();

    // Center hub plaza
    ctx.fillStyle = palette.roadEdge;
    ctx.beginPath();
    ctx.arc(640, 380, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.road;
    ctx.beginPath();
    ctx.arc(640, 380, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ambient scattered scenery props (trees, rocks, lanterns)
  ctx.save();
  const props = [
    { x: 110, y: 240 },
    { x: 165, y: 610 },
    { x: 470, y: 215 },
    { x: 860, y: 210 },
    { x: 1160, y: 270 },
    { x: 1185, y: 635 },
    { x: 490, y: 640 },
    { x: 890, y: 625 },
  ];
  for (let i = 0; i < props.length; i++) {
    const p = props[i];
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 16, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (destination.biome === 'sandstone-sunset' || destination.biome === 'granite-sunset') {
      // Stylized desert boulder / cactus
      ctx.fillStyle = palette.horizon;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 16, Math.PI, 0);
      ctx.lineTo(p.x + 16, p.y + 14);
      ctx.lineTo(p.x - 16, p.y + 14);
      ctx.closePath();
      ctx.fill();
    } else {
      // Stylized pine / canopy tree
      ctx.fillStyle = '#5c4033';
      ctx.fillRect(p.x - 4, p.y + 2, 8, 14);
      ctx.fillStyle = i % 2 === 0 ? palette.horizon : palette.groundTop;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 26);
      ctx.lineTo(p.x + 18, p.y + 6);
      ctx.lineTo(p.x - 18, p.y + 6);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawLandmark(ctx, landmark, isNear, isCompleted, accentColor, timeSec) {
  const { x, y, style, name } = landmark;
  ctx.save();

  const activeAccent = isCompleted ? '#34d399' : accentColor || '#f59e0b';

  // Proximity pulse ring
  const pulse = 1 + Math.sin(timeSec * 3.5) * 0.08;
  if (isNear || isCompleted) {
    ctx.strokeStyle = activeAccent;
    ctx.lineWidth = isNear ? 3 : 2;
    ctx.beginPath();
    ctx.arc(x, y, (isNear ? 42 : 34) * pulse, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ground pad
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 30, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stylized landmark icon by style
  ctx.fillStyle = activeAccent;
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2;

  if (style === 'tower' || style === 'zipline') {
    ctx.fillRect(x - 10, y - 28, 20, 42);
    ctx.strokeRect(x - 10, y - 28, 20, 42);
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 28);
    ctx.lineTo(x + 16, y - 28);
    ctx.stroke();
  } else if (style === 'palace' || style === 'arch' || style === 'ghat') {
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 14);
    ctx.lineTo(x - 20, y - 12);
    ctx.arc(x, y - 12, 20, Math.PI, 0);
    ctx.lineTo(x + 20, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (style === 'glider') {
    ctx.beginPath();
    ctx.moveTo(x, y - 26);
    ctx.lineTo(x + 24, y + 4);
    ctx.lineTo(x, y - 4);
    ctx.lineTo(x - 24, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Pin / Adventure Hub marker
    ctx.beginPath();
    ctx.arc(x, y - 10, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Label pill
  const labelText = name.length > 24 ? `${name.slice(0, 22)}…` : name;
  const label = isCompleted ? `✓ ${labelText}` : labelText;
  ctx.font = '600 12px Outfit, system-ui, sans-serif';
  const textWidth = ctx.measureText(label).width;
  const pillW = textWidth + 16;
  const pillH = 22;
  const pillX = x - pillW / 2;
  const pillY = y + 28;

  ctx.fillStyle = isNear ? activeAccent : 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 999);
  ctx.fill();

  ctx.fillStyle = isNear ? '#0f172a' : isCompleted ? '#6ee7b7' : '#f1f5f9';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, pillY + pillH / 2);

  ctx.restore();
}

export function drawAvatar(ctx, player, isLocal, timeSec) {
  const { x, y, name, color = '#f59e0b', vx = 0, vy = 0 } = player;
  const isMoving = Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1;
  const bob = isMoving ? Math.abs(Math.sin(timeSec * 12)) * 4 : Math.sin(timeSec * 2.5) * 1.2;

  ctx.save();

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = color;
  ctx.strokeStyle = isLocal ? '#ffffff' : '#cbd5e1';
  ctx.lineWidth = isLocal ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 6 - bob, 20, 22, 8);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(x, y - 15 - bob, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Explorer cap visor
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - 18 - bob, 9, Math.PI, 0);
  ctx.fill();

  // Nameplate
  ctx.font = '600 12px Outfit, system-ui, sans-serif';
  const label = isLocal ? `${name} (You)` : name;
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x - (tw + 12) / 2, y - 44 - bob, tw + 12, 18, 6);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y - 35 - bob);

  ctx.restore();
}

export function updateAndDrawParticles(ctx, particles, particleType, timeSec) {
  ctx.save();
  for (const p of particles) {
    p.x += p.speedX + (particleType === 'snow' || particleType === 'leaves' ? Math.sin(timeSec + p.phase) * 0.45 : 0);
    p.y += p.speedY;

    if (p.y > WORLD_HEIGHT + 10) {
      p.y = -10;
      p.x = Math.random() * WORLD_WIDTH;
    } else if (p.y < -10) {
      p.y = WORLD_HEIGHT + 10;
      p.x = Math.random() * WORLD_WIDTH;
    }
    if (p.x > WORLD_WIDTH + 10) p.x = -10;
    if (p.x < -10) p.x = WORLD_WIDTH + 10;

    ctx.globalAlpha = p.alpha;

    if (particleType === 'rain') {
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 2, p.y + 12);
      ctx.stroke();
    } else if (particleType === 'embers' || particleType === 'sparks') {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (particleType === 'fireflies') {
      ctx.fillStyle = '#fde047';
      ctx.globalAlpha = 0.25 + Math.abs(Math.sin(timeSec * 3 + p.phase)) * 0.65;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (particleType === 'leaves') {
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 1.4, p.size * 0.7, timeSec + p.phase, 0, Math.PI * 2);
      ctx.fill();
    } else if (particleType === 'clouds') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (particleType === 'dust') {
      ctx.fillStyle = '#fcd34d';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // snow default
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

const CONFETTI_COLORS = ['#fbbf24', '#34d399', '#38bdf8', '#fb7185', '#a78bfa'];

export function createConfettiBurst(count = 75) {
  const pieces = [];
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 180 + Math.random() * 340;
    pieces.push({
      x: WORLD_WIDTH / 2 + (Math.random() - 0.5) * 240,
      y: WORLD_HEIGHT * 0.48 + (Math.random() - 0.5) * 60,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 8,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      life: 2.6 + Math.random() * 1.2,
    });
  }
  return pieces;
}

export function updateAndDrawConfetti(ctx, pieces, dt) {
  if (!pieces || pieces.length === 0) return [];
  ctx.save();
  const alive = [];
  for (const c of pieces) {
    c.life -= dt;
    if (c.life <= 0) continue;
    c.vy += 320 * dt; // gravity
    c.vx *= 0.99;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += c.vRot * dt;

    ctx.save();
    ctx.globalAlpha = Math.min(1, c.life / 0.8);
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.65);
    ctx.restore();

    alive.push(c);
  }
  ctx.restore();
  return alive;
}
