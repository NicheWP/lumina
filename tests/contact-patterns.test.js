const fs = require( 'fs' );
const path = require( 'path' );

test.each( [
	'302-columns-image-contact-glass.php',
	'304-columns-map-contact-glass.php',
] )( '%s has balanced blocks and their HTML wrappers', ( file ) => {
	const source = fs.readFileSync(
		path.join( __dirname, '../patterns/04-columns', file ),
		'utf8'
	);
	const template = document.createElement( 'template' );
	template.innerHTML = source.replace( /<\?php[\s\S]*?\?>/g, 'placeholder' );
	const walker = document.createTreeWalker(
		template.content,
		NodeFilter.SHOW_COMMENT
	);
	const stack = [];
	let comment;

	while ( ( comment = walker.nextNode() ) ) {
		const text = comment.data.trim();
		const opening = text.match( /^wp:([\w/-]+)(?:\s|$)/ );
		const closing = text.match( /^\/wp:([\w/-]+)\s*$/ );

		if ( opening && ! /\/\s*$/.test( text ) ) {
			stack.push( { name: opening[ 1 ], parent: comment.parentNode } );
		} else if ( closing ) {
			const block = stack.pop();
			expect( block ).toBeDefined();
			expect( closing[ 1 ] ).toBe( block.name );
			expect( comment.parentNode ).toBe( block.parent );
		}
	}

	expect( stack ).toHaveLength( 0 );
	expect(
		template.content.querySelector(
			'.wp-block-cover > .wp-block-cover__inner-container > .wp-block-group > .wp-block-group > .wp-block-buttons > .wp-block-button'
		)
	).not.toBeNull();
} );
