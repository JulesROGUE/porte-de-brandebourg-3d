// Corps central de la porte : 2 × 6 colonnes doriques, murs des 5 passages, entablement
// dorique (architrave, frise de triglyphes et de métopes, corniche à mutules), attique à
// gradins et bloc central portant le relief est et le quadrige.
import * as THREE from 'three';
import { GATE, WALL_X, FRIEZE, SOURCE } from './dimensions.js';
import { boxFromBounds, merge, mesh, instanced, matrix } from './geo.js';
import { columnsMesh } from './columns.js';

export function buildGate(mat) {
  const group = new THREE.Group();
  group.name = 'porte';
  const stone = [];
  const zc = GATE.columnZ;
  const hw = GATE.halfWidth;

  // Dés sous les colonnes
  for (const x of WALL_X) {
    for (const z of [-zc, zc]) stone.push(boxFromBounds(x - 1.05, x + 1.05, 0, GATE.plinth, z - 1.05, z + 1.05));
  }

  // Colonnes (instanciées)
  const cols = [];
  for (const x of WALL_X) for (const z of [-zc, zc]) cols.push({ x, y: GATE.plinth, z, scale: 1 });
  group.add(columnsMesh(cols, mat.stone));

  // Murs entre colonnes avant et arrière (enduit), murs d'extrémité plus épais
  const walls = [];
  WALL_X.forEach((x, i) => {
    const half = GATE.wall / 2;
    let x0 = x - half;
    let x1 = x + half;
    if (i === 0) x0 = -hw;
    if (i === WALL_X.length - 1) x1 = hw;
    walls.push(boxFromBounds(x0, x1, 0, GATE.columnTop, -zc, zc));
  });
  group.add(mesh(merge(walls), mat.plaster));

  // Reliefs des passages : un panneau rectangulaire et un médaillon sur chaque face de mur
  const panels = [];
  const medals = [];
  WALL_X.forEach((x, i) => {
    const faces = [];
    if (i > 0) faces.push(-1); // face tournée vers -x
    if (i < WALL_X.length - 1) faces.push(1);
    for (const s of faces) {
      const fx = x + s * (GATE.wall / 2 + 0.03);
      const ry = s > 0 ? Math.PI / 2 : -Math.PI / 2;
      panels.push(matrix(fx, 6.6, 0, { ry, sx: 3.0, sy: 2.25 }));
      medals.push(matrix(fx, 9.7, 0, { ry }));
    }
  });
  const panelGeo = new THREE.PlaneGeometry(1, 1);
  group.add(instanced(panelGeo, mat.panel, panels, { cast: false }));

  // Entablement
  const ft = GATE.faceZ;
  stone.push(boxFromBounds(-hw, hw, GATE.columnTop, GATE.architraveTop, -ft, ft)); // architrave
  stone.push(boxFromBounds(-hw - 0.06, hw + 0.06, GATE.architraveTop, GATE.taeniaTop, -ft - 0.08, ft + 0.08)); // taenia
  stone.push(boxFromBounds(-hw + 0.05, hw - 0.05, GATE.taeniaTop, GATE.friezeTop, -ft + 0.1, ft - 0.1)); // fond de frise

  // Triglyphes (3 bandes verticales) et métopes, sur les deux grandes faces et les côtés
  const tri = FRIEZE.triglyph;
  const met = FRIEZE.metope;
  const fh = GATE.friezeTop - GATE.taeniaTop;
  const fy = (GATE.taeniaTop + GATE.friezeTop) / 2;
  const metopes = [];
  const triglyphs = [];
  for (let k = 0; k < 17; k++) {
    const x = -hw + met / 2 + tri / 2 + k * FRIEZE.unit;
    triglyphs.push({ x, face: 1 }, { x, face: -1 });
    if (k < 16) {
      const mx = x + tri / 2 + met / 2;
      metopes.push(matrix(mx, fy, ft - 0.08, { sx: met * 0.96, sy: fh * 0.92 }));
      metopes.push(matrix(mx, fy, -ft + 0.08, { sx: met * 0.96, sy: fh * 0.92, ry: Math.PI }));
    }
  }
  const tg = (cx, cz, alongX, outward) => {
    // trois glyphes en saillie
    const parts = [];
    for (let b = 0; b < 3; b++) {
      const off = (b - 1) * tri * 0.34;
      const w = tri * 0.24;
      if (alongX) parts.push(boxFromBounds(cx + off - w / 2, cx + off + w / 2, GATE.taeniaTop, GATE.friezeTop - 0.06, cz, cz + outward * 0.14));
      else parts.push(boxFromBounds(cx, cx + outward * 0.14, GATE.taeniaTop, GATE.friezeTop - 0.06, cz + off - w / 2, cz + off + w / 2));
    }
    // bandeau du chapiteau du triglyphe
    if (alongX) parts.push(boxFromBounds(cx - tri / 2, cx + tri / 2, GATE.friezeTop - 0.14, GATE.friezeTop, cz, cz + outward * 0.16));
    else parts.push(boxFromBounds(cx, cx + outward * 0.16, GATE.friezeTop - 0.14, GATE.friezeTop, cz - tri / 2, cz + tri / 2));
    // gouttes sous la taenia
    if (alongX) parts.push(boxFromBounds(cx - tri / 2, cx + tri / 2, GATE.architraveTop - 0.16, GATE.architraveTop - 0.04, cz, cz + outward * 0.08));
    return parts;
  };
  for (const t of triglyphs) stone.push(...tg(t.x, t.face * (ft - 0.1), true, t.face));
  // petits côtés : 5 métopes entre 6 triglyphes
  const sideZ = [];
  const sideUnit = ((ft - 0.1) * 2) / 6;
  const sideMet = sideUnit - tri;
  for (let k = 0; k < 6; k++) sideZ.push(-(ft - 0.1) + sideMet / 2 + tri / 2 + k * sideUnit);
  for (const s of [-1, 1]) {
    const fx = s * (hw - 0.05);
    sideZ.forEach((z, k) => {
      stone.push(...tg(fx, z, false, s));
      if (k < 5) metopes.push(matrix(fx + s * 0.02, fy, z + sideUnit / 2, { sx: sideMet * 0.96, sy: fh * 0.92, ry: (s * Math.PI) / 2 }));
    });
  }
  group.add(instanced(new THREE.PlaneGeometry(1, 1), mat.metope, metopes, { cast: false }));

  // Corniche (geison) avec mutules en sous-face
  const cz = GATE.corniceZ;
  const ch = GATE.friezeTop;
  stone.push(boxFromBounds(-hw - 0.35, hw + 0.35, ch + 0.22, GATE.corniceTop - 0.12, -cz, cz));
  stone.push(boxFromBounds(-hw - 0.42, hw + 0.42, GATE.corniceTop - 0.12, GATE.corniceTop, -cz - 0.07, cz + 0.07));
  stone.push(boxFromBounds(-hw - 0.1, hw + 0.1, ch, ch + 0.22, -ft - 0.12, ft + 0.12));
  for (let k = 0; k < 33; k++) {
    const x = -hw + met / 2 + tri / 2 + (k * FRIEZE.unit) / 2;
    for (const s of [-1, 1]) stone.push(boxFromBounds(x - 0.3, x + 0.3, ch + 0.12, ch + 0.22, s * (ft + 0.1), s * (cz - 0.05)));
  }

  // Attique : gradins sur les faces est et ouest, couronnement, puis bloc central
  const bw = GATE.centerBlockHalfWidth;
  const endW = 3.6; // dés pleins aux extrémités de l'attique (vue de face)
  for (const side of [-1, 1]) {
    const lo = (a, b) => Math.min(side * a, side * b);
    const hi = (a, b) => Math.max(side * a, side * b);
    const xIn = bw;
    const xOut = hw - endW;
    for (let i = 0; i < GATE.atticSteps; i++) {
      const y0 = GATE.corniceTop + i * GATE.atticStepH;
      const zz = 5.0 - i * GATE.atticStepRecess;
      stone.push(boxFromBounds(lo(xIn, xOut), hi(xIn, xOut), y0, y0 + GATE.atticStepH, -zz, zz));
    }
    const zTop = 5.0 - GATE.atticSteps * GATE.atticStepRecess + 0.2;
    const y0 = GATE.corniceTop + GATE.atticSteps * GATE.atticStepH;
    stone.push(boxFromBounds(lo(xIn, xOut), hi(xIn, xOut), y0, GATE.atticSideTop, -zTop, zTop));
    // dés d'extrémité pleins, au nu de la façade, avec leur couronnement
    stone.push(boxFromBounds(lo(xOut, hw + 0.1), hi(xOut, hw + 0.1), GATE.corniceTop, GATE.atticSideTop - 0.35, -5.0, 5.0));
    stone.push(boxFromBounds(lo(xOut - 0.15, hw + 0.25), hi(xOut - 0.15, hw + 0.25), GATE.atticSideTop - 0.35, GATE.atticSideTop, -5.15, 5.15));
    stone.push(boxFromBounds(lo(xIn, xOut), hi(xIn, xOut), GATE.atticSideTop - 0.2, GATE.atticSideTop, -zTop - 0.15, zTop + 0.15));
  }
  // bloc central
  const bt = GATE.centerBlockTop;
  stone.push(boxFromBounds(-bw, bw, GATE.corniceTop, bt - 0.75, -ft - 0.05, ft + 0.05));
  stone.push(boxFromBounds(-bw - 0.1, bw + 0.1, bt - 0.75, bt - 0.55, -ft - 0.12, ft + 0.12));
  stone.push(boxFromBounds(-bw + 0.05, bw - 0.05, bt - 0.55, bt - 0.3, -ft - 0.05, ft + 0.05));
  stone.push(boxFromBounds(-bw - 0.3, bw + 0.3, bt - 0.3, bt, -ft - 0.35, ft + 0.35));
  for (let k = 0; k < 15; k++) {
    const x = -bw + 0.3 + k * ((2 * bw - 0.6) / 14);
    for (const s of [-1, 1]) stone.push(boxFromBounds(x - 0.14, x + 0.14, bt - 0.55, bt - 0.3, s * (ft + 0.05), s * (ft + 0.28)));
  }
  // relief allégorique (face est uniquement, d'après Wikipédia)
  const atticRelief = new THREE.Mesh(new THREE.PlaneGeometry(2 * bw - 1.0, 1.55), mat.attic);
  atticRelief.position.set(0, GATE.corniceTop + 1.3, ft + 0.07);
  group.add(atticRelief);
  // face ouest : simple table saillante
  stone.push(boxFromBounds(-bw + 0.5, bw - 0.5, GATE.corniceTop + 0.5, GATE.corniceTop + 2.1, -ft - 0.12, -ft));

  // Niches extérieures (Mars et Minerve) sur les murs d'extrémité
  const niche = [];
  for (const s of [-1, 1]) {
    niche.push(boxFromBounds(s * (hw + 0.01), s * (hw + 0.02), 2.0, 8.4, -1.3, 1.3));
    // statue stylisée
    const body = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.55, 0),
        new THREE.Vector2(0.5, 1.6),
        new THREE.Vector2(0.42, 3.2),
        new THREE.Vector2(0.34, 3.9),
        new THREE.Vector2(0.16, 4.15),
        new THREE.Vector2(0.24, 4.4),
        new THREE.Vector2(0.01, 4.75),
      ],
      14,
    );
    body.translate(s * (hw + 0.45), 2.6, 0);
    stone.push(body);
    stone.push(boxFromBounds(s * (hw - 0.1), s * (hw + 1.0), 2.0, 2.6, -0.9, 0.9));
  }
  group.add(mesh(merge(niche), mat.dark, { cast: false }));

  group.add(mesh(merge(stone), mat.stone));

  // Médaillons : renvoyés pour être fusionnés avec ceux des pavillons
  group.userData.medallions = medals;
  group.userData.height = SOURCE.height;
  return group;
}
