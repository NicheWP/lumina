<?php
/**
 * Title: Features Bento 4 Cards
 * Description: Features in 4 Bento Cards
 * Slug: lumina/columns-features-bento
 * Categories: lumina, column
 * Block Types: core/columns
 */
?>
<!-- wp:group {"metadata":{"name":"Features Bento Grid","categories":["lumina","column"]},"align":"full","layout":{"type":"constrained"},"anchor":"features-bento"} -->
<div class="wp-block-group alignfull" id="features-bento"><!-- wp:columns {"metadata":{"name":"Bento Row 1 (40/60)"},"align":"wide"} -->
<div class="wp-block-columns alignwide"><!-- wp:column {"width":"40%","metadata":{"name":"Bento Card 1"},"className":"is-style-rounded-border","backgroundColor":"primary-subtle"} -->
<div class="wp-block-column is-style-rounded-border has-primary-subtle-background-color has-background" style="flex-basis:40%"><!-- wp:icon {"icon":"core/shadow","className":"is-style-default","ariaLabel":"Colors Icon"} /-->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php esc_html_e("Nature-Drawn Palettes", "lumina"); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php esc_html_e("Rich earthy mid-tones, subtle tints, and dark accents engineered with automatic WCAG AA contrast across every surface.", "lumina"); ?></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><a href="#feature-grid"><?php esc_html_e("Explore color physics →", "lumina"); ?></a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"width":"60%","metadata":{"name":"Bento Card 2 (Media)"},"className":"is-style-default","style":{"spacing":{"padding":{"top":"0","right":"0","bottom":"0","left":"0"}}}} -->
<div class="wp-block-column is-style-default" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0;flex-basis:60%"><!-- wp:cover {"url":"<?php echo esc_url( get_theme_file_uri( "assets/images/pages/home-hero.webp" ) ); ?>","dimRatio":30,"overlayColor":"dark","isUserOverlayColor":true,"minHeightUnit":"px","contentPosition":"bottom left","className":"is-style-pan-zoom-hover","style":{"spacing":{"padding":{"top":"var:preset|spacing|50","bottom":"var:preset|spacing|50","left":"var:preset|spacing|50","right":"var:preset|spacing|50"}}},"layout":{"type":"default"}} -->
<div class="wp-block-cover has-custom-content-position is-position-bottom-left is-style-pan-zoom-hover" style="padding-top:var(--wp--preset--spacing--50);padding-right:var(--wp--preset--spacing--50);padding-bottom:var(--wp--preset--spacing--50);padding-left:var(--wp--preset--spacing--50)"><img class="wp-block-cover__image-background" alt="" src="<?php echo esc_url( get_theme_file_uri( "assets/images/pages/home-hero.webp" ) ); ?>" data-object-fit="cover"/><span aria-hidden="true" class="wp-block-cover__background has-dark-background-color has-background-dim-30 has-background-dim"></span><div class="wp-block-cover__inner-container"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php esc_html_e("Cinematic Aspect Ratios &amp; Motion", "lumina"); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php esc_html_e("Frame photography in 16:9, 21:9, or Slim 16:4.5 with single-click pan-and-zoom motion.", "lumina"); ?> <a href="#feature-grid"><?php esc_html_e("Explore aspect ratios→", "lumina"); ?></a></p>
<!-- /wp:paragraph --></div></div>
<!-- /wp:cover --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->

<!-- wp:columns {"metadata":{"name":"Bento Row 2 (60/40)"},"align":"wide"} -->
<div class="wp-block-columns alignwide"><!-- wp:column {"width":"60%","metadata":{"name":"Bento Card 3"},"className":"is-style-rounded-border"} -->
<div class="wp-block-column is-style-rounded-border" style="flex-basis:60%"><!-- wp:icon {"icon":"lumina/depth","className":"is-style-default","ariaLabel":"Depth Icon"} /-->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php esc_html_e("Tactile Interactive Surfaces", "lumina"); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php esc_html_e("Container blocks carrying links or action buttons respond with subtle elevation lift, ambient shadows, and mobile-aware tap cues without heavy JavaScript frameworks.", "lumina"); ?></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><a href="#feature-grid"><?php esc_html_e("See interaction specs →", "lumina"); ?></a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"width":"40%","metadata":{"name":"Bento Card 4"},"className":"is-style-rounded-border","backgroundColor":"secondary-subtle"} -->
<div class="wp-block-column is-style-rounded-border has-secondary-subtle-background-color has-background" style="flex-basis:40%"><!-- wp:icon {"icon":"core/desktop","className":"is-style-default","ariaLabel":"FSE Icon"} /-->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php esc_html_e("Full Site Editing", "lumina"); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php esc_html_e("Swap headers, footers, post grids, and 10 curated HSL color schemes directly in the Site Editor.", "lumina"); ?></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><a href="#metrics"><?php esc_html_e("View theme inventory →", "lumina"); ?></a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->