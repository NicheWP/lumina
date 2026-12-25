const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const postcss = require( 'postcss' );
const selectorParser = require( 'postcss-selector-parser' );
const sass = require( 'sass' );
const { chromium } = require( 'playwright' );

const root = path.resolve( __dirname, '..' );
const names = [ 'theme-styles', 'theme-named-colors', 'theme-light-mode', 'theme-dark-mode', 'theme-editor-styles' ];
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

const namedGradients = [ 'green', 'yellow', 'blue', 'orange', 'purple', 'red' ];

test( 'link actions distinguish fixed highlight colors from filters', async () => {
	const css = sass.compileString( `
		@use 'colors/01-logic' as logic;
		@include logic.apply-link-action('demo-highlight', 'highlight');
		@include logic.apply-link-action('demo-highlight-alt', 'highlight-alt');
		@include logic.apply-link-action('demo-lighten', 'lighten');
		@include logic.apply-link-action('demo-darken', 'darken');
	`, { loadPaths: [ path.join( root, 'src/scss' ), path.join( root, 'node_modules' ) ] } ).css;
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		await page.setContent( `
			<style>
				:root {
					--wp--preset--color--highlight: rgb(220, 230, 240);
					--wp--preset--color--highlight-alt: rgb(40, 50, 60);
					--wp--custom--color--link-filter--default-lighten: brightness(1.6);
					--wp--custom--color--link-filter--default-darken: brightness(0.5);
				}
				a { color: rgb(100, 110, 120); }
				${ css }
			</style>
			${ [ 'highlight', 'highlight-alt', 'lighten', 'darken' ].map( ( action ) =>
				`<div class="has-demo-${ action }-background-color"><a id="${ action }" href="#">Link</a></div>`
			).join( '' ) }
		` );
		for ( const [ action, color, filter ] of [
			[ 'highlight', 'rgb(220, 230, 240)', 'none' ],
			[ 'highlight-alt', 'rgb(40, 50, 60)', 'none' ],
			[ 'lighten', 'rgb(100, 110, 120)', 'brightness(1.6)' ],
			[ 'darken', 'rgb(100, 110, 120)', 'brightness(0.5)' ],
		] ) {
			const actual = await page.locator( `#${ action }` ).evaluate( ( link ) => {
				const style = getComputedStyle( link );
				return { color: style.color, filter: style.filter };
			} );
			assert.deepEqual( actual, { color, filter }, action );
		}
	} finally {
		await browser.close();
	}
} );

test( 'button hover filters and opacity transition alongside physics effects', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const format of [ 'source', 'ltr', 'rtl' ] ) {
			const readCss = ( name ) => format === 'source'
				? sass.compile( path.join( root, `src/scss/${ name }.scss` ), {
					loadPaths: [ path.join( root, 'node_modules' ) ],
				} ).css
				: fs.readFileSync( path.join( root, `assets/css/${ name }${ format === 'rtl' ? '-rtl' : '' }.css` ), 'utf8' );
			const css = [ 'blocks/buttons_hover', 'theme-styles', 'theme-engine', 'theme-interactions' ]
				.map( readCss ).join( '\n' );
			await page.setContent( `
				<style>
					${ css }
					.wp-block-button a:hover { opacity: 0.75; }
				</style>
				<div class="wp-block-buttons">
					<div class="wp-block-button">
						<a href="#" class="wp-block-button__link wp-element-button has-demo-gradient-background">Gradient</a>
					</div>
				</div>
			` );
			const link = page.locator( '.wp-block-button__link' );
			await link.hover();
			const result = await link.evaluate( async ( element ) => {
				await new Promise( requestAnimationFrame );
				const animations = element.getAnimations();
				const filter = animations.find( ( item ) => item.transitionProperty === 'filter' );
				const opacity = animations.find( ( item ) => item.transitionProperty === 'opacity' );
				if ( ! filter || ! opacity ) {
					return null;
				}
				filter.pause();
				opacity.pause();
				filter.currentTime = 100;
				opacity.currentTime = 75;
				const style = getComputedStyle( element );
				return {
					filter: style.filter,
					opacity: Number( style.opacity ),
					filterDuration: filter.effect.getTiming().duration,
					opacityDuration: opacity.effect.getTiming().duration,
					transitionProperties: style.transitionProperty,
				};
			} );
			assert.ok( result, `${ format }: both filter and opacity must animate` );
			assert.equal( result.filterDuration, 200, format );
			assert.equal( result.opacityDuration, 150, format );
			const brightness = Number( /brightness\(([\d.]+)\)/.exec( result.filter )?.[ 1 ] );
			assert.ok( brightness > 1 && brightness < 1.12, `${ format }: intermediate brightness` );
			assert.ok( result.opacity > 0.75 && result.opacity < 1, `${ format }: intermediate opacity` );
			assert.match( result.transitionProperties, /transform/ );
			assert.match( result.transitionProperties, /box-shadow/ );
		}
	} finally {
		await browser.close();
	}
} );

test( 'standalone form controls and comment buttons use the solid hover overlay', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const [ format, styles ] of Object.entries( styleSets ) ) {
			await page.setContent( `
				<style>
					:root { --wp--custom--color--button--hover-overlay-opacity: 0.42; }
					${ styles[ 'theme-styles' ] }
					* { transition: none !important; }
				</style>
				<input id="button" type="button" value="Button">
				<input id="submit" class="button" type="submit" value="Submit">
				<input id="reset" class="button" type="reset" value="Reset">
				<input id="file" type="file">
				<div class="wp-block-post-comments-form">
					<p class="form-submit wp-block-button"><input id="comment" class="wp-block-button__link wp-element-button" type="submit" value="Post Comment"></p>
				</div>
				<div class="wp-block-button"><a id="solid" class="wp-block-button__link" href="#">Solid</a></div>
				<div class="wp-block-button is-style-outline"><a id="outline" class="wp-block-button__link" href="#">Outline</a></div>
				<div class="wp-block-button is-style-glass"><a id="glass" class="wp-block-button__link" href="#">Glass</a></div>
				<div class="wp-block-button"><a id="gradient" class="wp-block-button__link has-primary-gradient-background" href="#">Gradient</a></div>
			` );
			for ( const id of [ 'button', 'submit', 'reset', 'file', 'comment', 'solid', 'outline', 'glass', 'gradient' ] ) {
				const element = page.locator( `#${ id }` );
				const image = () => element.evaluate( ( el ) =>
					getComputedStyle( el, el.id === 'file' ? '::file-selector-button' : null ).backgroundImage
				);
				await page.mouse.move( 0, 0 );
				assert.equal( await image(), 'none', `${ format } ${ id } resting` );
				await element.hover();
				if ( [ 'outline', 'glass', 'gradient' ].includes( id ) ) {
					assert.equal( await image(), 'none', `${ format } ${ id } hover` );
				} else {
					assert.match( await image(), /linear-gradient.*0\.42/, `${ format } ${ id } hover` );
				}
			}
			await page.mouse.move( 0, 0 );
			await page.locator( '#comment' ).focus();
			assert.equal( await page.locator( '#comment' ).evaluate( ( el ) => el.matches( ':focus-visible' ) ), true );
			assert.match( await page.locator( '#comment' ).evaluate( ( el ) => getComputedStyle( el ).backgroundImage ), /linear-gradient.*0\.42/, `${ format } comment focus` );
		}
	} finally {
		await browser.close();
	}
} );

test( 'footer highlights navigation without overriding ordinary link hover colors', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const [ format, styles ] of Object.entries( styleSets ) ) {
			for ( const [ mode, container, surface, highlight ] of [
				[ 'theme-light-mode', 'footer-info', 'primary-dark-alt', 'rgb(220, 230, 240)' ],
				[ 'theme-light-mode', 'site-footer', 'white', 'rgb(40, 50, 60)' ],
				[ 'theme-dark-mode', 'site-footer', 'secondary', 'rgb(220, 230, 240)' ],
			] ) {
				await page.setContent( `
					<style>
						:root {
							--wp--preset--color--highlight: rgb(220, 230, 240);
							--wp--preset--color--highlight-alt: rgb(40, 50, 60);
						}
						a { color: rgb(10, 20, 30); }
						:root :where(a:hover, a:focus-visible) { color: rgb(30, 60, 90); }
						.wp-block-navigation a { color: inherit; }
						${ styles[ 'theme-styles' ] }
						${ styles[ 'theme-light-mode' ] }
						${ styles[ 'theme-dark-mode' ] }
						* { transition: none !important; }
					</style>
					<body class="${ mode }">
						<div class="${ container } has-${ surface }-background-color">
							<a id="ordinary" href="#">Ordinary</a>
							<div class="wp-block-navigation"><a id="navigation" class="wp-block-navigation-item__content" href="#">Navigation</a></div>
						</div>
						<div class="has-${ surface }-background-color"><a id="comparison" href="#">Comparison</a></div>
					</body>
				` );
				for ( const state of [ 'hover', 'focus' ] ) {
					const color = async ( id ) => {
						const link = page.locator( `#${ id }` );
						await page.mouse.move( 0, 0 );
						await link.blur();
						if ( state === 'hover' ) {
							await link.hover();
						} else {
							await link.focus();
							assert.equal( await link.evaluate( ( el ) => el.matches( ':focus-visible' ) ), true );
						}
						const result = await link.evaluate( ( el ) => getComputedStyle( el ).color );
						await link.blur();
						return result;
					};
					const ordinary = await color( 'ordinary' );
					assert.equal( ordinary, await color( 'comparison' ), `${ format } ${ surface } ordinary ${ state }` );
					assert.equal( await color( 'navigation' ), highlight, `${ format } ${ surface } navigation ${ state }` );
				}
			}
		}
	} finally {
		await browser.close();
	}
} );

for ( const [ format, styles ] of Object.entries( styleSets ) ) {
	test( `only semantic gradients have specific color rules (${ format })`, () => {
		for ( const form of [ 'class', 'inline' ] ) {
			for ( const slug of [ 'primary', 'primary-subtle', 'midnight', 'gray' ] ) {
				assert.ok( hasPositiveGradient( styles[ 'theme-styles' ], slug, form ), `${ slug } ${ form }` );
				assert.equal( hasPositiveGradient( styles[ 'theme-named-colors' ], slug, form ), false, `${ slug } ${ form }` );
			}
			for ( const slug of namedGradients ) {
				for ( const [ name, sheet ] of Object.entries( styles ) ) {
					assert.equal( hasPositiveGradient( sheet, slug, form ), false, `${ name } ${ slug } ${ form }` );
				}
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
					if ( rule.selector === `:root .has-${ slug }-background-color` ) {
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
			if ( rule.selector.startsWith( ':is(' ) && /\[class\*=["']?-gradient-background["']?\]\):not\(:where\(/.test( rule.selector )
				&& rule.nodes.some( ( node ) => node.type === 'decl' && node.prop === 'color' && node.value === 'var(--wp--preset--color--off-white)' ) ) {
				fallback = rule.selector;
			}
		} );
		assert.ok( fallback );
		for ( const slug of [ 'primary', 'midnight' ] ) {
			assert.match( fallback, new RegExp( `\\.has-${ slug }-gradient-background` ) );
			assert.ok( fallback.includes( `--wp--preset--gradient--${ slug })` ) );
		}
		for ( const slug of namedGradients ) {
			assert.doesNotMatch( fallback, new RegExp( `\\.has-${ slug }-gradient-background` ) );
			assert.ok( ! fallback.includes( `--wp--preset--gradient--${ slug })` ) );
		}
	} );
}

test( 'unmapped gradient button text ties core button specificity and respects text overrides', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const [ format, styles ] of Object.entries( styleSets ) ) {
			for ( const coreFirst of [ true, false ] ) {
				const core = ':root :where(.wp-element-button, .wp-block-button__link) { color: rgb(10, 20, 30); }';
				const theme = styles[ 'theme-styles' ].toString();
				await page.setContent( `
					<style>
						:root { --wp--preset--color--off-white: rgb(250, 250, 250); }
						${ coreFirst ? core : '' }
						${ theme }
						${ coreFirst ? '' : core }
						.has-chosen-color { color: rgb(20, 80, 140) !important; }
					</style>
					<a id="class" class="wp-element-button has-green-gradient-background">Class</a>
					<a id="inline-gradient" class="wp-element-button" style="background:var(--wp--preset--gradient--green)">Inline gradient</a>
					<a id="preset-color" class="wp-element-button has-green-gradient-background has-chosen-color">Preset color</a>
					<a id="inline-color" class="wp-element-button has-green-gradient-background" style="color:rgb(40, 100, 160)">Inline color</a>
				` );
				for ( const id of [ 'class', 'inline-gradient' ] ) {
					const color = await page.locator( `#${ id }` ).evaluate( ( element ) => getComputedStyle( element ).color );
					assert.equal( color, coreFirst ? 'rgb(250, 250, 250)' : 'rgb(10, 20, 30)', `${ format } coreFirst=${ coreFirst } ${ id }` );
				}
				for ( const [ id, expected ] of [ [ 'preset-color', 'rgb(20, 80, 140)' ], [ 'inline-color', 'rgb(40, 100, 160)' ] ] ) {
					const color = await page.locator( `#${ id }` ).evaluate( ( element ) => getComputedStyle( element ).color );
					assert.equal( color, expected, `${ format } coreFirst=${ coreFirst } ${ id }` );
				}
			}
		}
	} finally {
		await browser.close();
	}
} );

test( 'named gradients use the shared fallback with and without named colors', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const [ format, styles ] of Object.entries( styleSets ) ) {
			for ( const [ named, editor ] of [ [ false, false ], [ true, false ], [ true, true ] ] ) {
				await page.setContent( `
					<style>
						:root { --wp--preset--color--off-white: rgb(250, 250, 250); }
						${ styles[ 'theme-styles' ].toString() }
						${ named ? styles[ 'theme-named-colors' ].toString() : '' }
						${ editor ? styles[ 'theme-editor-styles' ].toString() : '' }
					</style>
					<body class="${ editor ? 'editor-styles-wrapper theme-light-mode' : '' }">
						${ namedGradients.map( ( slug ) => `
							<div class="has-${ slug }-gradient-background">
								<h2 id="${ slug }-class-heading">Heading</h2><a id="${ slug }-class-link">Link</a>
							</div>
							<div style="background:var(--wp--preset--gradient--${ slug })">
								<h2 id="${ slug }-inline-heading">Heading</h2><a id="${ slug }-inline-link">Link</a>
							</div>
						` ).join( '' ) }
					</body>
				` );
				for ( const slug of namedGradients ) {
					for ( const form of [ 'class', 'inline' ] ) {
						for ( const element of [ 'heading', 'link' ] ) {
							const color = await page.locator( `#${ slug }-${ form }-${ element }` )
								.evaluate( ( node ) => getComputedStyle( node ).color );
							assert.equal( color, 'rgb(250, 250, 250)', `${ format } named=${ named } editor=${ editor } ${ slug } ${ form } ${ element }` );
						}
					}
				}
			}
		}
	} finally {
		await browser.close();
	}
} );

test( 'unmapped gradients underline eligible links only in post content', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const [ format, styles ] of Object.entries( styleSets ) ) {
			await page.setContent( `
				<style>
					:root { --wp--preset--color--off-white: rgb(250, 250, 250); }
					:root :where(a) { text-decoration: none; }
					${ styles[ 'theme-styles' ].toString() }
				</style>
				<main class="wp-block-post-content">
					<div class="has-green-gradient-background">
						<a id="class-link">Link</a>
						<a id="button" class="wp-element-button">Button</a>
						<a id="social" class="wp-block-social-link-anchor">Social</a>
						<a id="navigation" class="wp-block-navigation-item__content">Navigation</a>
						<a id="image"><img></a><a id="icon"><svg></svg></a>
					</div>
					<div style="background:var(--wp--preset--gradient--custom)">
						<a id="inline-link">Link</a>
					</div>
					<div class="has-midnight-gradient-background"><a id="mapped-link">Mapped</a></div>
				</main>
				<div class="has-green-gradient-background"><a id="outside-link">Outside</a></div>
				<footer class="site-footer has-green-gradient-background"><p><a id="footer-link">Footer</a></p></footer>
			` );
			const decorations = await page.locator( 'a' ).evaluateAll( ( links ) =>
				Object.fromEntries( links.map( ( link ) => [ link.id, getComputedStyle( link ).textDecorationLine ] ) )
			);
			for ( const id of [ 'class-link', 'inline-link' ] ) {
				assert.equal( decorations[ id ], 'underline', `${ format } ${ id }` );
			}
			for ( const id of [ 'button', 'social', 'navigation', 'image', 'icon', 'mapped-link', 'outside-link', 'footer-link' ] ) {
				assert.equal( decorations[ id ], 'none', `${ format } ${ id }` );
			}
		}
	} finally {
		await browser.close();
	}
} );

test( 'base keeps the heading color while highlight and gray headings inherit surface text', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const [ format, styles ] of Object.entries( styleSets ) ) {
			for ( const mode of [ 'light', 'very-light', 'dark' ] ) {
				await page.setContent( `
					<style>
						:root {
							--wp--preset--color--almost-black: rgb(11, 12, 13);
							--wp--custom--color--contrast--highlight: rgb(21, 22, 23);
							--wp--custom--color--contrast--highlight-accent: rgb(31, 32, 33);
							--wp--custom--color--contrast--highlight-accent-2: rgb(51, 52, 53);
							--wp--custom--color--contrast--highlight-accent-2-alt: rgb(61, 62, 63);
							--wp--custom--color--contrast--gray: rgb(41, 42, 43);
							--wp--custom--color--contrast--base: rgb(71, 72, 73);
						}
						${ styles[ 'theme-styles' ].toString() }
						${ styles[ 'theme-light-mode' ].toString() }
						${ styles[ 'theme-dark-mode' ].toString() }
						${ styles[ 'theme-named-colors' ].toString() }
						h2 { color: rgb(5, 150, 30); }
					</style>
					<body class="theme-${ mode }-mode">
						<div class="has-background has-base-background-color"><h2 class="wp-block-heading" id="base">Heading</h2></div>
						<div class="has-background has-highlight-background-color"><h2 class="wp-block-heading" id="highlight">Heading</h2></div>
						<div class="has-background has-highlight-accent-background-color"><h2 class="wp-block-heading" id="highlight-accent">Heading</h2></div>
						<div class="has-background has-highlight-accent-2-background-color"><h2 class="wp-block-heading" id="highlight-accent-2">Heading</h2></div>
						<div class="has-background has-highlight-accent-2-alt-background-color"><h2 class="wp-block-heading" id="highlight-accent-2-alt">Heading</h2></div>
						<div class="has-background has-gray-background-color"><h2 class="wp-block-heading" id="gray">Heading</h2></div>
						<div class="has-background has-gray-gradient-background"><h2 class="wp-block-heading" id="gray-gradient">Heading</h2></div>
					</body>
				` );
				for ( const [ id, expected ] of [
					[ 'base', 'rgb(5, 150, 30)' ],
					[ 'highlight', 'rgb(21, 22, 23)' ],
					[ 'highlight-accent', 'rgb(31, 32, 33)' ],
					[ 'highlight-accent-2', 'rgb(51, 52, 53)' ],
					[ 'highlight-accent-2-alt', 'rgb(61, 62, 63)' ],
					[ 'gray', 'rgb(41, 42, 43)' ],
					[ 'gray-gradient', 'rgb(41, 42, 43)' ],
				] ) {
					const actual = await page.locator( `#${ id }` ).evaluate( ( heading ) => getComputedStyle( heading ).color );
					assert.equal( actual, expected, `${ format } ${ mode } ${ id }` );
				}
			}
		}
	} finally {
		await browser.close();
	}
} );

test( 'adaptive gray headings use mode colors while contrast headings inherit', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage();
		for ( const [ format, styles ] of Object.entries( styleSets ) ) {
			for ( const mode of [ 'light', 'very-light', 'dark' ] ) {
				await page.setContent( `
					<style>
						:root {
							--wp--preset--color--off-white: rgb(250, 250, 250);
							--wp--preset--color--almost-black: rgb(11, 12, 13);
							--wp--custom--color--contrast--contrast: rgb(27, 65, 123);
						}
						${ styles[ 'theme-styles' ].toString() }
						${ styles[ 'theme-light-mode' ].toString() }
						${ styles[ 'theme-dark-mode' ].toString() }
						:root :where(h2) { color: rgb(5, 150, 30); }
					</style>
					<body class="theme-${ mode }-mode">
						<div class="has-dark-gray-background-color"><h2 id="dark-gray">Heading</h2></div>
						<div class="has-very-dark-gray-background-color"><h2 id="very-dark-gray" class="wp-block-heading">Heading</h2></div>
						<div class="has-dark-gray-gradient-background"><h2 id="gradient">Heading</h2></div>
						<div style="background:var(--wp--preset--gradient--dark-gray)"><h2 id="inline-gradient">Heading</h2></div>
						<div class="has-contrast-background-color"><h2 id="contrast">Heading</h2></div>
					</body>
				` );
				const colors = await page.locator( 'h2' ).evaluateAll( ( headings ) =>
					Object.fromEntries( headings.map( ( heading ) => [ heading.id, getComputedStyle( heading ).color ] ) )
				);
				const expected = mode === 'dark' ? 'rgb(11, 12, 13)' : 'rgb(250, 250, 250)';
				for ( const id of [ 'dark-gray', 'very-dark-gray', 'gradient', 'inline-gradient' ] ) {
					assert.equal( colors[ id ], expected, `${ format } ${ mode } ${ id }` );
				}
				assert.equal( colors.contrast, 'rgb(27, 65, 123)', `${ format } ${ mode } contrast` );
			}
		}
	} finally {
		await browser.close();
	}
} );
