<?php
/**
 * Title: Call To Action 2 Columns Dark
 * Description: Call To Action 2 Columns Dark Background
 * Slug: lumina/buttons-call-to-action-2-columns-dark
 * Categories: lumina, column, buttons, call-to-action
 * Block Types: core/columns, core/buttons
 */
?>
<!-- wp:group {"metadata":{"name":"Call-to-Action Dark"},"align":"wide","className":"is-style-rounded-border","backgroundColor":"dark","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignwide is-style-rounded-border has-dark-background-color has-background">
<!-- wp:columns {"metadata":{"name":"Call-to-Action Layout"},"verticalAlignment":"center","align":"wide","className":"is-style-center-on-mobile"} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center is-style-center-on-mobile">
<!-- wp:column {"metadata":{"name":"Call-to-Action Message"},"verticalAlignment":"center","width":"70%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:70%"><!-- wp:heading -->
<h2 class="wp-block-heading"><?php esc_html_e("Ready to Bring Your Story to Light?", "lumina"); ?></h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php esc_html_e("From initial concept and creative direction to polished final imagery, our studio guides your project through every phase of the visual process.", "lumina"); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"metadata":{"name":"Call-to-Action Button"},"verticalAlignment":"center","width":"30%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:30%"><!-- wp:buttons {"layout":{"type":"flex","justifyContent":"right"}} -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="#content-start" rel="noreferrer noopener"><?php esc_html_e("Book a Session", "lumina"); ?></a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->