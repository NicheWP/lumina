const fs = require( 'fs' );
const path = require( 'path' );

const root = path.join( __dirname, '../patterns' );
const coreCategories = new Set( [
	'about',
	'audio',
	'banner',
	'buttons',
	'call-to-action',
	'contact',
	'featured',
	'footer',
	'gallery',
	'header',
	'media',
	'navigation',
	'portfolio',
	'posts',
	'services',
	'team',
	'testimonials',
	'text',
	'videos',
] );

function field( source, name ) {
	const match = source.match(
		new RegExp( `^[ \\t]*\\* ${ name }:[ \\t]*([^\\r\\n]*)`, 'm' )
	);
	return match ? match[ 1 ].split( ',' ).map( ( value ) => value.trim() ).filter( Boolean ) : [];
}

const patterns = fs.readdirSync( root, { withFileTypes: true } )
	.filter( ( entry ) => entry.isDirectory() && ! [ 'converted', 'html' ].includes( entry.name ) )
	.flatMap( ( directory ) =>
		fs.readdirSync( path.join( root, directory.name ) )
			.filter( ( file ) => file.endsWith( '.php' ) )
			.map( ( file ) => {
				const name = path.join( directory.name, file );
				const source = fs.readFileSync( path.join( root, name ), 'utf8' );
				return { name, source, categories: field( source, 'Categories' ) };
			} )
	);

test( 'all shipped patterns use Lumina and registered core categories', () => {
	expect( patterns.length ).toBeGreaterThan( 0 );
	for ( const { name, categories } of patterns ) {
		expect( { name, hasLumina: categories.includes( 'lumina' ) } ).toEqual( {
			name,
			hasLumina: true,
		} );
		expect( { name, invalid: categories.filter( ( category ) =>
			category !== 'lumina' && category !== 'column' && ! coreCategories.has( category )
		) } ).toEqual( { name, invalid: [] } );
		expect( { name, categories: new Set( categories ).size } ).toEqual( {
			name,
			categories: categories.length,
		} );
	}
} );

test( 'contextual block types refer to blocks in the pattern or starter content', () => {
	for ( const { name, source } of patterns ) {
		for ( const blockType of field( source, 'Block Types' ) ) {
			if ( blockType === 'core/post-content' ) {
				continue;
			}
			const slug = blockType.replace( /^core\//, '' );
			const block = new RegExp( `<!--\\s*wp:${ slug }(?=[\\s/>])` );
			expect( { name, blockType, present: block.test( source ) } ).toEqual( {
				name,
				blockType,
				present: true,
			} );
		}
	}
} );

test( 'CTA patterns offer contextual suggestions for their buttons and columns', () => {
	const ctas = patterns.filter( ( pattern ) => pattern.name.startsWith( '03-ctas/' ) );
	expect( ctas.length ).toBeGreaterThan( 0 );
	for ( const { source } of ctas ) {
		const types = field( source, 'Block Types' );
		expect( types ).toContain( 'core/buttons' );
		if ( /<!--\s*wp:columns(?=[\s/>])/.test( source ) ) {
			expect( types ).toContain( 'core/columns' );
		}
	}
} );

test.each( [
	[ '05-images/01-image-gallery.php', 'gallery' ],
	[ '05-images/24-image-portfolio.php', 'portfolio' ],
	[ '06-text/10-text-testimonial.php', 'testimonials' ],
	[ '04-columns/302-columns-image-contact-glass.php', 'contact' ],
	[ '04-columns/243-columns-pricing-tables-3.php', 'services' ],
	[ '04-columns/254-columns-team-4.php', 'column' ],
	[ '07-query-loops/10-query-loop-2-columns.php', 'posts' ],
] )( '%s is discoverable in %s', ( name, category ) => {
	expect( patterns.find( ( pattern ) => pattern.name === name )?.categories ).toContain( category );
} );

test( 'full-page patterns retain the starter-content block type', () => {
	const pages = patterns.filter( ( pattern ) => pattern.name.startsWith( '10-pages/' ) );
	expect( pages.length ).toBeGreaterThan( 0 );
	for ( const { name, source } of pages ) {
		expect( { name, types: field( source, 'Block Types' ) } ).toEqual( {
			name,
			types: [ 'core/post-content' ],
		} );
	}
} );
