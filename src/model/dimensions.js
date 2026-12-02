// Cotes de la porte de Brandebourg (Berlin), 1 unité = 1 mètre.
//
// Sources :
// - Wikipédia (de) « Brandenburger Tor » : hauteur 20,3 m (≈ 26 m avec le quadrige), largeur 62,5 m,
//   profondeur 11 m, 2 × 6 colonnes doriques cannelées de 13,5 m (Ø 1,73 m à la base),
//   passage central de 18 pieds (5,65 m), passages latéraux de 12 pieds 1 pouce (3,80 m),
//   2 × 16 métopes d'environ 1 m², chevaux du quadrige de 12 pieds (3,77 m).
// - Wikipédia (en) « Brandenburg Gate » : Carl Gotthard Langhans, 1788-1791, quadrige de
//   Johann Gottfried Schadow (1793), demi-métopes aux angles, attique à gradins, relief sur la face est.
// - Structurae « Brandenburg Gate » : 62,5 × 20,3 × 11 m, colonnes de 13,5 m, Ø 1,73 m.
//
// Les cotes non publiées (attique, pavillons, place) ont été mesurées sur des photos de
// Wikimedia Commons (vue de face, vue aérienne, gros plan du quadrige, coupe ancienne).

export const SOURCE = {
  totalWidth: 62.5,
  height: 20.3,
  heightWithQuadriga: 26,
  depth: 11,
  columnHeight: 13.5,
  columnDiameter: 1.73,
  columnsPerRow: 6,
  passageCenter: 5.65,
  passageSide: 3.8,
  metopesPerFace: 16,
  horseHeight: 3.77,
};

// --- Corps central ---------------------------------------------------------
const wall = 1.6; // épaisseur des murs entre les passages (mesurée sur photo : un peu moins que Ø colonne)
const sideStep = SOURCE.passageSide + wall; // entraxe des murs latéraux : 5,40 m
const centerStep = SOURCE.passageCenter + wall; // entraxe autour du passage central : 7,25 m

// Axe x = largeur (nord-sud, +x au nord), axe z = profondeur (+z à l'est, côté Pariser Platz).
export const WALL_X = [
  -(centerStep / 2 + 2 * sideStep),
  -(centerStep / 2 + sideStep),
  -centerStep / 2,
  centerStep / 2,
  centerStep / 2 + sideStep,
  centerStep / 2 + 2 * sideStep,
];

export const GATE = {
  wall,
  halfWidth: 15.6, // architrave (bord extérieur des colonnes + débord)
  columnZ: 4.3, // axes des deux rangées de colonnes (±)
  plinth: 0.3, // dés sous les colonnes
  columnTop: 0.3 + SOURCE.columnHeight, // 13,8
  architraveTop: 15.25,
  taeniaTop: 15.35,
  friezeTop: 16.5,
  corniceTop: 17.15,
  faceZ: 5.2, // nu de l'architrave et de la frise
  corniceZ: 5.5, // débord de la corniche : profondeur totale 11 m
  atticSteps: 4,
  atticStepH: 0.45,
  atticStepRecess: 0.42,
  atticSideTop: 19.3, // mesuré sur la vue de face
  centerBlockHalfWidth: 4.7, // bloc central de l'attique (≈ 9,4 m)
  centerBlockTop: SOURCE.height, // 20,3 m
};

// Frise dorique : 17 triglyphes, 16 métopes et deux demi-métopes aux angles.
export const FRIEZE = (() => {
  const length = GATE.halfWidth * 2;
  const unit = length / 17; // triglyphe + métope
  const triglyph = unit * 0.4;
  const metope = unit - triglyph;
  return { length, unit, triglyph, metope };
})();

// --- Pavillons (Torhäuser), mesurés sur la vue aérienne et la vue depuis l'ouest ---
export const GATEHOUSE = {
  innerX: 17.5,
  width: 13.5, // l'ensemble atteint ainsi ±31 m ≈ 62,5 m
  halfLength: 12.5,
  columnScale: 0.5, // colonnes de 6,75 m, Ø 0,87 m
  podium: 0.3,
  columnsEnd: 4,
  columnsSide: 7,
  entablatureTop: 8.5,
  corniceTop: 8.9,
  ridge: 11.1,
};

// --- Quadrige -----------------------------------------------------------------
export const QUADRIGA = {
  horseHeight: SOURCE.horseHeight,
  plinth: 0.25,
  horseX: [-3.35, -1.15, 1.15, 3.35],
  horseYaw: [-0.32, -0.1, 0.1, 0.32], // les chevaux extérieurs s'écartent légèrement
};

// --- Place ----------------------------------------------------------------------
export const SITE = {
  squareHalfWidth: 55, // Pariser Platz, façades nord et sud
  squareEnd: 125,
  roadWest: [-30, -16], // Ebertstraße / place du 18-Mars
  avenueHalfWidth: 11, // Straße des 17. Juni à travers le Tiergarten
};
