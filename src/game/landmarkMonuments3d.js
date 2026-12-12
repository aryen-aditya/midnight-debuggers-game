import * as THREE from 'three';

export function classifyActivityMonument(name = '', style = '') {
  const lower = name.toLowerCase();
  if (
    lower.includes('rafting') ||
    lower.includes('aarti') ||
    lower.includes('triveni') ||
    lower.includes('boat') ||
    lower.includes('water') ||
    lower.includes('jet ski') ||
    style === 'ghat' ||
    style === 'river'
  ) {
    return 'river_ghat';
  }
  if (
    lower.includes('bungee') ||
    lower.includes('bungy') ||
    lower.includes('zipline') ||
    lower.includes('zip line') ||
    lower.includes('swing') ||
    lower.includes('go-kart') ||
    lower.includes('paintball') ||
    lower.includes('atv') ||
    lower.includes('climbing') ||
    lower.includes('free fall') ||
    lower.includes('rocket') ||
    lower.includes('sky cycl') ||
    style === 'tower' ||
    style === 'zipline' ||
    style === 'park'
  ) {
    return 'adventure_tower';
  }
  if (
    lower.includes('para') ||
    lower.includes('skydive') ||
    lower.includes('balloon') ||
    lower.includes('safari') ||
    lower.includes('leopard') ||
    lower.includes('kanatal') ||
    style === 'glider' ||
    style === 'safari' ||
    style === 'bridge'
  ) {
    return 'mountain_ridge';
  }
  return 'heritage_pavilion';
}

function createNumberBadge(num) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.beginPath();
  ctx.arc(32, 32, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.font = '700 28px Outfit, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 32, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.25, 1.25, 1);
  sprite.position.set(0, 5.4, 0);
  return sprite;
}

function buildRiverGhatMonument(group, stoneMat, woodMat, accentColor) {
  // Carved stone temple pavilion with 4 pillars & tiered shikhara dome
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 3.2), stoneMat);
  floor.position.y = 0.28;
  floor.receiveShadow = true;
  group.add(floor);

  for (const [px, pz] of [
    [-1.2, -1.2],
    [1.2, -1.2],
    [-1.2, 1.2],
    [1.2, 1.2],
  ]) {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 2.4, 10),
      stoneMat
    );
    pillar.position.set(px, 1.5, pz);
    pillar.castShadow = true;
    group.add(pillar);
  }

  const roofBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 3.4), stoneMat);
  roofBase.position.y = 2.75;
  group.add(roofBase);

  const dome1 = new THREE.Mesh(
    new THREE.ConeGeometry(1.75, 1.1, 4),
    new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.6 })
  );
  dome1.position.y = 3.4;
  dome1.rotation.y = Math.PI / 4;
  dome1.castShadow = true;
  group.add(dome1);

  const brassMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    metalness: 0.85,
    roughness: 0.25,
  });
  const kalash = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), brassMat);
  kalash.position.y = 4.1;
  group.add(kalash);

  // Hanging brass bell
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 10), brassMat);
  bell.position.set(0, 2.35, 0);
  group.add(bell);

  // Flickering earthen diya row along front edge
  const diyas = [];
  const diyaMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#f59e0b',
    emissiveIntensity: 1.8,
  });
  for (let i = -2; i <= 2; i++) {
    const diya = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), diyaMat);
    diya.position.set(i * 0.55, 0.45, 1.45);
    group.add(diya);
    diyas.push(diya);
  }

  // Moored white-water raft / wooden jetty prop beside pavilion
  const raft = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.2, 8, 16),
    new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.5 })
  );
  raft.rotation.x = Math.PI / 2;
  raft.position.set(-2.1, 0.32, 0.6);
  group.add(raft);

  const paddle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6),
    woodMat
  );
  paddle.position.set(-2.1, 0.8, 0.6);
  paddle.rotation.z = 0.35;
  group.add(paddle);

  return { animatedParts: diyas };
}

function buildAdventureTowerMonument(group, woodMat, accentColor) {
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#475569',
    metalness: 0.72,
    roughness: 0.35,
  });

  // 4 Steel-truss legs
  for (const [lx, lz] of [
    [-1.1, -1.1],
    [1.1, -1.1],
    [-1.1, 1.1],
    [1.1, 1.1],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 0.18), steelMat);
    leg.position.set(lx, 2.0, lz);
    leg.castShadow = true;
    group.add(leg);
  }

  // Cross-braces
  for (const y of [1.2, 2.5]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 2.3), steelMat);
    brace.position.y = y;
    group.add(brace);
  }

  // Wooden boarding platform deck + ramp
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.2, 2.7), woodMat);
  deck.position.y = 3.9;
  deck.castShadow = true;
  group.add(deck);

  const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 2.2), woodMat);
  ramp.position.set(0, 0.45, 1.7);
  ramp.rotation.x = -0.35;
  group.add(ramp);

  // Overhead tension beam & spotlight rig
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.7,
    roughness: 0.4,
  });
  const gantry = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 0.25), accentMat);
  gantry.position.set(0, 4.4, -0.9);
  group.add(gantry);

  // Safety harness rack at base
  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 0.2), steelMat);
  rack.position.set(1.65, 0.7, 0.5);
  group.add(rack);

  return { animatedParts: [] };
}

function buildMountainRidgeMonument(group, stoneMat, woodMat, accentColor) {
  // Stone-and-timber observation deck with wooden railings
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 3.0), woodMat);
  deck.position.y = 0.3;
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  for (const rz of [-1.4, 1.4]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 0.1), woodMat);
    rail.position.set(0, 1.15, rz);
    group.add(rail);
  }

  // Brass telescope on tripod
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    metalness: 0.85,
    roughness: 0.25,
  });
  const tripod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.28, 1.1, 6),
    stoneMat
  );
  tripod.position.set(0.9, 0.95, 0.7);
  group.add(tripod);

  const scope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.14, 0.75, 10),
    brassMat
  );
  scope.position.set(0.9, 1.55, 0.7);
  scope.rotation.x = Math.PI / 2 - 0.25;
  group.add(scope);

  // Rigged curved paraglider / camp canopy arch
  const wing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.6, 2.2, 14, 1, true, -Math.PI * 0.35, Math.PI * 0.7),
    new THREE.MeshStandardMaterial({
      color: accentColor,
      side: THREE.DoubleSide,
      roughness: 0.65,
    })
  );
  wing.rotation.z = Math.PI / 2;
  wing.position.set(0, 2.8, -0.5);
  wing.castShadow = true;
  group.add(wing);

  // Colorful Tibetan prayer flags
  const flagColors = ['#ef4444', '#f59e0b', '#10b981', '#38bdf8', '#f8fafc'];
  const flags = [];
  for (let i = 0; i < 5; i++) {
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.34, 0.04),
      new THREE.MeshStandardMaterial({ color: flagColors[i], roughness: 0.7 })
    );
    flag.position.set(-1.1 + i * 0.55, 2.3, 1.2);
    group.add(flag);
    flags.push(flag);
  }

  // Stacked stone cairn
  for (let c = 0; c < 3; c++) {
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28 - c * 0.06, 0),
      stoneMat
    );
    stone.position.set(-1.3, 0.6 + c * 0.32, 0.8);
    group.add(stone);
  }

  return { animatedParts: flags };
}

function buildHeritagePavilionMonument(group, stoneMat, woodMat, accentColor) {
  const sandstoneMat = new THREE.MeshStandardMaterial({
    color: '#fb923c',
    roughness: 0.78,
  });

  // Ornate arched sandstone gateway / pergola
  for (const px of [-1.35, 1.35]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.1, 0.45), sandstoneMat);
    pillar.position.set(px, 1.7, -0.7);
    pillar.castShadow = true;
    group.add(pillar);
  }

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 0.6), sandstoneMat);
  lintel.position.set(0, 3.4, -0.7);
  lintel.castShadow = true;
  group.add(lintel);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.55 })
  );
  dome.position.set(0, 3.65, -0.7);
  group.add(dome);

  // Wooden seating bench & signboard
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.5), woodMat);
  bench.position.set(0, 0.55, 0.8);
  group.add(bench);

  // Potted flora on either side
  const potMat = new THREE.MeshStandardMaterial({ color: '#9a3412', roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.8 });
  for (const fx of [-1.7, 1.7]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.18, 0.4, 10), potMat);
    pot.position.set(fx, 0.35, 0.8);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), leafMat);
    bush.position.set(fx, 0.7, 0.8);
    group.add(pot, bush);
  }

  // String fairy lights
  const bulbs = [];
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#fbbf24',
    emissiveIntensity: 1.9,
  });
  for (let b = -2; b <= 2; b++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), bulbMat);
    bulb.position.set(b * 0.6, 3.08, -0.45);
    group.add(bulb);
    bulbs.push(bulb);
  }

  return { animatedParts: bulbs, stoneMat };
}

export function createLandmarkMonument(lm, accentHex, woodTex) {
  const group = new THREE.Group();
  group.position.set(lm.x, lm.y || 0, lm.z);

  const accentColor = new THREE.Color(accentHex || '#f59e0b');
  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#64748b',
    roughness: 0.86,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.78,
  });

  // Clean octagonal stone plaza base
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.75, 0.18, 12),
    stoneMat
  );
  plaza.position.y = 0.09;
  plaza.receiveShadow = true;
  group.add(plaza);

  // Subtle proximity ring around plaza base
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.65, 2.95, 32),
    new THREE.MeshBasicMaterial({
      color: accentColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  group.add(ring);

  // Build custom realistic monument by activity category
  const kind = classifyActivityMonument(lm.name, lm.style);
  let built;
  if (kind === 'river_ghat') {
    built = buildRiverGhatMonument(group, stoneMat, woodMat, accentColor);
  } else if (kind === 'adventure_tower') {
    built = buildAdventureTowerMonument(group, woodMat, accentColor);
  } else if (kind === 'mountain_ridge') {
    built = buildMountainRidgeMonument(group, stoneMat, woodMat, accentColor);
  } else {
    built = buildHeritagePavilionMonument(group, stoneMat, woodMat, accentColor);
  }

  const badge = createNumberBadge(lm.number);
  group.add(badge);

  return {
    group,
    ring,
    badge,
    animatedParts: built.animatedParts || [],
    baseColor: accentColor,
    data: lm,
  };
}
