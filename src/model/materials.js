// Matériaux partagés. Les couleurs viennent des photos de référence :
// grès gris-beige du corps central, enduit crème des passages et des pavillons,
// cuivre patiné vert du quadrige et des toitures.
import * as THREE from 'three';
import {
  metopeTexture,
  atticReliefTexture,
  panelTexture,
  medallionTexture,
  wallTexture,
} from './textures.js';

let cache = null;

export function getMaterials() {
  if (cache) return cache;
  const stone = new THREE.MeshStandardMaterial({ color: '#d9cdb3', roughness: 0.88, metalness: 0 });
  const plaster = new THREE.MeshStandardMaterial({ color: '#ffffff', map: wallTexture(), roughness: 0.92 });
  const gatehouse = new THREE.MeshStandardMaterial({ color: '#e9e1cf', roughness: 0.9 });
  const relief = (map) => new THREE.MeshStandardMaterial({ color: '#ffffff', map, roughness: 0.9 });
  const metope = relief(metopeTexture());
  const attic = relief(atticReliefTexture());
  const panel = relief(panelTexture());
  const medallion = relief(medallionTexture());
  const patina = new THREE.MeshStandardMaterial({
    color: '#4f8d76',
    roughness: 0.55,
    metalness: 0.35,
    side: THREE.DoubleSide,
  });
  const roof = new THREE.MeshStandardMaterial({ color: '#86b9a2', roughness: 0.7, metalness: 0.15 });
  const dark = new THREE.MeshStandardMaterial({ color: '#3b3a37', roughness: 0.95 });

  // Matériaux éclairés la nuit (projecteurs chauds simulés par l'émissif).
  const floodlit = [stone, plaster, gatehouse, metope, attic, panel, medallion];
  cache = { stone, plaster, gatehouse, metope, attic, panel, medallion, patina, roof, dark, floodlit };
  return cache;
}
