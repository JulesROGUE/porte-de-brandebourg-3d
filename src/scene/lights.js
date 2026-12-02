// Lumières et ambiances jour / nuit.
import * as THREE from 'three';

export function buildLights() {
  const hemi = new THREE.HemisphereLight('#cfe4ff', '#8a7d62', 1.15);
  const sun = new THREE.DirectionalLight('#fff1d8', 2.6);
  // soleil du matin, au sud-est : la face est (Pariser Platz) est éclairée comme sur la vue aérienne
  sun.position.set(-60, 85, 110);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const c = sun.shadow.camera;
  c.left = -75;
  c.right = 75;
  c.top = 75;
  c.bottom = -75;
  c.near = 20;
  c.far = 320;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;

  // projecteurs chauds de la nuit (au sol, devant chaque face)
  const flood = [];
  for (const [x, z] of [
    [0, 34],
    [0, -40],
  ]) {
    const spot = new THREE.SpotLight('#ffc477', 0, 140, Math.PI / 5, 0.6, 2);
    spot.position.set(x, 1.5, z);
    spot.target.position.set(0, 12, 0);
    flood.push(spot);
  }
  return { hemi, sun, flood };
}

export const AMBIANCES = {
  jour: {
    sky: { top: '#3d7ed2', horizon: '#d4e6f5', bottom: '#d9e3ea', sun: '#fff3d6' },
    fog: '#cfdfee',
    hemi: { sky: '#cfe4ff', ground: '#8a7d62', intensity: 1.15 },
    sun: { color: '#fff1d8', intensity: 2.6, position: [-60, 85, 110] },
    exposure: 1.0,
    flood: 0,
    emissive: 0,
    windows: 0,
    lamps: 0,
    stars: false,
  },
  nuit: {
    sky: { top: '#071538', horizon: '#2d4f93', bottom: '#121c33', sun: '#cdd8ff' },
    fog: '#1a2747',
    hemi: { sky: '#4a63a8', ground: '#1f1a14', intensity: 0.5 },
    sun: { color: '#9fb4ff', intensity: 0.35, position: [80, 120, -60] },
    exposure: 1.05,
    flood: 2600,
    emissive: 0.5,
    windows: 1.0,
    lamps: 2.2,
    stars: true,
  },
};
