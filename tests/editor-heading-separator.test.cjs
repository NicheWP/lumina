const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const { chromium } = require( 'playwright' );
const sass = require( 'sass' );

const root = path.resolve( __dirname, '..' );
const names = [ 'theme-styles', 'theme-editor-styles' ];
const sources = Object.fromEntries( names.map( ( name ) => [
	name,
	sass.compile( path.join( root, `src/scss/${ name }.scss` ), {
		loadPaths: [ path.join( root, 'node_modules' ) ],
	} ).css,
] ) );

test( 'editor selection does not take over separators or lose its outline', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const format of [ 'source', 'ltr', 'rtl' ] ) {
			const [ mainCss, editorCss ] = names.map( ( name ) => format === 'source'
				? sources[ name ]
				: fs.readFileSync( path.join( root, `assets/css/${ name }${ format === 'rtl' ? '-rtl' : '' }.css` ), 'utf8' )
			);
			assert.doesNotMatch( mainCss, /--lumina-editor-separator-color/ );
			assert.match( editorCss, /--lumina-editor-separator-color/ );
			await page.setContent( `
				<style>
					:root { --wp--custom--color--heading--separator: rgb(120, 85, 40);
						--wp--preset--color--secondary: rgb(0, 100, 150);
						--wp--preset--color--neutral: rgb(40, 100, 50);
						--wp--preset--spacing--20: 8px; --wp--preset--spacing--30: 16px;
						--wp--preset--spacing--40: 24px; }
					${ mainCss }
					${ editorCss }
					.block-editor-block-list__layout .block-editor-block-list__block.is-highlighted::after {
						content: ""; position: absolute; inset: 0; outline: 2px solid blue;
					}
					.block-editor-block-list__layout .block-editor-block-list__block.is-multi-selected::after {
						content: ""; position: absolute; inset: 0; background: blue; opacity: .4;
					}
				</style>
				<h2 id="front" class="is-style-separator">Frontend</h2>
				<div class="editor-styles-wrapper block-editor-block-list__layout">
					<h2 id="editor" class="block-editor-block-list__block is-style-separator">Heading</h2>
					<h2 id="center" class="block-editor-block-list__block is-style-separator-2 has-text-align-center">Centered</h2>
					<h2 id="background" class="block-editor-block-list__block is-style-separator has-background">Background</h2>
					<div id="flex" class="block-editor-block-list__block is-style-separator-3 is-layout-flex"><span>Row</span></div>
				</div>
			` );
			const pseudo = ( id, part ) => page.locator( `#${ id }` ).evaluate(
				( el, name ) => {
					const s = getComputedStyle( el, name );
					return { content: s.content, background: s.backgroundColor, position: s.position,
						bottom: s.bottom, top: s.top, left: s.left, width: s.width, outline: s.outlineStyle };
				}, part
			);
			assert.equal( ( await pseudo( 'front', '::after' ) ).background, 'rgb(120, 85, 40)' );
			assert.equal( ( await pseudo( 'editor', '::after' ) ).content, 'none' );
			const initial = await pseudo( 'editor', '::before' );
			assert.equal( initial.position, 'absolute' );
			assert.equal( initial.bottom, '16px' );
			assert.equal( initial.background, 'rgb(120, 85, 40)' );
			const clearance = await page.locator( '#editor' ).evaluate( ( el ) => {
				const range = document.createRange();
				range.selectNodeContents( el );
				const textBottom = range.getBoundingClientRect().bottom;
				const block = el.getBoundingClientRect();
				const line = getComputedStyle( el, '::before' );
				return block.bottom - parseFloat( line.bottom ) - parseFloat( line.height ) - textBottom;
			} );
			assert.ok( clearance >= 8, `${ format } line is below the heading` );
			for ( const state of [ 'is-highlighted', 'is-multi-selected' ] ) {
				await page.locator( '#editor' ).evaluate( ( el, name ) => el.classList.add( name ), state );
				assert.deepEqual( await pseudo( 'editor', '::before' ), initial, `${ format } ${ state }` );
				assert.equal( ( await pseudo( 'editor', '::after' ) ).position, 'absolute' );
				if ( state === 'is-highlighted' ) {
					assert.equal( ( await pseudo( 'editor', '::after' ) ).outline, 'solid' );
				}
				await page.locator( '#editor' ).evaluate( ( el, name ) => el.classList.remove( name ), state );
			}
			assert.equal( ( await pseudo( 'center', '::before' ) ).background, 'rgb(0, 100, 150)' );
			assert.equal( await page.locator( '#background' ).evaluate( ( el ) => getComputedStyle( el ).paddingBottom ), '51px' );
			assert.equal( ( await pseudo( 'flex', '::before' ) ).background, 'rgb(40, 100, 50)' );
			assert.equal( ( await pseudo( 'flex', '::before' ) ).bottom, '0px' );
		}
	} finally {
		await browser.close();
	}
} );
