const fs = require( 'fs' );
const path = require( 'path' );

const script = fs.readFileSync(
	path.join( __dirname, '../assets/js/smoothscroll.js' ),
	'utf8'
);

function createHarness( currentUrl = 'https://example.test/about/' ) {
	let linkHandler;
	const animations = [];
	const current = new URL( currentUrl );
	const targets = new Map( [
		[ 'contact', { top: 500 } ],
		[ 'tab:reviews', { top: 600 } ],
		[ 'product[featured]', { top: 700 } ],
		[ 'literal%ZZ', { top: 800 } ],
	] );
	const namedTargets = new Map( [ [ 'legacy-anchor', { top: 900 } ] ] );
	const document = {
		body: {
			style: {
				setProperty: jest.fn(),
			},
		},
		documentElement: {},
		getElementById: jest.fn( ( id ) =>
			targets.has( id ) ? { id } : null
		),
		getElementsByName: jest.fn( ( name ) =>
			namedTargets.has( name ) ? [ { name } ] : []
		),
	};
	const empty = {
		length: 0,
		ready( callback ) {
			callback();
			return this;
		},
		not() {
			return this;
		},
		on() {
			return this;
		},
		click( callback ) {
			if ( callback ) {
				linkHandler = callback;
			}
			return this;
		},
		find() {
			return this;
		},
		filter() {
			return this;
		},
		outerHeight() {
			return 0;
		},
		animate( properties, duration, easing ) {
			animations.push( { properties, duration, easing } );
			return this;
		},
		one() {
			return this;
		},
		stop() {
			return this;
		},
		scrollTop() {
			return 0;
		},
	};
	const $ = jest.fn( ( value ) => {
		if ( typeof value === 'function' ) {
			value();
			return empty;
		}
		if ( value && typeof value === 'object' ) {
			const entry = value.id
				? targets.get( value.id )
				: namedTargets.get( value.name );
			return entry
				? {
						length: 1,
						offset: () => ( { top: entry.top } ),
				  }
				: empty;
		}
		return empty;
	} );
	$.easing = {};

	const window = {
		location: current,
		matchMedia: () => ( { matches: false } ),
		scrollTo: jest.fn(),
	};
	const getComputedStyle = jest.fn( () => ( {
		getPropertyValue: () => '500ms',
	} ) );

	Function(
		'window',
		'document',
		'location',
		'jQuery',
		'getComputedStyle',
		'setTimeout',
		'URL',
		'decodeURIComponent',
		script
	)(
		window,
		document,
		current,
		$,
		getComputedStyle,
		setTimeout,
		URL,
		decodeURIComponent
	);

	return {
		animations,
		click( href ) {
			const url = new URL( href, current.href );
			const event = {
				defaultPrevented: false,
				preventDefault() {
					this.defaultPrevented = true;
				},
			};
			linkHandler.call( { href: url.href, hash: url.hash }, event );
			return event.defaultPrevented;
		},
		window,
	};
}

test( 'intercepts only same-document fragment links', () => {
	const harness = createHarness();

	expect( harness.click( '#contact' ) ).toBe( true );
	expect( harness.click( 'https://example.test/about#contact' ) ).toBe(
		true
	);
	expect( harness.click( 'https://example.test/about/#contact' ) ).toBe(
		true
	);
	expect(
		harness.click( 'https://example.test/about/?preview=1#contact' )
	).toBe( false );
	expect( harness.click( 'http://example.test/about/#contact' ) ).toBe(
		false
	);
	expect( harness.click( 'https://other.test/about/#contact' ) ).toBe(
		false
	);
} );

test( 'resolves fragment targets without using them as CSS selectors', () => {
	const harness = createHarness();

	expect( harness.click( '#tab:reviews' ) ).toBe( true );
	expect( harness.click( '#product%5Bfeatured%5D' ) ).toBe( true );
	expect( harness.click( '#literal%ZZ' ) ).toBe( true );
	expect( harness.click( '#legacy-anchor' ) ).toBe( true );
	expect( harness.click( '#missing' ) ).toBe( false );
	expect( harness.animations.length ).toBe( 4 );
} );
