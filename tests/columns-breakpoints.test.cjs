const { after, before, test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const path = require( 'node:path' );
const { chromium } = require( 'playwright' );
const rtlcss = require( 'rtlcss' );
const sass = require( 'sass' );

const root = path.resolve( __dirname, '..' );
const css = sass.compile(
	path.join( root, 'src/scss/blocks/columns_dividers.scss' ),
	{ loadPaths: [ path.join( root, 'node_modules' ) ] }
).css;
const styles = { ltr: css, rtl: rtlcss.process( css ) };
const directions = [ 'ltr', 'rtl' ];
const widths = [ 599, 600, 781, 782, 959, 960 ];
let browser;

// Minimal core column rules, including inline-width and !important conflicts.
const coreStyles = `
	body { margin: 0; --wp--preset--spacing--50: 32px; }
	.wp-block-columns { display: flex; flex-wrap: wrap !important; }
	.wp-block-column { min-width: 0; min-height: 40px; flex-grow: 1; box-sizing: border-box; }
	.wp-block-columns.is-not-stacked-on-mobile { flex-wrap: nowrap !important; }
	@media (max-width: 781px) {
		.wp-block-columns:not(.is-not-stacked-on-mobile) > .wp-block-column { flex-basis: 100% !important; }
	}
	@media (min-width: 782px) {
		.wp-block-columns { flex-wrap: nowrap !important; }
		.wp-block-columns:not(.is-not-stacked-on-mobile) > .wp-block-column { flex-basis: 0; flex-grow: 1; }
		.wp-block-columns:not(.is-not-stacked-on-mobile) > .wp-block-column[style*="flex-basis"] { flex-grow: 0; }
	}
`;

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

async function withPage( run ) {
	const page = await browser.newPage();
	try {
		await run( page );
	} finally {
		await page.close();
	}
}

async function render(
	page,
	{
		width,
		direction,
		count,
		groupClass = '',
		columnClasses = [],
		columnWidths = [],
		media = -1,
	}
) {
	await page.setViewportSize( { width, height: 800 } );
	const columns = Array.from(
		{ length: count },
		( _, index ) => `
		<div class="wp-block-column ${ columnClasses[ index ] || '' }"
			style="flex-basis: ${ columnWidths[ index ] || `${ 100 / count }%` }">
			${
				index === media
					? '<div class="wp-block-image">Image</div>'
					: `Column ${ index + 1 }`
			}
		</div>
	`
	).join( '' );
	await page.setContent( `
		<html dir="${ direction }"><head></head><body>
			<div class="wp-block-columns ${ groupClass }">${ columns }</div>
		</body></html>
	` );
	await page.addStyleTag( { content: coreStyles } );
	await page.addStyleTag( { content: styles[ direction ] } );
}

async function boxes( page ) {
	return page.locator( '.wp-block-column' ).evaluateAll( ( elements ) =>
		elements.map( ( element ) => {
			const { x, y, width, height } = element.getBoundingClientRect();
			return { x, y, width, height };
		} )
	);
}

function same( actual, expected, message ) {
	assert.ok(
		Math.abs( actual - expected ) < 1,
		`${ message }: ${ actual } != ${ expected }`
	);
}

function stacked( columns, message ) {
	for ( let index = 1; index < columns.length; index++ ) {
		assert.ok(
			columns[ index ].y >=
				columns[ index - 1 ].y + columns[ index - 1 ].height - 1,
			message
		);
	}
}

function sideBySide( first, second, direction, message ) {
	same( first.y, second.y, message );
	assert.ok(
		direction === 'ltr' ? first.x < second.x : first.x > second.x,
		message
	);
}

async function pseudo( page, index, name ) {
	return page
		.locator( '.wp-block-column' )
		.nth( index )
		.evaluate( ( element, pseudoName ) => {
			const style = getComputedStyle( element, pseudoName );
			return {
				content: style.content,
				width: parseFloat( style.width ),
				height: parseFloat( style.height ),
			};
		}, name );
}

test( 'four columns switch between a stack, 2x2 grid, and a row', async () => {
	await withPage( async ( page ) => {
		for ( const direction of directions ) {
			for ( const width of widths ) {
				const message = `four columns, ${ width }px ${ direction }`;
				await render( page, {
					width,
					direction,
					count: 4,
					groupClass: 'is-style-gutter-dividers',
				} );
				const columns = await boxes( page );
				if ( width < 600 ) {
					stacked( columns, message );
				} else if ( width < 960 ) {
					sideBySide(
						columns[ 0 ],
						columns[ 1 ],
						direction,
						message
					);
					sideBySide(
						columns[ 2 ],
						columns[ 3 ],
						direction,
						message
					);
					assert.ok( columns[ 2 ].y > columns[ 0 ].y, message );
					same( columns[ 0 ].width, columns[ 1 ].width, message );
				} else {
					for ( let index = 1; index < columns.length; index++ ) {
						sideBySide(
							columns[ index - 1 ],
							columns[ index ],
							direction,
							message
						);
					}
				}
			}
		}
	} );
} );

test( 'three columns stack normally or feature the marked column on tablet', async () => {
	await withPage( async ( page ) => {
		for ( const direction of directions ) {
			for ( const width of widths ) {
				const message = `three columns, ${ width }px ${ direction }`;
				await render( page, { width, direction, count: 3 } );
				const normal = await boxes( page );
				if ( width < 782 ) {
					stacked( normal, message );
				} else {
					sideBySide( normal[ 0 ], normal[ 1 ], direction, message );
					sideBySide( normal[ 1 ], normal[ 2 ], direction, message );
				}

				for ( const featured of [ 1, 2 ] ) {
					const columnClasses = [];
					columnClasses[ featured ] = 'is-style-first-on-mobile';
					await render( page, {
						width,
						direction,
						count: 3,
						columnClasses,
					} );
					const columns = await boxes( page );
					if ( width < 600 ) {
						assert.ok(
							columns[ featured ].y < columns[ 0 ].y,
							message
						);
					} else if ( width < 960 ) {
						const other = columns.filter(
							( _, index ) => index !== featured
						);
						assert.ok(
							columns[ featured ].y < other[ 0 ].y,
							message
						);
						sideBySide(
							other[ 0 ],
							other[ 1 ],
							direction,
							message
						);
						assert.ok(
							columns[ featured ].width > other[ 0 ].width * 1.9,
							message
						);
					} else {
						sideBySide(
							columns[ 0 ],
							columns[ 1 ],
							direction,
							message
						);
						sideBySide(
							columns[ 1 ],
							columns[ 2 ],
							direction,
							message
						);
					}
				}
			}
		}
	} );
} );

test( 'two-column styles and the stacking opt-out honor their breakpoints', async () => {
	const cases = [
		{ groupClass: '', stackUntil: 782 },
		{ groupClass: 'is-style-keep-2-up', stackUntil: 600 },
		{ groupClass: 'is-style-gutter-dividers', stackUntil: 600 },
		{ groupClass: 'is-style-center-on-mobile', stackUntil: 960 },
		{
			groupClass: '',
			columnClasses: [ 'has-background' ],
			stackUntil: 600,
		},
		{ groupClass: 'is-not-stacked-on-mobile', stackUntil: 0 },
	];
	await withPage( async ( page ) => {
		for ( const direction of directions ) {
			for ( const width of widths ) {
				for ( const item of cases ) {
					const message = `two columns, ${
						item.groupClass || item.columnClasses || 'plain'
					}, ${ width }px ${ direction }`;
					await render( page, {
						width,
						direction,
						count: 2,
						columnWidths: [ '35%', '65%' ],
						...item,
					} );
					const columns = await boxes( page );
					if ( width < item.stackUntil ) {
						stacked( columns, message );
					} else {
						sideBySide(
							columns[ 0 ],
							columns[ 1 ],
							direction,
							message
						);
						if (
							width >= 600 &&
							width < 782 &&
							item.stackUntil === 600
						) {
							same(
								columns[ 0 ].width,
								columns[ 1 ].width,
								message
							);
						}
						if ( item.stackUntil === 0 ) {
							assert.ok(
								columns[ 0 ].width < columns[ 1 ].width,
								message
							);
						}
					}
					if (
						item.groupClass === 'is-style-center-on-mobile' &&
						width < 960
					) {
						const alignment = await page
							.locator( '.wp-block-column' )
							.first()
							.evaluate(
								( element ) =>
									getComputedStyle( element ).textAlign
							);
						assert.equal( alignment, 'center', message );
					}
				}
				for ( const count of [ 3, 4 ] ) {
					await render( page, {
						width,
						direction,
						count,
						groupClass: 'is-not-stacked-on-mobile',
					} );
					const columns = await boxes( page );
					for ( let index = 1; index < count; index++ ) {
						sideBySide(
							columns[ index - 1 ],
							columns[ index ],
							direction,
							`opt-out ${ count }, ${ width }px ${ direction }`
						);
					}
				}
			}
		}
	} );
} );

test( 'first-on-mobile and media columns reorder without overriding the opt-out', async () => {
	await withPage( async ( page ) => {
		for ( const direction of directions ) {
			for ( const width of [ 599, 600, 781, 782 ] ) {
				for ( const optOut of [ false, true ] ) {
					for ( const media of [ false, true ] ) {
						await render( page, {
							width,
							direction,
							count: 2,
							groupClass: optOut
								? 'is-not-stacked-on-mobile'
								: '',
							columnClasses: media
								? []
								: [ '', 'is-style-first-on-mobile' ],
							media: media ? 1 : -1,
						} );
						const order = await page
							.locator( '.wp-block-column' )
							.nth( 1 )
							.evaluate(
								( element ) => getComputedStyle( element ).order
							);
						assert.equal(
							order,
							! optOut && width < 782 ? '-1' : '0',
							`${ width }px ${ direction }, opt-out=${ optOut }, media=${ media }`
						);
						const columns = await boxes( page );
						if ( ! optOut && width < 782 ) {
							assert.ok(
								columns[ 1 ].y < columns[ 0 ].y,
								`${ width }px ${ direction }, media=${ media }`
							);
						} else {
							sideBySide(
								columns[ 0 ],
								columns[ 1 ],
								direction,
								`${ width }px ${ direction }, opt-out=${ optOut }, media=${ media }`
							);
						}
					}
				}
			}
		}
	} );
} );

test( 'three-column divider lines follow the stacked and featured layouts', async () => {
	await withPage( async ( page ) => {
		for ( const direction of directions ) {
			for ( const width of [ 599, 600, 781, 782, 959, 960 ] ) {
				const message = `three-column divider, ${ width }px ${ direction }`;
				await render( page, {
					width,
					direction,
					count: 3,
					groupClass: 'is-style-gutter-dividers',
				} );
				const line = await pseudo( page, 1, '::before' );
				assert.equal( line.content, '""', message );
				same( width < 782 ? line.height : line.width, 1, message );

				await render( page, {
					width,
					direction,
					count: 3,
					groupClass: 'is-style-gutter-dividers',
					columnClasses: [ '', 'is-style-first-on-mobile' ],
				} );
				if ( width >= 600 && width < 960 ) {
					const horizontal = await pseudo( page, 1, '::after' );
					const vertical = await pseudo( page, 2, '::before' );
					assert.equal( horizontal.content, '""', message );
					same( horizontal.height, 1, message );
					assert.equal( vertical.content, '""', message );
					same( vertical.width, 1, message );
				}
			}
		}
	} );
} );

test( 'three-column grid places the divider between the two non-featured columns', async () => {
	await withPage( async ( page ) => {
		for ( const direction of directions ) {
			for ( const width of [ 600, 781, 782, 959 ] ) {
				for ( const featured of [ 0, 1, 2 ] ) {
					const message = `${ width }px ${ direction }, featured column ${
						featured + 1
					}`;
					const columnClasses = [];
					columnClasses[ featured ] = 'is-style-first-on-mobile';
					await render( page, {
						width,
						direction,
						count: 3,
						groupClass: 'is-style-gutter-dividers',
						columnClasses,
					} );

					const other = [ 0, 1, 2 ].filter(
						( index ) => index !== featured
					);
					const columns = await boxes( page );
					sideBySide(
						columns[ other[ 0 ] ],
						columns[ other[ 1 ] ],
						direction,
						message
					);
					assert.equal(
						( await pseudo( page, other[ 0 ], '::before' ) )
							.content,
						'none',
						message
					);
					const divider = await page
						.locator( '.wp-block-column' )
						.nth( other[ 1 ] )
						.evaluate( ( element ) => {
							const style = getComputedStyle(
								element,
								'::before'
							);
							return {
								content: style.content,
								width: parseFloat( style.width ),
								top: parseFloat( style.top ),
								left: parseFloat( style.left ),
								right: parseFloat( style.right ),
							};
						} );
					assert.equal( divider.content, '""', message );
					same( divider.width, 1, message );
					same( divider.top, -16, message );
					same(
						direction === 'ltr' ? divider.left : divider.right,
						-16,
						message
					);
				}
			}
		}
	} );
} );

test( 'divider lines follow the mobile, tablet, and desktop layouts', async () => {
	await withPage( async ( page ) => {
		for ( const direction of directions ) {
			for ( const width of widths ) {
				const message = `divider, ${ width }px ${ direction }`;
				await render( page, {
					width,
					direction,
					count: 4,
					groupClass: 'is-style-gutter-dividers',
				} );
				const first = await pseudo( page, 0, '::before' );
				const second = await pseudo( page, 1, '::before' );
				assert.equal( first.content, 'none', message );
				assert.equal( second.content, '""', message );
				if ( width < 600 ) {
					same( second.height, 1, message );
					assert.ok( second.width > 1, message );
					assert.equal(
						( await pseudo( page, 2, '::after' ) ).content,
						'none',
						message
					);
				} else {
					same( second.width, 1, message );
					if ( width < 960 ) {
						const horizontal = await pseudo( page, 2, '::after' );
						assert.equal( horizontal.content, '""', message );
						same( horizontal.height, 1, message );
						same(
							( await pseudo( page, 3, '::before' ) ).width,
							1,
							message
						);
					}
				}
			}
		}
	} );
} );
