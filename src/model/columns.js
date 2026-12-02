// Colonne dorique cannelée sans base (ordre grec), à l'échelle de la porte :
// 13,5 m de haut, Ø 1,73 m à la base (Wikipédia). 20 cannelures, léger galbe (entasis),
// échine et abaque. Une seule géométrie, instanciée pour les 12 colonnes de la porte
// et, réduite de moitié, pour les colonnades des pavillons.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SOURCE } from './dimensions.js';

export function doricColumnGeometry() {
  const H = SOURCE.columnHeight;
  const rBottom = SOURCE.columnDiameter / 2; // 0,865
  const rTop = rBottom * 0.8;
  const abacusH = 0.32;
  const echinusH = 0.5;
  const shaftH = H - abacusH - echinusH;

  const shaft = new THREE.CylinderGeometry(rTop, rBottom, shaftH, 80, 10, true);
  const pos = shaft.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = (v.y + shaftH / 2) / shaftH; // 0 en bas, 1 en haut
    const r = Math.hypot(v.x, v.z);
    const a = Math.atan2(v.z, v.x);
    const flute = Math.pow(Math.abs(Math.cos(10 * a)), 0.7); // 20 cannelures
    const entasis = 1 + 0.025 * Math.sin(Math.PI * Math.min(1, t * 1.2));
    const nr = r * entasis * (1 - 0.045 * flute);
    v.x = Math.cos(a) * nr;
    v.z = Math.sin(a) * nr;
    v.y += shaftH / 2;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  shaft.computeVertexNormals();

  // Annelets puis échine (profil de révolution) et abaque carré.
  const ring = new THREE.TorusGeometry(rTop * 1.0, 0.035, 6, 40);
  ring.rotateX(Math.PI / 2);
  ring.translate(0, shaftH - 0.08, 0);
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    pts.push(new THREE.Vector2(rTop * 1.02 + (rBottom * 1.12 - rTop * 1.02) * Math.sin((t * Math.PI) / 2), t * echinusH));
  }
  const echinus = new THREE.LatheGeometry(pts, 40);
  echinus.translate(0, shaftH, 0);
  const abacusW = rBottom * 2.25;
  const abacus = new THREE.BoxGeometry(abacusW, abacusH, abacusW);
  abacus.translate(0, shaftH + echinusH + abacusH / 2, 0);

  const parts = [shaft, ring, echinus, abacus].map((g) => (g.index ? g.toNonIndexed() : g));
  parts.forEach((g) => {
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  });
  const merged = mergeGeometries(parts);
  merged.computeBoundingSphere();
  return merged;
}

// Crée un InstancedMesh à partir d'une liste de {x, y, z, scale}.
export function columnsMesh(list, material) {
  const geo = doricColumnGeometry();
  const mesh = new THREE.InstancedMesh(geo, material, list.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  list.forEach((c, i) => {
    m.compose(new THREE.Vector3(c.x, c.y, c.z), q, new THREE.Vector3(c.scale, c.scale, c.scale));
    mesh.setMatrixAt(i, m);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
