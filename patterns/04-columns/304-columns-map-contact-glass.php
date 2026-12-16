<?php
/**
 * Title: Map w/Glass Contact Card
 * Description: Map with Floating Glass Contact Card
 * Slug: lumina/columns-map-contact-glass
 * Categories: lumina, media, contact, featured
 * Block Types: core/cover
 */
?>
<!-- wp:cover {"url":"<?php echo esc_url( get_theme_file_uri( "assets/images/pages/about-map.webp" ) ); ?>","dimRatio":10,"overlayColor":"primary","isUserOverlayColor":true,"minHeight":520,"minHeightUnit":"px","contentPosition":"center right","metadata":{"name":"Image \u0026 Floating Glass Contact","categories":["lumina","media","contact","featured"]},"align":"full","className":"is-style-default is-light","anchor":"image-contact-glass"} -->
<div class="wp-block-cover alignfull has-custom-content-position is-position-center-right is-style-default is-light" style="min-height:520px" id="image-contact-glass"><img class="wp-block-cover__image-background" alt="" src="<?php echo esc_url( get_theme_file_uri( "assets/images/pages/about-map.webp" ) ); ?>" data-object-fit="cover"/><span aria-hidden="true" class="wp-block-cover__background has-primary-background-color has-background-dim-10 has-background-dim"></span><div class="wp-block-cover__inner-container"><!-- wp:group {"align":"wide","className":"is-style-glass","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignwide is-style-glass"><!-- wp:group {"metadata":{"name":"Contact Info","description":"Contact Info with Site Title","categories":["lumina","text"]},"className":"is-style-default","layout":{"type":"constrained"}} -->
<div class="wp-block-group is-style-default">

		<!-- wp:pattern {"slug":"lumina/text-contact-info"} /-->

		<!-- wp:buttons {"style":{"spacing":{"margin":{"top":"var:preset|spacing|30"}}}} -->
		<div class="wp-block-buttons" style="margin-top:var(--wp--preset--spacing--30)">
			<!-- wp:button {"className":"is-style-fill"} -->
			<div class="wp-block-button is-style-fill"><a class="wp-block-button__link wp-element-button" href="#content-start"><?php esc_html_e( 'Schedule a Studio Visit', 'lumina' ); ?></a></div>
			<!-- /wp:button --></div>
		<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div></div>
<!-- /wp:cover -->