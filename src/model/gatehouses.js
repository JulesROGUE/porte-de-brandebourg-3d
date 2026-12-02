// Les deux pavillons (anciens corps de garde et d'octroi) : petits temples doriques
// entourés de colonnades, frontons avec médaillon rond, toitures à deux pans en cuivre patiné.
import * as THREE from 'three';
import { GATEHOUSE as G } from './dimensions.js';
import { boxFromBounds, merge, mesh, matrix } from './geo.js';

export function buildGatehouses(mat) {
  const group = new THREE.Group();
  group.name = 'pavillons';
  const walls = [];
  const roofs = [];
  const stone = [];
  const dark = [];
  const columns = [];
  const medallions = [];
  const colH = 13.5 * G.columnScale;

  for (const side of [-1, 1]) {
    const cx = side * (G.innerX + G.width / 2);
    const hw = G.width / 2;
    const hl = G.halfLength;
    const x0 = cx - hw;
    const x1 = cx + hw;

    // podium et emmarchement
    stone.push(boxFromBounds(x0 - 0.4, x1 + 0.4, 0, G.podium, -hl - 0.4, hl + 0.4));

    // colonnade périphérique
    const inset = 0.75;
    const endXs = [];
    for (let i = 0; i < G.columnsEnd; i++) endXs.push(x0 + inset + (i * (G.width - 2 * inset)) / (G.columnsEnd - 1));
    const sideZs = [];
    for (let i = 0; i < G.columnsSide; i++) sideZs.push(-hl + inset + (i * (2 * hl - 2 * inset)) / (G.columnsSide - 1));
    for (const x of endXs) for (const z of [sideZs[0], sideZs[sideZs.length - 1]]) columns.push({ x, z });
    for (const z of sideZs.slice(1, -1)) for (const x of [endXs[0], endXs[endXs.length - 1]]) columns.push({ x, z });

    // cella enduite, portes et fenêtres
    const cw = hw - 2.1;
    const cl = hl - 2.6;
    walls.push(boxFromBounds(cx - cw, cx + cw, G.podium, G.podium + colH, -cl, cl));
    for (const s of [-1, 1]) {
      dark.push(boxFromBounds(cx - 1.1, cx + 1.1, G.podium, G.podium + 4.2, s * cl, s * (cl + 0.04)));
      for (const z of [-5.5, 0, 5.5]) {
        dark.push(boxFromBounds(cx + s * cw, cx + s * (cw + 0.04), 2.4, 4.6, z - 0.7, z + 0.7));
      }
    }

    // entablement
    const eh = G.podium + colH;
    stone.push(boxFromBounds(x0 + 0.15, x1 - 0.15, eh, G.entablatureTop, -hl + 0.15, hl - 0.15));
    stone.push(boxFromBounds(x0 - 0.05, x1 + 0.05, G.entablatureTop - 0.55, G.entablatureTop - 0.45, -hl - 0.05, hl + 0.05));
    stone.push(boxFromBounds(x0 - 0.3, x1 + 0.3, G.entablatureTop, G.corniceTop, -hl - 0.3, hl + 0.3));

    // fronton (prisme en pierre) et toiture (deux pans)
    const rise = G.ridge - G.corniceTop;
    const tri = new THREE.Shape();
    tri.moveTo(-hw - 0.2, 0);
    tri.lineTo(hw + 0.2, 0);
    tri.lineTo(0, rise);
    tri.closePath();
    const prism = new THREE.ExtrudeGeometry(tri, { depth: 2 * hl + 0.5, bevelEnabled: false });
    prism.translate(cx, G.corniceTop, -hl - 0.25);
    stone.push(prism);
    const slope = Math.atan2(rise, hw + 0.2);
    const slopeLen = Math.hypot(rise, hw + 0.2) + 0.5;
    for (const s of [-1, 1]) {
      const pane = new THREE.BoxGeometry(slopeLen, 0.18, 2 * hl + 1.0);
      pane.rotateZ(-s * slope);
      pane.translate(cx + (s * (hw + 0.2)) / 2 + s * 0.08, G.corniceTop + rise / 2 + 0.12, 0);
      roofs.push(pane);
    }
    roofs.push(boxFromBounds(cx - 0.18, cx + 0.18, G.ridge - 0.05, G.ridge + 0.22, -hl - 0.5, hl + 0.5));
    // médaillons des tympans
    for (const s of [-1, 1]) {
      medallions.push(matrix(cx, G.corniceTop + rise * 0.38, s * (hl + 0.27), { ry: s > 0 ? 0 : Math.PI, sx: 0.95, sy: 0.95 }));
    }
  }

  group.add(mesh(merge(walls), mat.gatehouse));
  group.add(mesh(merge(stone), mat.gatehouse));
  group.add(mesh(merge(roofs), mat.roof));
  group.add(mesh(merge(dark), mat.dark, { cast: false }));
  group.userData.columns = columns.map((c) => ({ x: c.x, y: G.podium, z: c.z, scale: G.columnScale }));
  group.userData.medallions = medallions;
  return group;
}
