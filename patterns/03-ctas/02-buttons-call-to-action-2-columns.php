<?php
/**
 * Title: Call To Action 2 Columns
 * Description: Call To Action 2 Columns
 * Slug: lumina/buttons-call-to-action-2-columns
 * Categories: lumina, column, buttons, call-to-action, featured
 * Block Types: core/columns, core/buttons
 */
?>
<!-- wp:group {"metadata":{"name":"Call-to-Action 2 Columns"},"align":"wide","className":"is-style-rounded-border","backgroundColor":"secondary-alt","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignwide is-style-rounded-border has-secondary-alt-background-color has-background">
<!-- wp:columns {"metadata":{"name":"Call-to-Action Layout"},"verticalAlignment":"center","align":"wide","className":"is-style-center-on-mobile"} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center is-style-center-on-mobile">
<!-- wp:column {"metadata":{"name":"Call-to-Action Message"},"verticalAlignment":"center","width":"70%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:70%"><!-- wp:heading -->
<h2 class="wp-block-heading"><?php esc_html_e("Elevate Your Visual Identity", "lumina"); ?></h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php esc_html_e("Experience intentional composition, natural light, and refined aesthetic storytelling. Explore our portfolio or reserve your studio experience.", "lumina"); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"metadata":{"name":"Call-to-Action Button"},"verticalAlignment":"center","width":"30%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:30%"><!-- wp:buttons {"layout":{"type":"flex","justifyContent":"right"}} -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="#content-start" rel="noreferrer noopener"><?php esc_html_e("Explore Sessions", "lumina"); ?></a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->