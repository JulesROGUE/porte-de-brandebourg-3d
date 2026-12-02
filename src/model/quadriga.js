// Quadrige (d'après Schadow, 1793) : quatre chevaux de front tournés vers l'est, char et
// Victoire ailée tenant une hampe surmontée d'une couronne et d'un aigle (stylisés).
// Tout est fusionné en une seule géométrie en cuivre patiné : 1 appel de dessin.
import * as THREE from 'three';
import { QUADRIGA, GATE } from './dimensions.js';
import { boxFromBounds, cylinderBetween, ellipsoid, merge, mesh } from './geo.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Cheval « unitaire » (garrot ≈ 1,6 m) tourné vers +z ; la jambe avant gauche est levée.
function horseParts() {
  const p = [];
  p.push(ellipsoid(0.4, 0.4, 0.76, 0, 1.27, 0, 18)); // tronc
  p.push(ellipsoid(0.4, 0.42, 0.38, 0, 1.35, 0.52, 14)); // poitrail
  p.push(ellipsoid(0.42, 0.41, 0.42, 0, 1.33, -0.52, 14)); // croupe
  p.push(cylinderBetween(V(0, 1.42, 0.66), V(0, 2.02, 1.0), 0.32, 0.18, 12)); // encolure
  p.push(ellipsoid(0.15, 0.17, 0.2, 0, 2.08, 1.02, 10)); // ganache
  p.push(cylinderBetween(V(0, 2.12, 1.04), V(0, 1.76, 1.42), 0.15, 0.1, 10)); // tête
  p.push(cylinderBetween(V(0, 1.62, 0.5), V(0, 2.2, 0.9), 0.09, 0.06, 6)); // crinière
  for (const s of [-1, 1]) {
    const ear = new THREE.ConeGeometry(0.045, 0.16, 6);
    ear.translate(s * 0.07, 2.27, 0.98);
    p.push(ear);
  }
  // jambes
  const leg = (a, b, c, r = 0.105) => {
    p.push(cylinderBetween(a, b, r * 1.6, r, 8));
    p.push(cylinderBetween(b, c, r * 0.85, r * 0.7, 8));
    p.push(cylinderBetween(c.clone().add(V(0, -0.02, 0)), c.clone().add(V(0, 0.1, 0)), 0.085, 0.075, 8));
  };
  leg(V(0.16, 1.1, 0.56), V(0.16, 0.92, 0.92), V(0.16, 0.55, 0.88)); // avant gauche levée
  leg(V(-0.16, 1.1, 0.56), V(-0.16, 0.55, 0.6), V(-0.16, 0.0, 0.62)); // avant droite
  leg(V(0.17, 1.15, -0.62), V(0.17, 0.58, -0.78), V(0.17, 0.0, -0.66)); // arrière
  leg(V(-0.17, 1.15, -0.62), V(-0.17, 0.58, -0.74), V(-0.17, 0.0, -0.58));
  // queue
  p.push(cylinderBetween(V(0, 1.45, -0.9), V(0, 0.8, -1.08), 0.08, 0.05, 8));
  return p;
}

function victoriaParts() {
  const p = [];
  // char : caisse semi-circulaire ouverte vers l'arrière, roues
  const car = new THREE.CylinderGeometry(0.95, 0.85, 1.05, 22, 1, true, -Math.PI / 2, Math.PI);
  car.translate(0, 0.95, 0);
  p.push(car);
  p.push(boxFromBounds(-0.95, 0.95, 0.38, 0.45, -0.3, 0.95));
  for (const s of [-1, 1]) {
    const wheel = new THREE.TorusGeometry(0.72, 0.07, 6, 24);
    wheel.rotateY(Math.PI / 2);
    wheel.translate(s * 1.02, 0.74, 0.1);
    p.push(wheel);
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 4;
      p.push(
        cylinderBetween(
          V(s * 1.02, 0.74 + Math.sin(a) * 0.7, 0.1 + Math.cos(a) * 0.7),
          V(s * 1.02, 0.74 - Math.sin(a) * 0.7, 0.1 - Math.cos(a) * 0.7),
          0.03,
          0.03,
          5,
        ),
      );
    }
  }
  // timon vers les chevaux
  p.push(cylinderBetween(V(0, 0.6, 0.9), V(0, 1.1, 3.2), 0.06, 0.05, 6));
  // Victoire : robe (profil de révolution), buste, tête
  const robe = new THREE.LatheGeometry(
    [
      V(0.5, 0, 0),
      V(0.47, 0.6, 0),
      V(0.38, 1.4, 0),
      V(0.3, 1.95, 0),
      V(0.34, 2.3, 0),
      V(0.24, 2.55, 0),
      V(0.1, 2.66, 0),
    ].map((v) => new THREE.Vector2(v.x, v.y)),
    16,
  );
  robe.translate(0, 0.45, -0.1);
  p.push(robe);
  p.push(ellipsoid(0.17, 0.2, 0.18, 0, 3.32, -0.08, 12)); // tête
  p.push(ellipsoid(0.2, 0.12, 0.2, 0, 3.46, -0.1, 10)); // couronne de laurier (chignon)
  // bras gauche le long du corps, bras droit levé tenant la hampe
  p.push(cylinderBetween(V(-0.3, 2.85, -0.1), V(-0.46, 2.1, 0.1), 0.08, 0.06, 6));
  p.push(cylinderBetween(V(0.3, 2.85, -0.1), V(0.55, 3.25, 0.15), 0.08, 0.065, 6));
  // hampe, couronne et aigle
  p.push(cylinderBetween(V(0.6, 1.9, 0.18), V(0.6, 4.65, 0.18), 0.045, 0.04, 6));
  const wreath = new THREE.TorusGeometry(0.34, 0.055, 6, 20);
  wreath.translate(0.6, 4.3, 0.18);
  p.push(wreath);
  p.push(ellipsoid(0.11, 0.17, 0.12, 0.6, 4.83, 0.18, 8)); // corps de l'aigle
  p.push(ellipsoid(0.06, 0.06, 0.07, 0.6, 5.02, 0.24, 6)); // tête de l'aigle
  const eagleWing = new THREE.Shape();
  eagleWing.moveTo(0, 0);
  eagleWing.lineTo(0.55, 0.35);
  eagleWing.lineTo(0.62, 0.18);
  eagleWing.lineTo(0.5, 0.08);
  eagleWing.lineTo(0.55, -0.04);
  eagleWing.lineTo(0.38, -0.05);
  eagleWing.lineTo(0.05, -0.12);
  for (const s of [-1, 1]) {
    const w = new THREE.ExtrudeGeometry(eagleWing, { depth: 0.04, bevelEnabled: false });
    w.scale(s, 1, 1);
    w.translate(0.6 + s * 0.05, 4.86, 0.16);
    p.push(w);
  }
  // ailes de la Victoire
  const wing = new THREE.Shape();
  wing.moveTo(0, 0);
  wing.bezierCurveTo(0.35, 0.4, 0.55, 1.1, 0.45, 1.9);
  wing.lineTo(0.3, 1.6);
  wing.lineTo(0.28, 1.2);
  wing.lineTo(0.18, 0.9);
  wing.lineTo(0.12, 0.5);
  wing.lineTo(0.0, 0.2);
  for (const s of [-1, 1]) {
    const w = new THREE.ExtrudeGeometry(wing, { depth: 0.08, bevelEnabled: false });
    w.scale(s * 1.35, 1.2, 1);
    w.rotateY(s * 0.28);
    w.translate(s * 0.15, 2.3, -0.4);
    p.push(w);
  }
  return p;
}

export function buildQuadriga(mat) {
  const group = new THREE.Group();
  group.name = 'quadrige';
  const base = GATE.centerBlockTop;
  const parts = [];

  // socle bas en pierre
  const plinth = boxFromBounds(-4.4, 4.4, base, base + QUADRIGA.plinth, -3.4, 3.4);
  group.add(mesh(plinth, mat.stone));

  const s = QUADRIGA.horseHeight / 2.36; // tête du cheval unitaire ≈ 2,36 m
  const horse = horseParts();
  QUADRIGA.horseX.forEach((x, i) => {
    const m = new THREE.Matrix4().compose(
      V(x, base + QUADRIGA.plinth, 0.55),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, QUADRIGA.horseYaw[i], 0)),
      V(s, s, s),
    );
    for (const g of horse) parts.push(g.clone().applyMatrix4(m));
  });

  const victoria = victoriaParts();
  const mv = new THREE.Matrix4().compose(
    V(0, base + QUADRIGA.plinth, -2.35),
    new THREE.Quaternion(),
    V(1.08, 1.08, 1.08),
  );
  for (const g of victoria) parts.push(g.applyMatrix4(mv));

  group.add(mesh(merge(parts), mat.patina));
  return group;
}
