// Le contexte au sol, d'après la vue aérienne : la Pariser Platz pavée à l'est avec ses deux
// pelouses, fontaines et buis taillés, les immeubles qui la bordent, la rue nord-sud à l'ouest,
// puis l'avenue rectiligne qui file à travers les arbres du Tiergarten.
import * as THREE from 'three';
import { SITE } from '../model/dimensions.js';
import { boxFromBounds, worldBox, merge, mesh, instanced, matrix } from '../model/geo.js';
import { cobbleTexture, grassTexture, asphaltTexture, facadeTextures } from '../model/textures.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function flat(x0, x1, z0, z1, y, tile) {
  const g = new THREE.PlaneGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0));
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) * Math.abs(x1 - x0)) / tile, (uv.getY(i) * Math.abs(z1 - z0)) / tile);
  }
  return g;
}

export function buildGround() {
  const group = new THREE.Group();
  group.name = 'site';
  const r = rng(42);
  const SW = SITE.squareHalfWidth;
  const SE = SITE.squareEnd;
  const [rw0, rw1] = SITE.roadWest;
  const AW = SITE.avenueHalfWidth;

  const cobbleMap = cobbleTexture();
  const grassMap = grassTexture();
  const asphaltMap = asphaltTexture();
  const cobble = new THREE.MeshStandardMaterial({ map: cobbleMap, roughness: 0.95 });
  const grass = new THREE.MeshStandardMaterial({ map: grassMap, roughness: 1 });
  const asphalt = new THREE.MeshStandardMaterial({ map: asphaltMap, roughness: 0.9 });
  const parkGround = new THREE.MeshStandardMaterial({ color: '#4e6b37', roughness: 1 });

  // sol général (parc, au loin)
  const base = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), parkGround);
  base.position.y = -0.03;
  base.receiveShadow = true;
  group.add(base);

  // pavés : place à l'est, passage sous la porte et place du 18-Mars à l'ouest
  const paved = [flat(-SW, SW, rw1, SE, 0, 6), flat(-SW - 60, -SW, rw1, 2, 0, 6), flat(SW, SW + 60, rw1, 2, 0, 6)];
  // trottoirs le long de l'avenue
  paved.push(flat(-AW - 6, -AW, -700, rw0, 0, 6), flat(AW, AW + 6, -700, rw0, 0, 6));
  group.add(mesh(merge(paved), cobble, { cast: false }));

  // chaussées : rue nord-sud et avenue vers l'ouest
  const roads = [flat(-400, 400, rw0, rw1, 0.01, 10), flat(-AW, AW, -700, rw0, 0.01, 10)];
  group.add(mesh(merge(roads), asphalt, { cast: false }));
  // marquages
  const marks = [];
  for (let z = -40; z > -700; z -= 9) marks.push(boxFromBounds(-0.12, 0.12, 0.012, 0.03, z - 3, z));
  for (let x = -390; x < 390; x += 9) marks.push(boxFromBounds(x, x + 3, 0.012, 0.03, (rw0 + rw1) / 2 - 0.12, (rw0 + rw1) / 2 + 0.12));
  group.add(mesh(merge(marks), new THREE.MeshStandardMaterial({ color: '#e8e6df', roughness: 0.8 }), { cast: false }));

  // pelouses, bordures, grilles basses
  const lawns = [];
  const fences = [];
  const L = { x0: 17, x1: 47, z0: 26, z1: 100 };
  for (const s of [-1, 1]) {
    const a = s * L.x0;
    const b = s * L.x1;
    lawns.push(flat(Math.min(a, b), Math.max(a, b), L.z0, L.z1, 0.06, 5));
    const xmin = Math.min(a, b);
    const xmax = Math.max(a, b);
    fences.push(boxFromBounds(xmin - 0.3, xmax + 0.3, 0, 0.12, L.z0 - 0.3, L.z0), boxFromBounds(xmin - 0.3, xmax + 0.3, 0, 0.12, L.z1, L.z1 + 0.3));
    fences.push(boxFromBounds(xmin - 0.3, xmin, 0, 0.12, L.z0, L.z1), boxFromBounds(xmax, xmax + 0.3, 0, 0.12, L.z0, L.z1));
    // grille basse
    fences.push(boxFromBounds(xmin - 0.2, xmax + 0.2, 0.55, 0.6, L.z0 - 0.2, L.z0 - 0.15), boxFromBounds(xmin - 0.2, xmax + 0.2, 0.55, 0.6, L.z1 + 0.15, L.z1 + 0.2));
    fences.push(boxFromBounds(xmin - 0.2, xmin - 0.15, 0.55, 0.6, L.z0, L.z1), boxFromBounds(xmax + 0.15, xmax + 0.2, 0.55, 0.6, L.z0, L.z1));
  }
  for (const s of [-1, 1]) lawns.push(flat(Math.min(s * (AW + 6), s * 58), Math.max(s * (AW + 6), s * 58), -82, SITE.roadWest[0], 0.02, 5));
  group.add(mesh(merge(lawns), grass, { cast: false }));
  group.add(mesh(merge(fences), new THREE.MeshStandardMaterial({ color: '#3a3d40', roughness: 0.6, metalness: 0.4 }), { receive: false }));

  // fontaines (bassin rond et jet)
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#cfc6b5', roughness: 0.85 });
  const waterMat = new THREE.MeshStandardMaterial({ color: '#6fa3c4', roughness: 0.15, metalness: 0.2 });
  const jetMat = new THREE.MeshStandardMaterial({ color: '#e8f3fb', roughness: 0.3, transparent: true, opacity: 0.75 });
  const basins = [];
  const waters = [];
  const jets = [];
  const fountains = [
    [-30, 36],
    [30, 36],
  ];
  for (const [fx, fz] of fountains) {
    const ring = new THREE.CylinderGeometry(4.2, 4.4, 0.45, 40, 1, true);
    ring.translate(fx, 0.28, fz);
    const ringIn = new THREE.CylinderGeometry(3.8, 3.8, 0.45, 40, 1, true);
    ringIn.scale(-1, 1, 1);
    ringIn.translate(fx, 0.28, fz);
    const top = new THREE.RingGeometry(3.8, 4.2, 40).rotateX(-Math.PI / 2);
    top.translate(fx, 0.505, fz);
    basins.push(ring, ringIn, top);
    waters.push(new THREE.CircleGeometry(3.8, 40).rotateX(-Math.PI / 2).translate(fx, 0.35, fz));
    jets.push(new THREE.CylinderGeometry(0.06, 0.3, 4.5, 10).translate(fx, 0.35 + 2.25, fz));
    jets.push(new THREE.SphereGeometry(0.55, 10, 8).scale(1, 0.6, 1).translate(fx, 4.7, fz));
  }
  group.add(mesh(merge(basins), stoneMat));
  group.add(mesh(merge(waters), waterMat, { cast: false }));
  group.add(mesh(merge(jets), jetMat, { cast: false, receive: false }));

  // buis taillés en boule sur les pelouses
  const bushes = [];
  for (const s of [-1, 1]) {
    for (const [bx, bz, br] of [
      [24, 56, 2.6],
      [40, 62, 2.3],
      [26, 84, 2.4],
      [41, 90, 2.0],
    ]) {
      bushes.push(matrix(s * bx, br * 0.75, bz, { sx: br, sy: br * 0.85, sz: br }));
    }
  }
  group.add(instanced(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: '#2f5a26', roughness: 0.95 }), bushes));

  // immeubles autour de la place (façades claires, fenêtres en texture)
  const fac = facadeTextures();
  const buildingMat = new THREE.MeshStandardMaterial({
    map: fac.map,
    emissiveMap: fac.emissive,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0,
    roughness: 0.85,
  });
  const blocks = [];
  // ailes basses de part et d'autre de la porte (façades vers l'est)
  for (const s of [-1, 1]) {
    blocks.push([s * 34, s * SW, -6, 12, 18]);
    // immeubles des côtés nord et sud
    let z = 12;
    const heights = [22, 25, 21, 24, 23];
    for (let i = 0; z < SE; i++) {
      const len = 22 + r() * 6;
      const z1 = Math.min(SE, z + len);
      blocks.push([s * SW, s * (SW + 26), z, z1, heights[i % heights.length]]);
      z = z1 + 0.01;
    }
  }
  // fond de place à l'est (de part et d'autre de l'avenue)
  for (const s of [-1, 1]) blocks.push([s * 22, s * SW, SE, SE + 24, 22]);
  const bgeo = blocks.map(([a, b, z0, z1, h]) => worldBox(Math.min(a, b), Math.max(a, b), 0, h, z0, z1, 14));
  group.add(mesh(merge(bgeo), buildingMat));
  const roofGeo = blocks.map(([a, b, z0, z1, h]) => boxFromBounds(Math.min(a, b) + 0.6, Math.max(a, b) - 0.6, h, h + 2.4, z0 + 0.6, z1 - 0.6));
  group.add(mesh(merge(roofGeo), new THREE.MeshStandardMaterial({ color: '#7d8186', roughness: 0.8 })));

  // arbres : Tiergarten à l'ouest, tilleuls d'Unter den Linden à l'est
  const trunks = [];
  const crowns = [];
  const crownColors = [];
  const greens = ['#3f6b2e', '#4a7a33', '#365f29', '#557f38', '#2f5626'];
  const addTree = (x, z, h) => {
    trunks.push(matrix(x, h * 0.25, z, { sx: 0.35, sy: h * 0.5, sz: 0.35 }));
    const cr = h * (0.32 + r() * 0.08);
    crowns.push(matrix(x, h * 0.62, z, { sx: cr, sy: cr * 1.1, sz: cr, ry: r() * 6 }));
    crownColors.push(new THREE.Color(greens[Math.floor(r() * greens.length)]));
  };
  for (let i = 0; i < 1100; i++) {
    const side = r() < 0.5 ? -1 : 1;
    const x = side * (AW + 8 + r() * 250);
    const z = -36 - r() * 460;
    // clairières de part et d'autre de l'avenue, près de la porte (place du 18-Mars)
    if (Math.abs(x) < 58 && z > -82) continue;
    addTree(x, z, 12 + r() * 8);
  }
  for (let z = SE + 30; z < SE + 260; z += 11) {
    for (const x of [-26, -16, 16, 26]) addTree(x + (r() - 0.5), z, 12 + r() * 3);
  }
  // quelques arbres le long de la rue nord-sud
  for (let x = -260; x < 260; x += 13) {
    if (Math.abs(x) < 70) continue;
    addTree(x, rw1 + 5, 13 + r() * 4);
  }
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5b4632', roughness: 1 });
  const crownMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true });
  group.add(instanced(new THREE.CylinderGeometry(0.5, 0.7, 1, 6), trunkMat, trunks));
  group.add(instanced(new THREE.IcosahedronGeometry(1, 1), crownMat, crowns, { colors: crownColors }));

  // lampadaires de la place
  const posts = [];
  const heads = [];
  const lamps = [];
  for (const s of [-1, 1]) {
    for (let z = 20; z <= 110; z += 18) lamps.push([s * 12, z]);
    for (let z = 22; z <= 110; z += 22) lamps.push([s * 51, z]);
  }
  for (const [x, z] of lamps) {
    posts.push(matrix(x, 2.6, z, { sx: 1, sy: 1, sz: 1 }));
    heads.push(matrix(x, 5.45, z));
  }
  const postGeo = merge([new THREE.CylinderGeometry(0.07, 0.14, 5.2, 8), new THREE.CylinderGeometry(0.22, 0.25, 0.5, 8).translate(0, -2.35, 0)]);
  const postMat = new THREE.MeshStandardMaterial({ color: '#2d3033', roughness: 0.5, metalness: 0.5 });
  const lampMat = new THREE.MeshStandardMaterial({ color: '#f3ead2', emissive: new THREE.Color('#ffc26b'), emissiveIntensity: 0, roughness: 0.4 });
  group.add(instanced(postGeo, postMat, posts, { receive: false }));
  group.add(instanced(new THREE.CylinderGeometry(0.28, 0.16, 0.6, 8), lampMat, heads, { cast: false }));

  // promeneurs (pour l'échelle)
  const people = [];
  const peopleColors = [];
  const palette = ['#2d3e5c', '#7a2e2e', '#d9b44a', '#3b6e4f', '#e8e3d8', '#4a4a4a', '#9c5a8a', '#c76b2c'];
  for (let i = 0; i < 90; i++) {
    let x;
    let z;
    do {
      x = (r() - 0.5) * 2 * (SW - 4);
      z = -14 + r() * 120;
    } while ((Math.abs(x) > 16 && Math.abs(x) < 48 && z > 25 && z < 101) || (Math.abs(x) < 16.5 && z > -6 && z < 6) || (Math.abs(x) > 16.5 && Math.abs(x) < 32 && z < 14) || (Math.abs(x) > 32 && z < 13));
    const h = 1.6 + r() * 0.25;
    people.push(matrix(x, h / 2, z, { sx: 1, sy: h / 1.7, sz: 1 }));
    peopleColors.push(new THREE.Color(palette[Math.floor(r() * palette.length)]));
  }
  const personGeo = new THREE.CapsuleGeometry(0.22, 1.0, 3, 6).translate(0, -0.12, 0);
  group.add(instanced(personGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), people, { colors: peopleColors, receive: false }));
  const headGeo = new THREE.SphereGeometry(0.13, 8, 6).translate(0, 0.74, 0);
  group.add(instanced(headGeo, new THREE.MeshStandardMaterial({ color: '#e2b796', roughness: 0.8 }), people, { cast: false, receive: false }));

  group.userData.nightMaterials = { buildingMat, lampMat };
  return group;
}
