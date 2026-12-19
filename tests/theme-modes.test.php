<?php

define( 'ABSPATH', __DIR__ . '/../' );

$mode_setting = null;
$styles = array();
$editor_styles = array();
$cached_meta = false;

function add_action( ...$args ) {}
function add_filter( ...$args ) {}
function apply_filters( $name, $value, ...$args ) {
	return 'lumina_load_includes' === $name ? array() : $value;
}
function is_child_theme() { return false; }
function is_admin() { return false; }
function get_stylesheet() { return 'lumina'; }
function get_theme_file_path( $path ) { return dirname( __DIR__ ) . '/' . ltrim( $path, '/' ); }
function get_theme_file_uri( $path ) { return '/' . ltrim( $path, '/' ); }
function wp_get_theme() {
	return new class {
		public function get( $key ) { return '1.0'; }
	};
}
function wp_get_global_settings( $path ) {
	global $mode_setting;
	return 'mode' === end( $path ) ? $mode_setting : 'test';
}
function wp_get_global_styles( ...$args ) { return '#ffffff'; }
function get_transient( $key ) {
	global $cached_meta;
	return $cached_meta;
}
function set_transient( $key, $value, $expiration ) {
	global $cached_meta;
	$cached_meta = $value;
}
function sanitize_html_class( $value ) { return $value; }
function wp_enqueue_style( $handle, $src, $deps, $version ) {
	global $styles;
	$styles[ $handle ] = array( 'src' => $src, 'deps' => $deps, 'version' => $version );
}
function wp_style_add_data( ...$args ) {}
function wp_enqueue_script( ...$args ) {}
function add_image_size( ...$args ) {}
function set_post_thumbnail_size( ...$args ) {}
function add_theme_support( ...$args ) {}
function add_post_type_support( ...$args ) {}
function add_editor_style( $styles ) {
	global $editor_styles;
	$editor_styles = $styles;
}

require dirname( __DIR__ ) . '/functions.php';
require dirname( __DIR__ ) . '/inc/body-classes.php';

function check( $condition, $message ) {
	if ( ! $condition ) {
		throw new RuntimeException( $message );
	}
}

foreach ( array(
	array( 'light', 'light', false ),
	array( 'dark', 'dark', false ),
	array( 'very-light', 'very-light', false ),
	array( 'light_named', 'light', true ),
	array( 'dark_named', 'dark', true ),
	array( 'very-light_named', 'very-light', true ),
	array( 'light-named', 'light', true ),
	array( 'dark-named', 'dark', true ),
	array( 'dark-unnamed', 'light', false ),
	array( null, 'light', false ),
) as list( $mode_setting, $expected_mode, $named ) ) {
	$styles = array();
	lumina_load_styles();
	check( $expected_mode === lumina_get_active_theme_mode(), "Wrong mode for {$mode_setting}" );
	$base_mode = 'dark' === $expected_mode ? 'dark' : 'light';
	check( isset( $styles[ "theme-{$base_mode}-mode" ] ), "Missing mode CSS for {$mode_setting}" );
	check( isset( $styles['theme-named-colors'] ) === $named, "Wrong named CSS for {$mode_setting}" );
	$classes = NicheWP\add_body_classes( array() );
	check( in_array( "theme-{$base_mode}-mode", $classes, true ), "Wrong body class for {$mode_setting}" );
	check( in_array( 'theme-very-light-mode', $classes, true ) === ( 'very-light' === $expected_mode ), "Wrong very-light class for {$mode_setting}" );
	if ( $named ) {
		check( array( 'theme-styles' ) === $styles['theme-named-colors']['deps'], 'Named CSS dependency is missing' );
		check( ! empty( $styles['theme-named-colors']['version'] ), 'Named CSS version is missing' );
	}
}

lumina_theme_support();
check( in_array( 'assets/css/theme-named-colors.css', $editor_styles, true ), 'Named CSS missing from editor styles' );
echo "Theme mode tests passed.\n";
