const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const postcss = require( 'postcss' );
const selectorParser = require( 'postcss-selector-parser' );
const sass = require( 'sass' );

const root = path.resolve( __dirname, '..' );
const coreSelectors = [
	'.wp-block-navigation .has-child:not(.open-on-click):not(.open-always):hover > .wp-block-navigation__submenu-container',
	'.wp-block-navigation .has-child:not(.open-always) .wp-block-navigation-submenu__toggle[aria-expanded=true] ~ .wp-block-navigation__submenu-container',
	'.wp-block-navigation .has-child:not(.open-on-click):not(.open-on-hover-click):not(.open-always):focus-within > .wp-block-navigation__submenu-container',
];

function specificity( selector ) {
	const score = [ 0, 0, 0 ];
	selectorParser( ( selectors ) => {
		selectors.walk( ( node ) => {
			if ( node.type === 'id' ) {
				score[ 0 ]++;
			} else if ( node.type === 'class' || node.type === 'attribute' ) {
				score[ 1 ]++;
			} else if ( node.type === 'pseudo' ) {
				if ( node.value === ':not' || node.value === ':where' ) {
					return;
				}
				score[ node.value.startsWith( '::' ) ? 2 : 1 ]++;
			} else if ( node.type === 'tag' ) {
				score[ 2 ]++;
			}
		} );
	} ).processSync( selector );
	return score;
}

function greaterSpecificity( left, right ) {
	for ( let index = 0; index < left.length; index++ ) {
		if ( left[ index ] !== right[ index ] ) {
			return left[ index ] > right[ index ];
		}
	}
	return false;
}

const styles = [
	[
		'source',
		sass.compile( path.join( root, 'src/scss/blocks/navigation.scss' ), {
			loadPaths: [ path.join( root, 'node_modules' ) ],
		} ).css,
	],
	[ 'ltr', fs.readFileSync( path.join( root, 'assets/css/blocks/navigation.css' ), 'utf8' ) ],
	[ 'rtl', fs.readFileSync( path.join( root, 'assets/css/blocks/navigation-rtl.css' ), 'utf8' ) ],
];

for ( const [ format, css ] of styles ) {
	test( `dropdown minimum width overrides Core without open-state selectors (${ format })`, () => {
		const stylesheet = postcss.parse( css );
		const rules = [];
		stylesheet.walkRules( ( rule ) => {
			if ( rule.nodes.some( ( node ) => node.prop === 'min-width'
				&& node.value === 'var(--wp--custom--navigation--width, 260px)' ) ) {
				rules.push( rule );
			}
		} );

		assert.equal( rules.length, 1 );
		assert.doesNotMatch( rules[ 0 ].selector, /open-on-|hover|focus-within|aria-expanded/ );
		const override = specificity( rules[ 0 ].selector );
		assert.deepEqual( override, [ 0, 8, 0 ] );
		for ( const coreSelector of coreSelectors ) {
			assert.ok(
				greaterSpecificity( override, specificity( coreSelector ) ),
				`expected ${ rules[ 0 ].selector } to beat ${ coreSelector }`
			);
		}
	} );
}
