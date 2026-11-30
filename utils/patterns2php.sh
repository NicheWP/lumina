#!/bin/zsh
# Title: Lumina Theme Pattern Converter
# Description: Converts HTML block layouts into production-ready WordPress PHP patterns with translation helpers, asset URI helpers, and block comment manifests.
# Parameter: -f or --force - Overwrite existing converted PHP pattern files.
# Parameter: [filter_keyword] - Convert only filenames containing a keyword such as hero.
# Parameter: [custom_folder] - Use a custom relative source directory such as parts.
# Usage:
#   ./utils/patterns2php.sh
#   ./utils/patterns2php.sh --force
#   ./utils/patterns2php.sh hero
#   ./utils/patterns2php.sh parts header -f

# ==============================================================================
# Lumina Theme Pattern Converter (patterns2php.sh)
# ==============================================================================
# Converts raw HTML block pattern layouts from /patterns/html (or any specified
# subfolder like /parts) into production-ready WordPress PHP pattern files in 
# /patterns/converted with i18n text domain wrapper functions, asset URI helpers, 
# and clean block comment manifests.
# ==============================================================================
#
# ------------------------------------------------------------------------------
# USAGE EXAMPLES & ARGUMENT COMBINATIONS:
# ------------------------------------------------------------------------------
# 1. Default Run (Converts all HTML files in /patterns/html without overwriting existing PHP files):
#    ./utils/patterns2php.sh
#
# 2. Force Overwrite (-f or --force):
#    Overwrites existing PHP pattern files in /patterns/converted if HTML sources changed.
#    ./utils/patterns2php.sh --force
#    ./utils/patterns2php.sh -f
#
# 3. Filter by Filename Keyword:
#    Only converts HTML files matching a specific string (e.g., "banner", "hero", "pricing").
#    ./utils/patterns2php.sh hero
#    ./utils/patterns2php.sh columns
#
# 4. Process a Custom Relative Source Directory (e.g., Template Parts like /parts):
#    Overrides default /patterns/html directory with another folder relative to theme root.
#    ./utils/patterns2php.sh parts
#    ./utils/patterns2php.sh patterns/html/01-heroes
#
# 5. Combined Usage (Custom Directory + Keyword Filter + Force Overwrite):
#    Target specific template parts (e.g. headers/footers) and force replace converted PHP output.
#    ./utils/patterns2php.sh parts header -f
#    ./utils/patterns2php.sh parts footer --force
#    ./utils/patterns2php.sh banner --force
# ==============================================================================

# Enforce script directory anchoring (Script lives in /utils)
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
THEME_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

# Default directories
SOURCE_DIR="${THEME_ROOT}/patterns/html"
OUTPUT_DIR="${THEME_ROOT}/patterns/converted"

# Comprehensive Block Type Keyword Mappings
typeset -A BLOCK_MAP
BLOCK_MAP=(
    "button"        "core/buttons"
    "buttons"       "core/buttons"
    "banner"        "core/group"
    "columns"       "core/columns"
    "cover"         "core/cover"
    "details"       "core/details"
    "faq"           "core/details"
    "features"      "core/columns"
    "gallery"       "core/gallery"
    "heading"       "core/columns"
    "image"         "core/image"
    "intro"         "core/columns"
    "media-text"    "core/media-text"
    "page"          "core/post-content"
    "pricing"       "core/columns"
    "query"         "core/query"
    "recent-posts"  "core/columns"
    "social-icons"  "core/social-links"
    "site-title"    "core/site-title"
    "sub-tables"    "core/columns"
    "team"          "core/columns"
    "text"          "core/paragraph"
    "header"        "core/template-part/header"
    "footer"        "core/template-part/footer"
)

# Capture options ($1 can be a filter string, folder path, or --force / -f)
FORCE_OVERWRITE=false
FILTER=""

for arg in "$@"; do
    if [[ "$arg" == "--force" || "$arg" == "-f" ]]; then
        FORCE_OVERWRITE=true
    elif [[ -d "${THEME_ROOT}/$arg" ]]; then
        SOURCE_DIR="${THEME_ROOT}/$arg"
    else
        FILTER="$arg"
    fi
done

if [[ ! -d "$SOURCE_DIR" ]]; then
    echo "❌ Error: Source folder '$SOURCE_DIR' does not exist."
    exit 1
fi

mkdir -p "$OUTPUT_DIR"

if [[ -n "$FILTER" ]]; then
    echo "🔍 Sweeping '$SOURCE_DIR' for string: '$FILTER'"
else
    echo "🚀 Sweeping all HTML layouts in '$SOURCE_DIR'..."
fi

count=0

# Enable Zsh null globbing & globstar for recursive subfolder scanning
setopt NULL_GLOB GLOB_STAR_SHORT 2>/devnull || true

# Pre-sort block keys by length descending so 'gallery' matches before 'image'
sorted_block_keys=(${(f)"$(for k in ${(k)BLOCK_MAP}; do echo "${#k} $k"; done | sort -rn | cut -d' ' -f2-)"})

# Sweep both root folder and numbered subdirectories recursively
for file in "$SOURCE_DIR"/**/*.html(N); do
    [[ -f "$file" ]] || continue

    filename=$(basename "$file")
    raw_slug_base="${filename%.*}"
    rel_path="${file#$THEME_ROOT/}"

    # Skip archived, test, and draft source files
    if [[ "$raw_slug_base" == *-SAVE-* || "$raw_slug_base" == *-not-used* || "$raw_slug_base" == *TEST* ]]; then
        echo "⏭️  Skipping draft/test file: $filename"
        continue
    fi

    # 0. STRIP LEADING ORDERING NUMBERS FOR METADATA (e.g., "01-banner-hero" -> "banner-hero")
    slug_base=$(echo "$raw_slug_base" | perl -pe 's/^\d+[-_.\s]*//')

    # 1. Apply filename search filter if provided (matches against raw or clean name)
    if [[ -n "$FILTER" && "$raw_slug_base" != *"$FILTER"* && "$slug_base" != *"$FILTER"* ]]; then
        continue
    fi

    # Target output filename retaining raw prefix (e.g., "01-banner-hero.php")
    output_file="$OUTPUT_DIR/$raw_slug_base.php"

    # 2. Overwrite Protection Check
    if [[ -e "$output_file" && "$FORCE_OVERWRITE" == false ]]; then
        echo "⚠️  Skipping: $raw_slug_base.php (Already exists. Use --force or -f to overwrite)"
        continue
    fi

    # 3. Establish Clean Namespace Slug WITHOUT numeric prefix (e.g., lumina/banner-hero)
    clean_slug_base="${slug_base//[^a-zA-Z0-9_-]/-}"
    slug="lumina/$clean_slug_base"

    # 4. Compute Taxonomy Categories Array
    categories=("lumina")

    # A. Harvest categories directly from root block JSON metadata if present
    raw_json_cats=$(perl -0777 -ne 'if (/<!-- wp:[^{]*\{.*?"metadata":\{.*?"categories":\[(.*?)\]/s) { my $c = $1; $c =~ s/"//g; print $c; }' "$file")

    if [[ -n "$raw_json_cats" ]]; then
        for cat in ${(s:,:)raw_json_cats}; do
            trimmed=$(echo "$cat" | xargs)
            if [[ -n "$trimmed" ]]; then
                categories+=("$trimmed")
            fi
        done
    fi

    # B. Supplemental keyword guessing from clean filename & relative directory path
    if [[ "$slug_base" == *button* ]]; then categories+=("buttons" "call-to-action"); fi
    if [[ "$slug_base" == *column* ]]; then categories+=("column"); fi
    if [[ "$slug_base" == *cover* || "$slug_base" == *banner* || "$slug_base" == *bokeh* ]]; then categories+=("banner"); fi
    if [[ "$slug_base" == *image* || "$slug_base" == *media* || "$slug_base" == *gallery* ]]; then categories+=("media"); fi
    if [[ "$slug_base" == *text* || "$slug_base" == *faq* || "$slug_base" == *testimonial* || "$slug_base" == *copyright* || "$slug_base" == *tagline* || "$slug_base" == *bio* ]]; then categories+=("text"); fi
    if [[ "$slug_base" == *team* ]]; then categories+=("team"); fi
    if [[ "$slug_base" == *pricing* ]]; then categories+=("pricing"); fi
    if [[ "$slug_base" == *query* ]]; then categories+=("query"); fi
    if [[ "$slug_base" == *header* || "$rel_path" == *header* ]]; then categories+=("header"); fi
    if [[ "$slug_base" == *footer* || "$rel_path" == *footer* ]]; then categories+=("footer"); fi

    # C. Deduplicate array with Zsh built-in (u) flag
    unique_categories=(${(u)categories})
    categories_str="${(j:, :)unique_categories}"

    # 5. Search for block keywords in filename or folder path (longest keys first)
    block_type=""
    for key in $sorted_block_keys; do
        if [[ "$slug_base" == *"$key"* || "$rel_path" == *"$key"* ]]; then
            block_type="${BLOCK_MAP[$key]}"
            break
        fi
    done

    # 6. Build Title and Case Definitions from clean name
    clean_spaces="${slug_base//-/ }"
    clean_spaces="${clean_spaces//_/ }"
    title=$(echo "$clean_spaces" | perl -pe 's/\b(\w)/uc($1)/eg')

    echo "✅ Converting: $filename -> patterns/converted/$raw_slug_base.php (Title: '$title', Slug: '$slug')"

    # Write out the fresh PHP pattern header manifest block
    if [[ -n "$block_type" ]]; then
        cat << EOF > "$output_file"
<?php
/**
 * Title: $title
 * Description: $title
 * Slug: $slug
 * Categories: $categories_str
 * Block Types: $block_type
 */
?>
EOF
    else
        cat << EOF > "$output_file"
<?php
/**
 * Title: $title
 * Description: $title
 * Slug: $slug
 * Categories: $categories_str
 */
?>
EOF
    fi

    # 7. Execute Perl Translation engine safely in slurping mode (-0777)
    perl -0777 -pe '
    
        # Safely strip "id":123, "mediaID":123, "patternName":"...", and wp-image-12345
        s{<!--\s*wp:.*?-->}{
            my $c = $&;
            $c =~ s/"(?:id|mediaID)":\s*\d+,\s*|,\s*"(?:id|mediaID)":\s*\d+|"(?:id|mediaID)":\s*\d+//g;
            $c =~ s/"patternName":"[^"]+",\s*|,\s*"patternName":"[^"]+"|"patternName":"[^"]+"//g;
            $c;
        }gse;

        s{\bwp-image-\d+\s*}{}g;
    
        # Preserve subfolders while anchoring on assets/images/
        s{src="([^"]*?assets\/images\/)?([^"]+\.(jpg|jpeg|png|gif|svg|webp))"}{src="<?php echo esc_url( get_theme_file_uri( "assets\/images\/$2" ) ); ?>"}g;
        s{href="([^"]*?assets\/images\/)?([^"]+\.(jpg|jpeg|png|gif|svg|webp))"}{href="<?php echo esc_url( get_theme_file_uri( "assets\/images\/$2" ) ); ?>"}g;
        s{"url":"([^"]*?assets\/images\/)?([^"]+\.(jpg|jpeg|png|gif|svg|webp))"}{"url":"<?php echo esc_url( get_theme_file_uri( "assets\/images\/$2" ) ); ?>"}g;
        s{url\((&quot;|"|)?([^"()\s]*?assets\/images\/)?([^"()\s]+\.(jpg|jpeg|png|gif|svg|webp))\1\)}{url("<?php echo esc_url( get_theme_file_uri( "assets\/images\/$3" ) ); ?>")}g;

        # 1. Stash HTML comments using a strictly numeric placeholder (___INDEX___)
        my @comments;
        s{<!--.*?-->}{ push(@comments, $&); "___" . $#comments . "___" }gse;

        # 2. Translate inner tag text containing letters while preserving surrounding spaces
        s{>([^<>]*?[a-zA-Z][^<>]*?)<}{
            my $raw = $1;
            if ($raw !~ /^<\?php/) {
                my ($lead)  = ($raw =~ /^(\s*)/);
                my ($trail) = ($raw =~ /(\s*)$/);
                my $txt = $raw;
                $txt =~ s/^\s+|\s+$//g;
                $txt =~ s/"/\\"/g;
                ">$lead" . "<?php esc_html_e(\"$txt\", \"lumina\"); ?>" . "$trail<";
            } else {
                ">$raw<";
            }
        }gse;

        # 3. Restore stashed HTML block comments back to exact positions
        s{___(\d+)___}{$comments[$1]}ge;

    ' < "$file" >> "$output_file"

    ((count++))
done

echo "\n🎉 Conversion complete! Processed $count file(s) into $OUTPUT_DIR."