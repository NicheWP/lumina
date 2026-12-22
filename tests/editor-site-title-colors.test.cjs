const { after, before, test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const { chromium } = require( 'playwright' );
const sass = require( 'sass' );

const root = path.resolve( __dirname, '..' );
const styles = Object.fromEntries( [ 'source', 'ltr', 'rtl' ].map( ( format ) => [
	format,
	Object.fromEntries( [ 'theme-styles', 'theme-light-mode', 'theme-dark-mode', 'theme-named-colors', 'theme-editor-styles' ].map( ( name ) => [
		name,
		format === 'source'
			? sass.compile( path.join( root, `src/scss/${ name }.scss` ), {
				loadPaths: [ path.join( root, 'node_modules' ) ],
			} ).css
			: fs.readFileSync( path.join( root, `assets/css/${ name }${ format === 'rtl' ? '-rtl' : '' }.css` ), 'utf8' ),
	] ) ),
] ) );
let browser;

before( async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	browser = await chromium.launch( options );
} );

after( async () => {
	if ( browser ) {
		await browser.close();
	}
} );

for ( const [ name, css ] of Object.entries( styles ) ) {
	test( `editor site titles and interaction colors override core without changing other resting links (${ name })`, async () => {
		const page = await browser.newPage();
		try {
			for ( const mode of [ 'light', 'very-light', 'dark' ] ) {
				await page.setContent( `
			<style>
				:root {
					--wp--preset--color--highlight: rgb(250, 240, 0);
					--wp--preset--color--highlight-alt: rgb(0, 80, 40);
					--wp--preset--color--off-white: rgb(250, 250, 250);
					--wp--custom--color--contrast--primary: rgb(30, 40, 50);
					--wp--custom--color--link-filter--default-lighten: brightness(1.6);
					--wp--custom--color--link-filter--default-darken: brightness(0.5);
				}
				${ css[ 'theme-styles' ] }
				${ css[ 'theme-light-mode' ] }
				${ css[ 'theme-dark-mode' ] }
				${ css[ 'theme-named-colors' ] }
				${ css[ 'theme-editor-styles' ] }
				a:where(:not(.wp-element-button)) {
					color: var(--wp--preset--color--highlight-alt);
				}
				:root :where(.wp-block-site-title a:where(:not(.wp-element-button))) {
					color: var(--wp--preset--color--highlight-alt);
				}
				:root :where(.other-block a:where(:not(.wp-element-button))) {
					color: var(--wp--preset--color--highlight-alt);
				}
				:root :where(a:where(:not(.wp-element-button)):hover) {
					color: var(--wp--preset--color--highlight-alt);
				}
				.wp-elements-user a:where(:not(.wp-element-button)) {
					color: rgb(200, 0, 0);
				}
			</style>
			<body class="editor-styles-wrapper theme-${ mode }-mode">
				<header class="has-dark-background-color"><h1 class="wp-block-site-title"><a id="dark" href="#">Title</a></h1></header>
				<h1 class="wp-block-site-title has-dark-background-color"><a id="self" href="#">Title</a></h1>
				<header class="has-primary-dark-alt-background-color"><h1 class="wp-block-site-title"><a id="alternate" href="#">Title</a></h1></header>
				<header class="has-primary-background-color"><h1 class="wp-block-site-title"><a id="primary" href="#">Title</a></h1></header>
				<header class="has-primary-background-color"><h1 class="wp-block-site-title wp-elements-user"><a id="primary-custom" href="#">Custom</a></h1></header>
				<header class="has-green-background-color"><h1 class="wp-block-site-title"><a id="named" href="#">Title</a></h1></header>
				<header class="has-midnight-gradient-background"><h1 class="wp-block-site-title"><a id="gradient" href="#">Title</a></h1></header>
				<header style="background: var(--wp--preset--gradient--midnight)"><h1 class="wp-block-site-title"><a id="inline-gradient" href="#">Title</a></h1></header>
				<header class="has-white-background-color"><h1 class="wp-block-site-title"><a id="light" href="#">Title</a></h1></header>
				<header class="has-dark-background-color"><p><a id="other" href="#">Other link</a></p></header>
				<header class="has-dark-background-color"><p class="other-block"><a id="other-block" href="#">Other block link</a></p></header>
				<header class="has-dark-alt-background-color"><p><a id="filtered" href="#">Filtered link</a></p></header>
				<header class="has-dark-background-color"><h1 class="wp-block-site-title"><a id="image" href="#"><img alt=""></a></h1></header>
				<header class="has-dark-background-color"><h1 class="wp-block-site-title"><a id="svg" href="#"><svg></svg></a></h1></header>
				<header class="has-dark-background-color"><h1 class="wp-block-site-title wp-elements-user"><a id="custom" href="#">Custom</a></h1></header>
			</body>
				` );
				const color = ( id ) => page.locator( `#${ id }` ).evaluate( ( el ) => getComputedStyle( el ).color );
				const filter = ( id ) => page.locator( `#${ id }` ).evaluate( ( el ) => getComputedStyle( el ).filter );
				for ( const id of [ 'light', 'image', 'svg' ] ) {
					assert.equal( await color( id ), 'rgb(0, 80, 40)', `${ mode } ${ id } resting` );
				}
				assert.equal( await color( 'custom' ), 'rgb(200, 0, 0)', `${ mode } custom resting` );
				assert.equal( await color( 'primary-custom' ), 'rgb(200, 0, 0)', `${ mode } primary custom resting` );
				assert.equal( await color( 'named' ), 'rgb(250, 250, 250)', `${ mode } named resting` );
				assert.equal( await color( 'other-block' ), 'rgb(0, 80, 40)', `${ mode } other block resting` );
				const expectedDark = mode === 'very-light' ? 'rgb(250, 250, 250)' : 'rgb(0, 80, 40)';
				for ( const id of [ 'dark', 'self', 'gradient', 'inline-gradient' ] ) {
					assert.equal( await color( id ), expectedDark, `${ mode } ${ id } resting` );
					assert.equal( await filter( id ), mode === 'light' ? 'brightness(1.6)' : 'none', `${ mode } ${ id } resting filter` );
				}
				assert.equal( await color( 'alternate' ), 'rgb(0, 80, 40)', `${ mode } alternate resting` );
				assert.equal( await filter( 'alternate' ), mode === 'light' ? 'brightness(1.6)'
					: mode === 'very-light' ? 'saturate(0.2) brightness(2.7)' : 'none', `${ mode } alternate resting filter` );
				assert.equal( await color( 'primary' ), mode === 'very-light' ? 'rgb(0, 80, 40)' : 'rgb(30, 40, 50)', `${ mode } primary resting` );
				assert.equal( await color( 'other' ), expectedDark, `${ mode } ordinary resting` );
				assert.equal( await filter( 'light' ), mode === 'dark' ? 'brightness(0.5)' : 'none', `${ mode } light resting filter` );
				assert.equal( await filter( 'custom' ), mode === 'light' ? 'brightness(1.6)' : 'none', `${ mode } custom resting filter` );
				for ( const id of [ 'dark', 'alternate', 'gradient', 'inline-gradient', 'other' ] ) {
					await page.locator( `#${ id }` ).hover();
					const expected = id === 'alternate' ? 'rgb(0, 80, 40)' : expectedDark;
					assert.equal( await color( id ), expected, `${ mode } ${ id } hover` );
				}
				const filtered = page.locator( '#filtered' );
				await filtered.hover();
				assert.equal( await color( 'filtered' ), 'rgb(0, 80, 40)', `${ mode } filtered hover color` );
				assert.equal( await filter( 'filtered' ), mode === 'light' ? 'brightness(1.6)'
					: mode === 'very-light' ? 'saturate(0.45) brightness(2.55)' : 'none', `${ mode } filtered hover filter` );
				await page.keyboard.press( 'Tab' );
				await page.locator( '#dark' ).focus();
				assert.equal( await page.locator( '#dark' ).evaluate( ( el ) => el.matches( ':focus-visible' ) ), true, `${ mode } focus-visible` );
				assert.equal( await color( 'dark' ), expectedDark, `${ mode } focus color` );
			}
		} finally {
			await page.close();
		}
	} );
}
