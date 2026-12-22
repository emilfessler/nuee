# Thème WordPress « nuée »

## Installation (une fois)
1. **Extensions → Ajouter** : installer et activer **Advanced Custom Fields** (gratuit). Pour le multilingue, installer aussi **Polylang** (gratuit).
2. Vidéos verticales : rien à téléverser. Les 21 projets qui en ont les lisent depuis `https://emilfessler.github.io/nuee/assets/projets/` (liste dans `seed/reels-github.json`). Mise à jour 2.1 d'un site existant : la section « Vidéos verticales » des projets concernés est remplacée une fois, à la première visite de l'administration ; l'ancien contenu reste dans les révisions.
   Mise à jour 2.20 : « Outils > Vidéos du site » copie ces vidéos et leurs aperçus dans la Médiathèque, une par une, puis remplace le lien GitHub du projet. L'ancien contenu est gardé dans le champ `_nuee_avant_transfert` et dans les révisions.
3. Visuels des projets : 18 projets sans image reçoivent une image de carte (tirée du Drive de Romain ou d'une vidéo), listée dans `seed/visuels-github.json`. Mise à jour 2.2 : à la première visite de l'administration, ces images sont téléchargées depuis GitHub Pages dans la Médiathèque et posées dans « Image de la carte », seulement si le champ est vide.
   Mise à jour 2.4 (livraison de Romain du 21.12, `seed/maj-2112.json`) : la vidéo YouTube 16:9 est ajoutée à six fiches (L'Éthique helvétique, Le Club, Explore Demain, Room 41, Les Hymnes, MASC'OFF), et MASC'OFF et Le Club reçoivent une nouvelle image de carte et d'en-tête. Ces champs sont remplacés une fois ; l'ancien contenu reste dans les révisions.
   Mise à jour 2.5 : Secours populaire × Louis Mana reçoit sa vidéo verticale (master du Drive, compressé) et une image de carte tirée de la vidéo.
   Mise à jour 2.6 : Histoires de programmateur·ices reçoit les 5 capsules verticales de Case à chocs (compressées) et une nouvelle image de carte tirée de l'EP2.
   Mise à jour 2.7 : Axel Bernard reçoit son portrait et son avatar au survol (style tatouage), seulement si ses champs photo sont vides.
4. **Apparence → Thèmes → Ajouter → Téléverser** : `nuee.zip` → Activer.
   À l'activation, les 24 projets, les logos, l'équipe, les offres et la page « Mentions légales » sont importés avec leurs images. Les vidéos de l'étape 2 sont retrouvées dans la Médiathèque par leur nom.
   - Si l'import a été interrompu : **Apparence → Contenu nuée → Importer**. Rien n'est créé en double.
5. **Réglages → Permaliens** : choisir « Titre de la publication », puis Enregistrer. Les adresses deviennent `/realisations/nom-du-projet/`, `/approche/`, `/equipe/`, `/jobs/`, `/contact/`.

## Guide client — modifier le site
Le tableau de bord affiche un encadré **« Modifier le site nuée »** avec un raccourci vers chaque rubrique.

**Projets**
- *Ajouter* : Projets → Ajouter.
  1. En haut : la grande image, le titre, le client et le type de projet se modifient directement sur la page (survol de l'image : **Changer l'image**, **Recadrer**). L'image de la carte et la catégorie sont à droite, onglet Projet → **Carte du projet**.
  2. En dessous : le contenu de la page se compose avec des **sections nuée**. Un nouveau projet démarre avec Introduction, Le défi, Image pleine largeur, Résultats et Galerie.
- *Sections disponibles* (bouton **+**, catégorie « Sections nuée ») :
  - Introduction : grande phrase d'ouverture ; le format et le client sont ajoutés tout seuls.
  - Le défi : grand titre, approche, objectif, étiquettes.
  - Texte : titre à gauche, paragraphe à droite, fond clair ou blanc.
  - Image pleine largeur : bandeau panoramique.
  - Deux images : côte à côte, en paysage ou en portrait.
  - Résultats : une carte par ligne.
  - Chiffres clés : 3 cartes « chiffre + légende », chacune masquable (bouton sous la carte ou barre latérale) ; la section entière peut aussi être masquée. Une carte vide n'apparaît pas.
  - Vidéo YouTube / Vimeo : lien, avec image d'aperçu facultative.
  - Vidéos verticales (iPhone) : MP4 de la Médiathèque, adresse d'un MP4 en ligne ou YouTube Short, avec un lien « voir sur le réseau ».
  - Galerie défilante : images qui défilent en continu, en paysage ou en portrait.
- *Réordonner une section* : flèches ↑ ↓ de la barre du bloc. *Supprimer* : ⋮ → Supprimer. Chaque section peut être utilisée plusieurs fois.
- *Mise en page* : elle reste celle du site (typo, couleurs, animations). On choisit seulement quelles sections apparaissent et dans quel ordre.
- *Ordre des projets* : encadré « Attributs » à droite, champ **Ordre** (0 = premier).
- *Retirer un projet* : le passer en brouillon (il disparaît du site sans être supprimé), ou le mettre à la corbeille.

**Logos clients** : un logo = une fiche (nom, image à fond transparent, hauteur en pixels pour équilibrer visuellement). L'ordre se règle avec le champ Ordre.

**Équipe** : nom, rôle, portrait vertical. La photo « au survol » est facultative. Les portraits sont replacés au hasard à chaque visite.

**Offres d'emploi** : intitulé, contrat, lieu, description. Ajouter la fiche de poste dans « Offre d'emploi (PDF) » : le bouton « Voir l'offre d'emploi » ouvre ce fichier. Sans PDF, le bouton n'apparaît pas. Les trois offres d'exemple sont importées en brouillon. Pour retirer une offre, la passer en brouillon.

**Mentions légales** : Pages → Mentions légales. Le texte fourni est une base à faire valider.

Tailles d'images conseillées : 2560 px de large pour les en-têtes, 1600 px pour les cartes et la galerie. WordPress crée lui-même les versions réduites.

## Multilingue (Polylang)
- **Langues → Langues** : ajouter le français (par défaut) puis les autres langues. Accepter « attribuer la langue par défaut à tout le contenu ».
- **Projets et offres** se traduisent : dans la liste, cliquer sur le « + » de la colonne de la langue. Un projet sans traduction n'apparaît pas dans cette langue.
- **Logos et équipe** sont communs à toutes les langues.
- Les adresses deviennent `/en/realisations/…`.
- Limite : les textes fixes de l'interface (menu, titres de sections, accueil, services, approche, formulaire) restent en français. Les traduire demande une évolution du thème.

## Technique
- Le site public reste la page animée `site.html`. Les contenus WordPress lui sont transmis à chaque affichage (`window.NUEE_DATA`). Chaque page et chaque projet a sa propre adresse, avec son titre, sa description et son image de partage.
- Sans ACF, le site s'affiche quand même avec le contenu déjà saisi, mais les champs ne sont plus modifiables.
- Les extensions qui ajoutent des éléments au site public (statistiques, cookies…) ne s'y affichent pas, parce que la page n'appelle pas `wp_head`. Pour les statistiques, ajouter le script directement dans `site.html`.
- Formulaire de contact : renseigner l'endpoint Formspree dans `site.html` (chercher « formspree »).
- Performance : `.htaccess` active la compression et le cache navigateur. Activer aussi le cache et le CDN Infomaniak.
