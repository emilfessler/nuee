# DESIGN.md — nuée

Source de vérité visuelle du site `Nuee Site.dc.html`, extraite du code (oct. 2026). Studio de contenu vidéo court, basé à Lausanne. Ton : clair, aérien, précis. Un seul moment spectaculaire, le verre dichroïque 3D ; tout le reste se met en retrait autour de lui.

## Monde visuel
- **Matière** : du verre dichroïque sur un papier bleu très pâle. Les reflets irisés apparaissent sur les arêtes, jamais sous forme d'aplats.
- **Lumière** : fond clair, encre ardoise, aucune surface noire sauf pour les médias (vidéo `#141720`).
- **Signature** : le mot « nuée » en verre 3D (hero et loader), les icônes en verre des Services, et le dégradé irisé animé du logo. Ne pas multiplier les effets irisés ailleurs.
- **Anti-références** : néon, glassmorphism décoratif empilé, dégradés de fond agressifs, mode sombre « tech ».

## Couleur
| Rôle | Valeur |
|---|---|
| Fond page | `#f5f7fc` |
| Surface carte | `#ffffff` |
| Encre (titres, CTA plein) | `#2c313d` |
| Texte secondaire | `#4c525f` (navigation), `#5b6272` (paragraphes) |
| Texte discret (eyebrows, méta) | `#8d93a3`, `#9aa0b0` (voir Dettes) |
| Accent (survol de lien, métriques, point d'état) | `#6f7ae0` |
| Filets | `rgba(44,49,61, .10 / .14 / .22)` (léger / standard / bordure de bouton) |
| Fond média | `#141720` ; voile overlay `rgba(28,32,42,.55)` |
| Dégradé irisé (logo uniquement) | `#4f74e0 → #8a5fd8 → #d4589f → #3a9fb8`, `gradSlide 7s linear infinite` |
| Lavis de marque (en-tête de la modale) | `linear-gradient(135deg, #dfe8fb, #f4f2fc 52%, #fbe4f2)` |
| CTA verre « Parler à un expert » | `rgba(203,221,253,.55)` ; au survol `linear-gradient(110deg, rgba(120,162,246,.75), rgba(58,110,226,.98), …)` |

Teintes de fond par icône verre Services : `#f3f4f8/#eceef3` (play), `#e9effb/#dee6…` (social), `#efedfd/#e4e1fb` (chat).

## Typographie
Une seule famille : **Bricolage Grotesque** (Google Fonts, axes opsz 12–96, wght 200–800), avec repli Helvetica. Le verre 3D utilise **GT Flexa Extended Bold**, en local (`assets/`).

| Niveau | Taille | Graisse | Interlignage | Approche |
|---|---|---|---|---|
| Display (H1 de page) | `clamp(48px, 8vw, 128px)` | 500 | .96 | -0.05em |
| H1 sur image (projet) | `clamp(34px, 5.4vw, 84px)` | 500 | 1 | -0.045em, blanc + `text-shadow 0 2px 30px rgba(20,23,32,.35)` |
| H2 de section | `clamp(30px, 3.6vw, 54px)` | 500 | 1.05 | -0.035em |
| H2 éditorial | `clamp(26px, 2.8vw, 42px)` | 500 | 1.12 | -0.035em, `max-width 22ch` |
| H3 de carte | `clamp(22px, 1.7vw, 27px)` | 500 | 1.12 | -0.03em, `max-width 16ch` |
| Chiffre clé | `clamp(38px, 4.4vw, 68px)` | 600 | .95 | -0.045em, `tabular-nums` |
| Corps | 15px à `clamp(15px, 1.2vw, 18px)` | 400 | 1.5–1.6 | 0, `max-width 34–44ch` |
| Eyebrow / méta | 11–12px | 300 | — | +0.06 à +0.14em, MAJUSCULES |
| Libellé de champ | 13px | 500 | — | -0.01em |

Règles : `text-wrap: pretty` partout (et `balance` pour les gros chiffres). Les eyebrows numérotés suivent le format `01 — Titre`. Les titres ne dépassent jamais 600 de graisse.

## Forme et espace
- **Rayons** : `999px` pour les pilules (boutons, en-tête, navigation), `12px` pour les champs et créneaux, `20px` pour les cartes de stats, `22px` pour les médias (cartes projet, vidéo), `26px` pour les panneaux (modale, formulaire).
- **Conteneurs** : contenu `max-width 1240px`, sections larges `1760px`. Gouttières latérales `clamp(20px, 5vw, 64px)`.
- **Grilles** : `repeat(auto-fit, minmax(min(100%, 240–260px), 1fr))`, avec `gap: clamp(18px, 2.6vw, 40px)` à `clamp(24px, 4vw, 64px)`. Mise en page en flex/grid avec `gap`, jamais par marges entre éléments frères.
- **Séparation** : on sépare par filet supérieur (`border-top 1px rgba(44,49,61,.14)` + `padding-top 14–18px`) plutôt que par des boîtes. Les cartes blanches sont réservées aux stats.

## Composants
- **En-tête** : pilule fixe flottante (`top 14px`, `width min(1240px, 100% − marges)`). Verre clair : `rgba(255,255,255,.55)`, bordure `rgba(255,255,255,.85)`, `blur(16px) saturate(150%)`. Elle se masque en scroll descendant.
- **Navigation** : un indicateur pilule glisse sous l'élément survolé (dégradé blanc, ombre `0 6px 14px rgba(44,49,61,.14)`, transition .42s). Libellés à 450 / `#4c525f`, actif en `#2c313d`.
- **Boutons** : *plein* `#2c313d` / blanc, survol `#6f7ae0`. *Contour* `1px rgba(44,49,61,.22)`. *Verre* (CTA d'en-tête et formulaire) comme l'en-tête. Padding `12–17px × 22–32px`.
- **Champs** : `padding 14px 16px`, rayon 12, `border 1px rgba(44,49,61,.12)`, libellé visible au-dessus.
- **Carte projet** : média aux ratios variables (`p.ratio`, `grid-column: p.span`) et rayon 22. Dessous : filet puis ligne numéro, client et type, puis description et métrique en accent.
- **Carrousel portfolio** (accueil) : cartes `9/13` en arc, glissement avec inertie, inclinaison au pointeur. Bords fixes en flou progressif avec une légère aberration chromatique.
- **Lecteur vidéo** : 16/9 sur `#141720`, rayon 22. Overlay maison : bouton play en verre, barre de lecture avec temps, bouton muet. Aucun habillage YouTube visible.
- **Modale de réservation** : panneau blanc, rayon 26, ombre `0 40px 120px rgba(20,23,32,.35)`. Calendrier à cellules rondes, créneaux en pilules rayon 12.

## Mouvement
- **Courbe maison** : `cubic-bezier(.2,.8,.2,1)`. Durées : .25s (couleur), .35–.55s (transformations), 1s (entrées de page).
- **Entrées** : `rise` (translateY 34px → 0, fondu) et `riseBig` (70px). Pilotées au scroll par `animation-timeline: view()` (plage `entry 0% cover 24–26%`), ou par `[data-inview]` / `[data-reveal]` en JS.
- **Parallaxe** : visuel d'ouverture du projet (`scale 1.25`, jusqu'à −45 %), texte du hero qui s'efface en descendant.
- **Compteurs** : `[data-count]` part de 0 jusqu'à la valeur finale à l'entrée dans l'écran.
- **Ambiance** : `drift` / `drift2` (halos lents), `marquee` (logos clients), `gradSlide` (logo). Au survol des cartes Services, le visuel se floute (`blur 16px`, opacité .45) et le texte apparaît.
- **Loader** : « n » en verre qui tourne, barre de 2px `loadBar 1.1s`.

## Verre 3D
La recette fait autorité dans `skills/verre-dichroique-3d.md`, avec `assets/scripts/nuee-3d.js` (mot) et `assets/scripts/glass-obj.js` (icônes) comme références. Points non négociables :
- `NoToneMapping`
- fond réfracté porté par la scène
- environnement noir avec éclats spectraux
- `MeshPhysicalMaterial` (transmission 1, ior 1.6, dispersion 3, iridescence 1)
- `FrontSide`

Budget performance :
- chargement différé à l'entrée dans l'écran ;
- résolution réduite sur mobile ;
- 30 fps maximum pour les éléments lourds.

## Responsive
- Breakpoints observés : 560, 620, 720, 780, 820, 860, 900, 1024px, plus des requêtes en hauteur (700, 900) pour le visuel d'ouverture du projet.
- Sous 900px : la colonne épinglée de la page projet repasse dans le flux, les étapes s'empilent, les portraits passent à 2 de front (68vw sous 560px).
- `@media (hover: none)` : les textes des Services sont affichés en permanence.
- Le menu mobile est plein écran, avec des liens de `clamp(36px, 11vw, 64px)` et un bouton burger de 44×44.

## Dettes connues (à traiter en audit)
- **Contraste** : `#8d93a3` sur `#f5f7fc` donne environ 3:1 et `#9aa0b0` environ 2.5:1, pour des textes de 11–12px en graisse 300. Les deux sont sous le seuil AA. Piste : passer à `#6b7182` minimum pour les eyebrows.
- **Accessibilité** : de nombreux contrôles sont des `<div onClick>` (navigation, boutons, cellules du calendrier), sans focus clavier ni rôle.
- **Styles** : beaucoup de `!important` dans les media queries, parce que les styles sont en ligne. À consolider si le site passe sous WordPress.
- Les breakpoints sont nombreux et irréguliers. Ils peuvent être rationalisés en 3 paliers : 560 / 900 / 1240.
