const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const postcss = require( 'postcss' );
const selectorParser = require( 'postcss-selector-parser' );
const sass = require( 'sass' );

const root = path.resolve( __dirname, '..' );
const names = [ 'theme-styles', 'theme-named-colors', 'theme-light-mode', 'theme-dark-mode' ];
const styleSets = Object.fromEntries( [ 'source', 'ltr', 'rtl' ].map( ( format ) => [
	format,
	Object.fromEntries( names.map( ( name ) => [
		name,
		postcss.parse( format === 'source'
			? sass.compile( path.join( root, `src/scss/${ name }.scss` ), {
				loadPaths: [ path.join( root, 'node_modules' ) ],
			} ).css
			: fs.readFileSync( path.join( root, `assets/css/${ name }${ format === 'rtl' ? '-rtl' : '' }.css` ), 'utf8' )
		),
	] ) ),
] ) );

function hasPositiveGradient( sheet, slug, form ) {
	let found = false;
	sheet.walkRules( ( rule ) => {
		selectorParser( ( selectors ) => {
			selectors.walk( ( node ) => {
				const matches = form === 'class'
					? node.type === 'class' && node.value === `has-${ slug }-gradient-background`
					: node.type === 'attribute' && node.attribute === 'style'
						&& node.value === `--wp--preset--gradient--${ slug })`;
				if ( ! matches ) {
					return;
				}
				let parent = node.parent;
				while ( parent ) {
					if ( parent.type === 'pseudo' && parent.value === ':not' ) {
						return;
					}
					parent = parent.parent;
				}
				found = true;
			} );
		} ).processSync( rule.selector );
	} );
	return found;
}

for ( const [ format, styles ] of Object.entries( styleSets ) ) {
	test( `semantic and named gradients are separated (${ format })`, () => {
		for ( const form of [ 'class', 'inline' ] ) {
			for ( const slug of [ 'primary', 'primary-subtle', 'midnight', 'gray' ] ) {
				assert.ok( hasPositiveGradient( styles[ 'theme-styles' ], slug, form ), `${ slug } ${ form }` );
				assert.equal( hasPositiveGradient( styles[ 'theme-named-colors' ], slug, form ), false, `${ slug } ${ form }` );
			}
			for ( const slug of [ 'green', 'yellow', 'blue', 'orange', 'purple', 'red' ] ) {
				assert.equal( hasPositiveGradient( styles[ 'theme-styles' ], slug, form ), false, `${ slug } ${ form }` );
				assert.ok( hasPositiveGradient( styles[ 'theme-named-colors' ], slug, form ), `${ slug } ${ form }` );
			}
		}
		for ( const sheet of Object.values( styles ) ) {
			sheet.walkAtRules( 'continue', () => assert.fail( 'Unexpected @continue in CSS' ) );
		}
	} );

	test( `named colors use fixed contrast without mode-specific rules (${ format })`, () => {
		const named = styles[ 'theme-named-colors' ];
		assert.doesNotMatch( named.toString(), /theme-(?:light|dark)-mode/ );
		for ( const hue of [ 'green', 'yellow', 'orange', 'blue', 'purple', 'red' ] ) {
			for ( const prefix of [ 'very-light', 'light' ] ) {
				const slug = `${ prefix }-${ hue }`;
				let contrast;
				named.walkRules( ( rule ) => {
					if ( rule.selector === `:where(:root) .has-${ slug }-background-color` ) {
						rule.walkDecls( 'color', ( declaration ) => {
							contrast = declaration.value;
						} );
					}
				} );
				assert.equal( contrast, `var(--wp--custom--color--contrast--${ slug }, var(--wp--preset--color--almost-black))`, slug );
			}
		}
	} );

	test( `shared fallback excludes mapped gradients (${ format })`, () => {
		let fallback;
		styles[ 'theme-styles' ].walkRules( ( rule ) => {
			if ( /\[class\*=["']?-gradient-background["']?\]:not\(/.test( rule.selector ) ) {
				fallback = rule.selector;
			}
		} );
		assert.ok( fallback );
		for ( const slug of [ 'primary', 'midnight', 'green', 'blue' ] ) {
			assert.match( fallback, new RegExp( `\\.has-${ slug }-gradient-background` ) );
			assert.ok( fallback.includes( `--wp--preset--gradient--${ slug })` ) );
		}
	} );
}
