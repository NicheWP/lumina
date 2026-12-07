<?php
/**
 * Title: Query Loop Sidebar Left Wide Image
 * Description: Query Loop Sidebar Left Wide Image
 * Slug: lumina/query-loop-sidebar-left-wide
 * Categories: lumina, query
 * Block Types: core/query
 */
?>
<!-- wp:query {"metadata":{"name":"Posts Query" Sidebar Left Wide Image},"query":{"perPage":12,"pages":0,"offset":0,"postType":"post","order":"desc","orderBy":"date","author":"","search":"","exclude":[],"sticky":"","inherit":true,"excludeCurrent":null},"lock":{"move":true,"remove":true},"layout":{"type":"constrained"}} -->
<div class="wp-block-query"><!-- wp:columns {"metadata":{"name":"Query Layout"},"lock":{"move":true,"remove":true},"align":"wide","className":"main-content is-style-thick-gap","layout":{"type":"constrained"}} -->
<div class="wp-block-columns alignwide main-content is-style-thick-gap"><!-- wp:column {"width":"var(\u002d\u002dwp\u002d\u002dcustom\u002d\u002dsidebar\u002d\u002dwidth)","lock":{"move":true,"remove":true},"metadata":{"name":"Sidebar Column"},"className":"sidebar-column"} -->
<div class="wp-block-column sidebar-column"><!-- wp:template-part {"slug":"sidebar"} /--></div>
<!-- /wp:column -->

<!-- wp:column {"metadata":{"name":"Post Content"},"lock":{"move":true,"remove":true},"className":"content-column","style":{"spacing":{"margin":{"top":"0"}}}} -->
<div class="wp-block-column content-column" style="margin-top:0"><!-- wp:post-template {"metadata":{"name":"Post Grid"},"lock":{"move":true,"remove":true},"layout":{"type":"grid","columnCount":1}} -->
<!-- wp:template-part {"slug":"content-article-wide"} /-->
<!-- /wp:post-template -->

<!-- wp:group {"lock":{"move":true,"remove":true},"metadata":{"name":"Query Pagination"},"className":"is-style-no-padding","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"center"}} -->
<div class="wp-block-group is-style-no-padding"><!-- wp:query-pagination {"lock":{"move":true,"remove":true},"className":"is-content-justification-center is-layout-flex"} -->
<!-- wp:query-pagination-previous {"lock":{"move":true,"remove":true}} /-->

<!-- wp:query-pagination-numbers {"lock":{"move":true,"remove":true}} /-->

<!-- wp:query-pagination-next {"lock":{"move":true,"remove":true}} /-->
<!-- /wp:query-pagination --></div>
<!-- /wp:group -->

<!-- wp:query-no-results {"lock":{"move":false,"remove":true}} -->
<!-- wp:paragraph {"metadata":{"name":"Hidden No Results Content","description":"Display no results found","categories":["lumina","text"]},"style":{"typography":{"textAlign":"center"}}} -->
<p class="has-text-align-center"><?php esc_html_e("Nothing to see here, folks!", "lumina"); ?></p>
<!-- /wp:paragraph -->
<!-- /wp:query-no-results --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:query -->