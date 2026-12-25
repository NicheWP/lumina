const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const postcss = require( 'postcss' );
const selectorParser = require( 'postcss-selector-parser' );
const sass = require( 'sass' );
const { chromium } = require( 'playwright' );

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

test( 'footer navigation label opacity transitions with its link color', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const [ format, css ] of styles ) {
			await page.setContent( `
				<style>
					:root { --wp--custom--animation--duration--short: 800ms; }
					a { color: rgb(20, 20, 20); transition: color 800ms ease-in-out; }
					.site-footer a:hover, .site-footer a:focus-visible { color: rgb(0, 100, 40); }
					${ css }
				</style>
				<footer class="site-footer">
					<nav class="wp-block-navigation">
						<a href="#" class="wp-block-navigation-item__content">
							<span class="wp-block-navigation-item__label">Footer link</span>
						</a>
					</nav>
				</footer>
			` );
			const link = page.locator( '.wp-block-navigation-item__content' );
			const label = link.locator( '.wp-block-navigation-item__label' );
			assert.equal( await label.evaluate( ( el ) => getComputedStyle( el ).opacity ), '1', format );
			await link.hover();
			const result = await label.evaluate( async ( el ) => {
				await new Promise( requestAnimationFrame );
				const animation = el.getAnimations().find( ( item ) => item.transitionProperty === 'opacity' );
				if ( ! animation ) {
					return null;
				}
				animation.pause();
				animation.currentTime = 400;
				return {
					duration: animation.effect.getTiming().duration,
					opacity: Number( getComputedStyle( el ).opacity ),
				};
			} );
			assert.ok( result, `${ format }: label opacity must animate` );
			assert.equal( result.duration, 800, `${ format }: label and link must use the same duration` );
			assert.ok( result.opacity > 0.75 && result.opacity < 1, `${ format }: intermediate opacity` );
			await label.evaluate( ( el ) => el.getAnimations().forEach( ( animation ) => animation.finish() ) );
			assert.equal( await label.evaluate( ( el ) => getComputedStyle( el ).opacity ), '0.75', format );
			await page.mouse.move( 0, 0 );
			await page.waitForTimeout( 850 );
			await link.focus();
			assert.ok( await label.evaluate( ( el ) =>
				el.getAnimations().some( ( item ) => item.transitionProperty === 'opacity' )
			), `${ format }: keyboard focus must animate opacity` );
		}
	} finally {
		await browser.close();
	}
} );
