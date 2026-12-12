import * as THREE from 'three';

function makeCanvas(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') };
}

export function createCobbleTexture(repeatX = 12, repeatY = 30) {
  const { canvas, ctx } = makeCanvas(256);
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 6;
  const cellH = 256 / rows;
  const cellW = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cellW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 95 + ((r * 17 + c * 29) % 38);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
      ctx.beginPath();
      ctx.roundRect(
        c * cellW + offset + 3,
        r * cellH + 3,
        cellW - 6,
        cellH - 6,
        6
      );
      ctx.fill();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function createCobbleBumpTexture(repeatX = 12, repeatY = 30) {
  const { canvas, ctx } = makeCanvas(256);
  ctx.fillStyle = '#222222';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 6;
  const cellH = 256 / rows;
  const cellW = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cellW * 0.5);
    for (let c = -1; c <= cols; c++) {
      ctx.fillStyle = '#d4d4d4';
      ctx.beginPath();
      ctx.roundRect(
        c * cellW + offset + 3,
        r * cellH + 3,
        cellW - 6,
        cellH - 6,
        6
      );
      ctx.fill();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  return map;
}

export function createTerrainTexture(baseHex = '#2d4a3e', repeatX = 14, repeatY = 28) {
  const { canvas, ctx } = makeCanvas(256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const r = 3 + (i % 9);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.065)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function createWoodTexture(baseHex = '#7c4a2d') {
  const { canvas, ctx } = makeCanvas(128);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  for (let y = 0; y < 128; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(0, y, 128, 2);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function createWaterNormalTexture() {
  const { canvas, ctx } = makeCanvas(256);
  ctx.fillStyle = 'rgb(128, 128, 255)';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const nx = Math.sin(x * 0.08 + y * 0.04) * 28 + 128;
      const ny = Math.cos(y * 0.09 - x * 0.03) * 28 + 128;
      ctx.fillStyle = `rgb(${Math.round(nx)}, ${Math.round(ny)}, 255)`;
      ctx.fillRect(x, y, 4, 4);
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 3);
  return map;
}

export function createContactShadowTexture() {
  const { canvas, ctx } = makeCanvas(128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const map = new THREE.CanvasTexture(canvas);
  return map;
}
