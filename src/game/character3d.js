import * as THREE from 'three';
import { createContactShadowTexture } from './textures3d.js';

let sharedShadowTex = null;
function getShadowTexture() {
  if (!sharedShadowTex) {
    sharedShadowTex = createContactShadowTexture();
  }
  return sharedShadowTex;
}

function createNameSprite(label, isLocal) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.font = '600 22px Outfit, system-ui, sans-serif';
  const tw = Math.min(220, ctx.measureText(label).width);
  const pillW = tw + 26;
  const x = (256 - pillW) / 2;

  ctx.fillStyle = isLocal ? 'rgba(245, 158, 11, 0.94)' : 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect(x, 14, pillW, 36, 18);
  ctx.fill();

  ctx.fillStyle = isLocal ? '#0f172a' : '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.slice(0, 18), 128, 32);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.9, 0.72, 1);
  sprite.position.set(0, 2.55, 0);
  return sprite;
}

const SKIN_TONES = ['#f5cfa0', '#e2b07e', '#c68b59', '#fde2c4'];
const TROUSER_TONES = ['#1e293b', '#334155', '#3f3f46', '#1e3a5f', '#44403c'];
const HAIR_TONES = ['#1c1917', '#3b2417', '#573b26', '#0f172a'];

export function createHumanCharacter({
  name = '',
  color = '#f59e0b',
  isLocal = false,
  isNpc = false,
  heightScale = 1,
  variant = 0,
}) {
  const root = new THREE.Group();
  root.scale.setScalar(heightScale);

  // Soft contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 1.3),
    new THREE.MeshBasicMaterial({
      map: getShadowTexture(),
      transparent: true,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const rig = new THREE.Group();
  root.add(rig);

  const outfitMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: 0.55,
    metalness: 0.05,
  });
  const trouserMat = new THREE.MeshStandardMaterial({
    color: TROUSER_TONES[variant % TROUSER_TONES.length],
    roughness: 0.78,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: SKIN_TONES[variant % SKIN_TONES.length],
    roughness: 0.62,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.6,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: HAIR_TONES[variant % HAIR_TONES.length],
    roughness: 0.75,
  });

  // Pelvis / Hips
  const pelvis = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.2, 0.12, 6, 12),
    trouserMat
  );
  pelvis.rotation.z = Math.PI / 2;
  pelvis.position.y = 0.84;
  rig.add(pelvis);

  // Sculpted Torso (jacket/kurta/hoodie)
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.21, 0.58, 14),
    outfitMat
  );
  torso.position.y = 1.15;
  torso.castShadow = true;
  rig.add(torso);

  // Collar / Scarf accent
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.045, 8, 16),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 })
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.44;
  rig.add(collar);

  // Explorer backpack (for players & some NPCs)
  if (!isNpc || variant % 3 === 0) {
    const packMat = new THREE.MeshStandardMaterial({
      color: isLocal ? '#334155' : '#475569',
      roughness: 0.7,
    });
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.4, 0.16),
      packMat
    );
    pack.position.set(0, 1.16, -0.22);
    pack.castShadow = true;
    rig.add(pack);
  }

  // Head group (supports directional head-look)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.5, 0);
  rig.add(headPivot);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.08, 0.12, 10),
    skinMat
  );
  neck.position.y = 0.02;
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), skinMat);
  head.position.y = 0.2;
  head.castShadow = true;
  headPivot.add(head);

  // Subtle eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
  leftEye.position.set(-0.07, 0.22, 0.185);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
  rightEye.position.set(0.07, 0.22, 0.185);
  headPivot.add(leftEye, rightEye);

  // Sculpted hair / explorer cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.222, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hair.position.y = 0.22;
  hair.rotation.x = -0.18;
  headPivot.add(hair);

  if (isLocal) {
    const capBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.04, 16, 1, false, -Math.PI * 0.4, Math.PI * 0.8),
      outfitMat
    );
    capBrim.position.set(0, 0.28, 0.06);
    headPivot.add(capBrim);
  }

  // Articulated Arms (Shoulder -> Upper Arm -> Elbow -> Forearm + Hand)
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.29, 1.38, 0);
    rig.add(shoulder);

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.068, 0.22, 5, 10),
      outfitMat
    );
    upper.position.y = -0.14;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.28, 0);
    shoulder.add(elbow);

    const lower = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.056, 0.2, 5, 10),
      skinMat
    );
    lower.position.y = -0.12;
    elbow.add(lower);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), skinMat);
    hand.position.y = -0.24;
    elbow.add(hand);

    return { shoulder, elbow };
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Articulated Legs (Hip -> Thigh -> Knee -> Shin + Shoe)
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.13, 0.82, 0);
    rig.add(hip);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.088, 0.26, 5, 10),
      trouserMat
    );
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.36, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.074, 0.26, 5, 10),
      trouserMat
    );
    shin.position.y = -0.18;
    shin.castShadow = true;
    knee.add(shin);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.1, 0.26),
      shoeMat
    );
    shoe.position.set(0, -0.38, 0.04);
    shoe.castShadow = true;
    knee.add(shoe);

    return { hip, knee };
  }

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  if (name) {
    const label = isLocal ? `${name} (You)` : name;
    root.add(createNameSprite(label, isLocal));
  }

  root.userData = {
    rig,
    headPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
  };
  return root;
}

export function animateHumanCharacter(
  mesh,
  { speed = 0, timeSec = 0, phase = 0, isPhotoTaking = false, verticalVel = 0, isGrounded = true }
) {
  const { rig, headPivot, leftArm, rightArm, leftLeg, rightLeg } = mesh.userData;
  if (!rig) return;

  // Subtle squash-and-stretch when jumping / landing
  if (!isGrounded) {
    const stretch = 1 + Math.min(0.12, Math.abs(verticalVel) * 0.012);
    rig.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
  } else {
    rig.scale.x += (1 - rig.scale.x) * 0.25;
    rig.scale.y += (1 - rig.scale.y) * 0.25;
    rig.scale.z += (1 - rig.scale.z) * 0.25;
  }

  if (!isGrounded) {
    leftLeg.hip.rotation.x = 0.25;
    leftLeg.knee.rotation.x = 0.45;
    rightLeg.hip.rotation.x = -0.25;
    rightLeg.knee.rotation.x = 0.35;
    leftArm.shoulder.rotation.x = -0.5;
    rightArm.shoulder.rotation.x = -0.5;
    rig.position.y = 0;
    return;
  }

  if (speed > 0.35) {
    const strideFreq = Math.min(13, 6 + speed * 0.65);
    const t = timeSec * strideFreq + phase;
    const swing = Math.sin(t) * 0.58;
    const kneeL = Math.max(0, -Math.sin(t - 0.5)) * 0.65;
    const kneeR = Math.max(0, Math.sin(t - 0.5)) * 0.65;

    leftLeg.hip.rotation.x = swing;
    leftLeg.knee.rotation.x = kneeL;
    rightLeg.hip.rotation.x = -swing;
    rightLeg.knee.rotation.x = kneeR;

    leftArm.shoulder.rotation.x = -swing * 0.72;
    leftArm.elbow.rotation.x = -0.35;
    rightArm.shoulder.rotation.x = swing * 0.72;
    rightArm.elbow.rotation.x = -0.35;

    rig.position.y = Math.abs(Math.sin(t)) * 0.07;
    rig.rotation.x = Math.min(0.12, speed * 0.01); // subtle forward lean
    rig.rotation.z = Math.sin(t) * 0.03; // natural torso sway
    headPivot.rotation.y = Math.sin(timeSec * 0.8 + phase) * 0.08;
  } else if (isPhotoTaking) {
    // Strolling tourist / photo-taking idle pose
    leftLeg.hip.rotation.x = 0;
    leftLeg.knee.rotation.x = 0;
    rightLeg.hip.rotation.x = 0;
    rightLeg.knee.rotation.x = 0;
    leftArm.shoulder.rotation.x = -1.1;
    leftArm.elbow.rotation.x = -0.8;
    rightArm.shoulder.rotation.x = -1.1;
    rightArm.elbow.rotation.x = -0.8;
    rig.position.y = Math.sin(timeSec * 2 + phase) * 0.02;
    rig.rotation.x = 0;
    rig.rotation.z = 0;
    headPivot.rotation.y = Math.sin(timeSec * 0.9 + phase) * 0.25;
  } else {
    // Natural weight-shifting idle breathing
    leftLeg.hip.rotation.x = 0;
    leftLeg.knee.rotation.x = 0;
    rightLeg.hip.rotation.x = 0;
    rightLeg.knee.rotation.x = 0;
    leftArm.shoulder.rotation.x = Math.sin(timeSec * 1.8 + phase) * 0.04;
    leftArm.elbow.rotation.x = -0.15;
    rightArm.shoulder.rotation.x = -Math.sin(timeSec * 1.8 + phase) * 0.04;
    rightArm.elbow.rotation.x = -0.15;
    rig.position.y = Math.sin(timeSec * 2.2 + phase) * 0.025;
    rig.rotation.x = 0;
    rig.rotation.z = Math.sin(timeSec * 1.1 + phase) * 0.018;
    headPivot.rotation.y = Math.sin(timeSec * 0.7 + phase) * 0.16;
  }
}
