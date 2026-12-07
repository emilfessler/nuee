# Audit technique : Nuee Site.dc.html
9 nov. 2026 · analyse statique du code · WCAG 2.2 AA · audit précédent : 12 oct. (58/100)

**Score : 76/100.** Le P0 d'octobre est réglé (contrôles clavier, formulaire, modale, métadonnées, URL par page). Il reste un vrai bloquant : le titre principal est illisible.

| Axe | Oct. | Nov. | Résumé |
|---|---|---|---|
| Accessibilité | 4 | 7 | 57 contrôles sur 59 ont role, tabIndex et clavier. Le contraste du h1 hero échoue |
| Performance | 6 | 8 | Squelette HTML, 3D au premier geste, WebP, lazy. Reste 390 ms de blocage |
| Responsive | 7 | 7 | 16 media queries (11 avant), 3 tailles sous 12px sur mobile |
| Robustesse / prod | 4 | 9 | Envoi réel, validation, honeypot, `lang`, OG, `<main>`, `pushState` |
| Cohérence du code | 6 | 5 | 104 `!important` (29 avant) |

---

## P0 : bloquant

1. **Titre du hero blanc sur fond pastel.** « Les audiences digitales sont exigeantes… » est en `#ffffff`, sans ombre, sur `#cbdcfb → #fbd4e9`. Le contraste est d'environ 1,2:1, sous le seuil de 3:1 exigé même pour un grand titre. C'est le texte le plus important du site, et le LCP. *WCAG 1.4.3.*
   → Option A : encre `#2c313d`. Option B : garder le blanc avec un `text-shadow` ardoise diffus (`0 2px 40px rgba(44,49,61,.35)`), à valider à l'œil. A est conforme sans réserve. B est une décision de direction artistique.

## P1 : à corriger

2. **`prefers-reduced-motion` partiel.** La 3D le respecte (`__REDUCED`). En CSS, seuls le menu et les cartes Réalisations sont couverts, alors qu'il y a 48 animations inline et 24 `@keyframes` : marquee, drift, gradSlide, parallaxe, carrousel. *WCAG 2.3.3.*
   → Ajouter une règle globale dans `<helmet>` : `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; } }`, et couper la parallaxe JS sous la même condition.
3. **Deux overlays cliquables sans rôle.** Le fond de la modale (l.~254) est acceptable, puisque Échap et ✕ existent. En revanche, le voile `r.toggle` des reels (l.~846) est la seule façon de lancer une vidéo à la souris et n'a ni `role="button"`, ni `aria-label`, ni clavier.
4. **Cibles tactiles.** Instagram, LinkedIn et TikTok font 30×30, le ✕ de la modale 34×34. Le minimum de 24px est respecté, mais pas la recommandation de 44px sur mobile. → Agrandir la zone cliquable avec `padding` ou un pseudo-élément, sans changer le visuel.
5. **Textes sous 12px sur mobile.** Trois règles en `10.5px !important` et `11.5px !important` (l.103, 105, 109), dans la matrice et les étapes de l'Approche. → 12px minimum.
6. **Accent en texte.** `#6f7ae0` sur papier donne 3,5:1. Il est utilisé deux fois en couleur de texte et huit fois en fond (le blanc dessus donne 3,8:1). → Passer en `#5560cc` (4,6:1) pour le texte et les fonds porteurs de texte, et garder `#6f7ae0` pour les points et le focus.
7. **Images sans dimensions.** 15 `<img>` sur 17 n'ont ni `width` ni `height`, ce qui cause du CLS sur les logos et les vignettes. Aucun `srcset`, donc les mobiles téléchargent la version desktop. → Ajouter `width`/`height` (ou `aspect-ratio`) et un `srcset` 800/1600 sur les visuels de projet.

## P2 : dette

8. **104 `!important` et 16 breakpoints** (540, 560, 620, 640, 720, 760, 780, 820, 860, 900, 1024, 1040, plus des requêtes en hauteur et en ratio). C'est la principale régression depuis octobre. → Consolider en 3 paliers (560 / 900 / 1240) côté thème WordPress, où le CSS peut vivre en classes.
9. **Formulaire Contact dupliqué** (accueil l.549 et page contact l.1343), avec le même état et le même `id="form-status"`. Si les deux sont montés en même temps, on a un id dupliqué et un `aria-describedby` ambigu. → Un seul bloc, ou un id par instance.
10. **8 `<h1>`.** Un seul est rendu par page (pages via `sc-if`), c'est correct. Il faut vérifier côté WP que chaque template n'en émet qu'un.
11. **Wordmarks en PNG** (`nuee-wordmark-dark/white.png`, `iphone-frame.png`, logos clients). → WebP ou SVG.

## Ce qui est bien
- Clavier : 48 `role="button"`, 62 `tabIndex`, 21 `aria-label`, focus visible stylé et lien d'évitement présent.
- Formulaires : `autocomplete` correct sur tous les champs, `aria-invalid`, `aria-describedby`, `role=status`, honeypot et consentement explicite.
- Modale : `role="dialog"`, `aria-modal`, piège de focus et Échap.
- Toutes les `<img>` ont un `alt` (décoratives en `alt=""`), et les trois `<iframe>` ont un `title`.
- Performance : FCP 1,2 s, LCP 1,8 s, 3D différée, 15 images sur 17 en lazy, aucune ressource CDN bloquante.

## Ordre conseillé
1. P0 1 (contraste du h1) : 5 minutes, mais il faut choisir A ou B.
2. P1 2 et 3 : `harden`, environ 30 minutes.
3. P1 4 à 7 : `polish`.
4. P2 8 et 9 : lors du passage CSS en classes dans le thème WP.
