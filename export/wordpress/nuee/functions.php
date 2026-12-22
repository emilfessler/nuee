<?php
/**
 * nuée — thème WordPress.
 * Le site public reste la page animée (site.html) ; ses contenus viennent de l'administration :
 * Projets, Logos clients, Équipe, Offres d'emploi, et la page « Mentions légales ».
 * Champs d'édition : plugin gratuit Advanced Custom Fields (ACF). Multilingue : Polylang (facultatif).
 */

// La barre WordPress s'affiche sur le site pour les personnes connectées qui peuvent modifier les contenus, jamais pour les visiteurs.
add_filter('show_admin_bar', function () { return current_user_can('edit_posts'); });
add_action('after_setup_theme', function () {
	add_theme_support('title-tag');
	add_theme_support('post-thumbnails');
	add_theme_support('editor-styles');
});

const NUEE_SECTIONS = ['approche' => 'approche', 'realisations' => 'travaux', 'equipe' => 'studio', 'jobs' => 'jobs', 'contact' => 'contact'];

/* ---------------------------------------------------------------- Types de contenu */

add_action('init', function () {
	$common = ['public' => true, 'show_in_rest' => true, 'has_archive' => false, 'exclude_from_search' => true];
	register_post_type('projet', $common + [
		'labels' => nuee_labels('Projet', 'Projets', 'un projet'),
		'menu_icon' => 'dashicons-format-video', 'menu_position' => 5,
		'supports' => ['title', 'editor', 'page-attributes'],
		'rewrite' => ['slug' => 'realisations', 'with_front' => false],
		'template' => [['nuee/intro'], ['nuee/defi'], ['nuee/image'], ['nuee/chiffres', ['label' => 'Résultats']], ['nuee/texte', ['label' => 'Résultats']], ['nuee/galerie']],
	]);
	register_post_type('logo', ['public' => false, 'show_ui' => true, 'show_in_rest' => true,
		'labels' => nuee_labels('Logo client', 'Logos clients', 'un logo'),
		'menu_icon' => 'dashicons-awards', 'menu_position' => 6, 'supports' => ['title', 'page-attributes']]);
	register_post_type('membre', ['public' => false, 'show_ui' => true, 'show_in_rest' => true,
		'labels' => nuee_labels('Membre', 'Équipe', 'un membre'),
		'menu_icon' => 'dashicons-groups', 'menu_position' => 7, 'supports' => ['title', 'page-attributes']]);
	register_post_type('offre', ['public' => false, 'show_ui' => true, 'show_in_rest' => true,
		'labels' => nuee_labels('Offre d’emploi', 'Offres d’emploi', 'une offre'),
		'menu_icon' => 'dashicons-id', 'menu_position' => 8, 'supports' => ['title', 'page-attributes']]);
});

function nuee_labels($one, $many, $a) {
	return ['name' => $many, 'singular_name' => $one, 'menu_name' => $many, 'add_new' => 'Ajouter', 'add_new_item' => 'Ajouter ' . $a,
		'edit_item' => 'Modifier', 'all_items' => 'Tous les ' . mb_strtolower($many) , 'search_items' => 'Rechercher', 'not_found' => 'Aucun élément'];
}

// Le titre de chaque fiche : libellé clair dans l'éditeur
add_filter('enter_title_here', function ($t, $post) {
	return ['projet' => 'Titre du projet', 'logo' => 'Nom du client', 'membre' => 'Prénom et nom', 'offre' => 'Intitulé du poste'][$post->post_type] ?? $t;
}, 10, 2);

/* ---------------------------------------------------------------- Blocs des pages projet */

const NUEE_BLOCKS = ['intro', 'defi', 'texte', 'image', 'duo', 'resultats', 'chiffres', 'video', 'verticales', 'galerie'];

add_action('init', function () {
	wp_register_script('nuee-blocks', get_template_directory_uri() . '/blocks/nuee-blocks.js', ['wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-core-data', 'wp-plugins', 'wp-editor', 'wp-dom-ready'], filemtime(get_template_directory() . '/blocks/nuee-blocks.js'), true);
	wp_localize_script('nuee-blocks', 'NUEE_EDITOR', ['theme' => get_template_directory_uri()]);
	foreach (NUEE_BLOCKS as $b) register_block_type('nuee/' . $b, ['editor_script' => 'nuee-blocks', 'render_callback' => '__return_empty_string']);
});
add_filter('block_categories_all', function ($cats) { array_unshift($cats, ['slug' => 'nuee', 'title' => 'Sections nuée']); return $cats; });
// Dans un projet, seules les sections nuée sont proposées (la mise en page reste celle du site)
add_filter('allowed_block_types_all', function ($allowed, $ctx) {
	if (!empty($ctx->post) && $ctx->post->post_type === 'projet') return array_map(function ($b) { return 'nuee/' . $b; }, NUEE_BLOCKS);
	return $allowed;
}, 10, 2);
// Aperçu fidèle dans l'éditeur : typo et styles du site chargés dans la zone d'édition (iframe comprise)
add_action('after_setup_theme', function () {
	add_editor_style(['https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..600&display=swap', 'blocks/editor.css']);
});

function nuee_sections($content) {
	$out = [];
	$lines = function ($s) { return nuee_lines($s); };
	foreach (parse_blocks($content) as $b) {
		if (strpos((string) $b['blockName'], 'nuee/') !== 0) continue;
		$a = $b['attrs'] ?? []; $t = substr($b['blockName'], 5); $g = function ($k, $d = '') use ($a) { return $a[$k] ?? $d; };
		switch ($t) {
			case 'intro': $out[] = ['type' => 'intro', 'texte' => $g('texte')]; break;
			case 'defi': $out[] = ['type' => 'defi', 'label' => $g('label'), 'titre' => $g('titre'), 'approche' => $g('approche'), 'objectif' => $g('objectif'), 'points' => $lines($g('points'))]; break;
			case 'texte': $out[] = ['type' => 'texte', 'label' => $g('label'), 'titre' => $g('titre'), 'texte' => $g('texte'), 'fond' => $g('fond', 'clair')]; break;
			case 'image': if ($g('image')) $out[] = ['type' => 'image', 'src' => nuee_img($g('image'))]; break;
			case 'duo': $out[] = ['type' => 'duo', 'images' => array_values(array_filter(array_map(function ($i) { return nuee_img($i, '1536x1536'); }, (array) $g('images', [])))), 'format' => $g('format', 'paysage')]; break;
			case 'resultats': $out[] = ['type' => 'resultats', 'label' => $g('label'), 'items' => $lines($g('items'))]; break;
			case 'chiffres': $out[] = ['type' => 'chiffres', 'label' => $g('label'), 'titre' => $g('titre'), 'masque' => !empty($g('masque')), 'items' => array_slice(array_values(array_filter((array) $g('items', []), function ($i) { return empty($i['off']) && (!empty($i['v']) || !empty($i['l'])); })), 0, 3)]; break;
			case 'video': $vu = $g('fichier') ? (string) wp_get_attachment_url((int) $g('fichier')) : $g('url'); if ($vu) $out[] = ['type' => 'video', 'label' => $g('label'), 'url' => $vu, 'poster' => nuee_img($g('apercu'), 'large')]; break;
			case 'verticales':
				$v = []; $p = [];
				foreach ((array) $g('videos', []) as $x) {
					$f = !empty($x['fichier']) ? wp_get_attachment_url((int) $x['fichier']) : '';
					if (!$f && !empty($x['url']) && preg_match('~^https?://~', $x['url'])) $f = esc_url_raw($x['url']);
					if (!$f && !empty($x['short']) && preg_match('~(?:shorts/|youtu\.be/|watch\?v=|embed/)([\w-]{6,})~', $x['short'], $mm)) $f = 'yt:' . $mm[1];
					if ($f) { $v[] = $f; $p[] = nuee_img($x['apercu'] ?? 0, '1536x1536') ?: (!empty($x['apercuUrl']) ? esc_url_raw($x['apercuUrl']) : ''); }
				}
				if ($v) $out[] = ['type' => 'verticales', 'label' => $g('label'), 'videos' => $v, 'posters' => $p, 'lien' => $g('lien')];
				break;
			case 'galerie': $out[] = ['type' => 'galerie', 'label' => $g('label'), 'images' => array_values(array_filter(array_map(function ($i) { return nuee_img($i, '1536x1536'); }, (array) $g('images', [])))), 'format' => $g('format', 'paysage')]; break;
		}
	}
	return $out;
}

/* ---------------------------------------------------------------- Champs (ACF) */

function nuee_f($name, $label, $type, $extra = []) {
	return array_merge(['key' => 'field_nuee_' . $name, 'name' => $name, 'label' => $label, 'type' => $type], $extra);
}

add_action('acf/init', function () {
	if (!function_exists('acf_add_local_field_group')) return;
	$img = ['return_format' => 'id', 'preview_size' => 'medium', 'library' => 'all'];
	$fields = [
		nuee_f('tab_carte', 'Carte', 'tab'),
		nuee_f('client', 'Client', 'text', ['instructions' => 'Affiché sous le titre, ex. « RTS ».']),
		nuee_f('categorie', 'Catégorie', 'button_group', ['choices' => ['Marques' => 'Marques', 'Institutions' => 'Institutions', 'Médias' => 'Médias'], 'default_value' => 'Marques', 'instructions' => 'Utilisée par les filtres de la page Réalisations.']),
		nuee_f('type_projet', 'Type de projet', 'text', ['instructions' => 'Ex. « Série YouTube », « Campagne d’impact ».']),
		nuee_f('image_carte', 'Image de la carte', 'image', $img + ['instructions' => 'Image affichée dans les grilles. Format carré ou paysage, au moins 1600 px de large.']),
		nuee_f('tab_entete', 'En-tête', 'tab'),
		nuee_f('image_entete', 'Image plein écran', 'image', $img + ['instructions' => 'Grande image en haut de la page du projet (paysage, 2560 px conseillé). Sinon l’image de la carte est utilisée.']),
		nuee_f('cadrage_entete', 'Cadrage de l’image', 'text', ['default_value' => '50% 50%']),
	];
	$fields[] = nuee_f('aide_sections', 'Contenu de la page', 'message', ['message' => 'Le contenu de la page (textes, images, vidéos, galerie, chiffres…) se compose <strong>en sections</strong> dans la grande zone ci-dessous. Bouton <strong>+</strong> pour en ajouter une, flèches ↑↓ pour les réordonner, ⋮ → Supprimer pour en retirer une.']);
	acf_add_local_field_group(['key' => 'group_nuee_projet', 'title' => 'Contenu du projet', 'fields' => $fields,
		'location' => [[['param' => 'post_type', 'operator' => '==', 'value' => 'projet']]], 'position' => 'acf_after_title', 'style' => 'seamless', 'show_in_rest' => 1]);

	acf_add_local_field_group(['key' => 'group_nuee_logo', 'title' => 'Logo', 'fields' => [
		nuee_f('logo_image', 'Fichier du logo', 'image', $img + ['required' => 1, 'instructions' => 'PNG ou WebP à fond transparent. Il est affiché en gris automatiquement.']),
		nuee_f('logo_hauteur', 'Hauteur d’affichage (px)', 'number', ['default_value' => 48, 'min' => 16, 'max' => 120, 'instructions' => 'Ajustez pour équilibrer visuellement les logos entre eux (40 à 60 en général).']),
	], 'location' => [[['param' => 'post_type', 'operator' => '==', 'value' => 'logo']]], 'style' => 'seamless']);

	acf_add_local_field_group(['key' => 'group_nuee_membre', 'title' => 'Membre', 'fields' => [
		nuee_f('role', 'Rôle', 'text', ['instructions' => 'Ex. « Réalisateur ».']),
		nuee_f('photo', 'Portrait', 'image', $img + ['instructions' => 'Portrait vertical (format 2:3), au moins 800 px de large.', 'wrapper' => ['width' => 50]]),
		nuee_f('photo_survol', 'Portrait au survol (facultatif)', 'image', $img + ['instructions' => 'Deuxième photo qui apparaît quand on passe la souris.', 'wrapper' => ['width' => 50]]),
	], 'location' => [[['param' => 'post_type', 'operator' => '==', 'value' => 'membre']]], 'style' => 'seamless']);

	acf_add_local_field_group(['key' => 'group_nuee_offre', 'title' => 'Offre', 'fields' => [
		nuee_f('contrat', 'Type de contrat', 'text', ['instructions' => 'Ex. « CDI 100 % », « Stage 6 mois ».', 'wrapper' => ['width' => 50]]),
		nuee_f('lieu', 'Lieu', 'text', ['default_value' => 'Lausanne', 'wrapper' => ['width' => 50]]),
		nuee_f('pdf', 'Offre d’emploi (PDF)', 'file', ['return_format' => 'id', 'mime_types' => 'pdf', 'instructions' => 'Le lien « Voir l’offre d’emploi » ouvre ce fichier. Sans PDF, le lien n’apparaît pas.']),
		nuee_f('description', 'Résumé (liste des postes)', 'textarea', ['rows' => 3, 'instructions' => 'Deux lignes affichées dans la liste des postes.']),
	], 'location' => [[['param' => 'post_type', 'operator' => '==', 'value' => 'offre']]], 'style' => 'seamless']);
});

add_action('admin_notices', function () {
	if (function_exists('acf_add_local_field_group') || !current_user_can('install_plugins')) return;
	echo '<div class="notice notice-warning"><p><strong>nuée :</strong> installez et activez le plugin gratuit <em>Advanced Custom Fields</em> pour modifier les projets, logos, membres et offres. <a href="' . esc_url(admin_url('plugin-install.php?s=advanced+custom+fields&tab=search&type=term')) . '">Installer ACF</a></p></div>';
});

/* ---------------------------------------------------------------- Multilingue (Polylang) */

// Projets et offres se traduisent ; logos et équipe sont communs à toutes les langues
add_filter('pll_get_post_types', function ($types, $settings) {
	$types['projet'] = 'projet'; $types['offre'] = 'offre';
	unset($types['logo'], $types['membre']);
	return $types;
}, 10, 2);

function nuee_lang() { return function_exists('pll_current_language') ? (pll_current_language() ?: '') : ''; }
function nuee_home() { return function_exists('pll_home_url') ? pll_home_url() : home_url('/'); }

/* ---------------------------------------------------------------- Administration simplifiée */

add_action('admin_menu', function () {
	remove_menu_page('edit.php');
	remove_menu_page('edit-comments.php');
});
add_action('wp_dashboard_setup', function () {
	wp_add_dashboard_widget('nuee_help', 'Modifier le site nuée', function () {
		$l = function ($url, $txt, $hint) { echo '<p><a class="button" style="min-width:170px" href="' . esc_url(admin_url($url)) . '">' . esc_html($txt) . '</a> <span style="color:#646970">' . esc_html($hint) . '</span></p>'; };
		$l('edit.php?post_type=projet', 'Projets', 'ajouter, modifier, réordonner (champ « Ordre »)');
		$l('edit.php?post_type=logo', 'Logos clients', 'bandeau « Ils nous font confiance »');
		$l('edit.php?post_type=membre', 'Équipe', 'page Who');
		$l('edit.php?post_type=offre', 'Offres d’emploi', 'page Jobs');
		$legal = get_page_by_path('mentions-legales');
		if ($legal) $l('post.php?action=edit&post=' . $legal->ID, 'Mentions légales', 'texte de la page');
		echo '<p><a href="' . esc_url(home_url('/')) . '" target="_blank">Voir le site →</a></p>';
	});
});
// Colonne « Ordre » dans les listes, tri par ordre
foreach (['projet', 'logo', 'membre', 'offre'] as $pt) {
	add_filter("manage_{$pt}_posts_columns", function ($c) { $c['menu_order'] = 'Ordre'; return $c; });
	add_action("manage_{$pt}_posts_custom_column", function ($col, $id) { if ($col === 'menu_order') echo (int) get_post_field('menu_order', $id); }, 10, 2);
}
add_action('pre_get_posts', function ($q) {
	if (is_admin() && $q->is_main_query() && in_array($q->get('post_type'), ['projet', 'logo', 'membre', 'offre'], true) && !$q->get('orderby')) {
		$q->set('orderby', ['menu_order' => 'ASC', 'date' => 'DESC']);
	}
});

/* ---------------------------------------------------------------- Données pour le site */

// titre brut, sans les entités typographiques de wptexturize (&rsquo;…) : React et <title> l'échappent eux-mêmes, une seule fois
function nuee_title($p) { return html_entity_decode((string) get_post_field('post_title', $p), ENT_QUOTES | ENT_HTML5, 'UTF-8'); }
function nuee_img($id, $size = 'full') { $id = (int) $id; if (!$id) return ''; return wp_get_attachment_image_url($id, $size) ?: ''; }
// Répare les listes abîmées par un ancien import (« vuesnProjection » → deux lignes)
function nuee_unbreak($s) {
	$s = (string) $s;
	if (strpos($s, "\n") !== false) return $s;
	return preg_replace('/(?<=[a-zà-ÿ.!?»)])n(?=[A-ZÀ-Ý«])/u', "\n", $s);
}
function nuee_lines_raw($s) { return array_values(array_filter(array_map('trim', preg_split('/\r?\n/', (string) $s)))); }
function nuee_lines($s) { return nuee_lines_raw(nuee_unbreak($s)); }

// Réparation unique des projets déjà importés : remet les vrais retours à la ligne dans les blocs (visible aussi dans l'éditeur)
add_action('admin_init', function () {
	if (get_option('nuee_fix_newlines_v1')) return;
	foreach (get_posts(['post_type' => 'projet', 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true]) as $p) {
		$blocks = parse_blocks($p->post_content); $changed = false;
		foreach ($blocks as &$b) {
			if (strpos((string) $b['blockName'], 'nuee/') !== 0) continue;
			foreach (['points', 'items'] as $k) {
				if (isset($b['attrs'][$k]) && is_string($b['attrs'][$k])) { $n = nuee_unbreak($b['attrs'][$k]); if ($n !== $b['attrs'][$k]) { $b['attrs'][$k] = $n; $changed = true; } }
			}
		}
		unset($b);
		if ($changed) wp_update_post(wp_slash(['ID' => $p->ID, 'post_content' => serialize_blocks($blocks)]));
	}
	update_option('nuee_fix_newlines_v1', 1);
});
function nuee_meta($id, $k) { return get_post_meta($id, $k, true); }
function nuee_posts($type) {
	return get_posts(['post_type' => $type, 'numberposts' => -1, 'post_status' => 'publish', 'orderby' => ['menu_order' => 'ASC', 'date' => 'DESC'], 'suppress_filters' => false]);
}
function nuee_gallery_ids($content) {
	$ids = [];
	$walk = function ($blocks) use (&$walk, &$ids) {
		foreach ($blocks as $b) {
			if ($b['blockName'] === 'core/image' && !empty($b['attrs']['id'])) $ids[] = (int) $b['attrs']['id'];
			if ($b['blockName'] === 'core/gallery' && !empty($b['attrs']['ids'])) foreach ($b['attrs']['ids'] as $i) $ids[] = (int) $i;
			if (!empty($b['innerBlocks'])) $walk($b['innerBlocks']);
		}
	};
	$walk(parse_blocks($content));
	return array_values(array_unique($ids));
}

function nuee_section_text($secs) {
	foreach ($secs as $s) { if ($s['type'] === 'defi' && $s['titre']) return $s['titre']; if ($s['type'] === 'intro' && $s['texte']) return $s['texte']; }
	return '';
}
function nuee_project($p) {
	$id = $p->ID; $pv = $GLOBALS['nuee_apercu'][$id] ?? [];
	$m = function ($k) use ($id, $pv) { return array_key_exists($k, $pv) ? $pv[$k] : nuee_meta($id, $k); };
	$card = nuee_img($m('image_carte'), '1536x1536') ?: nuee_img($m('image_entete'), '1536x1536');
	$vids = []; $posters = [];
	for ($i = 1; $i <= 3; $i++) {
		$file = (int) $m('video_verticale_' . $i) ? wp_get_attachment_url((int) $m('video_verticale_' . $i)) : '';
		$short = (string) $m('short_youtube_' . $i);
		if (!$file && preg_match('~(?:shorts/|youtu\.be/|watch\?v=|embed/)([\w-]{6,})~', $short, $mm)) $file = 'yt:' . $mm[1];
		if ($file) { $vids[] = $file; $posters[] = nuee_img($m('apercu_verticale_' . $i), 'large'); }
	}
	return [
		'id' => $p->post_name ?: 'apercu-' . $id, 'title' => nuee_title($p), 'client' => (string) $m('client'), 'kind' => (string) $m('type_projet'),
		'tag' => $m('categorie') ?: 'Marques', 'desc' => (string) $m('defi') ?: nuee_section_text(nuee_sections($p->post_content)),
		'img' => $card, 'hero' => nuee_img($m('image_entete')) ?: nuee_img($m('image_carte')), 'heroPos' => $m('cadrage_entete') ?: '50% 50%',
		'bleed' => nuee_img($m('image_pleine_largeur')),
		'sections' => ($sec = nuee_sections($p->post_content)) ?: null,
		'gallery' => array_values(array_filter(array_map(function ($g) { return nuee_img($g, '1536x1536'); }, nuee_gallery_ids($p->post_content)))),
		'galleryRatio' => $m('format_galerie') === 'portrait' ? '9 / 16' : null,
		'video' => (string) $m('video_principale'), 'reel' => (string) $m('lien_reseau'),
		'reelVideo' => $vids ?: null, 'reelPoster' => $vids ? $posters : null,
		'c' => ['o' => (string) $m('objectif'), 'a' => [(string) $m('approche'), '', ''], 'b' => nuee_lines($m('points_cles')), 'r' => nuee_lines($m('resultats'))],
	];
}

function nuee_data($route, $case, $apercu = null) {
	$projets = nuee_posts('projet');
	if ($apercu) { // aperçu demandé depuis l'éditeur : la version en cours remplace la version publiée
		$vu = false;
		foreach ($projets as $k => $x) if ((int) $x->ID === (int) $apercu->ID) { $projets[$k] = $apercu; $vu = true; }
		if (!$vu) array_unshift($projets, $apercu);
	}
	$legal = get_page_by_path('mentions-legales');
	if ($legal && function_exists('pll_get_post')) $legal = get_post(pll_get_post($legal->ID) ?: $legal->ID);
	return [
		'base' => nuee_home(), 'route' => $route, 'caseId' => $case, 'lang' => nuee_lang(),
		'projects' => array_map('nuee_project', $projets),
		'logos' => array_values(array_filter(array_map(function ($p) {
			$src = nuee_img(nuee_meta($p->ID, 'logo_image'), 'medium_large');
			return $src ? ['src' => $src, 'alt' => nuee_title($p), 'h' => (int) (nuee_meta($p->ID, 'logo_hauteur') ?: 48)] : null;
		}, nuee_posts('logo')))),
		'team' => array_map(function ($p) {
			return ['name' => nuee_title($p), 'role' => (string) nuee_meta($p->ID, 'role'), 'photo' => nuee_img(nuee_meta($p->ID, 'photo'), 'large'), 'hover' => nuee_img(nuee_meta($p->ID, 'photo_survol'), 'large')];
		}, nuee_posts('membre')),
		'jobs' => array_map(function ($p) {
			$m = function ($k) use ($p) { return nuee_meta($p->ID, $k); };
			return ['id' => $p->post_name ?: sanitize_title(nuee_title($p)), 't' => nuee_title($p), 'tags' => array_values(array_filter([(string) $m('contrat'), (string) $m('lieu')])), 'd' => (string) $m('description'), 'pdf' => $m('pdf') ? (string) wp_get_attachment_url((int) $m('pdf')) : ''];
		}, nuee_posts('offre')),
		'legalUrl' => $legal ? get_permalink($legal) : home_url('/mentions-legales/'),
		'applyUrl' => admin_url('admin-ajax.php'), 'applyNonce' => wp_create_nonce('nuee_apply'), 'jobId' => $GLOBALS['nuee_job'] ?? null,
		'titles' => ['home' => 'nuée — Petits écrans, grandes idées', 'approche' => 'Approche — nuée', 'travaux' => 'Réalisations — nuée', 'studio' => 'Équipe — nuée', 'jobs' => 'Jobs — nuée', 'contact' => 'Contact — nuée'],
	];
}

/* ---------------------------------------------------------------- Adresses (une URL par page et par projet) */

// /approche/, /realisations/, /equipe/, /jobs/, /contact/ (avec préfixe de langue Polylang éventuel)
function nuee_section_from_request() {
	$path = trim(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');
	$home = trim(parse_url(home_url('/'), PHP_URL_PATH) ?: '', '/');
	if ($home !== '' && strpos($path, $home) === 0) $path = trim(substr($path, strlen($home)), '/');
	if (function_exists('pll_languages_list')) {
		$parts = explode('/', $path);
		if (in_array($parts[0], pll_languages_list(['fields' => 'slug']), true)) $path = implode('/', array_slice($parts, 1));
	}
	if ($path === 'jobs/candidature-spontanee') { $GLOBALS['nuee_job'] = 'candidature-spontanee'; return 'job'; }
	if (strpos($path, 'jobs/') === 0) return 'jobs'; // anciennes pages d'offre : l'offre est maintenant un PDF
	return NUEE_SECTIONS[$path] ?? null;
}
add_action('template_redirect', function () {
	if (!is_404()) return;
	$route = nuee_section_from_request();
	if (!$route) return;
	global $wp_query; $wp_query->is_404 = false; status_header(200);
	$GLOBALS['nuee_route'] = $route;
	require get_template_directory() . '/index.php';
	exit;
});

/* ---------------------------------------------------------------- Contenu initial (à l'activation) */

add_action('after_switch_theme', function () { if (!get_option('nuee_seed_done')) update_option('nuee_content_v2', 1); nuee_seed(10); flush_rewrite_rules(); });

// Mise à jour du thème (contenu v2, décembre 2026) : les anciens projets et membres passent à la corbeille,
// puis l'import recrée les 24 projets et l'équipe actuelle. Rien n'est supprimé définitivement.
add_action('admin_init', function () {
	if (get_option('nuee_content_v2') || !current_user_can('manage_options')) return;
	foreach (['projet', 'membre'] as $type) {
		foreach (get_posts(['post_type' => $type, 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $p) wp_trash_post($p->ID);
	}
	$done = get_option('nuee_seed_done', []);
	foreach (array_keys($done) as $k) if (strpos($k, 'projet:') === 0 || strpos($k, 'membre:') === 0) unset($done[$k]);
	update_option('nuee_seed_done', $done, false);
	update_option('nuee_seeded', 0);
	update_option('nuee_content_v2', 1);
});

// Vidéos verticales lues depuis GitHub Pages (décembre 2026) : seed/reels-github.json donne, par projet,
// la liste complète des vidéos. Elle remplace la section « Vidéos verticales » du projet, ou en ajoute une
// avant la galerie. Une seule fois ; l'ancien contenu reste dans les révisions du projet.
define('NUEE_MEDIA_BASE', 'https://emilfessler.github.io/nuee/');
function nuee_reels_github($only = null) {
	$file = get_template_directory() . '/seed/reels-github.json';
	$map = file_exists($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
	$n = 0;
	foreach ($map as $slug => $items) {
		if ($only && !in_array($slug, $only, true)) continue;
		$videos = array_map(function ($x) {
			if (empty($x['url'])) return ['fichier' => 0, 'short' => (string) ($x['short'] ?? ''), 'apercu' => 0];
			return ['fichier' => 0, 'short' => '', 'apercu' => 0, 'url' => NUEE_MEDIA_BASE . $x['url'], 'apercuUrl' => empty($x['apercuUrl']) ? '' : NUEE_MEDIA_BASE . $x['apercuUrl']];
		}, $items);
		foreach (get_posts(['post_type' => 'projet', 'name' => $slug, 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) {
			$blocks = parse_blocks($post->post_content);
			$at = null; $gal = count($blocks);
			foreach ($blocks as $k => $b) {
				if ($b['blockName'] === 'nuee/verticales' && $at === null) $at = $k;
				if ($b['blockName'] === 'nuee/galerie' && $gal === count($blocks)) $gal = $k;
			}
			if ($at !== null) $blocks[$at]['attrs']['videos'] = $videos;
			else array_splice($blocks, $gal, 0, [['blockName' => 'nuee/verticales', 'attrs' => ['videos' => $videos], 'innerBlocks' => [], 'innerHTML' => '', 'innerContent' => []], ['blockName' => null, 'attrs' => [], 'innerBlocks' => [], 'innerHTML' => "\n", 'innerContent' => ["\n"]]]);
			wp_update_post(wp_slash(['ID' => $post->ID, 'post_content' => serialize_blocks($blocks)]));
			$n++;
		}
	}
	return $n;
}
add_action('admin_init', function () {
	if (get_option('nuee_reels_github_v1') || !current_user_can('manage_options')) return;
	update_option('nuee_reels_github_v1', nuee_reels_github() ?: -1, false);
});

// 2.2 — visuels des projets sans image : importés une fois depuis GitHub Pages dans la Médiathèque.
// Ne remplit que les champs vides : une image choisie dans l'admin n'est jamais remplacée.
function nuee_media_from_url($rel) {
	$map = get_option('nuee_seed_media', []);
	if (!empty($map[$rel]) && get_post($map[$rel])) return (int) $map[$rel];
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$tmp = download_url(NUEE_MEDIA_BASE . $rel, 60);
	if (is_wp_error($tmp)) return 0;
	$id = media_handle_sideload(['name' => basename($rel), 'tmp_name' => $tmp], 0);
	if (is_wp_error($id)) { @unlink($tmp); return 0; }
	$map[$rel] = $id; update_option('nuee_seed_media', $map, false);
	return (int) $id;
}
function nuee_visuels_github() {
	$file = get_template_directory() . '/seed/visuels-github.json';
	$map = file_exists($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
	$n = 0;
	foreach ($map as $slug => $x) {
		foreach (get_posts(['post_type' => 'projet', 'name' => $slug, 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) {
			if ((int) get_post_meta($post->ID, 'image_carte', true)) continue;
			$img = nuee_media_from_url($x['carte']);
			if (!$img) continue;
			nuee_set($post->ID, 'image_carte', $img);
			if (!empty($x['entete']) && !(int) get_post_meta($post->ID, 'image_entete', true)) {
				if ($h = nuee_media_from_url($x['entete'])) nuee_set($post->ID, 'image_entete', $h);
			}
			if (!empty($x['cadrage'])) nuee_set($post->ID, 'cadrage_entete', $x['cadrage']);
			$n++;
		}
	}
	return $n;
}
add_action('admin_init', function () {
	if (get_option('nuee_visuels_github_v1') || !current_user_can('manage_options')) return;
	@set_time_limit(300);
	update_option('nuee_visuels_github_v1', nuee_visuels_github() ?: -1, false);
});

// Livraison de Romain du 21.12 : vidéos YouTube 16:9 des fiches, nouveaux visuels (MASC'OFF, Le Club)
function nuee_maj_2112() {
	$file = get_template_directory() . '/seed/maj-2112.json';
	$map = file_exists($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
	$n = 0;
	foreach ($map as $slug => $x) {
		foreach (get_posts(['post_type' => 'projet', 'name' => $slug, 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) {
			if (!empty($x['carte']) && ($img = nuee_media_from_url($x['carte']))) nuee_set($post->ID, 'image_carte', $img);
			if (!empty($x['entete']) && ($h = nuee_media_from_url($x['entete']))) nuee_set($post->ID, 'image_entete', $h);
			if (!empty($x['cadrage'])) nuee_set($post->ID, 'cadrage_entete', $x['cadrage']);
			if (!empty($x['video'])) {
				$blocks = parse_blocks($post->post_content);
				$done = false; $at = null;
				foreach ($blocks as $i => $b) {
					if ($b['blockName'] === 'nuee/video') { $blocks[$i]['attrs']['url'] = $x['video']; unset($blocks[$i]['attrs']['fichier']); $done = true; break; }
					if ($at === null && in_array($b['blockName'], ['nuee/verticales', 'nuee/galerie'], true)) $at = $i;
				}
				if (!$done) {
					$new = [['blockName' => 'nuee/video', 'attrs' => ['url' => $x['video']], 'innerBlocks' => [], 'innerHTML' => '', 'innerContent' => []], ['blockName' => null, 'attrs' => [], 'innerBlocks' => [], 'innerHTML' => "\n", 'innerContent' => ["\n"]]];
					if ($at === null) array_push($blocks, ...$new); else array_splice($blocks, $at, 0, $new);
				}
				wp_update_post(wp_slash(['ID' => $post->ID, 'post_content' => serialize_blocks($blocks)]));
			}
			$n++;
		}
	}
	return $n;
}
add_action('admin_init', function () {
	if (get_option('nuee_maj_2112_v1') || !current_user_can('manage_options')) return;
	@set_time_limit(300);
	update_option('nuee_maj_2112_v1', nuee_maj_2112() ?: -1, false);
});

// 2.5 — Secours populaire × Louis Mana : vidéo verticale (master du Drive) et visuels tirés de la vidéo
add_action('admin_init', function () {
	if (get_option('nuee_secours_v1') || !current_user_can('manage_options')) return;
	@set_time_limit(300);
	$n = nuee_reels_github(['secours-populaire']);
	foreach (get_posts(['post_type' => 'projet', 'name' => 'secours-populaire', 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) {
		if (!(int) get_post_meta($post->ID, 'image_carte', true) && ($c = nuee_media_from_url('assets/projets/secours-populaire-visuel.jpg'))) nuee_set($post->ID, 'image_carte', $c);
		nuee_set($post->ID, 'cadrage_entete', '50% 20%');
	}
	update_option('nuee_secours_v1', $n ?: -1, false);
});

// 2.6 — Histoires de programmateur·ices (Case à chocs) : les 5 capsules verticales et une carte tirée de l'EP2
add_action('admin_init', function () {
	if (get_option('nuee_cac_v1') || !current_user_can('manage_options')) return;
	@set_time_limit(300);
	$n = nuee_reels_github(['programmateurices']);
	foreach (get_posts(['post_type' => 'projet', 'name' => 'programmateurices', 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) {
		if ($c = nuee_media_from_url('assets/projets/programmateurices-carte.jpg')) nuee_set($post->ID, 'image_carte', $c);
	}
	update_option('nuee_cac_v1', $n ?: -1, false);
});

// 2.14 — nouvelles couvertures de L'Éthique helvétique, Mythes de santé, Les Automnales et Room 41. Remplace seulement l'ancien visuel, jamais une image choisie dans l'admin.
add_action('admin_init', function () {
	if (get_option('nuee_couvertures_v1') || !current_user_can('manage_options')) return;
	@set_time_limit(120);
	$n = 0;
	foreach (['ethique-helvetique', 'pharmacien-ne', 'automnales', 'room-41'] as $slug) {
		$map = get_option('nuee_seed_media', []);
		$old = (int) ($map['assets/projets/' . $slug . '-visuel.jpg'] ?? 0);
		$new = nuee_media_from_url('assets/projets/' . $slug . '-couverture.jpg');
		if (!$new) return; // image pas encore en ligne : nouvel essai au prochain chargement
		foreach (get_posts(['post_type' => 'projet', 'name' => $slug, 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) {
			foreach (['image_carte', 'image_entete'] as $champ) {
				$cur = (int) get_post_meta($post->ID, $champ, true);
				if (($old && $cur === $old) || ($champ === 'image_carte' && !$cur)) { nuee_set($post->ID, $champ, $new); $n++; }
			}
		}
	}
	// Room 41 a aussi un grand visuel horizontal
	$h = nuee_media_from_url('assets/projets/room-41-hero.jpg');
	if (!$h) return;
	$carte = (int) (get_option('nuee_seed_media', [])['assets/projets/room-41-couverture.jpg'] ?? 0);
	foreach (get_posts(['post_type' => 'projet', 'name' => 'room-41', 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) {
		$cur = (int) get_post_meta($post->ID, 'image_entete', true);
		if ($cur && $cur !== $carte) continue;
		nuee_set($post->ID, 'image_entete', $h);
		nuee_set($post->ID, 'cadrage_entete', '50% 20%');
		$n++;
	}
	update_option('nuee_couvertures_v1', $n ?: -1, false);
});

// 2.7 — portraits d'Axel Bernard (photo détourée et avatar tatouage), posés seulement si les champs sont vides
add_action('admin_init', function () {
	if (get_option('nuee_axel_v1') || !current_user_can('manage_options')) return;
	$n = 0;
	foreach (get_posts(['post_type' => 'membre', 'title' => 'Axel Bernard', 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) {
		if (!(int) get_post_meta($post->ID, 'photo', true) && ($p = nuee_media_from_url('assets/equipe/axel.png'))) nuee_set($post->ID, 'photo', $p);
		if (!(int) get_post_meta($post->ID, 'photo_survol', true) && ($h = nuee_media_from_url('assets/equipe/axel-alt.png'))) nuee_set($post->ID, 'photo_survol', $h);
		$n++;
	}
	update_option('nuee_axel_v1', $n ?: -1, false);
});

function nuee_seed_media($rel) {
	if (!$rel) return 0;
	$map = get_option('nuee_seed_media', []);
	if (!empty($map[$rel]) && get_post($map[$rel])) return (int) $map[$rel];
	$src = get_template_directory() . '/' . $rel;
	if (!file_exists($src)) {
		// fichier absent du thème (vidéos livrées à part) : on le cherche dans la Médiathèque par son nom
		$name = pathinfo($rel, PATHINFO_FILENAME);
		$found = get_posts(['post_type' => 'attachment', 'post_status' => 'inherit', 'numberposts' => 1, 'name' => sanitize_title($name)]);
		if (!$found) { global $wpdb; $fid = $wpdb->get_var($wpdb->prepare("SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_wp_attached_file' AND meta_value LIKE %s ORDER BY post_id DESC LIMIT 1", '%' . $wpdb->esc_like(basename($rel)))); if ($fid) $found = [get_post($fid)]; }
		if (!$found) return 0;
		$map[$rel] = $found[0]->ID; update_option('nuee_seed_media', $map, false);
		return (int) $found[0]->ID;
	}
	$svg = function ($m) { $m['svg'] = 'image/svg+xml'; return $m; };
	add_filter('upload_mimes', $svg);
	$up = wp_upload_bits(basename($src), null, file_get_contents($src));
	remove_filter('upload_mimes', $svg);
	if (!empty($up['error'])) return 0;
	$type = wp_check_filetype($up['file'], ['svg' => 'image/svg+xml'] + get_allowed_mime_types());
	$id = wp_insert_attachment(['post_mime_type' => $type['type'], 'post_title' => pathinfo($src, PATHINFO_FILENAME), 'post_status' => 'inherit'], $up['file']);
	if (!$id || is_wp_error($id)) return 0;
	require_once ABSPATH . 'wp-admin/includes/image.php';
	if (strpos((string) $type['type'], 'image/') === 0 && $type['type'] !== 'image/svg+xml') wp_update_attachment_metadata($id, wp_generate_attachment_metadata($id, $up['file']));
	$map[$rel] = $id; update_option('nuee_seed_media', $map, false);
	return $id;
}

function nuee_set($post, $name, $value) {
	update_post_meta($post, $name, $value);
	update_post_meta($post, '_' . $name, 'field_nuee_' . $name);
}

function nuee_seed_post($type, $item, $content = '') {
	$existing = get_posts(['post_type' => $type, 'title' => $item['title'], 'numberposts' => 1, 'post_status' => 'any', 'suppress_filters' => true]);
	if ($existing) return 0;
	// wp_insert_post retire les antislashs : sans wp_slash, les retours à la ligne (\n) des blocs deviennent « n »
	$args = wp_slash(['post_type' => $type, 'post_status' => $type === 'offre' ? 'draft' : 'publish', 'post_title' => $item['title'], 'menu_order' => (int) ($item['ordre'] ?? 0), 'post_content' => $content]);
	if (!empty($item['slug'])) $args['post_name'] = $item['slug'];
	$id = wp_insert_post($args);
	if ($id && function_exists('pll_set_post_language') && function_exists('pll_default_language') && in_array($type, ['projet', 'offre'], true)) pll_set_post_language($id, pll_default_language());
	return $id;
}

function nuee_seed_blocks($p) {
	$blk = function ($name, $attrs) { return '<!-- wp:nuee/' . $name . ' ' . wp_json_encode($attrs, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . ' /-->' . "\n"; };
	// contenu v2 : la liste des sections est donnée telle quelle, les chemins d'images deviennent des fichiers de la Médiathèque
	if (!empty($p['blocks'])) {
		$content = '';
		foreach ($p['blocks'] as $b) {
			list($name, $a) = $b;
			if (isset($a['image'])) { $a['image'] = nuee_seed_media($a['image']); if (!$a['image']) continue; }
			if (isset($a['images'])) { $a['images'] = array_values(array_filter(array_map('nuee_seed_media', $a['images']))); if (!$a['images']) continue; }
			if (isset($a['videos'])) $a['videos'] = array_map(function ($v) { return ['fichier' => nuee_seed_media($v['fichier'] ?? ''), 'short' => $v['short'] ?? '', 'apercu' => nuee_seed_media($v['apercu'] ?? '')] + array_intersect_key($v, ['url' => 1, 'apercuUrl' => 1]); }, $a['videos']);
			// serialize_block_attributes échappe --, <, > et & : un texte ne peut pas casser le commentaire du bloc
			$content .= '<!-- wp:nuee/' . $name . ' ' . serialize_block_attributes($a) . ' /-->' . "\n";
		}
		return $content;
	}
	$content = $blk('intro', ['texte' => $p['objectif']]);
	$content .= $blk('defi', ['titre' => $p['defi'], 'approche' => $p['approche'], 'objectif' => $p['objectif'], 'points' => $p['points']]);
	if ($p['pleine']) $content .= $blk('image', ['image' => nuee_seed_media($p['pleine'])]);
	if (!empty($p['chiffres'])) $content .= $blk('chiffres', ['label' => 'Résultats', 'titre' => $p['chiffres_titre'] ?? '', 'items' => $p['chiffres']]);
	elseif ($p['resultats']) $content .= $blk('resultats', ['items' => $p['resultats']]);
	if ($p['video']) $content .= $blk('video', ['url' => $p['video']]);
	if ($p['verticales']) $content .= $blk('verticales', ['videos' => array_map(function ($v) { return ['fichier' => nuee_seed_media($v['fichier']), 'short' => $v['short'], 'apercu' => nuee_seed_media($v['apercu'])]; }, $p['verticales']), 'lien' => $p['lien']]);
	$gal = array_values(array_filter(array_map('nuee_seed_media', $p['galerie'])));
	if ($gal) $content .= $blk('galerie', ['images' => $gal, 'format' => $p['format']]);
	return $content;
}

// Liste des étapes d'import : d'abord le léger (logos, équipe, offres, mentions), puis un projet par étape
function nuee_seed_steps() {
	$file = get_template_directory() . '/seed/seed.json';
	if (!file_exists($file)) return [];
	$d = json_decode(file_get_contents($file), true);
	$steps = [];
	foreach ($d['logos'] as $l) $steps['logo:' . $l['title']] = ['logo', $l];
	foreach ($d['team'] as $m) $steps['membre:' . $m['title']] = ['membre', $m];
	foreach ($d['jobs'] as $j) $steps['offre:' . $j['title']] = ['offre', $j];
	$steps['page:mentions-legales'] = ['legal', null];
	foreach ($d['projects'] as $p) $steps['projet:' . $p['slug']] = ['projet', $p];
	return $steps;
}

function nuee_seed_step($type, $x) {
	if ($type === 'legal') {
		if (!get_page_by_path('mentions-legales')) wp_insert_post(['post_type' => 'page', 'post_status' => 'publish', 'post_name' => 'mentions-legales', 'post_title' => 'Mentions légales', 'post_content' => (string) @file_get_contents(get_template_directory() . '/seed/mentions-legales.html')]);
		return;
	}
	$id = nuee_seed_post($type, $x, $type === 'projet' ? nuee_seed_blocks($x) : '');
	if (!$id) return;
	switch ($type) {
		case 'logo': nuee_set($id, 'logo_image', nuee_seed_media($x['image'])); nuee_set($id, 'logo_hauteur', $x['hauteur']); break;
		case 'membre': nuee_set($id, 'role', $x['role']); nuee_set($id, 'photo', nuee_seed_media($x['photo'])); nuee_set($id, 'photo_survol', nuee_seed_media($x['survol'])); break;
		case 'offre': nuee_set($id, 'contrat', $x['contrat']); nuee_set($id, 'lieu', $x['lieu']); nuee_set($id, 'description', $x['description']); break;
		case 'projet':
			nuee_set($id, 'client', $x['client']); nuee_set($id, 'categorie', $x['categorie']); nuee_set($id, 'type_projet', $x['type']); nuee_set($id, 'cadrage_entete', $x['cadrage']);
			nuee_set($id, 'image_carte', nuee_seed_media($x['carte'])); nuee_set($id, 'image_entete', nuee_seed_media($x['entete']));
			break;
	}
}

// Import par tranches de ~15 s : l'hébergement coupe les requêtes trop longues
function nuee_seed($budget = 15) {
	$steps = nuee_seed_steps();
	$done = get_option('nuee_seed_done', []);
	$t0 = microtime(true);
	@set_time_limit(120);
	foreach ($steps as $key => $st) {
		if (!empty($done[$key])) continue;
		if (microtime(true) - $t0 > $budget) break;
		nuee_seed_step($st[0], $st[1]);
		$done[$key] = 1; update_option('nuee_seed_done', $done, false);
	}
	$left = count(array_diff_key($steps, $done));
	update_option('nuee_seeded', $left ? 0 : 1);
	return $left;
}
function nuee_seed_left() { return count(array_diff_key(nuee_seed_steps(), get_option('nuee_seed_done', []))); }

// Page Apparence → Contenu nuée : poursuit l'import automatiquement jusqu'au bout
add_action('admin_menu', function () {
	add_theme_page('Contenu nuée', 'Contenu nuée', 'manage_options', 'nuee-seed', function () {
		$total = count(nuee_seed_steps());
		if (isset($_GET['run']) && check_admin_referer('nuee_seed')) {
			if (!empty($_GET['reset'])) delete_option('nuee_seed_done');
			$left = nuee_seed();
			$next = wp_nonce_url(admin_url('themes.php?page=nuee-seed&run=1'), 'nuee_seed');
			echo '<div class="wrap"><h1>Contenu nuée</h1>';
			if ($left) {
				echo '<p>Import en cours… <strong>' . ($total - $left) . ' / ' . $total . '</strong> éléments. Ne fermez pas cette page.</p><meta http-equiv="refresh" content="1;url=' . esc_url($next) . '">';
			} else {
				echo '<div class="notice notice-success"><p>Import terminé : projets, logos, équipe, offres et mentions légales sont en place.</p></div>';
			}
			echo '</div>';
			return;
		}
		$left = nuee_seed_left();
		echo '<div class="wrap"><h1>Contenu nuée</h1><p>Importe les projets, logos, membres, offres et mentions légales d’origine, avec leurs images. Les éléments déjà présents (même titre) ne sont pas dupliqués.</p>';
		echo '<p>État : <strong>' . ($total - $left) . ' / ' . $total . '</strong> éléments importés.</p>';
		echo '<p><a class="button button-primary" href="' . esc_url(wp_nonce_url(admin_url('themes.php?page=nuee-seed&run=1'), 'nuee_seed')) . '">' . ($left ? 'Lancer / reprendre l’import' : 'Vérifier à nouveau') . '</a> ';
		echo '<a class="button" href="' . esc_url(wp_nonce_url(admin_url('themes.php?page=nuee-seed&run=1&reset=1'), 'nuee_seed')) . '">Tout réimporter (ce qui manque)</a></p></div>';
	});
});
add_action('admin_notices', function () {
	if (!current_user_can('manage_options') || (isset($_GET['page']) && $_GET['page'] === 'nuee-seed')) return;
	$left = nuee_seed_left();
	if (!$left) return;
	echo '<div class="notice notice-info"><p><strong>nuée :</strong> le contenu d’origine n’est pas encore entièrement importé (' . $left . ' éléments restants). <a class="button button-primary" href="' . esc_url(wp_nonce_url(admin_url('themes.php?page=nuee-seed&run=1'), 'nuee_seed')) . '">Terminer l’import</a></p></div>';
});

/* ---------------------------------------------------------------- Candidatures (formulaire « Postuler ») */

add_action('init', function () {
	register_post_type('candidature', ['public' => false, 'show_ui' => true, 'show_in_rest' => false, 'menu_icon' => 'dashicons-portfolio', 'menu_position' => 9,
		'labels' => nuee_labels('Candidature', 'Candidatures', 'une candidature'), 'supports' => ['title'], 'capability_type' => 'post', 'capabilities' => ['create_posts' => 'do_not_allow'], 'map_meta_cap' => true]);
});

// dossier privé : les fichiers ne sont jamais accessibles par URL publique
function nuee_cv_dir() {
	$u = wp_upload_dir(); $dir = trailingslashit($u['basedir']) . 'nuee-candidatures';
	if (!is_dir($dir)) { wp_mkdir_p($dir); }
	if (!file_exists($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "Require all denied\nDeny from all\n");
	if (!file_exists($dir . '/index.php')) @file_put_contents($dir . '/index.php', '<?php // silence');
	return $dir;
}

function nuee_apply_handler() {
	// pages mises en cache : le jeton peut avoir expiré pour un visiteur anonyme (protégé par le pot de miel et la limite par IP)
	if (is_user_logged_in() && !wp_verify_nonce($_POST['nonce'] ?? '', 'nuee_apply')) wp_send_json_error(['msg' => 'session'], 403);
	$f = function ($k) { return sanitize_text_field(wp_unslash($_POST[$k] ?? '')); };
	$prenom = $f('prenom'); $nom = $f('nom'); $email = sanitize_email(wp_unslash($_POST['email'] ?? ''));
	if (!$prenom || !$nom || !is_email($email)) wp_send_json_error(['msg' => 'champs'], 400);
	$ip = $_SERVER['REMOTE_ADDR'] ?? ''; $key = 'nuee_ap_' . md5($ip);
	if ((int) get_transient($key) >= 5) wp_send_json_error(['msg' => 'limite'], 429);
	set_transient($key, (int) get_transient($key) + 1, HOUR_IN_SECONDS);
	$allowed = ['pdf', 'doc', 'docx', 'odt', 'rtf', 'txt', 'jpg', 'jpeg', 'png', 'webp', 'zip'];
	$dir = nuee_cv_dir(); $sub = gmdate('Y-m') . '-' . wp_generate_password(12, false); wp_mkdir_p($dir . '/' . $sub);
	$saved = []; $total = 0;
	foreach (['cv' => 'CV', 'lettre' => 'Lettre de motivation', 'portfolio' => 'Portfolio', 'autres' => 'Autre document'] as $field => $label) {
		if (empty($_FILES[$field]['name'])) continue;
		$names = (array) $_FILES[$field]['name'];
		foreach ($names as $i => $name) {
			$tmp = ((array) $_FILES[$field]['tmp_name'])[$i] ?? ''; $size = (int) (((array) $_FILES[$field]['size'])[$i] ?? 0);
			if (!$tmp || !is_uploaded_file($tmp)) continue;
			$ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
			if (!in_array($ext, $allowed, true) || $size > 10 * MB_IN_BYTES) continue;
			$total += $size; if ($total > 25 * MB_IN_BYTES) break 2;
			$clean = sanitize_file_name(pathinfo($name, PATHINFO_FILENAME)) . '.' . $ext;
			if (move_uploaded_file($tmp, $dir . '/' . $sub . '/' . $clean)) $saved[] = ['label' => $label, 'file' => $sub . '/' . $clean, 'name' => $name];
		}
	}
	if (!array_filter($saved, function ($s) { return $s['label'] === 'CV'; })) wp_send_json_error(['msg' => 'cv'], 400);
	$job = $f('job_title') ?: 'Candidature';
	$id = wp_insert_post(['post_type' => 'candidature', 'post_status' => 'private', 'post_title' => $prenom . ' ' . $nom . ' — ' . $job]);
	if (!$id || is_wp_error($id)) wp_send_json_error(['msg' => 'save'], 500);
	foreach (['prenom' => $prenom, 'nom' => $nom, 'email' => $email, 'tel' => $f('tel'), 'lien' => esc_url_raw(wp_unslash($_POST['lien'] ?? '')), 'poste' => $job, 'poste_id' => $f('job')] as $k => $v) update_post_meta($id, $k, $v);
	update_post_meta($id, 'message', sanitize_textarea_field(wp_unslash($_POST['message'] ?? '')));
	update_post_meta($id, 'fichiers', $saved);
	$to = get_option('nuee_jobs_email') ?: 'info@nuee.ch';
	$body = "Nouvelle candidature : $job\n\n$prenom $nom\n$email\n" . $f('tel') . "\n" . get_post_meta($id, 'lien', true) . "\n\n" . get_post_meta($id, 'message', true) . "\n\nDossier et pièces jointes : " . admin_url('post.php?post=' . $id . '&action=edit');
	wp_mail($to, 'Candidature — ' . $job . ' — ' . $prenom . ' ' . $nom, $body, ['Reply-To: ' . $prenom . ' ' . $nom . ' <' . $email . '>']);
	// accusé de réception au candidat
	$names = implode("\n", array_map(function ($s) { return '— ' . $s['label'] . ' : ' . $s['name']; }, $saved));
	$conf = "Bonjour $prenom,\n\nMerci pour votre candidature « $job ». Nous avons bien reçu votre dossier :\n\n$names\n\nNous lisons chaque candidature et revenons vers vous sous deux semaines, quelle que soit la réponse.\n\nÀ bientôt,\nL’équipe nuée\n" . home_url('/') . "\n\n—\nVotre dossier est conservé le temps du recrutement (12 mois maximum). Pour le faire supprimer plus tôt, répondez simplement à cet email.";
	wp_mail($email, 'Votre candidature chez nuée — ' . $job, $conf, ['Reply-To: nuée <' . $to . '>']);
	wp_send_json_success(['id' => $id]);
}
add_action('wp_ajax_nuee_apply', 'nuee_apply_handler');
add_action('wp_ajax_nopriv_nuee_apply', 'nuee_apply_handler');

// téléchargement réservé aux administrateurs
add_action('admin_post_nuee_cv', function () {
	if (!current_user_can('edit_posts') || !wp_verify_nonce($_GET['_wpnonce'] ?? '', 'nuee_cv')) wp_die('Accès refusé', 403);
	$rel = wp_unslash($_GET['f'] ?? ''); if (strpos($rel, '..') !== false) wp_die('Fichier invalide', 400);
	$path = nuee_cv_dir() . '/' . $rel; if (!is_file($path)) wp_die('Fichier introuvable', 404);
	nocache_headers(); header('Content-Type: ' . (wp_check_filetype($path)['type'] ?: 'application/octet-stream'));
	header('Content-Disposition: attachment; filename="' . basename($path) . '"'); header('Content-Length: ' . filesize($path)); readfile($path); exit;
});

// fiche candidature dans l'admin
add_action('add_meta_boxes_candidature', function () {
	add_meta_box('nuee_cand', 'Dossier', function ($post) {
		$g = function ($k) use ($post) { return esc_html(get_post_meta($post->ID, $k, true)); };
		echo '<table class="form-table"><tr><th>Poste</th><td>' . $g('poste') . '</td></tr><tr><th>Nom</th><td>' . $g('prenom') . ' ' . $g('nom') . '</td></tr>';
		echo '<tr><th>Email</th><td><a href="mailto:' . $g('email') . '">' . $g('email') . '</a></td></tr><tr><th>Téléphone</th><td>' . $g('tel') . '</td></tr>';
		$l = get_post_meta($post->ID, 'lien', true); echo '<tr><th>Lien</th><td>' . ($l ? '<a href="' . esc_url($l) . '" target="_blank" rel="noopener">' . esc_html($l) . '</a>' : '—') . '</td></tr>';
		echo '<tr><th>Message</th><td>' . nl2br($g('message')) . '</td></tr><tr><th>Fichiers</th><td>';
		foreach ((array) get_post_meta($post->ID, 'fichiers', true) as $f) echo '<p><strong>' . esc_html($f['label']) . '</strong> — <a class="button" href="' . esc_url(wp_nonce_url(admin_url('admin-post.php?action=nuee_cv&f=' . rawurlencode($f['file'])), 'nuee_cv')) . '">Télécharger ' . esc_html($f['name']) . '</a></p>';
		echo '</td></tr></table>';
	}, 'candidature', 'normal', 'high');
});
add_filter('manage_candidature_posts_columns', function ($c) { return ['cb' => $c['cb'], 'title' => 'Candidat · poste', 'email' => 'Email', 'date' => 'Reçue le']; });
add_action('manage_candidature_posts_custom_column', function ($col, $id) { if ($col === 'email') echo esc_html(get_post_meta($id, 'email', true)); }, 10, 2);
// suppression : on efface aussi les fichiers
add_action('before_delete_post', function ($id) {
	if (get_post_type($id) !== 'candidature') return;
	foreach ((array) get_post_meta($id, 'fichiers', true) as $f) { $path = nuee_cv_dir() . '/' . $f['file']; if (is_file($path)) @unlink($path); @rmdir(dirname($path)); }
});

// 2.15 — Sofyen Yazaoui ne fait plus partie de l'équipe : fiche mise à la corbeille (récupérable), une seule fois
add_action('admin_init', function () {
	if (get_option('nuee_equipe_v2') || !current_user_can('manage_options')) return;
	foreach (get_posts(['post_type' => 'membre', 'title' => 'Sofyen Yazaoui', 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) wp_trash_post($post->ID);
	update_option('nuee_equipe_v2', 1, false);
});

// 2.15 — portraits de Juan Fernandez Ramos (photo détourée et avatar radiographie), posés seulement si les champs sont vides
add_action('admin_init', function () {
	if (get_option('nuee_juan_v1') || !current_user_can('manage_options')) return;
	$n = 0;
	foreach (get_posts(['post_type' => 'membre', 'title' => 'Juan Fernandez Ramos', 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) {
		if (!(int) get_post_meta($post->ID, 'photo', true) && ($p = nuee_media_from_url('assets/equipe/juan.png'))) nuee_set($post->ID, 'photo', $p);
		if (!(int) get_post_meta($post->ID, 'photo_survol', true) && ($h = nuee_media_from_url('assets/equipe/juan-alt.png'))) nuee_set($post->ID, 'photo_survol', $h);
		$n++;
	}
	update_option('nuee_juan_v1', $n ?: -1, false);
});

// 2.15 — Yohan Samak rejoint l'équipe : fiche créée une seule fois sur un site déjà importé (une nouvelle installation passe par seed.json)
add_action('admin_init', function () {
	if (get_option('nuee_yohan_v1') || !current_user_can('manage_options')) return;
	$done = get_option('nuee_seed_done', []);
	$steps = nuee_seed_steps();
	$key = 'membre:Yohan Samak';
	if ($done && empty($done[$key]) && isset($steps[$key])) {
		nuee_seed_step('membre', $steps[$key][1]);
		$done[$key] = 1;
		update_option('nuee_seed_done', $done, false);
	}
	update_option('nuee_yohan_v1', 1, false);
});

// 2.16 — une seule adresse publique : www, http, nuée.ch, new et staging mènent à https://nuee.ch
// (la 3D ne se charge pas quand la page et ses scripts viennent de deux adresses différentes).
// Actif seulement quand l'adresse du site, dans les réglages, est https://nuee.ch.
add_action('init', function () {
	if (rtrim(home_url(), '/') !== 'https://nuee.ch') return;
	if (is_admin() || wp_doing_ajax() || wp_doing_cron() || (defined('WP_CLI') && WP_CLI)) return;
	if (!in_array($_SERVER['REQUEST_METHOD'] ?? '', ['GET', 'HEAD'], true)) return;
	$uri = $_SERVER['REQUEST_URI'] ?? '/';
	if (preg_match('#^/+(wp-|xmlrpc)#', $uri)) return;
	$host = strtolower($_SERVER['HTTP_HOST'] ?? '');
	$secure = is_ssl() || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https' || (string) ($_SERVER['SERVER_PORT'] ?? '') === '443';
	if ($host === '' || ($host === 'nuee.ch' && $secure)) return;
	wp_redirect('https://nuee.ch/' . ltrim($uri, '/'), 301);
	exit;
}, 0);

// 2.16 — vide une fois le cache de toutes les adresses (le bouton « Purger » ne vide que celle où l'on se trouve)
add_action('admin_init', function () {
	if (get_option('nuee_cache_v216') || !current_user_can('manage_options')) return;
	global $cache_path;
	if (!empty($cache_path) && function_exists('prune_super_cache')) prune_super_cache($cache_path . 'supercache/', true);
	update_option('nuee_cache_v216', 1, false);
});

// 2.17 — barre WordPress sur le site public (personnes connectées seulement) : index.php l'ajoute en bas de la page
function nuee_admin_bar_html() {
	if (!is_admin_bar_showing()) return '';
	ob_start();
	wp_print_styles(['admin-bar']);
	wp_admin_bar_render();
	wp_print_scripts(['admin-bar']);
	?>
<style>
	#wpadminbar { position: fixed !important; }
	[data-header] { top: 46px !important; }
	[data-book-dialog] { top: 44px !important; }
	div[style*="z-index: 95"] { top: 32px !important; }
	@media screen and (max-width: 782px) {
		[data-header] { top: 56px !important; }
		[data-book-dialog] { top: 46px !important; }
		div[style*="z-index: 95"] { top: 46px !important; }
		#wpadminbar #wp-admin-bar-nuee-purge { display: block !important; }
		#wpadminbar #wp-admin-bar-nuee-purge > .ab-item { padding: 0 10px !important; font-size: 14px !important; }
	}
</style>
	<?php
	return ob_get_clean();
}
add_action('admin_bar_menu', function ($bar) {
	if (is_admin()) return;
	foreach (['search', 'comments', 'customize', 'updates', 'delete-cache'] as $id) $bar->remove_node($id);
	$bar->add_node(['id' => 'nuee-purge', 'title' => 'Purger le cache', 'href' => wp_nonce_url(admin_url('admin-post.php?action=nuee_purge'), 'nuee_purge')]);
}, 9999);
add_action('admin_post_nuee_purge', function () {
	check_admin_referer('nuee_purge');
	if (!current_user_can('edit_posts')) wp_die('Accès refusé.');
	global $cache_path;
	if (!empty($cache_path) && function_exists('prune_super_cache')) prune_super_cache($cache_path . 'supercache/', true);
	wp_safe_redirect(wp_get_referer() ?: home_url('/'));
	exit;
});

// 2.18 — éditeur de projet fidèle au site : l'en-tête et la carte se règlent dans la page (blocks/nuee-blocks.js), plus dans une boîte à part
add_action('add_meta_boxes', function ($type) {
	if ($type !== 'projet') return;
	foreach (['acf_after_title', 'normal', 'side', 'advanced'] as $c) remove_meta_box('acf-group_nuee_projet', 'projet', $c);
}, 99);
function nuee_apercu_cle($id) { return 'nuee_apercu_' . (int) $id . '_' . get_current_user_id(); }
add_action('enqueue_block_editor_assets', function () {
	$post = get_post();
	if (!$post || $post->post_type !== 'projet') return;
	delete_transient(nuee_apercu_cle($post->ID));
	$liste = nuee_posts('projet'); $n = count($liste); $suivant = $n ? $liste[0] : null;
	foreach ($liste as $k => $p) if ((int) $p->ID === (int) $post->ID) $suivant = $liste[($k + 1) % $n];
	wp_add_inline_script('nuee-blocks', 'Object.assign(window.NUEE_EDITOR = window.NUEE_EDITOR || {}, ' . wp_json_encode([
		'projet' => true, 'ajax' => admin_url('admin-ajax.php'), 'nonce' => wp_create_nonce('nuee_apercu'),
		'next' => $suivant ? ['title' => nuee_title($suivant), 'client' => (string) nuee_meta($suivant->ID, 'client')] : null,
	], JSON_HEX_TAG | JSON_HEX_AMP) . ');', 'before');
});
// champs d'en-tête non enregistrés, gardés une heure pour la seule personne qui prévisualise
add_action('wp_ajax_nuee_apercu', function () {
	check_ajax_referer('nuee_apercu', 'nonce');
	$id = (int) ($_POST['post'] ?? 0);
	if (!$id || !current_user_can('edit_post', $id)) wp_send_json_error(null, 403);
	$in = json_decode(wp_unslash($_POST['champs'] ?? ''), true); $out = [];
	foreach (['client', 'type_projet', 'categorie', 'cadrage_entete'] as $k) if (is_array($in) && isset($in[$k]) && is_string($in[$k])) $out[$k] = sanitize_text_field($in[$k]);
	foreach (['image_carte', 'image_entete'] as $k) if (is_array($in) && array_key_exists($k, $in)) $out[$k] = (int) $in[$k];
	set_transient(nuee_apercu_cle($id), $out, HOUR_IN_SECONDS);
	wp_send_json_success();
});
add_action('rest_after_insert_projet', function ($post) { delete_transient(nuee_apercu_cle($post->ID)); });

// 2.19 — barre d'édition en bas du site (personnes connectées seulement). Le site change de page sans recharger : la barre suit l'adresse affichée.
function nuee_edit_bar_html() {
	if (is_admin() || !current_user_can('edit_posts')) return '';
	$lien = function ($p) { return current_user_can('edit_post', $p->ID) ? get_edit_post_link($p->ID, 'raw') : null; };
	$projets = [];
	foreach (nuee_posts('projet') as $p) if ($u = $lien($p)) $projets[$p->post_name] = $u;
	$ici = null;
	if (is_singular(['projet', 'page']) && ($o = get_queried_object()) && ($u = $lien($o))) $ici = ['url' => $u, 'texte' => $o->post_type === 'projet' ? 'Modifier ce projet' : 'Modifier cette page', 'brouillon' => $o->post_status !== 'publish'];
	$cfg = ['projets' => (object) $projets, 'ici' => $ici, 'pages' => [
		'realisations' => ['url' => admin_url('edit.php?post_type=projet'), 'texte' => 'Tous les projets'],
		'equipe' => ['url' => admin_url('edit.php?post_type=membre'), 'texte' => 'Modifier l’équipe'],
		'jobs' => ['url' => admin_url('edit.php?post_type=offre'), 'texte' => 'Modifier les offres'],
	]];
	ob_start(); ?>
<style>
	.nuee-edit { position: fixed; z-index: 94; left: 50%; bottom: calc(18px + env(safe-area-inset-bottom)); transform: translateX(-50%); display: flex; align-items: center; gap: 6px; max-width: calc(100vw - 20px); box-sizing: border-box; padding: 6px; border-radius: 999px; background: #1c202a; box-shadow: 0 12px 34px rgba(20,23,32,0.28); font: 500 14px/1.2 'Bricolage Grotesque', system-ui, sans-serif; }
	.nuee-edit a { padding: 11px 16px; border-radius: 999px; color: #fff; text-decoration: none; white-space: nowrap; }
	.nuee-edit a:hover { background: rgba(255,255,255,0.14); color: #fff; }
	.nuee-edit a:focus-visible { outline: 2px solid #a9b4ff; outline-offset: 2px; }
	.nuee-edit .is-main { background: #fff; color: #2c313d; }
	.nuee-edit .is-main:hover { background: #dfe8fb; color: #2c313d; }
	.nuee-edit span { padding-left: 12px; color: #ffd9a8; }
	.nuee-edit i { font-style: normal; }
	.nuee-edit [hidden] { display: none; }
	@media (max-width: 600px) { .nuee-edit { gap: 2px; font-size: 13px; } .nuee-edit a { padding: 12px 11px; } .nuee-edit i, .nuee-edit span { display: none; } }
	@media print { .nuee-edit { display: none; } }
</style>
<div class="nuee-edit" role="toolbar" aria-label="Édition du site"><span hidden>Brouillon</span><a class="is-main" href="#" hidden></a><a href="<?php echo esc_url(admin_url('post-new.php?post_type=projet')); ?>">Nouveau projet</a><a href="<?php echo esc_url(admin_url()); ?>">Admin<i>istration</i></a></div>
<script>
(function () {
	var C = <?php echo wp_json_encode($cfg, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP); ?>;
	var bar = document.querySelector('.nuee-edit'), main = bar.querySelector('.is-main'), badge = bar.querySelector('span'), depart = location.pathname + location.search, vu = null;
	function suivre() {
		var ici = location.pathname + location.search; if (ici === vu) return; vu = ici;
		var parts = location.pathname.split('/').filter(Boolean), k = parts.lastIndexOf('realisations'), slug = k >= 0 ? parts[k + 1] : '', c = null;
		if (ici === depart && C.ici) c = C.ici;
		else if (slug) { try { slug = decodeURIComponent(slug); } catch (e) {} if (Object.prototype.hasOwnProperty.call(C.projets, slug)) c = { url: C.projets[slug], texte: 'Modifier ce projet' }; }
		else c = C.pages[parts[parts.length - 1]] || (parts.indexOf('jobs') >= 0 ? C.pages.jobs : null);
		main.hidden = !c; badge.hidden = !(c && c.brouillon);
		if (c) { main.href = c.url; main.textContent = c.texte; }
		// le « Modifier » de la barre noire suit aussi, ou disparaît s'il ne correspond plus à la page
		var haut = document.getElementById('wp-admin-bar-edit'), a = haut && haut.querySelector('a'), fiche = c && /[?&]post=/.test(c.url);
		if (a) { haut.style.display = fiche ? '' : 'none'; if (fiche) a.href = c.url; }
	}
	['pushState', 'replaceState'].forEach(function (n) { var f = history[n]; history[n] = function () { var r = f.apply(this, arguments); suivre(); return r; }; });
	addEventListener('popstate', suivre); suivre();
})();
</script>
	<?php
	return ob_get_clean();
}
add_action('wp_footer', function () { if (is_page()) echo nuee_edit_bar_html(); }, 5); // pages ordinaires (mentions légales)

// 2.20 — Outils > Vidéos du site : copie dans la Médiathèque les vidéos encore lues depuis GitHub, une par une.
// Le lien d'un projet n'est remplacé qu'une fois la vidéo et son aperçu copiés et contrôlés. Relancer reprend où on en était.
function nuee_videos_github() {
	$out = [];
	foreach (get_posts(['post_type' => 'projet', 'numberposts' => -1, 'post_status' => 'any', 'suppress_filters' => true, 'lang' => '']) as $post) {
		foreach (parse_blocks($post->post_content) as $b) {
			if ($b['blockName'] !== 'nuee/verticales') continue;
			foreach ((array) ($b['attrs']['videos'] ?? []) as $v) {
				if (empty($v['fichier']) && strpos((string) ($v['url'] ?? ''), NUEE_MEDIA_BASE) === 0) $out[] = ['id' => $post->ID, 'projet' => $post->post_title, 'url' => $v['url']];
			}
		}
	}
	return $out;
}
// Renvoie l'identifiant du média copié, ou un texte d'erreur
function nuee_copie_controlee($url) {
	$rel = substr($url, strlen(NUEE_MEDIA_BASE));
	$tete = wp_remote_head($url, ['timeout' => 20, 'redirection' => 3, 'headers' => ['Accept-Encoding' => 'identity']]);
	$poids = is_wp_error($tete) || (int) wp_remote_retrieve_response_code($tete) !== 200 ? 0 : (int) wp_remote_retrieve_header($tete, 'content-length');
	if (!$poids) return 'fichier introuvable sur GitHub : ' . basename($rel);
	$map = get_option('nuee_seed_media', []);
	$deja = !empty($map[$rel]) && get_post($map[$rel]);
	$id = nuee_media_from_url($rel);
	if (!$id) return 'copie impossible : ' . basename($rel);
	clearstatcache();
	$chemin = get_attached_file($id);
	$copie = $chemin && file_exists($chemin) ? (int) filesize($chemin) : 0;
	if ($copie === $poids) return $id;
	if (!$deja) { // copie incomplète faite à l'instant : on la retire pour pouvoir recommencer
		wp_delete_attachment($id, true);
		$map = get_option('nuee_seed_media', []); unset($map[$rel]); update_option('nuee_seed_media', $map, false);
	}
	return 'copie incomplète : ' . basename($rel);
}
function nuee_transfere_video($post_id, $url) {
	if (strpos($url, NUEE_MEDIA_BASE) !== 0) return 'adresse refusée';
	$trouve = null;
	foreach (nuee_videos_github() as $v) if ($v['id'] === $post_id && $v['url'] === $url) $trouve = $v;
	if (!$trouve) return true; // déjà fait
	if ($qui = wp_check_post_lock($post_id)) { $u = get_userdata($qui); return 'projet ouvert par ' . ($u ? $u->display_name : 'quelqu’un') . ', à relancer plus tard'; }
	$video = nuee_copie_controlee($url);
	if (!is_int($video)) return $video;
	$apercus = [];
	$lire = function () use ($post_id) { clean_post_cache($post_id); return parse_blocks(get_post($post_id)->post_content); };
	foreach ($lire() as $b) if ($b['blockName'] === 'nuee/verticales') foreach ((array) ($b['attrs']['videos'] ?? []) as $v) {
		$a = (string) ($v['apercuUrl'] ?? '');
		if (($v['url'] ?? '') !== $url || !empty($v['apercu']) || strpos($a, NUEE_MEDIA_BASE) !== 0) continue;
		$apercus[$a] = nuee_copie_controlee($a);
		if (!is_int($apercus[$a])) return $apercus[$a];
	}
	$blocs = $lire(); // relu après la copie, qui peut durer : on ne réécrit pas une ancienne version du projet
	foreach ($blocs as $k => $b) {
		if ($b['blockName'] !== 'nuee/verticales') continue;
		foreach ((array) ($b['attrs']['videos'] ?? []) as $i => $v) {
			if (!empty($v['fichier']) || ($v['url'] ?? '') !== $url) continue;
			$v['fichier'] = $video; $v['url'] = '';
			$a = (string) ($v['apercuUrl'] ?? '');
			if (isset($apercus[$a])) { $v['apercu'] = $apercus[$a]; $v['apercuUrl'] = ''; }
			$blocs[$k]['attrs']['videos'][$i] = $v;
		}
	}
	add_post_meta($post_id, '_nuee_avant_transfert', wp_slash(get_post($post_id)->post_content), true); // retour en arrière
	$r = wp_update_post(wp_slash(['ID' => $post_id, 'post_content' => serialize_blocks($blocs)]), true);
	return is_wp_error($r) ? $r->get_error_message() : true;
}
add_action('wp_ajax_nuee_transfert', function () {
	check_ajax_referer('nuee_transfert');
	if (!current_user_can('manage_options')) wp_send_json_error('Accès refusé.');
	if (function_exists('set_time_limit')) @set_time_limit(180);
	$r = nuee_transfere_video((int) ($_POST['projet'] ?? 0), esc_url_raw(wp_unslash($_POST['url'] ?? '')));
	global $cache_path;
	if ($r === true && !empty($_POST['fin']) && !empty($cache_path) && function_exists('prune_super_cache')) prune_super_cache($cache_path . 'supercache/', true);
	$r === true ? wp_send_json_success() : wp_send_json_error($r);
});
add_action('admin_menu', function () {
	add_management_page('Vidéos du site', 'Vidéos du site', 'manage_options', 'nuee-videos', function () {
		$liste = nuee_videos_github(); ?>
<div class="wrap" id="nuee-videos">
	<h1>Vidéos du site</h1>
	<?php if (!$liste) : ?>
	<p>Toutes les vidéos verticales sont dans la Médiathèque. Il n’y a rien à transférer.</p>
	<?php else : ?>
	<p><?php echo count($liste); ?> vidéos sont encore lues depuis GitHub. Le transfert les copie dans la Médiathèque, une par une. Le site continue de fonctionner pendant ce temps. Garde cette page ouverte jusqu’à la fin.</p>
	<p><button type="button" class="button button-primary">Transférer les vidéos</button> <strong role="status" style="margin-left:10px"></strong></p>
	<table class="widefat striped" style="max-width:900px"><thead><tr><th>Projet</th><th>Fichier</th><th>État</th></tr></thead><tbody>
	<?php foreach ($liste as $v) : ?><tr data-projet="<?php echo (int) $v['id']; ?>" data-url="<?php echo esc_attr($v['url']); ?>"><td><?php echo esc_html($v['projet']); ?></td><td><?php echo esc_html(basename($v['url'])); ?></td><td>À transférer</td></tr><?php endforeach; ?>
	</tbody></table>
	<script>
	(function () {
		var root = document.getElementById('nuee-videos'), bouton = root.querySelector('button'), statut = root.querySelector('[role=status]'), nonce = <?php echo wp_json_encode(wp_create_nonce('nuee_transfert')); ?>;
		bouton.addEventListener('click', async function () {
			bouton.disabled = true;
			var lignes = [].slice.call(root.querySelectorAll('tbody tr')).filter(function (l) { return !l.dataset.ok; }), ok = 0;
			for (var i = 0; i < lignes.length; i++) {
				var l = lignes[i], etat = l.lastElementChild, d = new FormData();
				statut.textContent = 'Vidéo ' + (i + 1) + ' sur ' + lignes.length + '…'; etat.textContent = 'Copie en cours…';
				d.append('action', 'nuee_transfert'); d.append('_ajax_nonce', nonce); d.append('projet', l.dataset.projet); d.append('url', l.dataset.url); d.append('fin', '1');
				try {
					var r = await (await fetch(ajaxurl, { method: 'POST', body: d, credentials: 'same-origin' })).json();
					if (r.success) { ok++; l.dataset.ok = '1'; etat.textContent = 'Transférée ✓'; } else etat.textContent = 'Non transférée : ' + (r.data || 'erreur');
				} catch (e) { etat.textContent = 'Non transférée : le serveur n’a pas répondu'; }
			}
			statut.textContent = ok === lignes.length ? 'Terminé : toutes les vidéos sont dans la Médiathèque.' : ok + ' sur ' + lignes.length + ' transférées. Tu peux relancer pour les autres.';
			bouton.disabled = ok === lignes.length;
		});
	})();
	</script>
	<?php endif; ?>
</div>
<?php
	});
});
