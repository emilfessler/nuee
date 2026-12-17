# nuée — design system

Studio de contenu vidéo court, basé à Lausanne (19A chemin de Montolivet, 1006). Positionnement : « à mi-chemin entre la société de production et l'agence marketing », social media first. Signature : **Petits écrans, grandes idées.**

Produit couvert : **le site vitrine** (`Nuee Site.dc.html`, 6 pages : Accueil, Approche, Réalisations, Projet, Studio/Who, Jobs, Contact), également exporté en thème WordPress (`export/wordpress/nuee/`).

Sources : code du site dans ce projet, `docs/DESIGN.md` (extraction visuelle d'oct. 2026), `skills/verre-dichroique-3d.md` (recette du verre 3D). Pas de Figma ni de dépôt Git.

## Index
- `styles.css` — point d'entrée unique (imports seulement).
- `ds/tokens/` — `fonts`, `colors`, `typography`, `spacing`, `effects`, `motion` (+ keyframes).
- `ds/components/` — primitives React : **brand** (Wordmark), **actions** (Button, IconButton), **type** (Eyebrow, Meta), **forms** (Field), **navigation** (Header, FilterChips), **content** (Stat, GlassPanel, ProjectCard, ServiceCard), **layout** (Footer).
- `ds/ui_kits/site/` — recréation cliquable Accueil / Réalisations / Contact.
- `ds/guidelines/` — cartes de fondations (couleurs, type, espace, effets, marque).
- `ds/loader.js` — charge les .jsx sans bundler pour les aperçus.
- `assets/` — logotypes, verre « n », logos clients, polices, scripts 3D, photos Fedpol, portraits.
- `SKILL.md` — version Agent Skill.

## Content fundamentals
- **Langue** : français de Suisse romande, guillemets « », espaces fines avant ponctuation haute (« +30 % », « 48 h »). Écriture inclusive au point médian quand utile (« créateurs·trices »).
- **Voix** : « nous » pour le studio, « vous » pour le client. Jamais de « je ».
- **Ton** : affirmé, sobre, anti-bullshit. Phrases courtes, souvent en contraste : « Un actif médiatique, pas une vidéo de plus. » · « Remplir des feeds sans but ne nous intéresse pas. » · « une première lecture, pas un devis automatique ».
- **Casse** : phrase normale partout ; la marque toujours en minuscules **nuée**. Capitales réservées aux eyebrows et méta (via CSS).
- **CTA** : infinitif ou nominal, sans point : « Parler à un expert », « Nos services », « Voir les réalisations », « Notre approche → ».
- **Chiffres** : preuve plutôt qu'adjectif — « +38% de complétion », « Coût par vue −41% », avec la source citée en méta (« Source : McKinsey »).
- **Emoji** : jamais. Seuls caractères-icônes : flèche « → », séparateur « · », tiret cadratin « — » dans « 01 — Le studio ».

## Visual foundations
- **Monde** : verre dichroïque sur papier bleu très pâle (`#f5f7fc`). Clair et aérien ; encre ardoise `#2c313d`, jamais de noir pur. Un seul moment spectaculaire par écran (le mot « nuée » en verre 3D, ou les objets en verre des Services) ; tout le reste se met en retrait.
- **Couleur** : neutres ardoise en 6 paliers, un seul accent `#6f7ae0` (survol de CTA, focus, métriques, point d'état). L'irisé (`--grad-iris`) est réservé au logo. Surfaces sombres : médias (`#141720`) et pied de page (`#2c313d`).
- **Fonds** : lavis pastel bleu → lilas → rose (`--grad-hero`, `--grad-contact`, `--grad-page`) en tête de page, avec halos radiaux flous qui dérivent lentement (`drift` 24–28 s) ou suivent la souris (parallaxe). Le reste de la page sur papier uni. Pas de texture, pas de grain, pas de motif.
- **Type** : une seule famille, Bricolage Grotesque (opsz 12–96). Titres 500 (jamais > 600), approche négative forte (−0.03 à −0.05em), interlignage serré (.96–1.12). Corps 400 en #5b6272, 1.5–1.6, mesure 34–46ch. Méta en 300 capitales +0.08–0.14em. `text-wrap: pretty/balance`. GT Flexa Extended Bold uniquement dans la géométrie 3D.
- **Espace** : conteneur 1240 (contenu) / 1760 (sections larges), gouttières `clamp(20px, 5vw, 64px)`, haut de page 120–170px pour laisser l'en-tête flotter. Généreux, beaucoup d'air.
- **Séparation** : filet supérieur 1px `rgba(44,49,61,.14)` + 14–18px de padding, plutôt que des boîtes. Les cartes pleines sont rares.
- **Rayons** : pilule 999 pour tout ce qui est cliquable ; 12 champs ; 20 stats ; 22 médias ; 26 panneaux ; 28–40 cartes Services.
- **Cartes** : (1) projet = média arrondi 22 sans bordure ni ombre + filet + texte ; (2) Services = dégradé pastel, aucun contour ; (3) panneau formulaire = blanc + ombre très diffuse `0 24px 60px rgba(44,49,61,.10)` ; (4) panneau verre = blanc 55 % + blur.
- **Transparence & flou** : verre clair `rgba(255,255,255,.55)` + `blur(16px) saturate(150%)` + bordure blanche 85 % — uniquement pour l'en-tête, les CTA sur lavis, les filtres et un panneau Contact. Jamais empilé.
- **Ombres** : quasi absentes ; pastille de nav, panneau formulaire, modale (`0 40px 120px rgba(20,23,32,.35)`). Pas d'ombre intérieure hors liseré blanc de la pastille.
- **Imagerie** : vidéo/photo réelle, plein cadre, sans filtre de couleur ; logos clients en silhouettes blanches.
- **Mouvement** : courbe maison `cubic-bezier(.2,.8,.2,1)`. Entrées `rise` (34px) / `riseBig` (70px) en fondu, pilotées au scroll (`animation-timeline: view()`). Compteurs qui montent. Parallaxe douce. Pas de rebond.
- **Survol** : CTA plein → accent ; contour → bordure encre ; verre → blanc plein ; CTA expert → dégradé bleu animé + scale 1.06 ; lien → encre ; carte projet → média scale .985 ; carte Services → translateY −6px + visuel flouté qui révèle le texte. Pas d'état pressé spécifique.
- **Fixe** : en-tête pilule à 14px du haut, masqué en scroll descendant. Menu mobile plein écran sous 1040px.

## Iconography
- Pas de système d'icônes : le site n'en utilise presque pas. Seules icônes = **Instagram, LinkedIn, TikTok** (SVG inline extraits du code, dans `IconButton`), en pastille ronde à trait 1.6.
- Les « icônes » Services sont des **objets en verre 3D** (`assets/scripts/glass-obj.js`, shapes play / social / chat), pas des pictos.
- Caractères : « → » pour les liens, « · » comme séparateur. Pas d'emoji, pas de police d'icônes.
- Si une icône d'interface est indispensable, utiliser Lucide (trait 1.5–1.6, `currentColor`) — *substitution, à valider*.

## Logos & assets
- `assets/marque/nuee-wordmark-dark.png` / `-white.png` (logotype), `n-glass-trim.webp` (« n » en verre). Pas de SVG du logotype : **à fournir**.
- Logos clients HD dans `assets/logo-*.png` (sources SVG dans `assets/logos-clients/sources/`). MB&F encore en basse définition.

## Intentional additions
- `GlassPanel` et `Meta` : factorisent des motifs répétés en ligne dans le site.
- `ds/loader.js` : nécessaire pour prévisualiser les .jsx sans build.

## Dettes connues
Voir `docs/DESIGN.md` § Dettes : contraste des méta `#8d93a3`/`#9aa0b0` sous AA à 11–12px ; contrôles en `<div onClick>` dans le site (les composants du DS utilisent `button`/`a`).
