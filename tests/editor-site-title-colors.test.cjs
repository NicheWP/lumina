const { after, before, test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const { chromium } = require( 'playwright' );
const sass = require( 'sass' );

const root = path.resolve( __dirname, '..' );
const styles = {
	source: sass.compile(
		path.join( root, 'src/scss/theme-editor-styles.scss' ),
		{ loadPaths: [ path.join( root, 'node_modules' ) ] }
	).css,
	ltr: fs.readFileSync(
		path.join( root, 'assets/css/theme-editor-styles.css' ),
		'utf8'
	),
	rtl: fs.readFileSync(
		path.join( root, 'assets/css/theme-editor-styles-rtl.css' ),
		'utf8'
	),
};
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

for ( const [ name, editorCss ] of Object.entries( styles ) ) {
	test( `editor site title honors highlight backgrounds despite core styles (${ name })`, async () => {
		const page = await browser.newPage();
		try {
			await page.setContent( `
			<style>
				:root {
					--wp--preset--color--highlight: rgb(250, 240, 0);
					--wp--preset--color--highlight-alt: rgb(0, 80, 40);
				}
				${ editorCss }
				:root :where(.wp-block-site-title a:where(:not(.wp-element-button))) {
					color: var(--wp--preset--color--highlight-alt);
				}
				.wp-elements-user a:where(:not(.wp-element-button)) {
					color: rgb(200, 0, 0);
				}
			</style>
			<div class="editor-styles-wrapper">
				<header class="has-dark-background-color"><h1 class="wp-block-site-title"><a id="dark">Title</a></h1></header>
				<header class="has-primary-dark-alt-background-color"><h1 class="wp-block-site-title"><a id="alternate">Title</a></h1></header>
				<header class="has-midnight-gradient-background"><h1 class="wp-block-site-title"><a id="gradient">Title</a></h1></header>
				<header style="background: var(--wp--preset--gradient--midnight)"><h1 class="wp-block-site-title"><a id="inline-gradient">Title</a></h1></header>
				<header class="has-white-background-color"><h1 class="wp-block-site-title"><a id="light">Title</a></h1></header>
				<header class="has-dark-background-color"><p><a id="other">Other link</a></p></header>
				<header class="has-dark-background-color"><h1 class="wp-block-site-title"><a id="image"><img alt=""></a></h1></header>
				<header class="has-dark-background-color"><h1 class="wp-block-site-title"><a id="svg"><svg></svg></a></h1></header>
				<header class="has-dark-background-color"><h1 class="wp-block-site-title wp-elements-user"><a id="custom">Custom</a></h1></header>
			</div>
		` );
			for ( const id of [
				'dark',
				'alternate',
				'gradient',
				'inline-gradient',
				'other',
			] ) {
				assert.equal(
					await page
						.locator( `#${ id }` )
						.evaluate( ( el ) => getComputedStyle( el ).color ),
					'rgb(250, 240, 0)',
					id
				);
			}
			for ( const id of [ 'light', 'image', 'svg' ] ) {
				assert.equal(
					await page
						.locator( `#${ id }` )
						.evaluate( ( el ) => getComputedStyle( el ).color ),
					'rgb(0, 80, 40)',
					id
				);
			}
			assert.equal(
				await page
					.locator( '#custom' )
					.evaluate( ( el ) => getComputedStyle( el ).color ),
				'rgb(200, 0, 0)'
			);
		} finally {
			await page.close();
		}
	} );
}
