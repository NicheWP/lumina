<?php
/**
 * File:        inc/comments.php
 * Theme:       Shared Comments Engine
 *
 * Description: Purge empty Comments Template Part from DOM when comments are closed and empty.
 *
 * @package     NicheWP
 */

declare(strict_types=1);

namespace NicheWP;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly
}

if ( ! function_exists( __NAMESPACE__ . '\purge_empty_comments_template_part' ) ) :

	/**
	 * Removes the Comments template part from rendered output if it contains no functional HTML tags.
	 *
	 * @package NicheWP
	 * @param string               $block_content The block's rendered HTML.
	 * @param array<string, mixed> $block         The block instance data.
	 * @return string Filtered block markup or empty string when no comment content exists.
	 */
	function purge_empty_comments_template_part( string $block_content, array $block ): string {
		// Target strictly the comments template part wrapper[span_2](start_span)[span_2](end_span)
		if ( isset( $block['blockName'], $block['attrs']['slug'] ) 
			&& 'core/template-part' === $block['blockName'] 
			&& 'comments' === $block['attrs']['slug'] 
		) {
			$post_id = get_the_ID();

			// Preserve the form and any existing discussion. Only remove a truly empty,
			// closed comments area.
			if ( $post_id && ! comments_open( $post_id ) && 0 === (int) get_comments_number( $post_id ) ) {
				return '';
			}
		}
	
		return $block_content;
	}
endif;
	
add_filter( 'render_block', __NAMESPACE__ . '\purge_empty_comments_template_part', 10, 2 );
