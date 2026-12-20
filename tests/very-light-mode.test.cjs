const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const { chromium } = require( 'playwright' );
const sass = require( 'sass' );

const root = path.resolve( __dirname, '..' );
const names = [ 'theme-styles', 'theme-light-mode', 'theme-editor-styles', 'theme-dark-mode' ];
const sources = Object.fromEntries( names.map( ( name ) => [
	name,
	sass.compile( path.join( root, `src/scss/${ name }.scss` ), {
		loadPaths: [ path.join( root, 'node_modules' ) ],
	} ).css,
] ) );
const slugs = [ 'dark', 'dark-alt', 'primary-dark', 'primary-dark-alt', 'tertiary-dark', 'tertiary-dark-alt' ];
const filteredLinks = {
	'dark-alt': 'saturate(0.61) brightness(2.4)',
	'primary-dark-alt': 'saturate(0.2) brightness(2.7)',
	'tertiary-dark-alt': 'saturate(0.15) brightness(2.75)',
};

test( 'very-light mode filters dark-alt links and retains other link behavior', async () => {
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
						:root { --wp--preset--color--off-white: rgb(250,250,250); --wp--preset--color--highlight: rgb(0,200,0); --wp--preset--color--highlight-alt: rgb(0,80,40); --wp--preset--gradient--midnight: linear-gradient(black,black); --wp--custom--color--link-filter--dark-alt: saturate(0.61) brightness(2.40); }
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
					await page.locator( 'body' ).evaluate( ( body, current ) => {
						body.classList.toggle( 'theme-light-mode', current === 'light' );
						body.classList.toggle( 'theme-very-light-mode', current === 'very-light' );
					}, mode );
					for ( const id of [ ...slugs, 'gradient', 'inline' ] ) {
						const actual = await page.locator( `#${ id }` ).evaluate( ( link ) => ( {
							color: getComputedStyle( link ).color,
							decoration: getComputedStyle( link ).textDecorationLine,
							filter: getComputedStyle( link ).filter,
						} ) );
						const filtered = mode === 'very-light' && id in filteredLinks;
						const expectedColor = filtered ? 'rgb(0, 80, 40)' : mode === 'very-light' ? 'rgb(250, 250, 250)' : 'rgb(0, 200, 0)';
						assert.equal( actual.color, expectedColor, `${ format } ${ editor } ${ mode } ${ id } color` );
						assert.equal( actual.filter, filtered ? filteredLinks[ id ] : 'none', `${ format } ${ editor } ${ mode } ${ id } filter` );
						if ( mode === 'very-light' && filtered ) {
							assert.equal( actual.decoration, 'none', `${ format } ${ editor } ${ id } underline` );
						} else if ( ! editor && mode === 'very-light' ) {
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

test( 'very-light main surfaces leave the chosen link color and decoration unchanged', async () => {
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
						:root {
							--wp--preset--color--off-white: rgb(250,250,250);
							--wp--preset--color--almost-black: rgb(11,12,13);
							--wp--preset--color--highlight: rgb(0,200,0);
							--wp--preset--color--highlight-alt: rgb(0,80,40);
							--wp--custom--color--contrast--primary: rgb(30,40,50);
							--wp--custom--color--contrast--secondary: rgb(30,40,50);
							--wp--custom--color--contrast--tertiary: rgb(30,40,50);
						}
						${ css[ 0 ] } ${ css[ 1 ] } ${ css[ 3 ] }
						${ editor ? css[ 2 ] : '' }
						:where(body) a { color: var(--chosen-link-color); text-decoration: none; }
						*, *::before, *::after { transition: none !important; }
					</style>
					<body class="theme-light-mode ${ editor ? 'editor-styles-wrapper' : '' }">
						<main class="wp-block-post-content">
							${ [ 'primary', 'secondary', 'tertiary' ].map( ( slug ) => `
								<div class="has-${ slug }-background-color"><a id="${ slug }">Link</a></div>
								<div class="has-${ slug }-gradient-background"><a id="${ slug }-gradient">Link</a></div>
								<div style="background:var(--wp--preset--gradient--${ slug })"><a id="${ slug }-inline">Link</a></div>
							` ).join( '' ) }
						</main>
						<div class="has-contrast-background-color"><a id="contrast-link">Link</a></div>
						<div class="has-very-dark-gray-background-color"><a id="very-dark-gray-link">Link</a></div>
						<div class="has-neutral-background-color" id="neutral">Text</div>
						<footer class="site-footer has-very-dark-gray-background-color"><p><a id="footer-link">Link</a></p></footer>
					</body>
				` );
				for ( const mode of [ 'light', 'very-light', 'dark' ] ) {
					await page.locator( 'body' ).evaluate( ( body, current ) => {
						body.classList.toggle( 'theme-light-mode', current === 'light' );
						body.classList.toggle( 'theme-very-light-mode', current === 'very-light' );
						body.classList.toggle( 'theme-dark-mode', current === 'dark' );
					}, mode );
					for ( const [ id, expected ] of [
						[ 'contrast-link', mode === 'dark' ? 'rgb(0, 80, 40)' : 'rgb(0, 200, 0)' ],
						[ 'very-dark-gray-link', mode === 'dark' ? 'rgb(11, 12, 13)' : 'rgb(0, 200, 0)' ],
					] ) {
						const color = await page.locator( `#${ id }` ).evaluate( ( link ) => getComputedStyle( link ).color );
						assert.equal( color, expected, `${ format } ${ editor } ${ mode } ${ id }` );
					}
					const neutralColor = await page.locator( '#neutral' ).evaluate( ( element ) => getComputedStyle( element ).color );
					assert.equal( neutralColor, mode === 'dark' ? 'rgb(250, 250, 250)' : 'rgb(11, 12, 13)', `${ format } ${ editor } ${ mode } neutral text` );
					if ( ! editor && mode !== 'dark' ) {
						const link = page.locator( '#footer-link' );
						await link.hover();
						const color = await link.evaluate( ( element ) => getComputedStyle( element ).color );
						assert.equal( color, 'rgb(0, 80, 40)', `${ format } ${ mode } footer hover` );
						await page.locator( '#neutral' ).hover();
					}
					for ( const chosen of [ 'rgb(0, 80, 40)', 'rgb(20, 70, 180)' ] ) {
						await page.locator( 'body' ).evaluate( ( body, color ) => body.style.setProperty( '--chosen-link-color', color ), chosen );
						for ( const slug of [ 'primary', 'secondary', 'tertiary' ] ) {
							for ( const suffix of [ '', '-gradient', '-inline' ] ) {
								const actual = await page.locator( `#${ slug }${ suffix }` ).evaluate( ( link ) => ( {
									color: getComputedStyle( link ).color,
									decoration: getComputedStyle( link ).textDecorationLine,
									filter: getComputedStyle( link ).filter,
								} ) );
								const context = `${ format } ${ editor } ${ mode } ${ slug }${ suffix }`;
								assert.equal( actual.color, mode === 'very-light' ? chosen : 'rgb(30, 40, 50)', `${ context } color` );
								assert.equal( actual.filter, 'none', `${ context } filter` );
								if ( mode === 'very-light' ) {
									assert.equal( actual.decoration, 'none', `${ context } decoration` );
								} else if ( ! editor ) {
									assert.equal( actual.decoration, 'underline', `${ context } decoration` );
								}
							}
						}
					}
				}
			}
		}
	} finally {
		await browser.close();
	}
} );
