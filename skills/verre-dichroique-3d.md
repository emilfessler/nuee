# Skill : verre dichroïque 3D (rendu « nuée »)

Recette validée pour un mot/objet en verre translucide iridescent (three.js r169+), sur fond clair. Référence vivante : `assets/scripts/nuee-3d.js`.

## Règle utilisateur
« Glass 3D » = **verre transparent** par défaut : roughness ≤ 0.05, color blanc, pas d'attenuation, pas de teinte. Le fond dans la scène doit avoir des taches de couleur pour que la réfraction se lise (sinon le verre paraît laiteux/opaque).

## Pièges résolus — à respecter absolument
1. **Tone mapping : `THREE.NoToneMapping`.** ACES désature la lumière transmise → le verre devient « plastique blanc » quel que soit le matériau. C'était LA cause racine du voile gris.
2. **Le fond à réfracter doit être DANS la scène** (plane `MeshBasicMaterial { map, toneMapped: false }` derrière l'objet, redessiné en canvas 2D). Un fond CSS derrière un canvas transparent ne traverse pas le verre (transmission = échantillonnage de la scène seule). Faire porter tout le fond du hero par le canvas → zéro couture.
3. **Environnement noir + bandes lumineuses dures** (base `#050507`). Un env clair pose un voile blanc sur les faces. L'env ne doit fournir QUE des éclats : flares spectraux (magenta→or, cyan→violet), barre spectrale, « suns » blancs brûlés pour le glare.
4. **Custom element dans un DC : ne jamais stopper dans `disconnectedCallback` directement.** Le runtime re-parente le nœud à chaque re-render → `setTimeout(0)` puis stop seulement si `!this.isConnected`. Sinon la boucle meurt et plus aucun réglage ne s'applique (symptôme : éditions sans effet, scène figée).
5. La boucle d'animation ne doit jamais écraser `position/scale` de base : garder `baseY`/`baseScale` et appliquer sway/zoom **autour** de ces valeurs.
6. **Fontes OTF (CFF) : ne pas passer par `TextGeometry`/`generateShapes`.** `ShapePath.toShapes` de three lit mal le sens des contours CFF → triangles parasites dans les contre-formes ET contours perdus (l'accent du é disparaît). Parser soi-même `font.data.glyphs[ch].o` (commandes m/l/q/b, avance `ha`, échelle `size/resolution`) en `THREE.Path`, puis reclasser plein/contre-forme par containment pair/impair (point-in-polygon) avant `ExtrudeGeometry`. Voir `textContours()` + `fixShapes()` dans `assets/scripts/nuee-3d.js`.
6b. **Recouvrements internes des glyphes** : les jonctions (fût/arche du n, u…) sont dessinées en traits qui se chevauchent dans UN contour ; earcut les creuse en encoche. Résoudre chaque auto-intersection en gardant la plus grande boucle (`resolveOverlaps()` : aplatir en polygone `getPoints(32)`, couper au point d'intersection). Et l'accent du é doit être remonté (~0.07×size) sinon le bevel le soude au corps de la lettre.
7. **Fonte commerciale (GT Flexa…)** : fichier local dans `assets/` fourni par l'utilisateur ; un woff Fontsource peut se convertir en TTF local (décompression zlib des tables) si besoin d'un fallback libre.

## Matériau (MeshPhysicalMaterial)
```
color 0xffffff, metalness 0, roughness 0.04
transmission 1, thickness 44, ior 1.6, dispersion 3.0
attenuationColor #ffffff, attenuationDistance 1e5   // toute atténuation teinte/opacifie
iridescence 1, iridescenceIOR 1.65, iridescenceThicknessRange [120, 1200]
iridescenceThicknessMap: canvas de blobs gris (swirl) en RepeatWrapping, offset animé
envMapIntensity 1.7, clearcoat 1, clearcoatRoughness 0.03, specularIntensity 1.1
side FrontSide   // DoubleSide = lait
```
Géométrie : contours parsés à la main depuis GT Flexa Extended Bold (`assets/polices/gt-flexa-extended-bold.otf`, fallback Manrope ExtraBold local) → `ExtrudeGeometry`, depth ≈ 0.16×size, bevel large (0.038×size, 10 segments) — c'est le chanfrein qui porte le liseré arc-en-ciel.

## Éclairage (plateau)
- Hemisphere blanc rosé/bleu 0.18
- Key chaude `#fff2e0` 1.4 en haut-gauche (rase les biseaux)
- Fill bleue `#9db8ff` 0.35 bas-droite
- Rim blanche 1.1 derrière (détache les contours)
- Kicker rose `#ff9ed8` 0.5 latéral

## Cadrage/caméra
FOV 26, `camZ = (H/2)/tan(FOV/2)` → 1 unité monde = 1 px à z=0. Scale mot = `W/tw` (100 % largeur), `baseY = -H/2 + th*scale*0.5` (à fleur du bas). Zoom scroll : `baseScale*(1+sp*0.55)`, `y -= sp*H*0.12`.

## Exposition / étalonnage (bracelets process — `assets/scripts/process-bands.js`)
Ordre : scène HDR linéaire (RT HalfFloat, MSAA 4) → compteur 64×36 (log2 L pondéré par un masque des objets + poids centre, encodé R/G, lecture async `readRenderTargetPixelsAsync` toutes les 220 ms) → exposition adaptée (KEY 0.5, clamp ±0.5 EV, 2.6 s⁻¹ vers plus sombre, 0.9 s⁻¹ vers plus clair) → tone map Khronos Neutral (UNIQUE propriétaire, passe finale ; `renderer.toneMapping` reste NoToneMapping) → LUT 32³ générée (domaine : linéaire display-referred post-tone-map, sortie linéaire) → encodage sRGB manuel une seule fois. Le fond hors objets est recomposé tel quel via le masque → raccord exact avec la page CSS. Mobile/LOW et reduced-motion : pas de mesure, exposition 1.

## Debug
`host.__dbg = {THREE, scene, renderer, glassMat, bgMesh}` + compteur `window.__nueeInits` + `preserveDrawingBuffer: true` (sinon les captures lisent un canvas vide).
