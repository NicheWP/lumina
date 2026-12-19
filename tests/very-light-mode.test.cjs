const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const { chromium } = require( 'playwright' );
const sass = require( 'sass' );

const root = path.resolve( __dirname, '..' );
const names = [ 'theme-styles', 'theme-light-mode', 'theme-editor-styles' ];
const sources = Object.fromEntries( names.map( ( name ) => [
	name,
	sass.compile( path.join( root, `src/scss/${ name }.scss` ), {
		loadPaths: [ path.join( root, 'node_modules' ) ],
	} ).css,
] ) );
const slugs = [ 'dark', 'dark-alt', 'primary-dark', 'primary-dark-alt', 'tertiary-dark', 'tertiary-dark-alt' ];

test( 'very-light mode inherits links and underlines post content without changing ordinary light mode', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const format of [ 'source', 'ltr', 'rtl' ] ) {
			const css = names.map( ( name ) => format === 'source'
				? sources[ name ]
				: fs.readFileSync( path.join( root, `assets/css/${ name }${ format === 'rtl' ? '-rtl' : '' }.css` ), 'utf8' )
			);
			for ( const editor of [ false, true ] ) {
				await page.setContent( `
					<style>
						:root { --wp--preset--color--off-white: rgb(250,250,250); --wp--preset--color--highlight: rgb(0,200,0); --wp--preset--gradient--midnight: linear-gradient(black,black); }
						${ css[ 0 ] } ${ css[ 1 ] }
						${ editor ? css[ 2 ] : '' }
						*, *::before, *::after { transition: none !important; }
						.wp-element-button { color: rgb(100, 50, 0); }
					</style>
					<body class="theme-light-mode ${ editor ? 'editor-styles-wrapper' : '' }">
						<main class="wp-block-post-content">
							${ slugs.map( ( slug ) => `<div class="has-${ slug }-background-color"><a id="${ slug }">Link</a></div>` ).join( '' ) }
							<div class="has-midnight-gradient-background"><a id="gradient">Link</a></div>
							<div style="background:var(--wp--preset--gradient--midnight)"><a id="inline">Link</a></div>
						</main>
						<div class="has-dark-background-color"><a id="outside">Link</a><a id="button" class="wp-element-button">Button</a></div>
					</body>
				` );
				for ( const mode of [ 'light', 'very-light' ] ) {
					await page.locator( 'body' ).evaluate( ( body, current ) => body.classList.toggle( 'theme-very-light-mode', current === 'very-light' ), mode );
					for ( const id of [ ...slugs, 'gradient', 'inline' ] ) {
						const actual = await page.locator( `#${ id }` ).evaluate( ( link ) => ( {
							color: getComputedStyle( link ).color,
							decoration: getComputedStyle( link ).textDecorationLine,
						} ) );
						assert.equal( actual.color, mode === 'very-light' ? 'rgb(250, 250, 250)' : 'rgb(0, 200, 0)', `${ format } ${ editor } ${ mode } ${ id } color` );
						if ( ! editor && mode === 'very-light' ) {
							assert.equal( actual.decoration, 'underline', `${ format } ${ id } underline` );
						}
					}
					if ( mode === 'very-light' && ! editor ) {
						const decoration = await page.locator( '#outside' ).evaluate( ( link ) => getComputedStyle( link ).textDecorationLine );
						assert.notEqual( decoration, 'underline', `${ format } outside post content` );
						const color = await page.locator( '#button' ).evaluate( ( link ) => getComputedStyle( link ).color );
						assert.equal( color, 'rgb(100, 50, 0)', `${ format } button is excluded` );
					}
				}
			}
		}
	} finally {
		await browser.close();
	}
} );
