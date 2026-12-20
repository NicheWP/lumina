const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );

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
	const theme = JSON.parse( fs.readFileSync( path.join( root, 'theme.json' ), 'utf8' ) );
	const files = [
		'theme.json',
		'styles/colors/910-default-all.json',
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
		const opacity = Number( scheme.settings.custom.color.link?.hoverOpacity ?? theme.settings.custom.color.link.hoverOpacity );
		const accentPairs = [ [ 'highlight-accent', 'highlight-accent-alt' ] ];
		if ( palette[ 'highlight-accent-2' ] ) {
			accentPairs.push( [ 'highlight-accent-2', 'highlight-accent-2-alt' ] );
		}

		for ( const [ light, dark ] of accentPairs ) {
			for ( const [ ink, surfaces ] of [ [ light, darkSurfaces ], [ dark, lightSurfaces ] ] ) {
				const foreground = rgb( palette[ ink ] );
				for ( const surface of surfaces ) {
					const background = rgb( palette[ surface ] );
					const hovered = foreground.map( ( value, i ) => value * opacity + background[ i ] * ( 1 - opacity ) );
					assert.ok( contrast( foreground, background ) >= 4.5, `${ file }: ${ ink } on ${ surface }` );
					if ( ink === light ) {
						assert.ok( contrast( hovered, background ) >= 4.5, `${ file }: ${ ink } on ${ surface } (hover)` );
					}
				}
			}
			for ( const [ ink, surface ] of [ [ 'almost-black', light ], [ 'off-white', dark ] ] ) {
				const foreground = rgb( palette[ ink ] );
				const background = rgb( palette[ surface ] );
				const hovered = foreground.map( ( value, i ) => value * opacity + background[ i ] * ( 1 - opacity ) );
				assert.ok( contrast( foreground, background ) >= 4.5, `${ file }: ${ ink } on ${ surface }` );
				if ( surface === light ) {
					assert.ok( contrast( hovered, background ) >= 4.5, `${ file }: ${ ink } on ${ surface } (hover)` );
				}
			}
		}
	}
} );
