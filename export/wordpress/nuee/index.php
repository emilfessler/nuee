<?php
/**
 * nuée — sert la page animée (site.html) avec les contenus de l'administration (window.NUEE_DATA)
 * et les balises SEO propres à chaque adresse.
 */
$file = get_template_directory() . '/site.html';
if (!file_exists($file)) { status_header(500); echo 'site.html manquant'; exit; }

$route = $GLOBALS['nuee_route'] ?? 'home';
$case = null; $apercu = null;
if (is_singular('projet')) {
	$route = 'cas'; $objet = get_queried_object(); $case = $objet->post_name ?: 'apercu-' . $objet->ID;
	if (is_preview() && current_user_can('edit_post', $objet->ID)) { $apercu = $objet; $GLOBALS['nuee_apercu'][$objet->ID] = get_transient(nuee_apercu_cle($objet->ID)) ?: []; }
}
elseif (is_404()) { status_header(404); }

$data = nuee_data($route, $case, $apercu);
$titles = $data['titles'];
$title = $titles[$route] ?? $titles['home'];
$desc = 'nuée, studio lausannois de contenus vidéo pour les petits écrans. Des actifs médiatiques, pas une vidéo de plus.';
$image = get_template_directory_uri() . '/nuee-3d.jpg';
$canonical = $route === 'home' ? nuee_home() : trailingslashit(nuee_home() . array_search($route, NUEE_SECTIONS, true));
if ($route === 'job' && !empty($GLOBALS['nuee_job'])) {
	$canonical = trailingslashit(nuee_home() . 'jobs/' . $GLOBALS['nuee_job']);
	$title = 'Candidature spontanée — nuée';
}
if ($route === 'cas') {
	foreach ($data['projects'] as $p) if ($p['id'] === $case) {
		$title = $p['title'] . ' — ' . $p['client'] . ' — nuée';
		if ($p['desc']) $desc = $p['desc'];
		if ($p['img']) $image = $p['img'];
	}
	$canonical = get_permalink(get_queried_object_id());
}

$head = '<base href="' . esc_url(trailingslashit(get_template_directory_uri())) . '">' . "\n"
	. '<link rel="canonical" href="' . esc_url($canonical) . '">' . "\n"
	. '<meta property="og:type" content="website"><meta property="og:title" content="' . esc_attr($title) . '"><meta property="og:description" content="' . esc_attr($desc) . '"><meta property="og:image" content="' . esc_url($image) . '"><meta property="og:url" content="' . esc_url($canonical) . '"><meta name="twitter:card" content="summary_large_image">' . "\n";
if (function_exists('pll_the_languages') && $route !== 'cas') {
	foreach ((array) pll_the_languages(['raw' => 1]) as $l) {
		$u = $route === 'home' ? $l['url'] : trailingslashit(pll_home_url($l['slug']) . array_search($route, NUEE_SECTIONS, true));
		$head .= '<link rel="alternate" hreflang="' . esc_attr($l['locale'] ? str_replace('_', '-', $l['locale']) : $l['slug']) . '" href="' . esc_url($u) . '">' . "\n";
	}
}
if ($route === 'cas' && function_exists('pll_get_post_translations')) {
	foreach (pll_get_post_translations(get_queried_object_id()) as $slug => $pid) $head .= '<link rel="alternate" hreflang="' . esc_attr($slug) . '" href="' . esc_url(get_permalink($pid)) . '">' . "\n";
}
$head .= '<script>window.NUEE_DATA=' . wp_json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP) . ';</script>' . "\n";

$html = file_get_contents($file);
$html = preg_replace('/<head>/i', "<head>\n" . $head, $html, 1);
$html = preg_replace('~<title>.*?</title>~s', '<title>' . esc_html($title) . '</title>', $html);
$html = preg_replace('~<meta name="description" content="[^"]*">~', '<meta name="description" content="' . esc_attr($desc) . '">', $html);
if ($data['lang']) $html = preg_replace('~<html lang="[^"]*"~', '<html lang="' . esc_attr($data['lang']) . '"', $html, 1);

if ($route === 'home') {
	require_once __DIR__ . '/shell-home.php';
	$html = preg_replace('/<body>/i', "<body>\n" . nuee_shell_home(), $html, 1);
}

$bar = nuee_admin_bar_html() . nuee_edit_bar_html();
if ($bar !== '' && ($end = strripos($html, '</body>')) !== false) $html = substr_replace($html, $bar, $end, 0);

header('Content-Type: text/html; charset=utf-8');
echo $html;
