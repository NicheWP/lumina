const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const sass = require( 'sass' );
const { chromium } = require( 'playwright' );

const heritage = JSON.parse( fs.readFileSync( path.join( __dirname, '../styles/colors/210-heritage.json' ), 'utf8' ) );
const colors = Object.fromEntries( heritage.settings.color.palette.map( ( color ) => [ color.slug, color.color ] ) );

function rgb( color ) {
	const match = /^hsl\(\s*([\d.]+),\s*([\d.]+)%,\s*([\d.]+)%\s*\)$/.exec( color );
	assert.ok( match, `Expected HSL color: ${ color }` );
	const h = Number( match[ 1 ] ) / 360;
	const s = Number( match[ 2 ] ) / 100;
	const l = Number( match[ 3 ] ) / 100;
	return [ 0, 8, 4 ].map( ( n ) => {
		const k = ( n + h * 12 ) % 12;
		return l - s * Math.min( l, 1 - l ) * Math.max( -1, Math.min( k - 3, 9 - k, 1 ) );
	} );
}

function linear( value ) {
	return value <= 0.04045 ? value / 12.92 : ( ( value + 0.055 ) / 1.055 ) ** 2.4;
}

function lightness( color ) {
	const [ r, g, b ] = color.map( linear );
	const l = Math.cbrt( 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b );
	const m = Math.cbrt( 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b );
	const s = Math.cbrt( 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b );
	return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
}

function contrast( foreground, background ) {
	const luminance = ( color ) => color.map( linear ).reduce(
		( sum, component, index ) => sum + component * [ 0.2126, 0.7152, 0.0722 ][ index ], 0
	);
	const values = [ luminance( foreground ), luminance( background ) ].sort( ( a, b ) => b - a );
	return ( values[ 0 ] + 0.05 ) / ( values[ 1 ] + 0.05 );
}

test( 'Heritage tracks become perceptually darker in order', () => {
	for ( const track of [
		[ 'primary', 'primary-alt', 'primary-dark', 'primary-dark-alt' ],
		[ 'secondary', 'secondary-alt', 'dark', 'dark-alt' ],
		[ 'tertiary', 'tertiary-alt', 'tertiary-dark', 'tertiary-dark-alt' ],
	] ) {
		for ( let i = 1; i < track.length; i++ ) {
			assert.ok( lightness( rgb( colors[ track[ i - 1 ] ] ) ) > lightness( rgb( colors[ track[ i ] ] ) ),
				`${ track[ i ] } must be darker than ${ track[ i - 1 ] }` );
		}
	}
} );

test( 'Heritage alt-surface links maintain contrast when hovered', () => {
	const ink = rgb( colors[ 'highlight-alt' ] );
	const opacity = Number( heritage.settings.custom.color.link.hoverOpacity );
	assert.ok( opacity >= 0 && opacity <= 1 );
	for ( const slug of [ 'primary-alt', 'secondary-alt', 'tertiary-alt' ] ) {
		const filter = heritage.settings.custom.color.linkFilter[ slug ];
		const match = /^saturate\(([\d.]+)\) brightness\(([\d.]+)\)$/.exec( filter );
		assert.ok( match, `Unsupported link filter: ${ filter }` );
		const saturation = Number( match[ 1 ] );
		const brightness = Number( match[ 2 ] );
		const gray = ink[ 0 ] * 0.213 + ink[ 1 ] * 0.715 + ink[ 2 ] * 0.072;
		const foreground = ink.map( ( value ) =>
			Math.max( 0, Math.min( 1, ( gray + ( value - gray ) * saturation ) * brightness ) )
		);
		const background = rgb( colors[ slug ] );
		const hovered = foreground.map( ( value, i ) => value * opacity + background[ i ] * ( 1 - opacity ) );
		assert.ok( contrast( foreground, background ) >= 4.5, `${ slug } link contrast` );
		assert.ok( contrast( hovered, background ) >= 4.5, `${ slug } hover contrast` );
	}
} );

test( 'Heritage revised core colors retain readable text and links', () => {
	const ink = rgb( colors[ 'off-white' ] );
	const opacity = Number( heritage.settings.custom.color.link.hoverOpacity );
	for ( const slug of [ 'primary', 'primary-alt', 'tertiary', 'tertiary-alt' ] ) {
		const background = rgb( colors[ slug ] );
		assert.ok( contrast( ink, background ) >= 4.5, `${ slug } text contrast` );
		if ( ! slug.endsWith( '-alt' ) ) {
			const hovered = ink.map( ( value, i ) => value * opacity + background[ i ] * ( 1 - opacity ) );
			assert.ok( contrast( hovered, background ) >= 4.5, `${ slug } hover contrast` );
		}
		const duotone = heritage.settings.color.duotone.find( ( item ) => item.slug === slug );
		assert.equal( duotone.colors[ 0 ], colors[ slug ], `${ slug } duotone` );
	}
} );

test( 'Accent links retain contrast on dark and light surfaces at rest', () => {
	const root = path.join( __dirname, '..' );
	const files = [
		'theme.json',
		'src/json/colors/910-default-all.json',
		'styles/colors/110-elements.json',
		'styles/colors/120-horizon.json',
		'styles/colors/210-heritage.json',
	];
	const darkSurfaces = [
		'primary-dark', 'primary-dark-alt', 'dark', 'dark-alt',
		'tertiary-dark', 'tertiary-dark-alt', 'very-dark-gray', 'almost-black', 'not-quite-black', 'contrast',
	];
	const lightSurfaces = [
		'base', 'neutral', 'neutral-alt', 'primary-subtle', 'secondary-subtle', 'tertiary-subtle',
	];

	for ( const file of files ) {
		const scheme = JSON.parse( fs.readFileSync( path.join( root, file ), 'utf8' ) );
		const palette = Object.fromEntries( scheme.settings.color.palette.map( ( color ) => [ color.slug, color.color ] ) );
		const accentPairs = [ [ 'highlight-accent', 'highlight-accent-alt' ] ];
		if ( palette[ 'highlight-accent-2' ] ) {
			accentPairs.push( [ 'highlight-accent-2', 'highlight-accent-2-alt' ] );
		}

		for ( const [ light, dark ] of accentPairs ) {
			for ( const [ ink, surfaces ] of [ [ light, darkSurfaces ], [ dark, lightSurfaces ] ] ) {
				const foreground = rgb( palette[ ink ] );
				for ( const surface of surfaces ) {
					const background = rgb( palette[ surface ] );
					assert.ok( contrast( foreground, background ) >= 4.5, `${ file }: ${ ink } on ${ surface }` );
				}
			}
			for ( const [ ink, surface ] of [ [ 'almost-black', light ], [ 'off-white', dark ] ] ) {
				const foreground = rgb( palette[ ink ] );
				const background = rgb( palette[ surface ] );
				assert.ok( contrast( foreground, background ) >= 4.5, `${ file }: ${ ink } on ${ surface }` );
			}
		}
	}
} );

test( 'Lightening filters keep main and accent links colorful and readable', async () => {
	const root = path.join( __dirname, '..' );
	const theme = JSON.parse( fs.readFileSync( path.join( root, 'theme.json' ), 'utf8' ) );
	const basePalette = Object.fromEntries( theme.settings.color.palette.map( ( color ) => [ color.slug, color.color ] ) );
	const elements = JSON.parse( fs.readFileSync( path.join( root, 'styles/colors/110-elements.json' ), 'utf8' ) );
	const elementsFilter = elements.settings.custom.color.linkFilter.defaultLighten;
	const css = sass.compile( path.join( root, 'src/scss/theme-light-mode.scss' ), {
		loadPaths: [ path.join( root, 'node_modules' ) ],
	} ).css;
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );

	try {
		const page = await browser.newPage();
		for ( const file of [
			'theme.json', 'src/json/colors/910-default-all.json',
			'styles/colors/110-elements.json', 'styles/colors/120-horizon.json',
			'styles/colors/210-heritage.json', 'styles/colors/230-ember.json',
			'styles/colors/310-velvet.json', 'styles/colors/320-dusk.json',
			'styles/colors/510-light.json',
		] ) {
			const scheme = JSON.parse( fs.readFileSync( path.join( root, file ), 'utf8' ) );
			const palette = {
				...basePalette,
				black: '#000',
				...Object.fromEntries( scheme.settings.color.palette.map( ( color ) => [ color.slug, color.color ] ) ),
			};
			if ( file === 'styles/colors/510-light.json' ) {
				assert.equal( palette[ 'highlight-alt' ], basePalette[ 'highlight-alt' ], `${ file }: match the main palette` );
			}
			const mode = scheme.settings.custom.color.theme.mode.replace( /[_-]named$/, '' );
			const surfaces = mode === 'very-light'
				? [ 'contrast', 'very-dark-gray', 'not-quite-black', 'almost-black', 'black' ]
				: [
					'contrast', 'very-dark-gray', 'dark', 'dark-alt',
					'primary-dark', 'primary-dark-alt', 'tertiary-dark', 'tertiary-dark-alt',
					'not-quite-black', 'almost-black', 'black',
				];
			const variables = Object.entries( palette ).map( ( [ slug, color ] ) =>
				`--wp--preset--color--${ slug }: ${ color };`
			).join( '' );
			const filter = scheme.settings.custom.color.linkFilter?.defaultLighten
				?? theme.settings.custom.color.linkFilter.defaultLighten;
			const expectedFilter = await page.evaluate( ( value ) => {
				const element = document.createElement( 'a' );
				element.style.filter = value;
				return element.style.filter;
			}, filter );
			if ( [ 'theme.json', 'src/json/colors/910-default-all.json', 'styles/colors/510-light.json' ].includes( file ) ) {
				assert.equal( filter, elementsFilter, `${ file }: use the Elements filter` );
			}
			const inks = [ 'highlight-alt', 'highlight-accent-alt' ];
			if ( file === 'src/json/colors/910-default-all.json' ) {
				inks.push( 'highlight-accent-2-alt', 'highlight-accent', 'highlight-accent-2' );
			}
			const markup = surfaces.flatMap( ( surface ) => inks.map( ( ink ) =>
				`<div class="has-${ surface }-background-color" style="background-color:var(--wp--preset--color--${ surface })">
					<a href="#" data-surface="${ surface }" data-ink="${ ink }" style="color:var(--wp--preset--color--${ ink })">Link</a>
				</div>`
			) ).join( '' );
			await page.setContent( `
				<style>:root { ${ variables } --wp--custom--color--link-filter--default-lighten: ${ filter }; } ${ css }</style>
				<body class="theme-${ mode }-mode">${ markup }</body>
			` );

			const samples = await page.locator( 'a' ).evaluateAll( ( links ) => {
				const canvas = document.createElement( 'canvas' );
				canvas.width = canvas.height = 1;
				const context = canvas.getContext( '2d', { willReadFrequently: true } );
				const paint = ( color, filterValue = 'none' ) => {
					context.clearRect( 0, 0, 1, 1 );
					context.filter = filterValue;
					context.fillStyle = color;
					context.fillRect( 0, 0, 1, 1 );
					return Array.from( context.getImageData( 0, 0, 1, 1 ).data ).slice( 0, 3 ).map( ( value ) => value / 255 );
				};
				return links.map( ( link ) => {
					const style = getComputedStyle( link );
					return {
						surface: link.dataset.surface,
						ink: link.dataset.ink,
						filter: style.filter,
						foreground: paint( style.color, style.filter ),
						background: paint( getComputedStyle( link.parentElement ).backgroundColor ),
					};
				} );
			} );
			for ( const sample of samples ) {
				const label = `${ file }: ${ sample.ink } on ${ sample.surface }`;
				assert.equal( sample.filter, expectedFilter, `${ label }: scheme filter must apply` );
				assert.ok( contrast( sample.foreground, sample.background ) >= 4.5, `${ label }: contrast` );
				if ( sample.ink.endsWith( '-alt' ) ) {
					const max = Math.max( ...sample.foreground );
					const min = Math.min( ...sample.foreground );
					const lightness = ( max + min ) / 2;
					const saturation = max === min ? 0 : ( max - min ) / ( 1 - Math.abs( 2 * lightness - 1 ) );
					assert.ok( saturation >= 0.4 && lightness < 0.88, `${ label }: color is too washed out` );
				}
			}
		}
	} finally {
		await browser.close();
	}
} );

test( 'Adjusted alt surfaces preserve resting link contrast in each mode', async () => {
	const root = path.join( __dirname, '..' );
	const theme = JSON.parse( fs.readFileSync( path.join( root, 'theme.json' ), 'utf8' ) );
	const paletteFor = ( scheme ) => Object.fromEntries( scheme.settings.color.palette.map( ( color ) => [ color.slug, color.color ] ) );
	const basePalette = paletteFor( theme );
	const styles = [ 'theme-light-mode', 'theme-dark-mode', 'theme-editor-styles' ].map( ( name ) =>
		sass.compile( path.join( root, 'src/scss', `${ name }.scss` ), {
			loadPaths: [ path.join( root, 'node_modules' ) ],
		} ).css
	);
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	const alts = [ 'primary-alt', 'secondary-alt', 'tertiary-alt' ];
	const cases = [
		[ '120-horizon', alts ],
		[ '310-velvet', alts ],
		[ '320-dusk', alts ],
		[ '410-low-tide', [ ...alts, 'contrast', 'off-white', 'white' ] ],
		[ '420-zinc', [ ...alts, 'contrast', 'off-white', 'white' ] ],
		[ '510-light', [ ...alts, 'dark-alt', 'primary-dark-alt', 'tertiary-dark-alt' ] ],
		[ '910-default-all', [ ...alts, 'primary-subtle-alt', 'secondary-subtle-alt', 'tertiary-subtle-alt', 'light-gray' ] ],
	];

	try {
		const page = await browser.newPage();
		for ( const [ name, surfaces ] of cases ) {
			const directory = name === '910-default-all' ? 'src/json/colors' : 'styles/colors';
			const scheme = JSON.parse( fs.readFileSync( path.join( root, directory, `${ name }.json` ), 'utf8' ) );
			const palette = { ...basePalette, white: 'hsl(0, 0%, 100%)', ...paletteFor( scheme ) };
			const mode = scheme.settings.custom.color.theme.mode.replace( /[_-]named$/, '' );
			const variables = Object.entries( palette ).map( ( [ slug, color ] ) =>
				`--wp--preset--color--${ slug }: ${ color };`
			);
			const filters = { ...theme.settings.custom.color.linkFilter, ...scheme.settings.custom.color.linkFilter };
			for ( const [ slug, filter ] of Object.entries( filters ) ) {
				const cssSlug = slug.replace( /[A-Z]/g, ( letter ) => `-${ letter.toLowerCase() }` );
				variables.push( `--wp--custom--color--link-filter--${ cssSlug }: ${ filter };` );
			}
			const inks = mode === 'dark'
				? [ 'highlight', 'highlight-accent' ]
				: [ 'highlight-alt', 'highlight-accent-alt' ];
			if ( name === '910-default-all' ) {
				inks.push( 'highlight-accent-2-alt' );
				assert.equal( palette[ 'highlight-accent-2' ], basePalette[ 'highlight-accent' ] );
				assert.equal( palette[ 'highlight-accent-2-alt' ], basePalette[ 'highlight-accent-alt' ] );
				assert.equal( palette[ 'deep-green' ], undefined );
				assert.equal( palette[ 'deep-green-alt' ], undefined );
			}
			if ( name === '120-horizon' ) {
				for ( const slug of [ 'primary-subtle-alt', 'secondary-subtle-alt', 'tertiary-subtle-alt' ] ) {
					assert.equal( palette[ slug ], undefined );
				}
			}
			const markup = surfaces.flatMap( ( surface ) => {
				const surfaceInks = name === '910-default-all' && alts.includes( surface )
					? [ ...inks, 'highlight-accent', 'highlight-accent-2' ]
					: inks;
				return surfaceInks.map( ( ink ) =>
					`<div class="has-${ surface }-background-color" style="background-color:var(--wp--preset--color--${ surface })">
						<a href="#" data-surface="${ surface }" data-ink="${ ink }" style="color:var(--wp--preset--color--${ ink })">Link</a>
						<div class="wp-block-site-title"><a href="#" data-surface="${ surface }" data-ink="${ ink }" style="color:var(--wp--preset--color--${ ink })">Title</a></div>
					</div>`
				);
			} ).join( '' );

			for ( const editor of [ false, true ] ) {
				await page.setContent( `
					<style>:root { ${ variables.join( '' ) } } a { text-decoration-line: underline; } ${ styles[ 0 ] } ${ styles[ 1 ] } ${ editor ? styles[ 2 ] : '' }</style>
					<body class="theme-${ mode }-mode"><div class="wp-block-post-content">${ markup }</div></body>
				` );
				const samples = await page.locator( 'a' ).evaluateAll( ( links ) => {
					const canvas = document.createElement( 'canvas' );
					canvas.width = canvas.height = 1;
					const context = canvas.getContext( '2d', { willReadFrequently: true } );
					const paint = ( color, filter = 'none' ) => {
						context.clearRect( 0, 0, 1, 1 );
						context.filter = filter;
						context.fillStyle = color;
						context.fillRect( 0, 0, 1, 1 );
						return Array.from( context.getImageData( 0, 0, 1, 1 ).data ).slice( 0, 3 ).map( ( value ) => value / 255 );
					};
					return links.map( ( link ) => {
						const style = getComputedStyle( link );
						const background = link.closest( '[class*="-background-color"]' );
						return {
							surface: link.dataset.surface,
							ink: link.dataset.ink,
							filter: style.filter,
							decoration: style.textDecorationLine,
							foreground: paint( style.color, style.filter ),
							background: paint( getComputedStyle( background ).backgroundColor ),
						};
					} );
				} );
				for ( const sample of samples ) {
					const label = `${ name }${ editor ? ' editor' : '' }: ${ sample.ink } on ${ sample.surface }`;
					assert.ok( contrast( sample.foreground, sample.background ) >= 4.5, `${ label }: contrast` );
					if ( mode === 'dark' ) {
						assert.ok( sample.decoration.includes( 'underline' ), `${ label }: preserve underline` );
					}
					if ( name === '410-low-tide' && [ 'primary-alt', 'secondary-alt' ].includes( sample.surface ) ) {
						assert.notEqual( sample.filter, 'none', `${ label }: dark-mode filter must apply` );
					}
					if ( ( name === '420-zinc' && alts.includes( sample.surface ) )
						|| ( name === '410-low-tide' && sample.surface === 'tertiary-alt' ) ) {
						assert.equal( sample.filter, 'none', `${ label }: retain unfiltered behavior` );
					}
				}
			}
		}
		for ( const filter of [ null, 'brightness(0.53) saturate(1.15)' ] ) {
			const variable = filter ? `--wp--custom--color--link-filter--default-darken: ${ filter };` : '';
			await page.setContent( `
				<style>:root { ${ variable } } ${ styles[ 1 ] }</style>
				<body class="theme-dark-mode"><div class="has-off-white-background-color"><a href="#">Link</a></div></body>
			` );
			const expected = await page.evaluate( ( value ) => {
				const element = document.createElement( 'a' );
				element.style.filter = value;
				return element.style.filter;
			}, filter ?? 'brightness(0.40) saturate(1.25)' );
			assert.equal( await page.locator( 'a' ).evaluate( ( link ) => getComputedStyle( link ).filter ), expected,
				`${ filter ? 'Custom' : 'Fallback' } default darkening filter` );
		}
	} finally {
		await browser.close();
	}
} );
