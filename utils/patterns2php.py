#!/usr/bin/env python3
# Title: Lumina Theme Pattern Converter
# Description: Converts HTML block layouts into production-ready WordPress PHP patterns with translation helpers, asset URI helpers, and block comment manifests.
# Parameter: -f or --force - Overwrite existing converted PHP pattern files.
# Parameter: [filter_keyword] - Convert only filenames containing a keyword such as hero.
# Parameter: [custom_folder] - Use a custom relative source directory such as parts.
# Usage:
#   npm run patterns:convert
#   npm run patterns:convert -- --force
#   npm run patterns:convert -- hero
#   npm run patterns:convert -- parts header -f

"""Convert HTML block layouts into WordPress PHP pattern files."""

from __future__ import annotations

import re
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
THEME_ROOT = SCRIPT_DIR.parent
DEFAULT_SOURCE_DIR = THEME_ROOT / "patterns" / "html"
OUTPUT_DIR = THEME_ROOT / "patterns" / "converted"

BLOCK_MAP = {
    "button": "core/buttons",
    "buttons": "core/buttons",
    "banner": "core/group",
    "columns": "core/columns",
    "cover": "core/cover",
    "details": "core/details",
    "faq": "core/details",
    "features": "core/columns",
    "gallery": "core/gallery",
    "heading": "core/columns",
    "image": "core/image",
    "intro": "core/columns",
    "media-text": "core/media-text",
    "page": "core/post-content",
    "pricing": "core/columns",
    "query": "core/query",
    "recent-posts": "core/columns",
    "social-icons": "core/social-links",
    "site-title": "core/site-title",
    "sub-tables": "core/columns",
    "team": "core/columns",
    "text": "core/paragraph",
    "header": "core/template-part/header",
    "footer": "core/template-part/footer",
}
SORTED_BLOCK_KEYS = sorted(sorted(BLOCK_MAP, reverse=True), key=len, reverse=True)

HELP = """Usage: ./utils/patterns2php.py [-f|--force] [custom_folder] [filter_keyword]

Arguments may be combined in any order. Existing relative directories are treated as
the source folder; other non-option arguments are used as a filename filter.

Options:
  -f, --force  Overwrite existing converted PHP pattern files.
  -h, --help   Show this help message and exit.
"""


def parse_arguments(arguments: list[str]) -> tuple[Path, str, bool]:
    source_dir = DEFAULT_SOURCE_DIR
    filename_filter = ""
    force_overwrite = False

    for argument in arguments:
        if argument in ("-f", "--force"):
            force_overwrite = True
        elif argument in ("-h", "--help"):
            print(HELP, end="")
            raise SystemExit(0)
        else:
            candidate = Path(str(THEME_ROOT) + "/" + argument)
            if candidate.is_dir():
                source_dir = candidate
            else:
                filename_filter = argument

    return source_dir, filename_filter, force_overwrite


def unique(items: list[str]) -> list[str]:
    return list(dict.fromkeys(items))


def extract_categories(source: str) -> list[str]:
    match = re.search(
        r'<!--\s*wp:[^{]*\{.*?"metadata":\{.*?"categories":\[(.*?)\]',
        source,
        flags=re.DOTALL,
    )
    if not match:
        return []
    return [item.strip().strip('"') for item in match.group(1).split(",") if item.strip()]


def category_list(slug_base: str, relative_path: str, source: str) -> list[str]:
    aliases = {
        "columns": "column",
        "image": "media",
        "pricing": "services",
        "query": "posts",
        "lumina-nichewp": "lumina",
    }
    is_page = slug_base.startswith("page-")
    extracted = [] if is_page else extract_categories(source)
    categories = ["lumina", *(aliases.get(category, category) for category in extracted if category != "page")]

    if "button" in slug_base:
        categories.extend(("buttons", "call-to-action"))
    if "social" in slug_base:
        categories.append("buttons")
    has_columns = bool(re.search(r"<!--\s*wp:columns(?:\s|/|-->)", source))
    if "column" in slug_base and has_columns:
        categories.append("column")
    if not has_columns:
        categories = [category for category in categories if category != "column"]
    if any(keyword in slug_base for keyword in ("cover", "banner", "bokeh")):
        categories.append("banner")
    if "gallery" in slug_base:
        categories = [category for category in categories if category != "media"]
        categories.append("gallery")
    elif "image" in slug_base or ("media" in slug_base and "social-media" not in slug_base):
        categories.append("media")
    if any(
        keyword in slug_base
        for keyword in ("text", "faq", "testimonial", "copyright", "tagline", "bio")
    ):
        categories.append("text")
    if "team" in slug_base:
        categories.append("team")
    if "pricing" in slug_base:
        categories.append("services")
    if "query" in slug_base or "recent-posts" in slug_base:
        categories.append("posts")
    if "testimonial" in slug_base:
        categories.append("testimonials")
    if "contact" in slug_base:
        categories.append("contact")
    if "portfolio" in slug_base:
        categories.append("portfolio")
    if "about" in slug_base:
        categories.append("about")
    if "services" in slug_base:
        categories.append("services")
    if "header" in slug_base or "header" in relative_path:
        categories.append("header")
    if "footer" in slug_base or "footer" in relative_path:
        categories.append("footer")

    return unique(categories)


def detect_block_type(slug_base: str, relative_path: str, source: str = "") -> str:
    if slug_base.startswith("page-"):
        return "core/post-content"
    if "query" in slug_base:
        return "core/query"
    if re.match(r"\s*<!--\s*wp:cover(?:\s|/|-->)", source):
        return "core/cover"
    for key in SORTED_BLOCK_KEYS:
        if key in slug_base or key in relative_path:
            return BLOCK_MAP[key]
    return ""


def clean_block_comments(source: str) -> str:
    def clean_comment(match: re.Match[str]) -> str:
        comment = match.group(0)
        comment = re.sub(
            r'"(?:id|mediaID)":\s*\d+,\s*|,\s*"(?:id|mediaID)":\s*\d+|"(?:id|mediaID)":\s*\d+',
            "",
            comment,
        )
        return re.sub(
            r'"patternName":"[^"]+",\s*|,\s*"patternName":"[^"]+"|"patternName":"[^"]+"',
            "",
            comment,
        )

    return re.sub(r"<!--\s*wp:.*?-->", clean_comment, source, flags=re.DOTALL)


def replace_asset_uris(source: str) -> str:
    image_extensions = r"jpg|jpeg|png|gif|svg|webp"
    php_uri = '<?php echo esc_url( get_theme_file_uri( "assets/images/{path}" ) ); ?>'

    source = re.sub(r"\bwp-image-\d+\s*", "", source)

    for attribute in ("src", "href"):
        source = re.sub(
            rf'{attribute}="(?:[^"]*?assets/images/)?([^"]+\.({image_extensions}))"',
            lambda match: f'{attribute}="{php_uri.format(path=match.group(1))}"',
            source,
        )

    source = re.sub(
        rf'"url":"(?:[^"]*?assets/images/)?([^"]+\.({image_extensions}))"',
        lambda match: f'"url":"{php_uri.format(path=match.group(1))}"',
        source,
    )
    return re.sub(
        rf'url\((?P<quote>&quot;|"|)?'
        rf'(?:[^"()\s]*?assets/images/)?'
        rf'(?P<path>[^"()\s]+\.({image_extensions}))'
        rf'(?(quote)(?P=quote))\)',
        lambda match: f'url("{php_uri.format(path=match.group("path"))}")',
        source,
    )


def add_translations(source: str) -> str:
    comments: list[str] = []

    def stash_comment(match: re.Match[str]) -> str:
        comments.append(match.group(0))
        return f"___{len(comments) - 1}___"

    source = re.sub(r"<!--.*?-->", stash_comment, source, flags=re.DOTALL)

    def translate_text(match: re.Match[str]) -> str:
        raw = match.group(1)
        if raw.startswith("<?php"):
            return f">{raw}<"
        leading = raw[: len(raw) - len(raw.lstrip())]
        trailing = raw[len(raw.rstrip()) :]
        text = raw.strip().replace('"', r'\"')
        return f'>{leading}<?php esc_html_e("{text}", "lumina"); ?>{trailing}<'

    source = re.sub(
        r">([^<>]*?[a-zA-Z][^<>]*?)<",
        translate_text,
        source,
        flags=re.DOTALL,
    )
    return re.sub(r"___(\d+)___", lambda match: comments[int(match.group(1))], source)


def transform(source: str) -> str:
    return add_translations(replace_asset_uris(clean_block_comments(source)))


def build_title(slug_base: str) -> str:
    clean_spaces = slug_base.replace("-", " ").replace("_", " ")
    return re.sub(
        r"\b(\w)", lambda match: match.group(1).upper(), clean_spaces, flags=re.UNICODE
    )


def convert_file(source_file: Path) -> str:
    raw_slug_base = source_file.stem
    slug_base = re.sub(r"^\d+[-_.\s]*", "", raw_slug_base)
    relative_path = source_file.relative_to(THEME_ROOT).as_posix()
    clean_slug_base = re.sub(r"[^a-zA-Z0-9_-]", "-", slug_base)
    slug = f"lumina/{clean_slug_base}"
    source = source_file.read_text(encoding="utf-8")
    categories = ", ".join(category_list(slug_base, relative_path, source))
    block_type = detect_block_type(slug_base, relative_path, source)
    title = build_title(slug_base)

    manifest = [
        "<?php",
        "/**",
        f" * Title: {title}",
        f" * Description: {title}",
        f" * Slug: {slug}",
        f" * Categories: {categories}",
    ]
    if block_type:
        manifest.append(f" * Block Types: {block_type}")
    manifest.extend((" */", "?>", ""))
    return "\n".join(manifest) + transform(source)


def main(arguments: list[str]) -> int:
    source_dir, filename_filter, force_overwrite = parse_arguments(arguments)
    if not source_dir.is_dir():
        print(f"❌ Error: Source folder '{source_dir}' does not exist.")
        return 1

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    action = f"🔍 Sweeping '{source_dir}' for string: '{filename_filter}'" if filename_filter else f"🚀 Sweeping all HTML layouts in '{source_dir}'..."
    print(action)

    count = 0
    for source_file in sorted(source_dir.rglob("*.html")):
        if any(part.startswith(".") for part in source_file.relative_to(source_dir).parts):
            continue
        raw_slug_base = source_file.stem
        slug_base = re.sub(r"^\d+[-_.\s]*", "", raw_slug_base)
        filename = source_file.name

        if any(marker in raw_slug_base for marker in ("-SAVE-", "-not-used", "TEST")):
            print(f"⏭️  Skipping draft/test file: {filename}")
            continue
        if filename_filter and filename_filter not in raw_slug_base and filename_filter not in slug_base:
            continue

        output_file = OUTPUT_DIR / f"{raw_slug_base}.php"
        if output_file.exists() and not force_overwrite:
            print(f"⚠️  Skipping: {raw_slug_base}.php (Already exists. Use --force or -f to overwrite)")
            continue

        slug = f"lumina/{re.sub(r'[^a-zA-Z0-9_-]', '-', slug_base)}"
        title = build_title(slug_base)
        print(
            f"✅ Converting: {filename} -> patterns/converted/{raw_slug_base}.php "
            f"(Title: '{title}', Slug: '{slug}')"
        )
        output_file.write_text(convert_file(source_file), encoding="utf-8")
        count += 1

    print(f"\n🎉 Conversion complete! Processed {count} file(s) into {OUTPUT_DIR}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
