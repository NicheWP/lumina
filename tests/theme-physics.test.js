const fs = require( 'fs' );
const path = require( 'path' );

const script = fs.readFileSync(
	path.join( __dirname, '../assets/js/theme-physics.js' ),
	'utf8'
);

function createJqueryHarness() {
	const delegated = new Map();
	const data = new WeakMap();

	function parseHtml( html ) {
		const template = document.createElement( 'template' );
		template.innerHTML = html.trim();
		return template.content.firstElementChild;
	}

	function selectorForElement( selector ) {
		const trimmed = selector.trim();
		return trimmed.startsWith( '>' ) ? `:scope ${ trimmed }` : trimmed;
	}

	function collection( values = [] ) {
		const elements = Array.from( values ).filter( Boolean );
		const api = {
			length: elements.length,
		};
		elements.forEach( ( element, index ) => {
			api[ index ] = element;
		} );
		Object.assign( api, {
			ready( callback ) {
				callback();
				return this;
			},
			each( callback ) {
				elements.forEach( ( element, index ) =>
					callback.call( element, index, element )
				);
				return this;
			},
			find( selector ) {
				return collection(
					elements.flatMap( ( element ) => {
						return Array.from(
							element.querySelectorAll(
								selectorForElement( selector )
							)
						);
					} )
				);
			},
			closest( selector ) {
				return collection(
					elements.map( ( element ) => element.closest( selector ) )
				);
			},
			parents( selector ) {
				return collection(
					elements.flatMap( ( element ) => {
						const parents = [];
						let parent = element.parentElement;
						while ( parent ) {
							parents.push( parent );
							parent = parent.parentElement;
						}
						return selector
							? parents.filter( ( item ) =>
									item.matches( selector )
							  )
							: parents;
					} )
				);
			},
			first() {
				return collection( elements.slice( 0, 1 ) );
			},
			not( selector ) {
				return collection(
					elements.filter( ( element ) => {
						return typeof selector === 'string'
							? ! element.matches( selector )
							: ! elements.includes( selector[ 0 ] );
					} )
				);
			},
			filter( selector ) {
				if ( typeof selector === 'function' ) {
					return collection(
						elements.filter( ( element, index ) =>
							selector.call( element, index, element )
						)
					);
				}
				return collection(
					elements.filter( ( element ) =>
						element.matches( selector )
					)
				);
			},
			is( selector ) {
				return elements.some( ( element ) =>
					element.matches( selector )
				);
			},
			attr( name ) {
				return elements[ 0 ]?.getAttribute( name ) ?? undefined;
			},
			prop( name, value ) {
				if ( value !== undefined ) {
					elements.forEach( ( element ) => {
						element[ name ] = value;
					} );
					return this;
				}
				return elements[ 0 ]?.[ name ];
			},
			addClass( ...names ) {
				elements.forEach( ( element ) =>
					element.classList.add(
						...names.flatMap( ( name ) => name.split( /\\s+/ ) )
					)
				);
				return this;
			},
			removeClass( names ) {
				elements.forEach( ( element ) =>
					element.classList.remove(
						...String( names ).split( /\\s+/ )
					)
				);
				return this;
			},
			toggleClass( name, force ) {
				elements.forEach( ( element ) =>
					element.classList.toggle( name, force )
				);
				return this;
			},
			hasClass( name ) {
				return elements.some( ( element ) =>
					element.classList.contains( name )
				);
			},
			css( property, value ) {
				if ( value !== undefined ) {
					elements.forEach( ( element ) => {
						element.style[ property ] = value;
					} );
					return this;
				}
				return elements[ 0 ]
					? window.getComputedStyle( elements[ 0 ] )[ property ]
					: undefined;
			},
			append( child ) {
				elements.forEach( ( element ) =>
					element.append( child[ 0 ] || child )
				);
				return this;
			},
			on( events, selector, callback ) {
				events.split( /\\s+/ ).forEach( ( eventName ) => {
					if ( typeof selector === 'string' ) {
						delegated.set(
							`${ eventName }:${ selector }`,
							callback
						);
					} else {
						const listener = selector;
						elements.forEach( ( element ) =>
							element.addEventListener( eventName, listener )
						);
					}
				} );
				return this;
			},
			data( key, value ) {
				const element = elements[ 0 ];
				if ( ! element ) {
					return undefined;
				}
				const cachedValues = data.get( element ) || {};
				if ( value !== undefined ) {
					cachedValues[ key ] = value;
					data.set( element, cachedValues );
					return this;
				}
				return cachedValues[ key ];
			},
			offset() {
				return { top: 0 };
			},
			get( index = 0 ) {
				return elements[ index ];
			},
		} );
		return api;
	}

	function $( value ) {
		if ( typeof value === 'string' ) {
			if ( value.trim().startsWith( '<' ) ) {
				return collection( [ parseHtml( value ) ] );
			}
			return collection( document.querySelectorAll( value ) );
		}
		if ( Array.isArray( value ) ) {
			return collection(
				value.flatMap( ( item ) => ( item[ 0 ] ? [ item[ 0 ] ] : [] ) )
			);
		}
		if ( value ) {
			return collection(
				value.length !== undefined && ! value.nodeType
					? Array.from( value )
					: [ value ]
			);
		}
		return collection();
	}

	return { $, delegated };
}

function loadPhysics() {
	const { $, delegated } = createJqueryHarness();
	global.jQuery = $;
	global.$ = $;
	window.jQuery = $;
	window.$ = $;
	window.matchMedia = () => ( { matches: false } );
	Function( script )();
	return { $, delegated };
}

beforeEach( () => {
	document.body.replaceChildren();
	window.localStorage.clear();
	window.history.replaceState( {}, '', '/test/' );
} );

test( 'restores explicit details state across pages while anonymous state is summary-based', () => {
	document.body.innerHTML = `
		<section id="faq">
			<details id="comments-details"><summary>Comments</summary><p>Old comments</p></details>
			<details><summary>Shipping Policy</summary><p>Old policy</p></details>
		</section>
	`;
	window.localStorage.setItem( 'details_state_comments-details', 'closed' );

	const getItem = jest.spyOn( Storage.prototype, 'getItem' );
	loadPhysics();

	expect( document.querySelector( '#comments-details' ).open ).toBe( false );
	expect( getItem ).toHaveBeenCalledWith( 'details_state_comments-details' );
	const anonymousKey = getItem.mock.calls
		.map( ( call ) => call[ 0 ] )
		.find(
			( key ) =>
				key.startsWith( 'details_state__test__faq_' ) &&
				! key.endsWith( 'comments-details' )
		);
	expect( anonymousKey ).toBeTruthy();

	getItem.mockRestore();
	document.body.replaceChildren();
	window.history.replaceState( {}, '', '/test/' );
	document.body.innerHTML = `<section id="faq"><details><summary> Shipping   Policy </summary><p>New policy</p></details></section>`;
	const secondGet = jest.spyOn( Storage.prototype, 'getItem' );
	secondGet.mockImplementation( ( key ) =>
		key === anonymousKey ? 'open' : null
	);
	loadPhysics();
	expect( document.querySelector( 'details' ).open ).toBe( true );
	secondGet.mockRestore();
} );

test( 'continues initialization when browser storage throws', () => {
	const getItem = jest
		.spyOn( Storage.prototype, 'getItem' )
		.mockImplementation( () => {
			throw new DOMException( 'Blocked', 'SecurityError' );
		} );
	const setItem = jest
		.spyOn( Storage.prototype, 'setItem' )
		.mockImplementation( () => {
			throw new DOMException( 'Full', 'QuotaExceededError' );
		} );
	document.body.innerHTML = `
		<details><summary>FAQ</summary><p>Answer</p></details>
		<div class="wp-block-group has-background"><span>Card body</span><a href="/page/">Read more</a></div>
	`;

	expect( () => loadPhysics() ).not.toThrow();
	expect(
		document
			.querySelector( '.wp-block-group' )
			.classList.contains( 'is-interactive-card' )
	).toBe( true );
	expect( document.querySelector( '.wp-block-group' ).style.cursor ).toBe(
		'pointer'
	);
	document.querySelector( 'details' ).dispatchEvent( new Event( 'toggle' ) );

	getItem.mockRestore();
	setItem.mockRestore();
} );

test( 'forwards card activation to the original link with modifier keys', () => {
	document.body.innerHTML = `
		<div class="wp-block-group has-background">
			<span id="card-content">Card body</span>
			<a href="https://example.test/page/" target="_blank" rel="noopener" download>Read more</a>
		</div>
	`;
	const { delegated } = loadPhysics();
	const card = document.querySelector( '.wp-block-group' );
	const link = card.querySelector( 'a' );
	const received = jest.fn( ( event ) => event.preventDefault() );
	link.addEventListener( 'click', received );
	const handler = delegated.get( 'click:.is-interactive-card' );
	const event = new window.MouseEvent( 'click', {
		bubbles: true,
		cancelable: true,
		button: 0,
		ctrlKey: true,
		metaKey: true,
		shiftKey: true,
		altKey: true,
	} );
	Object.defineProperty( event, 'target', {
		value: document.querySelector( '#card-content' ),
	} );

	handler.call( card, event );

	expect( received ).toHaveBeenCalledTimes( 1 );
	expect( received.mock.calls[ 0 ][ 0 ] ).toMatchObject( {
		ctrlKey: true,
		metaKey: true,
		shiftKey: true,
		altKey: true,
	} );
	expect( link.target ).toBe( '_blank' );
	expect( link.rel ).toBe( 'noopener' );
	expect( link.download ).toBe( '' );
} );

test( 'makes colored groups with one button inside media-text interactive', () => {
	document.body.innerHTML = `
		<div class="wp-block-media-text alignfull is-style-no-padding">
			<div class="wp-block-media-text__content">
				<div class="wp-block-group is-style-default has-secondary-background-color has-background">
					<h4>Curated Portfolios</h4>
					<div class="wp-block-buttons">
						<div class="wp-block-button is-style-outline">
							<a class="wp-block-button__link wp-element-button" href="#content-start">VIEW WORKS</a>
						</div>
					</div>
				</div>
				<div class="wp-block-group has-primary-background-color has-background">
					<h4>Bespoke Commissions</h4>
					<div class="wp-block-buttons">
						<div class="wp-block-button is-style-outline">
							<a class="wp-block-button__link wp-element-button" href="#feature-grid">OUR PROCESS</a>
						</div>
					</div>
				</div>
			</div>
		</div>
	`;

	loadPhysics();

	const cards = document.querySelectorAll( '.is-interactive-card' );
	expect( cards ).toHaveLength( 2 );
	cards.forEach( ( card ) => {
		expect( card.classList.contains( 'wp-block-group' ) ).toBe( true );
		expect( card.style.cursor ).toBe( 'pointer' );
		expect(
			card.querySelector( '.lumina-card-arrow-overlay' )
		).not.toBeNull();
	} );
} );
