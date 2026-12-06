<?php
/**
 * Title: Banner Page Hero 2 Blocks Media & Text
 * Description: Media & Text w/2 colored group blocks and featured image
 * Slug: lumina/banner-page-hero-2-blocks-featured
 * Categories: lumina, banner, media
 * Block Types: core/media-text
 */
?>
<!-- wp:media-text {"align":"full","mediaPosition":"right","linkDestination":"none","mediaType":"image","mediaWidth":60,"imageFill":true,"useFeaturedImage":true,"metadata":{"name":"Page Banner 2 Block Media \u0026 Text"},"className":"is-style-no-padding is-style-pan-zoom"} -->
<div class="wp-block-media-text alignfull has-media-on-the-right is-stacked-on-mobile is-image-fill-element is-style-no-padding is-style-pan-zoom" style="grid-template-columns:auto 60%">
<div class="wp-block-media-text__content">
<!-- wp:group {"metadata":{"name":"Portfolio Panel"},"className":"is-style-default","backgroundColor":"secondary","layout":{"type":"constrained"}} -->
<div class="wp-block-group is-style-default has-secondary-background-color has-background">
<!-- wp:heading {"level":4,"className":"has-text-align-center","style":{"typography":{"textTransform":"uppercase","textAlign":"center"}}} -->
<h4 class="wp-block-heading has-text-align-center" style="text-transform:uppercase"><?php esc_html_e("Curated Portfolios", "lumina"); ?></h4>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"has-text-align-center","style":{"typography":{"textAlign":"center"}}} -->
<p class="has-text-align-center"><?php esc_html_e("Explore thematic collections capturing raw emotion, architectural geometry, and ambient natural light across diverse mediums.", "lumina"); ?></p>
<!-- /wp:paragraph -->

<!-- wp:buttons {"fontSize":"extra-small","layout":{"type":"flex","justifyContent":"center"}} -->
<div class="wp-block-buttons has-custom-font-size has-extra-small-font-size">
<!-- wp:button {"className":"is-style-outline","style":{"typography":{"textAlign":"center"}}} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link has-text-align-center wp-element-button" href="#content-start"><?php esc_html_e("VIEW WORKS", "lumina"); ?></a></div>
<!-- /wp:button -->
</div>
<!-- /wp:buttons -->
</div>
<!-- /wp:group -->

<!-- wp:group {"metadata":{"name":"Commissions Panel"},"className":"is-style-default","backgroundColor":"primary","layout":{"type":"constrained"}} -->
<div class="wp-block-group is-style-default has-primary-background-color has-background">
<!-- wp:heading {"level":4,"className":"has-text-align-center","style":{"typography":{"textTransform":"uppercase","textAlign":"center"}}} -->
<h4 class="wp-block-heading has-text-align-center" style="text-transform:uppercase"><?php esc_html_e("Bespoke Commissions", "lumina"); ?></h4>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"has-text-align-center","style":{"typography":{"textAlign":"center"}}} -->
<p class="has-text-align-center"><?php esc_html_e("From editorial assignments to private studio sessions, every project is crafted with intentional composition and subtle depth.", "lumina"); ?></p>
<!-- /wp:paragraph -->

<!-- wp:buttons {"fontSize":"extra-small","layout":{"type":"flex","justifyContent":"center"}} -->
<div class="wp-block-buttons has-custom-font-size has-extra-small-font-size">
<!-- wp:button {"className":"is-style-outline","style":{"typography":{"textAlign":"center"}}} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link has-text-align-center wp-element-button" href="#feature-grid"><?php esc_html_e("OUR PROCESS", "lumina"); ?></a></div>
<!-- /wp:button -->
</div>
<!-- /wp:buttons -->
</div>
<!-- /wp:group -->
</div>
<figure class="wp-block-media-text__media"></figure>
</div>
<!-- /wp:media-text -->

<!-- wp:pattern {"slug":"lumina/hidden-content-start"} /-->
