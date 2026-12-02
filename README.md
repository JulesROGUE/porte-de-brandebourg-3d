<p align="center">
  <img src="docs/banner.png" alt="Porte de Brandebourg 3D : la porte de Berlin reconstruite en 3D, uniquement en code" width="100%">
</p>

<p align="center">
  <a href="https://github.com/JulesROGUE/porte-de-brandebourg-3d/releases/latest"><img src="https://img.shields.io/github/v/release/JulesROGUE/porte-de-brandebourg-3d?label=version&color=6750A4" alt="Version"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux-application%20de%20bureau-0b7285" alt="Windows · Linux">
  <img src="https://img.shields.io/badge/Three.js%20%2B%20Electron-0.187%20%C2%B7%2045-1b1530" alt="Three.js + Electron">
  <img src="https://img.shields.io/badge/licence-MIT-2b8a3e" alt="Licence MIT">
</p>

<p align="center"><b>La porte de Brandebourg (Berlin, 1788-1791) reconstruite en 3D, uniquement avec du code : aucun modèle 3D, aucune texture téléchargée.</b></p>

<p align="center">
  <a href="https://github.com/JulesROGUE/porte-de-brandebourg-3d/releases/latest"><b>⬇️ Télécharger pour Windows ou Linux</b></a>
</p>

---

## L'idée

Le défi : reproduire un monument que tout le monde reconnaît au premier coup d'œil **uniquement en code**, avec l'aide de l'IA. Pas de fichier `.glb`, pas de photo plaquée : chaque colonne, chaque triglyphe et chaque cheval du quadrige est construit avec les géométries de Three.js (boîtes, cylindres, profils de révolution, formes extrudées) et quelques textures dessinées en code dans un `<canvas>`.

Pour rester fidèle, le modèle a été **calé sur des images de référence réelles** (Wikimedia Commons) : une vue de face, une vue aérienne, un gros plan du quadrige, des vues depuis l'ouest et une coupe ancienne. Les cotes publiées (hauteur, largeur, colonnes, passages) viennent de Wikipédia et de Structurae ; le reste a été mesuré sur les photos.

Le résultat : une petite application de bureau (Electron) où l'on tourne autour de la porte, change de point de vue et passe du jour à la nuit.

## Aperçu

<p>
  <img src="docs/screenshots/facade-jour.png" alt="Façade est de jour, vue depuis la Pariser Platz" width="49%">
  <img src="docs/screenshots/facade-nuit.png" alt="Façade est de nuit, porte éclairée par des projecteurs chauds" width="49%">
</p>
<p>
  <img src="docs/screenshots/aerien-jour.png" alt="Vue aérienne : la Pariser Platz, la porte et l'avenue dans le Tiergarten" width="49%">
  <img src="docs/screenshots/quadrige-jour.png" alt="Gros plan sur l'attique et le quadrige" width="49%">
</p>
<p>
  <img src="docs/screenshots/trois-quarts-jour.png" alt="Vue de trois-quarts depuis l'ouest avec les pavillons" width="49%">
</p>

## Références visuelles

Ces photos ont servi uniquement à **mesurer et comparer** (proportions, nombre d'éléments, couleurs). Elles **ne sont pas redistribuées** : ni dans l'application, ni dans ce dépôt.

| Image (Wikimedia Commons) | Ce qu'on en a tiré |
| --- | --- |
| [Brandenburger Tor abends](https://commons.wikimedia.org/wiki/File:Brandenburger_Tor_abends.jpg) | Façade est : rapport colonnes / entablement / attique, dés d'extrémité de l'attique, médaillons et panneaux des passages, ambiance de nuit dorée |
| [Brandenburg-Gate-Berlin](https://commons.wikimedia.org/wiki/File:Brandenburg-Gate-Berlin.jpg) | Vue aérienne : place des pavillons, toits verts, Pariser Platz, avenue rectiligne dans le Tiergarten, écart entre passage central et passages latéraux (≈ 1,33) |
| [A quadriga atop the Brandenburger Gate](https://commons.wikimedia.org/wiki/File:Berlin-_A_quadriga_atop_the_Brandenburger_Gate_-_3559.jpg) | Quadrige : 4 chevaux de front, chevaux extérieurs écartés, Victoire ailée, hampe avec couronne et aigle ; bloc central avec relief et corniche à modillons ; gradins de l'attique |
| [Berlin, Brandenburger Tor 2019 (6331)](https://commons.wikimedia.org/wiki/File:Berlin,_Brandenburger_Tor_--_2019_--_6331.jpg) | Face ouest : pavillons en petits temples doriques, frontons à médaillon rond, rue nord-sud devant la porte |
| [Berlin, Brandenburger Tor 2019 (6338)](https://commons.wikimedia.org/wiki/File:Berlin,_Brandenburger_Tor_--_2019_--_6338.jpg) | Contre-plongée : cannelures, échines et abaques, frise de triglyphes et métopes, reliefs des passages |
| [Berlin, Brandenburger Tor 2019 (6326)](https://commons.wikimedia.org/wiki/File:Berlin,_Brandenburger_Tor_--_2019_--_6326.jpg) | Vue depuis le Tiergarten : silhouette d'ensemble, hauteur des pavillons par rapport à la porte |
| [Pariser Platz Berlin](https://commons.wikimedia.org/wiki/File:Pariser_Platz_Berlin.jpg) | Pelouses, fontaine à jet unique, buis taillés en boule, pavés |
| [Brandenburg Gate cross sections](https://commons.wikimedia.org/wiki/File:Brandenburg_Gate_cross_sections_(5960).jpg) | Coupe ancienne : colonnes ≈ 2 × (entablement + attique), attique à gradins |

## Ce qui est modélisé

| Élément | Construction | Dimensions retenues |
| --- | --- | --- |
| 12 colonnes doriques | `CylinderGeometry` à 80 segments déformée (20 cannelures, léger galbe), échine en `LatheGeometry`, abaque ; une seule géométrie en `InstancedMesh` | 13,5 m, Ø 1,73 m |
| 5 passages | 6 murs enduits (texture de joints générée), panneau en relief et médaillon sur chaque face | 5,65 m au centre, 3,80 m sur les côtés |
| Entablement | Architrave, frise de 17 triglyphes et 16 métopes par face (demi-métopes aux angles), corniche à mutules, le tout fusionné avec `mergeGeometries` | de 13,8 à 17,15 m |
| Attique | 4 gradins, dés pleins aux extrémités, bloc central avec relief (face est) et corniche à modillons | 19,3 m sur les côtés, 20,3 m au centre |
| Quadrige | Chevaux, char et Victoire ailée en primitives (sphères, cylindres, profils de révolution, ailes extrudées), fusionnés en un seul maillage de cuivre patiné | chevaux de 3,77 m, sommet à ≈ 26 m |
| 2 pavillons | Petits temples doriques : podium, 18 colonnes chacun (même géométrie à l'échelle 0,5), cella, fronton extrudé avec médaillon, toiture à deux pans | 13,5 × 25 m, faîtage à 11,1 m |
| Contexte | Pariser Platz pavée, 2 pelouses avec fontaine et buis, immeubles (fenêtres en `CanvasTexture`, allumées la nuit), rue nord-sud, avenue et ≈ 1 100 arbres instanciés | ensemble ≈ 62,5 m de large |
| Ciel et lumières | Dôme en dégradé (shader), soleil du matin avec ombres (2048 px), lumière hémisphérique, brouillard ; la nuit : étoiles, projecteurs chauds, fenêtres et lampadaires allumés | moins de 40 appels de dessin |

Le rendu se fait **à la demande** : aucune boucle d'animation ne tourne quand la caméra ne bouge pas.

## Commandes

| Action | Souris / clavier |
| --- | --- |
| Tourner autour de la porte | Glisser avec le clic gauche |
| Zoomer | Molette |
| Déplacer la vue | Clic droit + glisser |
| Façade est, vue aérienne, trois-quarts ouest, quadrige | Touches `1` `2` `3` `4` ou boutons de la barre du bas |
| Jour / nuit | Touche `N` ou bouton « Nuit / Jour » |
| Visite guidée (rotation lente) | Touche `V` ou bouton « Visite » |

## Installation

Tous les fichiers sont sur la page [Releases](https://github.com/JulesROGUE/porte-de-brandebourg-3d/releases/latest).

**Windows** : téléchargez l'exécutable portable `Porte.de.Brandebourg.3D-1.0.0-portable.exe` et lancez-le, sans installation. L'exécutable n'est pas signé : si Windows SmartScreen s'affiche, cliquez sur « Informations complémentaires » puis « Exécuter quand même ».

**Linux** :

```bash
# AppImage (toutes distributions)
chmod +x Porte.de.Brandebourg.3D-1.0.0-linux-x86_64.AppImage
./Porte.de.Brandebourg.3D-1.0.0-linux-x86_64.AppImage

# ou paquet .deb (Debian, Ubuntu…)
sudo apt install ./Porte.de.Brandebourg.3D-1.0.0-linux-amd64.deb
```

## Développement

```bash
npm install
npm start        # construit puis lance l'application Electron
npm run dist     # crée les paquets pour votre système dans release/
```

| Outil | Version | Rôle |
| --- | --- | --- |
| [Three.js](https://threejs.org/) | 0.187.0 | Rendu 3D WebGL, `OrbitControls`, `BufferGeometryUtils` |
| Electron | 45.2.1 | Application de bureau |
| React | 19.3.1 | Surcouche (fiche, barre de commandes) |
| Vite | 8.3.5 | Construction |
| electron-builder | 26.18.1 | Exécutable portable Windows, AppImage et .deb |

Le code est découpé en `src/scene/` (rendu, ciel, lumières, sol et contexte), `src/model/` (une partie du monument par fichier, plus `dimensions.js` qui cite les sources), `src/ui/` (surcouche) et `src/viewpoints.js`. Les versions Windows et Linux sont compilées par GitHub Actions à chaque tag `v*`.

## Sources

- [Brandenburger Tor, Wikipédia (de)](https://de.wikipedia.org/wiki/Brandenburger_Tor) : hauteur 20,3 m (≈ 26 m avec le quadrige), largeur 62,5 m, profondeur 11 m, colonnes de 13,5 m (Ø 1,73 m), passages de 5,65 m et 3,80 m, 16 métopes par face, chevaux de 3,77 m
- [Brandenburg Gate, Wikipedia (en)](https://en.wikipedia.org/wiki/Brandenburg_Gate) : Carl Gotthard Langhans, 1788-1791, quadrige de Johann Gottfried Schadow (1793), demi-métopes aux angles, attique à gradins, relief sur la face est
- [Brandenburg Gate, Structurae](https://structurae.net/en/structures/brandenburg-gate) : 62,5 × 20,3 × 11 m, colonnes de 13,5 m

## Licence

Code sous licence [MIT](LICENSE) © Jules ROGUE. La police Roboto est distribuée sous licence SIL Open Font License, les icônes Material Symbols sous licence Apache 2.0.

Ce projet est une **reproduction stylisée et non officielle**, réalisée avec l'aide de l'IA, sans lien avec le monument, la ville de Berlin ou leurs gestionnaires. Les sculptures (quadrige, reliefs, statues) sont des évocations simplifiées, pas des copies.
