<?php
/**
 * Title: Social Media Icons w/Dividers 4-up
 * Description: Minimal 4-column social media separated by hairline gutter dividers.
 * Slug: lumina/columns-social-media-4-dividers
 * Categories: lumina, column, buttons
 * Block Types: core/columns
 */
?>
<!-- wp:group {"metadata":{"name":"Social Strip with Dividers"},"align":"full","layout":{"type":"constrained"},"anchor":"social-strip"} -->
<div class="wp-block-group alignfull" id="social-strip">

	<!-- wp:columns {"metadata":{"name":"Social Columns"},"align":"wide","className":"is-style-gutter-dividers"} -->
	<div class="wp-block-columns alignwide is-style-gutter-dividers">

		<!-- wp:column {"metadata":{"name":"Instagram"}} -->
		<div class="wp-block-column">
			<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|20"}},"layout":{"type":"flex","flexWrap":"nowrap"}} -->
			<div class="wp-block-group">
				<!-- wp:social-links {"iconColor":"contrast","openInNewTab":true,"size":"has-normal-icon-size","className":"is-style-logos-only"} -->
				<ul class="wp-block-social-links has-normal-icon-size has-icon-color is-style-logos-only">
					<!-- wp:social-link {"url":"https://instagram.com/","service":"instagram"} /-->
				</ul>
				<!-- /wp:social-links -->

				<!-- wp:heading {"level":3,"fontSize":"medium"} -->
				<h3 class="wp-block-heading has-medium-font-size"><a href="https://instagram.com/" target="_blank" rel="noreferrer noopener"><?php esc_html_e( 'Instagram', 'lumina' ); ?></a></h3>
				<!-- /wp:heading -->
			</div>
			<!-- /wp:group -->

			<!-- wp:paragraph {"fontSize":"small"} -->
			<p class="has-small-font-size"><?php esc_html_e( 'Light studies & behind-the-scenes frames.', 'lumina' ); ?></p>
			<!-- /wp:paragraph -->
		</div>
		<!-- /wp:column -->

		<!-- wp:column {"metadata":{"name":"Pinterest"}} -->
		<div class="wp-block-column">
			<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|20"}},"layout":{"type":"flex","flexWrap":"nowrap"}} -->
			<div class="wp-block-group">
				<!-- wp:social-links {"iconColor":"contrast","openInNewTab":true,"size":"has-normal-icon-size","className":"is-style-logos-only"} -->
				<ul class="wp-block-social-links has-normal-icon-size has-icon-color is-style-logos-only">
					<!-- wp:social-link {"url":"https://pinterest.com/","service":"pinterest"} /-->
				</ul>
				<!-- /wp:social-links -->

				<!-- wp:heading {"level":3,"fontSize":"medium"} -->
				<h3 class="wp-block-heading has-medium-font-size"><a href="https://pinterest.com/" target="_blank" rel="noreferrer noopener"><?php esc_html_e( 'Pinterest', 'lumina' ); ?></a></h3>
				<!-- /wp:heading -->
			</div>
			<!-- /wp:group -->

			<!-- wp:paragraph {"fontSize":"small"} -->
			<p class="has-small-font-size"><?php esc_html_e( 'Mood boards & editorial archives.', 'lumina' ); ?></p>
			<!-- /wp:paragraph -->
		</div>
		<!-- /wp:column -->

		<!-- wp:column {"metadata":{"name":"LinkedIn"}} -->
		<div class="wp-block-column">
			<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|20"}},"layout":{"type":"flex","flexWrap":"nowrap"}} -->
			<div class="wp-block-group">
				<!-- wp:social-links {"iconColor":"contrast","openInNewTab":true,"size":"has-normal-icon-size","className":"is-style-logos-only"} -->
				<ul class="wp-block-social-links has-normal-icon-size has-icon-color is-style-logos-only">
					<!-- wp:social-link {"url":"https://linkedin.com/","service":"linkedin"} /-->
				</ul>
				<!-- /wp:social-links -->

				<!-- wp:heading {"level":3,"fontSize":"medium"} -->
				<h3 class="wp-block-heading has-medium-font-size"><a href="https://linkedin.com/" target="_blank" rel="noreferrer noopener"><?php esc_html_e( 'LinkedIn', 'lumina' ); ?></a></h3>
				<!-- /wp:heading -->
			</div>
			<!-- /wp:group -->

			<!-- wp:paragraph {"fontSize":"small"} -->
			<p class="has-small-font-size"><?php esc_html_e( 'Commercial commissions & press notes.', 'lumina' ); ?></p>
			<!-- /wp:paragraph -->
		</div>
		<!-- /wp:column -->

		<!-- wp:column {"metadata":{"name":"Facebook"}} -->
		<div class="wp-block-column">
			<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|20"}},"layout":{"type":"flex","flexWrap":"nowrap"}} -->
			<div class="wp-block-group">
				<!-- wp:social-links {"iconColor":"contrast","openInNewTab":true,"size":"has-normal-icon-size","className":"is-style-logos-only"} -->
				<ul class="wp-block-social-links has-normal-icon-size has-icon-color is-style-logos-only">
					<!-- wp:social-link {"url":"https://facebook.com/","service":"facebook"} /-->
				</ul>
				<!-- /wp:social-links -->

				<!-- wp:heading {"level":3,"fontSize":"medium"} -->
				<h3 class="wp-block-heading has-medium-font-size"><a href="https://facebook.com/" target="_blank" rel="noreferrer noopener"><?php esc_html_e( 'Facebook', 'lumina' ); ?></a></h3>
				<!-- /wp:heading -->
			</div>
			<!-- /wp:group -->

			<!-- wp:paragraph {"fontSize":"small"} -->
			<p class="has-small-font-size"><?php esc_html_e( 'Gallery openings, local exhibitions & workshop announcements.', 'lumina' ); ?></p>
			<!-- /wp:paragraph -->
		</div>
		<!-- /wp:column -->

	</div>
	<!-- /wp:columns -->

</div>
<!-- /wp:group -->
