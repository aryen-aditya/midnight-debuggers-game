import * as THREE from 'three';
import {
  createCobbleTexture,
  createCobbleBumpTexture,
  createTerrainTexture,
  createWoodTexture,
  createWaterNormalTexture,
} from './textures3d.js';
import {
  createHumanCharacter,
  animateHumanCharacter,
} from './character3d.js';
import { createLandmarkMonument } from './landmarkMonuments3d.js';

export const ROUTE_WIDTH = 65;
export const ROUTE_LENGTH = 156;
export const ROUTE_HALF_W = 30;
export const ROUTE_HALF_L = 74;

// Winding S-curve spine of the scenic route (z from +70 Arrival Plaza to -70 Final Terrace)
export function getRouteX(z) {
  return Math.sin(z * 0.045) * 9.5;
}

// Smooth, deterministic terrain elevation across the 65x156 map
export function getTerrainHeight(x, z, hasWater = false) {
  const rx = getRouteX(z);
  const distFromRoad = Math.abs(x - rx);

  // Act 4: Grand Sunset Terrace ramp (z < -50 rises to +1.2)
  let base = 0;
  if (z < -50) {
    const t = Math.min(1, (-50 - z) / 14);
    base += t * t * (3 - 2 * t) * 1.2;
  }

  // West riverbank depression for river/lake biomes
  if (hasWater && x < -9.5) {
    const bankT = Math.min(1, (-9.5 - x) / 4);
    base -= bankT * 0.45;
  }

  // Gentle natural undulation outside the cobblestone corridor
  if (distFromRoad > 4.2) {
    const blend = Math.min(1, (distFromRoad - 4.2) / 6);
    const hill =
      Math.sin(x * 0.16) * Math.cos(z * 0.09) * 0.55 +
      Math.sin(x * 0.08 + z * 0.07) * 0.35;
    base += blend * Math.max(-0.2, hill);
  }

  return base;
}

const BIOME_THEMES = {
  'river-twilight': {
    skyTop: '#0f172a',
    skyBottom: '#ea580c',
    fogColor: '#3b2b3d',
    fogDensity: 0.0052,
    ground: '#263238',
    path: '#64748b',
    water: '#0284c7',
    sunColor: '#fb923c',
    sunIntensity: 1.85,
    ambientColor: '#fdba74',
    kind: 'river',
  },
  'river-canyon': {
    skyTop: '#0c4a6e',
    skyBottom: '#38bdf8',
    fogColor: '#1e4e68',
    fogDensity: 0.0048,
    ground: '#334155',
    path: '#94a3b8',
    water: '#06b6d4',
    sunColor: '#fde68a',
    sunIntensity: 1.9,
    ambientColor: '#bae6fd',
    kind: 'river',
  },
  'alpine-lake': {
    skyTop: '#0f172a',
    skyBottom: '#0ea5e9',
    fogColor: '#134e4a',
    fogDensity: 0.0048,
    ground: '#1e463a',
    path: '#78716c',
    water: '#0284c7',
    sunColor: '#fef08a',
    sunIntensity: 1.8,
    ambientColor: '#a7f3d0',
    kind: 'river',
  },
  'mountain-ridge': {
    skyTop: '#0369a1',
    skyBottom: '#bae6fd',
    fogColor: '#7dd3fc',
    fogDensity: 0.0052,
    ground: '#2d4a3e',
    path: '#94a3b8',
    water: null,
    sunColor: '#fef3c7',
    sunIntensity: 1.85,
    ambientColor: '#e0f2fe',
    kind: 'mountain',
  },
  'alpine-snow': {
    skyTop: '#1e293b',
    skyBottom: '#cbd5e1',
    fogColor: '#cbd5e1',
    fogDensity: 0.0058,
    ground: '#e2e8f0',
    path: '#64748b',
    water: null,
    sunColor: '#ffffff',
    sunIntensity: 1.65,
    ambientColor: '#e2e8f0',
    kind: 'mountain',
    snowy: true,
  },
  'cloud-summit': {
    skyTop: '#0284c7',
    skyBottom: '#e0f2fe',
    fogColor: '#bae6fd',
    fogDensity: 0.0048,
    ground: '#3f6212',
    path: '#a8a29e',
    water: null,
    sunColor: '#fef9c3',
    sunIntensity: 1.85,
    ambientColor: '#e0f2fe',
    kind: 'mountain',
  },
  'forest-canopy': {
    skyTop: '#064e3b',
    skyBottom: '#34d399',
    fogColor: '#065f46',
    fogDensity: 0.0052,
    ground: '#1e4d2b',
    path: '#855e42',
    water: null,
    sunColor: '#fef08a',
    sunIntensity: 1.75,
    ambientColor: '#a7f3d0',
    kind: 'forest',
  },
  'sandstone-sunset': {
    skyTop: '#7c2d12',
    skyBottom: '#fb923c',
    fogColor: '#9a3412',
    fogDensity: 0.0048,
    ground: '#b45309',
    path: '#fde68a',
    water: null,
    sunColor: '#fed7aa',
    sunIntensity: 1.95,
    ambientColor: '#fdba74',
    kind: 'heritage',
  },
  'savanna-dusk': {
    skyTop: '#451a03',
    skyBottom: '#d97706',
    fogColor: '#78350f',
    fogDensity: 0.0048,
    ground: '#854d0e',
    path: '#d6d3d1',
    water: null,
    sunColor: '#fde047',
    sunIntensity: 1.8,
    ambientColor: '#fcd34d',
    kind: 'forest',
  },
  'granite-sunset': {
    skyTop: '#4c1d95',
    skyBottom: '#fb7185',
    fogColor: '#831843',
    fogDensity: 0.0052,
    ground: '#57534e',
    path: '#a8a29e',
    water: '#1e3a5f',
    sunColor: '#fda4af',
    sunIntensity: 1.8,
    ambientColor: '#fbcfe8',
    kind: 'heritage',
  },
  'canyon-park': {
    skyTop: '#312e81',
    skyBottom: '#f97316',
    fogColor: '#4338ca',
    fogDensity: 0.0048,
    ground: '#44403c',
    path: '#78716c',
    water: null,
    sunColor: '#fed7aa',
    sunIntensity: 1.85,
    ambientColor: '#c7d2fe',
    kind: 'park',
  },
};

export function normalizePlayerCoords(rawX, rawY) {
  if (typeof rawX !== 'number' || typeof rawY !== 'number') {
    return { x: getRouteX(56), z: 56 };
  }
  if (Math.abs(rawX) > 45 || Math.abs(rawY) > 90) {
    return { x: getRouteX(56), z: 56 };
  }
  return {
    x: Math.max(-ROUTE_HALF_W, Math.min(ROUTE_HALF_W, rawX)),
    z: Math.max(-ROUTE_HALF_L, Math.min(ROUTE_HALF_L, rawY)),
  };
}

function createSkyDome(topHex, bottomHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.62, bottomHex);
  grad.addColorStop(1, bottomHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.SphereGeometry(210, 24, 16);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  return new THREE.Mesh(geo, mat);
}

function addDeodarPine(parent, x, z, yBase, scale = 1, snowy = false, woodTex) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.3 * scale, 1.8 * scale, 8),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.9 })
  );
  trunk.position.y = 0.9 * scale;
  trunk.castShadow = true;
  tree.add(trunk);

  const foliageColor = snowy ? '#cbd5e1' : '#14532d';
  const foliageMat = new THREE.MeshStandardMaterial({
    color: foliageColor,
    roughness: 0.82,
  });

  const tiers = [
    [1.4, 2.0, 2.0],
    [1.1, 1.8, 3.1],
    [0.75, 1.5, 4.1],
  ];
  for (const [r, h, y] of tiers) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(r * scale, h * scale, 8),
      foliageMat
    );
    cone.position.y = y * scale;
    cone.castShadow = true;
    tree.add(cone);
  }

  tree.position.set(x, yBase, z);
  parent.add(tree);
}

function addHillCottage(parent, x, z, yBase, rotY, woodTex) {
  const cottage = new THREE.Group();
  const stoneBase = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.7, 3.4),
    new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.9 })
  );
  stoneBase.position.y = 0.35;
  cottage.add(stoneBase);

  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 2.3, 3.0),
    new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.78 })
  );
  walls.position.y = 1.8;
  walls.castShadow = true;
  cottage.add(walls);

  const timber = new THREE.Mesh(
    new THREE.BoxGeometry(3.92, 0.25, 3.12),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 })
  );
  timber.position.y = 2.85;
  cottage.add(timber);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(3.1, 1.9, 4),
    new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.72 })
  );
  roof.position.y = 3.9;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  cottage.add(roof);

  const winMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#f59e0b',
    emissiveIntensity: 1.5,
  });
  for (const wx of [-0.9, 0.9]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.7, 0.12), winMat);
    win.position.set(wx, 1.85, 1.52);
    cottage.add(win);
  }

  cottage.position.set(x, yBase, z);
  cottage.rotation.y = rotY;
  parent.add(cottage);
}

function addMarketStall(parent, x, z, yBase, rotY, awningColor, woodTex) {
  const stall = new THREE.Group();
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 1.0, 1.4),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.82 })
  );
  counter.position.y = 0.5;
  counter.castShadow = true;
  stall.add(counter);

  const postMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.85 });
  for (const px of [-1.25, 1.25]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 6), postMat);
    post.position.set(px, 1.25, -0.55);
    stall.add(post);
  }

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.14, 1.8),
    new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.7 })
  );
  awning.position.set(0, 2.45, 0.1);
  awning.rotation.x = 0.22;
  awning.castShadow = true;
  stall.add(awning);

  stall.position.set(x, yBase, z);
  stall.rotation.y = rotY;
  parent.add(stall);
}

function addBench(parent, x, z, yBase, rotY, woodTex) {
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.12, 0.55),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 })
  );
  seat.position.y = 0.48;
  seat.castShadow = true;
  bench.add(seat);

  const legMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.5, roughness: 0.5 });
  for (const lx of [-0.75, 0.75]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.5), legMat);
    leg.position.set(lx, 0.24, 0);
    bench.add(leg);
  }
  bench.position.set(x, yBase, z);
  bench.rotation.y = rotY;
  parent.add(bench);
}

function addBoulderAndFlowers(parent, x, z, yBase, scale = 1) {
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.65 * scale, 0),
    new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92, flatShading: true })
  );
  rock.position.set(x, yBase + 0.3 * scale, z);
  rock.castShadow = true;
  parent.add(rock);

  const flowerMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    emissive: '#f59e0b',
    emissiveIntensity: 0.35,
  });
  for (let i = 0; i < 3; i++) {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), flowerMat);
    fl.position.set(x + (i - 1) * 0.45, yBase + 0.14, z + 0.65);
    parent.add(fl);
  }
}

function addStreetLamp(parent, x, z, yBase) {
  const group = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.13, 3.0, 8),
    new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.4 })
  );
  post.position.y = 1.5;
  post.castShadow = true;
  group.add(post);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 12, 10),
    new THREE.MeshStandardMaterial({
      color: '#fef9c3',
      emissive: '#fbbf24',
      emissiveIntensity: 2.0,
    })
  );
  bulb.position.y = 3.15;
  group.add(bulb);

  group.position.set(x, yBase, z);
  parent.add(group);
}

function addWoodenBoat(parent, x, z, woodTex) {
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 0.45, 1.2),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.75 })
  );
  hull.castShadow = true;
  boat.add(hull);

  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#f59e0b',
      emissiveIntensity: 1.8,
    })
  );
  lantern.position.set(1.2, 0.42, 0);
  boat.add(lantern);

  boat.position.set(x, 0.08, z);
  parent.add(boat);
  return boat;
}

const NPC_COLORS = [
  '#38bdf8',
  '#fb7185',
  '#34d399',
  '#a78bfa',
  '#f97316',
  '#eab308',
  '#2dd4bf',
  '#ec4899',
];

export function buildDestinationWorld(scene, destination) {
  const theme = BIOME_THEMES[destination.biome] || BIOME_THEMES['river-canyon'];
  const hasWater = Boolean(theme.water);
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  scene.background = new THREE.Color(theme.skyBottom);
  scene.fog = new THREE.FogExp2(theme.fogColor, theme.fogDensity);
  worldGroup.add(createSkyDome(theme.skyTop, theme.skyBottom));

  // Glowing golden-hour sun/moon orb
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(8.5, 24, 16),
    new THREE.MeshBasicMaterial({ color: theme.sunColor, fog: false })
  );
  sunOrb.position.set(24, 30, -110);
  worldGroup.add(sunOrb);

  // Volumetric-style layered horizon clouds
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.28,
    fog: false,
  });
  const clouds = [];
  for (let i = 0; i < 8; i++) {
    const cluster = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(4.5 + j * 1.2, 12, 10),
        cloudMat
      );
      puff.scale.set(1.6, 0.55, 1.0);
      puff.position.set((j - 1) * 4.5, (j % 2) * 0.8, 0);
      cluster.add(puff);
    }
    cluster.position.set(-45 + i * 14, 24 + (i % 3) * 3, -95 + (i % 2) * 15);
    cloudGroup.add(cluster);
    clouds.push(cluster);
  }
  worldGroup.add(cloudGroup);

  // Cinema-grade Lighting: Hemisphere + Sun + Warm Golden-Hour Rim Light
  const hemi = new THREE.HemisphereLight(theme.ambientColor, theme.ground, 0.9);
  worldGroup.add(hemi);

  const sun = new THREE.DirectionalLight(theme.sunColor, theme.sunIntensity);
  sun.position.set(28, 42, -35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 170;
  sun.shadow.camera.left = -45;
  sun.shadow.camera.right = 45;
  sun.shadow.camera.top = 85;
  sun.shadow.camera.bottom = -85;
  worldGroup.add(sun);

  const rimLight = new THREE.DirectionalLight('#fbbf24', 0.55);
  rimLight.position.set(-28, 18, 40);
  worldGroup.add(rimLight);

  // Procedural PBR textures
  const cobbleTex = createCobbleTexture(4, 24);
  const cobbleBump = createCobbleBumpTexture(4, 24);
  const terrainTex = createTerrainTexture(theme.ground, 14, 32);
  const woodTex = createWoodTexture();

  // Sculpted Terrain (65 x 156 units) using getTerrainHeight
  const groundGeo = new THREE.PlaneGeometry(ROUTE_WIDTH, ROUTE_LENGTH, 36, 64);
  groundGeo.rotateX(-Math.PI / 2);
  const gPos = groundGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const gx = gPos.getX(i);
    const gz = gPos.getZ(i);
    gPos.setY(i, getTerrainHeight(gx, gz, hasWater));
  }
  groundGeo.computeVertexNormals();

  const ground = new THREE.Mesh(
    groundGeo,
    new THREE.MeshStandardMaterial({
      map: terrainTex,
      roughness: 0.9,
      metalness: 0.04,
    })
  );
  ground.receiveShadow = true;
  worldGroup.add(ground);

  const roadMat = new THREE.MeshStandardMaterial({
    map: cobbleTex,
    bumpMap: cobbleBump,
    bumpScale: 0.06,
    roughness: 0.82,
    metalness: 0.05,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: '#64748b',
    roughness: 0.88,
  });

  // Winding cobblestone route + streetlamps + benches + boulders
  for (let z = 68; z >= -68; z -= 3.0) {
    const x1 = getRouteX(z);
    const x2 = getRouteX(z - 3.0);
    const y1 = getTerrainHeight(x1, z, hasWater);
    const y2 = getTerrainHeight(x2, z - 3.0, hasWater);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, 3.0) + 0.35;

    const seg = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, len), roadMat);
    seg.position.set((x1 + x2) / 2, (y1 + y2) / 2 + 0.06, z - 1.5);
    seg.rotation.y = Math.atan2(-dx, 3.0);
    seg.rotation.x = Math.atan2(dy, 3.0);
    seg.receiveShadow = true;
    worldGroup.add(seg);

    if (Math.abs(z) % 12 < 1.5) {
      const lx = x1 + 3.4;
      addStreetLamp(worldGroup, lx, z, getTerrainHeight(lx, z, hasWater));
      const bx = x1 - 3.6;
      addBench(worldGroup, bx, z, getTerrainHeight(bx, z, hasWater), Math.PI / 2, woodTex);
    }
    if (Math.abs(z) % 18 < 1.5) {
      const rx = x1 + (z % 36 === 0 ? 6.5 : -6.5);
      addBoulderAndFlowers(worldGroup, rx, z, getTerrainHeight(rx, z, hasWater), 1.0);
    }
  }

  // Act 1: Bustling Arrival Promenade (z = +56) + Market Stalls + Welcome Arch
  const plazaX = getRouteX(56);
  const plazaY = getTerrainHeight(plazaX, 56, hasWater);
  const arrivalPlaza = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 9.0, 0.16, 32),
    roadMat
  );
  arrivalPlaza.position.set(plazaX, plazaY + 0.08, 56);
  arrivalPlaza.receiveShadow = true;
  worldGroup.add(arrivalPlaza);

  addMarketStall(worldGroup, plazaX - 6.8, 55, plazaY, 1.3, '#f59e0b', woodTex);
  addMarketStall(worldGroup, plazaX + 6.8, 54, plazaY, -1.3, '#fb7185', woodTex);

  const archMat = new THREE.MeshStandardMaterial({
    color: destination.accent || '#f59e0b',
    roughness: 0.55,
  });
  const archY = getTerrainHeight(plazaX, 48, hasWater);
  const pLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 5.2, 12), wallMat);
  pLeft.position.set(plazaX - 4.2, archY + 2.6, 48);
  const pRight = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 5.2, 12), wallMat);
  pRight.position.set(plazaX + 4.2, archY + 2.6, 48);
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.8, 0.9), archMat);
  archBeam.position.set(plazaX, archY + 5.2, 48);
  worldGroup.add(pLeft, pRight, archBeam);

  // Act 2: Scenic Overlook / Wooden Suspension Bridge (z = +16) + Prayer Flags
  const bridgeX = getRouteX(16);
  const bridgeY = getTerrainHeight(bridgeX, 16, hasWater);
  const bridgeDeck = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.35, 11),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78 })
  );
  bridgeDeck.position.set(bridgeX, bridgeY + 0.35, 16);
  bridgeDeck.castShadow = true;
  bridgeDeck.receiveShadow = true;
  worldGroup.add(bridgeDeck);
  for (const side of [-3.3, 3.3]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 1.0, 11),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 })
    );
    rail.position.set(bridgeX + side, bridgeY + 0.95, 16);
    worldGroup.add(rail);
  }
  const flagColors = ['#ef4444', '#f59e0b', '#10b981', '#38bdf8', '#f8fafc'];
  for (let f = 0; f < 7; f++) {
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.45, 0.06),
      new THREE.MeshStandardMaterial({ color: flagColors[f % flagColors.length], roughness: 0.7 })
    );
    flag.position.set(bridgeX - 3.0 + f * 1.0, bridgeY + 3.4 - Math.sin((f / 6) * Math.PI) * 0.4, 16);
    worldGroup.add(flag);
  }

  // Act 4: Grand Sunset Landmark Terrace (z = -62)
  const terraceX = getRouteX(-62);
  const terraceY = getTerrainHeight(terraceX, -62, hasWater);
  const terrace = new THREE.Mesh(
    new THREE.CylinderGeometry(9.5, 10.2, 0.45, 32),
    roadMat
  );
  terrace.position.set(terraceX, terraceY + 0.22, -62);
  terrace.receiveShadow = true;
  worldGroup.add(terrace);

  // Biome-specific rich scenery
  let waterNormalTex = null;
  const boats = [];

  if (hasWater) {
    waterNormalTex = createWaterNormalTexture();
    const waterGeo = new THREE.PlaneGeometry(24, ROUTE_LENGTH, 18, 48);
    const waterMat = new THREE.MeshStandardMaterial({
      color: theme.water,
      normalMap: waterNormalTex,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.14,
      metalness: 0.45,
      transparent: true,
      opacity: 0.9,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.set(-21, -0.08, 0);
    worldGroup.add(waterMesh);

    for (let step = 0; step < 3; step++) {
      const ghat = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.28, ROUTE_LENGTH * 0.78),
        wallMat
      );
      ghat.position.set(-9.5 + step * 1.4, -0.04 + step * 0.22, 0);
      ghat.receiveShadow = true;
      worldGroup.add(ghat);
    }

    boats.push(addWoodenBoat(worldGroup, -16, 22, woodTex));
    boats.push(addWoodenBoat(worldGroup, -18, -14, woodTex));
    boats.push(addWoodenBoat(worldGroup, -15, -46, woodTex));
  }

  // Layered 3D hills / snow-dusted peaks around the perimeter
  const isMountain = theme.kind === 'mountain';
  const peakMat = new THREE.MeshStandardMaterial({
    color: theme.snowy ? '#cbd5e1' : isMountain ? '#334155' : theme.path,
    roughness: 0.88,
    flatShading: true,
  });
  const peaks = [
    [-34, -76, 18, 28],
    [-12, -82, 20, 32],
    [14, -80, 22, 34],
    [34, -74, 18, 26],
    [34, -30, 14, 22],
    [34, 15, 14, 20],
    [34, 55, 13, 18],
  ];
  for (const [px, pz, r, h] of peaks) {
    const actualH = isMountain ? h : h * 0.6;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(r, actualH, 7), peakMat);
    peak.position.set(px, actualH / 2 - 0.5, pz);
    worldGroup.add(peak);
  }

  if (isMountain) {
    addHillCottage(worldGroup, 20, 38, getTerrainHeight(20, 38, hasWater), -0.6, woodTex);
    addHillCottage(worldGroup, -20, -10, getTerrainHeight(-20, -10, hasWater), 0.7, woodTex);
    addHillCottage(worldGroup, 21, -38, getTerrainHeight(21, -38, hasWater), -0.5, woodTex);
  } else if (theme.kind === 'heritage') {
    for (const [hx, hz] of [
      [18, 32],
      [19, -24],
    ]) {
      const hy = getTerrainHeight(hx, hz, hasWater);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(2.4, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
        archMat
      );
      dome.position.set(hx, hy + 3.2, hz);
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 3.2, 4.6),
        new THREE.MeshStandardMaterial({ color: '#fed7aa', roughness: 0.8 })
      );
      base.position.set(hx, hy + 1.6, hz);
      worldGroup.add(base, dome);
    }
  }

  // Multi-tier Deodar Pines flanking the route
  for (let z = 62; z >= -62; z -= 14) {
    const rx = getRouteX(z);
    if (!hasWater) {
      const lx = rx - 13;
      addDeodarPine(worldGroup, lx, z + 3, getTerrainHeight(lx, z + 3, hasWater), 1.0, Boolean(theme.snowy), woodTex);
    }
    const rtx = rx + 13;
    addDeodarPine(worldGroup, rtx, z - 2, getTerrainHeight(rtx, z - 2, hasWater), 1.15, Boolean(theme.snowy), woodTex);
  }

  // Distribute real Bucketlistt landmarks along the scenic route (z = +40 to -60)
  const rawLandmarks = destination.mapLandmarks || [];
  const landmarks = rawLandmarks.map((lm, idx) => {
    const t = rawLandmarks.length > 1 ? idx / (rawLandmarks.length - 1) : 0.5;
    const z = 40 - t * 100;
    const side = idx % 2 === 0 ? 4.4 : -4.4;
    const x = getRouteX(z) + side;
    const y = getTerrainHeight(x, z, hasWater);
    return {
      ...lm,
      number: idx + 1,
      x,
      y,
      z,
    };
  });

  const landmarkMeshes = new Map();
  const baseColor = new THREE.Color(destination.accent || '#f59e0b');
  for (const lm of landmarks) {
    const monument = createLandmarkMonument(lm, destination.accent || '#f59e0b', woodTex);
    worldGroup.add(monument.group);
    landmarkMeshes.set(lm.id, monument);
  }

  // 14 Diverse Lifelike Street/Trail NPCs (strolling, chatting in pairs, photo-taking)
  const npcs = [];
  for (let i = 0; i < 14; i++) {
    const isPhotoTaking = i % 5 === 0;
    const isChatting = i === 1 || i === 2;
    const zStart = isChatting ? 53 : 58 - (i / 14) * 116;
    const zEnd = zStart - (i % 2 === 0 ? 18 : -18);
    const xOffset = isChatting ? (i === 1 ? -2.2 : -1.0) : ((i % 3) - 1) * 1.8;

    const mesh = createHumanCharacter({
      color: NPC_COLORS[i % NPC_COLORS.length],
      isNpc: true,
      heightScale: 0.92 + (i % 4) * 0.05,
      variant: i,
    });
    const x = getRouteX(zStart) + xOffset;
    const y = getTerrainHeight(x, zStart, hasWater);
    mesh.position.set(x, y, zStart);
    if (isChatting) {
      mesh.rotation.y = i === 1 ? Math.PI / 2 : -Math.PI / 2;
    }
    worldGroup.add(mesh);

    npcs.push({
      mesh,
      x,
      z: zStart,
      zA: zStart,
      zB: Math.max(-64, Math.min(64, zEnd)),
      xOffset,
      forward: true,
      speed: isPhotoTaking || isChatting ? 0 : 1.7 + (i % 4) * 0.35,
      isPhotoTaking,
      isChatting,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // Prime weather particle cloud
  const particleCount = 340;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * ROUTE_WIDTH;
    positions[i * 3 + 1] = Math.random() * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * ROUTE_LENGTH;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const pType = destination.particleType || 'clouds';
  const pColor =
    pType === 'embers' || pType === 'sparks'
      ? '#fb923c'
      : pType === 'fireflies'
        ? '#fde047'
        : pType === 'rain'
          ? '#7dd3fc'
          : pType === 'leaves'
            ? '#4ade80'
            : '#f8fafc';

  const weatherPoints = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      color: pColor,
      size: pType === 'clouds' ? 0.65 : pType === 'rain' ? 0.24 : 0.32,
      transparent: true,
      opacity: pType === 'clouds' ? 0.42 : 0.82,
    })
  );
  worldGroup.add(weatherPoints);

  // Confetti burst pool (70%+ Group Spark)
  const confettiCount = 140;
  const confettiPos = new Float32Array(confettiCount * 3);
  const confettiVel = [];
  for (let i = 0; i < confettiCount; i++) {
    confettiPos[i * 3 + 1] = -50;
    confettiVel.push({ vx: 0, vy: 0, vz: 0, life: 0 });
  }
  const confettiGeo = new THREE.BufferGeometry();
  confettiGeo.setAttribute('position', new THREE.BufferAttribute(confettiPos, 3));
  const confettiPoints = new THREE.Points(
    confettiGeo,
    new THREE.PointsMaterial({
      color: '#fbbf24',
      size: 0.5,
      transparent: true,
      opacity: 0.95,
    })
  );
  worldGroup.add(confettiPoints);

  function triggerConfetti(originX, originZ) {
    const oy = getTerrainHeight(originX, originZ, hasWater);
    const arr = confettiGeo.attributes.position.array;
    for (let i = 0; i < confettiCount; i++) {
      arr[i * 3] = originX + (Math.random() - 0.5) * 2.5;
      arr[i * 3 + 1] = oy + 2.6 + Math.random() * 1.5;
      arr[i * 3 + 2] = originZ + (Math.random() - 0.5) * 2.5;
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 7;
      confettiVel[i] = {
        vx: Math.cos(angle) * speed,
        vy: 6.5 + Math.random() * 7,
        vz: Math.sin(angle) * speed,
        life: 2.6 + Math.random() * 1.0,
      };
    }
    confettiGeo.attributes.position.needsUpdate = true;
  }

  function updateEnvironment(dt, timeSec, nearId, completedSet, playerPos) {
    if (waterNormalTex) {
      waterNormalTex.offset.y = timeSec * 0.08;
      waterNormalTex.offset.x = Math.sin(timeSec * 0.25) * 0.04;
    }
    for (let i = 0; i < boats.length; i++) {
      const b = boats[i];
      b.position.y = 0.08 + Math.sin(timeSec * 1.8 + i) * 0.06;
      b.rotation.z = Math.sin(timeSec * 1.4 + i) * 0.04;
    }
    for (let i = 0; i < clouds.length; i++) {
      clouds[i].position.x += dt * 0.45;
      if (clouds[i].position.x > 65) clouds[i].position.x = -65;
    }

    for (let i = 0; i < npcs.length; i++) {
      const npc = npcs[i];
      if (npc.isPhotoTaking || npc.isChatting) {
        animateHumanCharacter(npc.mesh, {
          speed: 0,
          timeSec,
          phase: npc.phase,
          isPhotoTaking: npc.isPhotoTaking,
        });
        continue;
      }

      const targetZ = npc.forward ? npc.zB : npc.zA;
      const targetX = getRouteX(targetZ) + npc.xOffset;
      let dx = targetX - npc.x;
      let dz = targetZ - npc.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 1.0) {
        npc.forward = !npc.forward;
        continue;
      }

      dx /= dist;
      dz /= dist;

      let paused = false;
      if (playerPos) {
        const pdx = npc.x - playerPos.x;
        const pdz = npc.z - playerPos.z;
        const pDist = Math.hypot(pdx, pdz);
        if (pDist < 1.7) {
          paused = true;
        } else if (pDist < 3.2) {
          dx += (pdx / pDist) * 0.9;
          dz += (pdz / pDist) * 0.9;
        }
      }

      const norm = Math.hypot(dx, dz) || 1;
      dx /= norm;
      dz /= norm;

      if (!paused) {
        npc.x = Math.max(-ROUTE_HALF_W, Math.min(ROUTE_HALF_W, npc.x + dx * npc.speed * dt));
        npc.z = Math.max(-ROUTE_HALF_L, Math.min(ROUTE_HALF_L, npc.z + dz * npc.speed * dt));
        const ny = getTerrainHeight(npc.x, npc.z, hasWater);
        npc.mesh.position.set(npc.x, ny, npc.z);
        npc.mesh.rotation.y = Math.atan2(dx, dz);
        animateHumanCharacter(npc.mesh, {
          speed: npc.speed,
          timeSec,
          phase: npc.phase,
        });
      } else {
        animateHumanCharacter(npc.mesh, {
          speed: 0,
          timeSec,
          phase: npc.phase,
        });
      }
    }

    for (const [id, entry] of landmarkMeshes.entries()) {
      const isNear = nearId === id;
      const isDone = completedSet.has(id);
      const targetColor = isDone ? new THREE.Color('#34d399') : baseColor;
      entry.ring.material.color.copy(targetColor);
      const scale = isNear ? 1.14 + Math.sin(timeSec * 5) * 0.08 : 1;
      entry.ring.scale.set(scale, scale, 1);

      entry.badge.position.y = 5.4 + Math.sin(timeSec * 2.4 + entry.data.number) * 0.16;
      const bScale = isNear ? 1.48 : 1.25;
      entry.badge.scale.set(bScale, bScale, 1);

      for (let p = 0; p < entry.animatedParts.length; p++) {
        const part = entry.animatedParts[p];
        part.rotation.z = Math.sin(timeSec * 3 + p) * 0.08;
      }
    }

    const wArr = particleGeo.attributes.position.array;
    const rising = pType === 'embers' || pType === 'sparks' || pType === 'fireflies';
    const fallSpeed = pType === 'rain' ? 14 : pType === 'clouds' ? 0.6 : 2.2;
    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3;
      if (rising) {
        wArr[ix + 1] += dt * 1.4;
        wArr[ix] += Math.sin(timeSec + i) * dt * 0.4;
        if (wArr[ix + 1] > 20) wArr[ix + 1] = 0.2;
      } else {
        wArr[ix + 1] -= dt * fallSpeed;
        wArr[ix] += dt * (pType === 'clouds' ? 1.5 : 0.4);
        if (wArr[ix + 1] < 0) wArr[ix + 1] = 20;
        if (wArr[ix] > ROUTE_WIDTH / 2) wArr[ix] = -ROUTE_WIDTH / 2;
      }
    }
    particleGeo.attributes.position.needsUpdate = true;

    const cArr = confettiGeo.attributes.position.array;
    let confettiDirty = false;
    for (let i = 0; i < confettiCount; i++) {
      const v = confettiVel[i];
      if (v.life <= 0) continue;
      confettiDirty = true;
      v.life -= dt;
      v.vy -= 12 * dt;
      cArr[i * 3] += v.vx * dt;
      cArr[i * 3 + 1] += v.vy * dt;
      cArr[i * 3 + 2] += v.vz * dt;
      if (v.life <= 0) cArr[i * 3 + 1] = -50;
    }
    if (confettiDirty) {
      confettiGeo.attributes.position.needsUpdate = true;
    }
  }

  return {
    landmarks,
    hasWater,
    spawnPoint: { x: plazaX, z: 56 },
    triggerConfetti,
    updateEnvironment,
    dispose: () => {
      scene.remove(worldGroup);
    },
  };
}
