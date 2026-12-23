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
					:root { --wp--custom--color--accent: rgb(120, 85, 40);
						--wp--custom--color--accent-2: rgb(10, 70, 130);
						--wp--custom--color--accent-3: rgb(30, 80, 60);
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
				<h2 id="front-2" class="is-style-separator-2">Frontend 2</h2>
				<h2 id="front-3" class="is-style-separator-3">Frontend 3</h2>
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
			assert.equal( ( await pseudo( 'front-2', '::after' ) ).background, 'rgb(10, 70, 130)' );
			assert.equal( ( await pseudo( 'front-3', '::after' ) ).background, 'rgb(30, 80, 60)' );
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
			assert.equal( ( await pseudo( 'center', '::before' ) ).background, 'rgb(10, 70, 130)' );
			assert.equal( await page.locator( '#background' ).evaluate( ( el ) => getComputedStyle( el ).paddingBottom ), '51px' );
			assert.equal( ( await pseudo( 'flex', '::before' ) ).background, 'rgb(30, 80, 60)' );
			assert.equal( ( await pseudo( 'flex', '::before' ) ).bottom, '0px' );
		}
	} finally {
		await browser.close();
	}
} );

test( 'accent colors preserve scheme separators in the frontend and editor', async () => {
	const theme = JSON.parse( fs.readFileSync( path.join( root, 'theme.json' ), 'utf8' ) );
	const schemes = [
		[ null, 'primary' ],
		[ '110-elements.json', 'tertiary' ],
		[ '120-horizon.json', 'tertiary' ],
		[ '210-heritage.json', 'secondary' ],
		[ '230-ember.json', 'secondary' ],
		[ '310-velvet.json', 'tertiary' ],
		[ '320-dusk.json', 'tertiary' ],
		[ '410-low-tide.json', 'primary' ],
		[ '420-zinc.json', 'primary' ],
		[ '510-light.json', 'tertiary-dark' ],
		[ '910-default-all.json', 'primary' ],
	];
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
			for ( const [ file, first ] of schemes ) {
				const directory = file === '910-default-all.json' ? 'src/json/colors' : 'styles/colors';
				const variation = file
					? JSON.parse( fs.readFileSync( path.join( root, directory, file ), 'utf8' ) )
					: {};
				const palette = new Map( [
					...theme.settings.color.palette,
					...( variation.settings?.color?.palette || [] ),
				].map( ( color ) => [ color.slug, color.color ] ) );
				const custom = {
					...theme.settings.custom.color,
					...variation.settings?.custom?.color,
				};
				const slugs = [ first, 'secondary', 'neutral' ];
				const properties = [ 'accent', 'accent-2', 'accent-3' ];
				const presets = [ ...palette ].map( ( [ slug, value ] ) =>
					`--wp--preset--color--${ slug }: ${ value };`
				).join( '\n' );
				const accents = properties.map( ( property ) =>
					`--wp--custom--color--${ property }: ${ custom[ property ] };`
				).join( '\n' );
				for ( const mode of [ 'configured', 'fallback' ] ) {
					if ( mode === 'fallback' && file ) {
						continue;
					}
					await page.setContent( `
						<style>:root { ${ presets } ${ mode === 'configured' ? accents : '' } }
							${ mainCss } ${ editorCss }
						</style>
						${ slugs.map( ( slug, index ) => `
							<span id="expected-${ index }" style="color: var(--wp--preset--color--${ slug })">Expected</span>
							<h2 id="front-${ index }" class="is-style-separator${ index ? `-${ index + 1 }` : '' }">Front</h2>
							<h2 id="editor-${ index }" class="block-editor-block-list__block is-style-separator${ index ? `-${ index + 1 }` : '' }">Editor</h2>
						` ).join( '' ) }
					` );
					for ( let index = 0; index < slugs.length; index++ ) {
						const expected = await page.locator( `#expected-${ index }` ).evaluate( ( el ) => getComputedStyle( el ).color );
						for ( const [ target, pseudo ] of [ [ 'front', '::after' ], [ 'editor', '::before' ] ] ) {
							const actual = await page.locator( `#${ target }-${ index }` ).evaluate(
								( el, part ) => getComputedStyle( el, part ).backgroundColor, pseudo
							);
							assert.equal( actual, expected, `${ format } ${ file || 'Main' } ${ mode } ${ target } ${ index + 1 }` );
						}
					}
				}
			}
		}
	} finally {
		await browser.close();
	}
} );
