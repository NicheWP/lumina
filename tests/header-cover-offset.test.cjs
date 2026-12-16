const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const { chromium } = require( 'playwright' );
const sass = require( 'sass' );

const root = path.resolve( __dirname, '..' );
const styles = {
	source: sass.compile(
		path.join( root, 'src/scss/blocks/group_headers.scss' )
	).css,
	ltr: fs.readFileSync(
		path.join( root, 'assets/css/blocks/group_headers.css' ),
		'utf8'
	),
	rtl: fs.readFileSync(
		path.join( root, 'assets/css/blocks/group_headers-rtl.css' ),
		'utf8'
	),
};
const coverCss = fs.readFileSync(
	path.join( root, 'assets/css/blocks/cover.css' ),
	'utf8'
);

test( 'overlay headers preserve full-height cover calculations', async () => {
	const options = { headless: true };
	if ( process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ) {
		options.channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL;
	}
	const browser = await chromium.launch( options );
	try {
		const page = await browser.newPage( {
			viewport: { width: 1200, height: 800 },
		} );
		for ( const [ name, headerCss ] of Object.entries( styles ) ) {
			for ( const [ headerClass, expected ] of [
				[ 'alignwide', '768px' ],
				[ 'alignfull is-style-glass', '768px' ],
				[ 'alignfull', '688px' ],
			] ) {
				await page.setContent( `
					<style>:root { --wp-admin--admin-bar--height: 32px; } ${ headerCss } ${ coverCss }</style>
					<body style="--wp--custom--header--height: 80px; --wp--custom--header--offset: 80px">
						<div class="wp-site-blocks">
							<header><div class="site-header is-style-fixed-header ${ headerClass }"></div></header>
							<main><div class="wp-block-cover alignfull" style="min-height: 100vh"></div></main>
						</div>
					</body>
				` );
				const actual = await page
					.locator( '.wp-block-cover' )
					.evaluate(
						( element ) => getComputedStyle( element ).minHeight
					);
				assert.equal( actual, expected, `${ name }: ${ headerClass }` );
			}
		}
	} finally {
		await browser.close();
	}
} );
