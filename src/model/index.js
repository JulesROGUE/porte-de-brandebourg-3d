// Assemble la porte de Brandebourg : corps central, quadrige, pavillons et médaillons.
import * as THREE from 'three';
import { getMaterials } from './materials.js';
import { buildGate } from './gate.js';
import { buildQuadriga } from './quadriga.js';
import { buildGatehouses } from './gatehouses.js';
import { columnsMesh } from './columns.js';
import { instanced } from './geo.js';

export function buildBrandenburgGate() {
  const mat = getMaterials();
  const group = new THREE.Group();
  group.name = 'porte-de-brandebourg';

  const gate = buildGate(mat);
  const quadriga = buildQuadriga(mat);
  const houses = buildGatehouses(mat);
  group.add(gate, quadriga, houses);
  group.add(columnsMesh(houses.userData.columns, mat.gatehouse));

  // médaillons ronds : passages de la porte et tympans des pavillons (un seul appel de dessin)
  const medals = [...gate.userData.medallions, ...houses.userData.medallions];
  group.add(instanced(new THREE.CircleGeometry(0.75, 32), mat.medallion, medals, { cast: false }));

  return { group, materials: mat };
}
