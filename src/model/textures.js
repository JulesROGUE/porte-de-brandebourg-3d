// Textures générées en code (CanvasTexture) : aucun fichier image n'est chargé.
import * as THREE from 'three';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function finish(c, { repeat = false, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// Petite figure en bas-relief : ombre portée décalée puis forme éclairée.
function figure(ctx, x, y, s, r, light, shade) {
  const draw = (dx, dy, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x + dx, y - s * 0.86 + dy, s * 0.1, 0, Math.PI * 2); // tête
    ctx.fill();
    ctx.beginPath();
    const lean = (r() - 0.5) * s * 0.25;
    ctx.moveTo(x - s * 0.13 + dx, y - s * 0.74 + dy);
    ctx.lineTo(x + s * 0.13 + dx, y - s * 0.74 + dy);
    ctx.lineTo(x + s * 0.2 + lean + dx, y - s * 0.3 + dy);
    ctx.lineTo(x + s * 0.24 + lean + dx, y + dy);
    ctx.lineTo(x + s * 0.06 + lean + dx, y + dy);
    ctx.lineTo(x + lean * 0.3 + dx, y - s * 0.28 + dy);
    ctx.lineTo(x - s * 0.06 + lean + dx, y + dy);
    ctx.lineTo(x - s * 0.24 + lean + dx, y + dy);
    ctx.lineTo(x - s * 0.18 + lean + dx, y - s * 0.3 + dy);
    ctx.closePath();
    ctx.fill();
    // bras levé ou tendu
    ctx.lineWidth = s * 0.06;
    ctx.strokeStyle = col;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.1 + dx, y - s * 0.68 + dy);
    ctx.lineTo(x + s * (0.25 + r() * 0.15) + dx, y - s * (0.6 + r() * 0.35) + dy);
    ctx.stroke();
  };
  draw(s * 0.04, s * 0.04, shade);
  draw(0, 0, light);
}

function horseShape(ctx, x, y, s, light, shade, flip = 1) {
  const draw = (dx, dy, col) => {
    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.scale(flip, 1);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.5, s * 0.36, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.22, -s * 0.58);
    ctx.lineTo(s * 0.42, -s * 0.92);
    ctx.lineTo(s * 0.55, -s * 0.86);
    ctx.lineTo(s * 0.36, -s * 0.5);
    ctx.fill();
    ctx.lineWidth = s * 0.07;
    ctx.strokeStyle = col;
    for (const lx of [-0.26, -0.16, 0.18, 0.28]) {
      ctx.beginPath();
      ctx.moveTo(s * lx, -s * 0.45);
      ctx.lineTo(s * (lx + (lx > 0 ? 0.08 : -0.04)), 0);
      ctx.stroke();
    }
    ctx.restore();
  };
  draw(s * 0.04, s * 0.04, shade);
  draw(0, 0, light);
}

const STONE = '#d8ccb2';

function reliefBase(ctx, w, h, frame = true) {
  ctx.fillStyle = '#d2c5a8';
  ctx.fillRect(0, 0, w, h);
  if (frame) {
    ctx.strokeStyle = '#b3a483';
    ctx.lineWidth = Math.max(4, w * 0.03);
    ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
  }
}

// Métope : combat de centaure stylisé (thème de la frise d'après Wikipédia).
export function metopeTexture() {
  const [c, ctx] = canvas(256, 256);
  reliefBase(ctx, 256, 256);
  const r = rng(7);
  horseShape(ctx, 150, 220, 150, '#ece2cb', '#9e8f70', -1);
  figure(ctx, 92, 222, 150, r, '#ece2cb', '#9e8f70');
  figure(ctx, 112, 140, 70, r, '#ece2cb', '#9e8f70');
  return finish(c);
}

// Relief de l'attique (face est) : cortège allégorique stylisé.
export function atticReliefTexture() {
  const [c, ctx] = canvas(1024, 200);
  reliefBase(ctx, 1024, 200);
  const r = rng(21);
  for (let i = 0; i < 22; i++) {
    const x = 50 + i * 42 + (r() - 0.5) * 10;
    if (i === 10) {
      // char au centre
      ctx.strokeStyle = '#9e8f70';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(x + 14, 160, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ece2cb';
      ctx.beginPath();
      ctx.arc(x + 10, 156, 24, 0, Math.PI * 2);
      ctx.stroke();
      continue;
    }
    if (i === 8 || i === 12) {
      horseShape(ctx, x, 182, 120, '#ece2cb', '#9e8f70', i === 8 ? 1 : -1);
      continue;
    }
    figure(ctx, x, 184, 150 + r() * 10, r, '#ece2cb', '#9e8f70');
  }
  return finish(c);
}

// Relief rectangulaire des passages (travaux d'Hercule, stylisés).
export function panelTexture() {
  const [c, ctx] = canvas(256, 192);
  reliefBase(ctx, 256, 192);
  const r = rng(33);
  figure(ctx, 70, 176, 140, r, '#ece2cb', '#9e8f70');
  figure(ctx, 140, 176, 150, r, '#ece2cb', '#9e8f70');
  horseShape(ctx, 205, 176, 90, '#ece2cb', '#9e8f70', -1);
  return finish(c);
}

// Médaillon rond (passages et frontons des pavillons).
export function medallionTexture() {
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = STONE;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#c9bb9c';
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8987a';
  ctx.lineWidth = 12;
  ctx.stroke();
  const r = rng(5);
  figure(ctx, 128, 210, 160, r, '#ece2cb', '#9e8f70');
  return finish(c);
}

// Murs enduits des passages : joints horizontaux et panneaux en bas.
export function wallTexture() {
  const [c, ctx] = canvas(512, 820);
  ctx.fillStyle = '#e6dcc4';
  ctx.fillRect(0, 0, 512, 820);
  const r = rng(11);
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = `rgba(150,130,100,${r() * 0.05})`;
    ctx.fillRect(r() * 512, r() * 820, 6 + r() * 20, 2 + r() * 6);
  }
  ctx.strokeStyle = 'rgba(140,120,90,0.35)';
  ctx.lineWidth = 2;
  for (let y = 820; y > 0; y -= 33) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  // panneaux en table saillante en bas
  ctx.strokeStyle = 'rgba(130,110,80,0.5)';
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 620, 170, 170);
  ctx.strokeRect(282, 620, 170, 170);
  return finish(c);
}

// Façades des immeubles de la place : grille de fenêtres (jour) et fenêtres allumées (nuit).
export function facadeTextures() {
  const W = 256;
  const H = 256;
  const [c, ctx] = canvas(W, H);
  const [e, ectx] = canvas(W, H);
  ctx.fillStyle = '#ebe5d8';
  ctx.fillRect(0, 0, W, H);
  ectx.fillStyle = '#000';
  ectx.fillRect(0, 0, W, H);
  const r = rng(99);
  // 4 travées × 4 étages par tuile (tuile = 14 m × 14 m environ)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x = 14 + col * 64;
      const y = 12 + row * 64;
      ctx.fillStyle = '#d5ccba';
      ctx.fillRect(x - 4, y - 4, 44, 50);
      ctx.fillStyle = '#5b6470';
      ctx.fillRect(x, y, 36, 42);
      ctx.fillStyle = '#8b97a3';
      ctx.fillRect(x + 3, y + 3, 14, 17);
      ctx.fillRect(x + 19, y + 3, 14, 17);
      if (r() < 0.55) {
        ectx.fillStyle = r() < 0.5 ? '#ffcf85' : '#ffe2a8';
        ectx.fillRect(x + 2, y + 2, 32, 38);
      }
    }
  }
  return { map: finish(c, { repeat: true }), emissive: finish(e, { repeat: true }) };
}

// Pavés de la place.
export function cobbleTexture() {
  const [c, ctx] = canvas(512, 512);
  ctx.fillStyle = '#9c968b';
  ctx.fillRect(0, 0, 512, 512);
  const r = rng(3);
  const n = 32;
  const s = 512 / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = 150 + Math.floor(r() * 40);
      ctx.fillStyle = `rgb(${v + 12},${v + 6},${v - 4})`;
      const off = y % 2 ? s / 2 : 0;
      ctx.fillRect(x * s + off + 1, y * s + 1, s - 2, s - 2);
    }
  }
  return finish(c, { repeat: true });
}

export function grassTexture() {
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = '#6c9a45';
  ctx.fillRect(0, 0, 256, 256);
  const r = rng(17);
  for (let i = 0; i < 2600; i++) {
    const g = 120 + Math.floor(r() * 60);
    ctx.fillStyle = `rgba(${g - 50},${g},${g - 80},0.5)`;
    ctx.fillRect(r() * 256, r() * 256, 2, 3);
  }
  return finish(c, { repeat: true });
}

export function asphaltTexture() {
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = '#5d5f63';
  ctx.fillRect(0, 0, 256, 256);
  const r = rng(29);
  for (let i = 0; i < 3000; i++) {
    const g = 70 + Math.floor(r() * 50);
    ctx.fillStyle = `rgba(${g},${g},${g + 4},0.6)`;
    ctx.fillRect(r() * 256, r() * 256, 2, 2);
  }
  return finish(c, { repeat: true });
}
