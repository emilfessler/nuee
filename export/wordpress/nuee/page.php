<?php
/* Pages classiques (Mentions légales…) : mise en page sobre aux couleurs de nuée. */
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..600&display=swap" rel="stylesheet">
<?php wp_head(); ?>
<style>
  body { margin: 0; background: linear-gradient(168deg, #eef1fb 0%, #f5f7fc 40%, #fbeef6 100%) fixed; color: #2c313d; font-family: 'Bricolage Grotesque', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  a { color: #2c313d; text-decoration-color: rgba(44,49,61,0.35); text-underline-offset: 3px; }
  a:hover { color: #6f7ae0; }
  .nuee-wrap { max-width: 760px; margin: 0 auto; padding: clamp(28px, 5vw, 56px) clamp(20px, 5vw, 40px) 96px; }
  .nuee-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: clamp(56px, 12vh, 120px); }
  .nuee-top img { height: 22px; width: auto; display: block; }
  h1 { font-size: clamp(36px, 6vw, 64px); font-weight: 500; letter-spacing: -0.045em; line-height: 1; margin: 0 0 40px; }
  .nuee-content { font-size: 17px; line-height: 1.7; color: #4f5564; }
  .nuee-content h2 { font-size: 22px; font-weight: 500; letter-spacing: -0.02em; color: #2c313d; margin: 44px 0 10px; }
  .nuee-content p { margin: 0 0 14px; }
</style>
</head>
<body>
<div class="nuee-wrap">
  <div class="nuee-top">
    <a href="<?php echo esc_url(nuee_home()); ?>" aria-label="nuée — accueil"><img src="<?php echo esc_url(get_template_directory_uri() . '/assets/nuee-wordmark-dark.webp'); ?>" alt="nuée"></a>
    <a href="<?php echo esc_url(nuee_home()); ?>">← Retour au site</a>
  </div>
  <?php while (have_posts()) : the_post(); ?>
    <h1><?php the_title(); ?></h1>
    <div class="nuee-content"><?php the_content(); ?></div>
  <?php endwhile; ?>
</div>
<?php wp_footer(); ?>
</body>
</html>
