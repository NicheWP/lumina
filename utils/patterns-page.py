#!/usr/bin/env python3
# Title: Master Test Pattern Generator
# Description: Combines active PHP block-pattern calls into patterns/99-page-all-patterns-TEST.php for rapid visual auditing in the Site Editor.
# Parameter: [subfolder] - Optional pattern subfolder to restrict generation, such as 01-heroes.
# Usage:
#   npm run patterns:test-page
#   npm run patterns:test-page -- 01-banners

import re
import sys
from pathlib import Path


SCRIPT_DIR = Path(__file__).resolve().parent
THEME_ROOT = SCRIPT_DIR.parent
OUTPUT_FILE = THEME_ROOT / "patterns/99-page-all-patterns-TEST.php"


def main() -> int:
    search_dir = THEME_ROOT / "patterns"
    single_dir_mode = False

    if len(sys.argv) > 1:
        single_dir_mode = True
        requested = sys.argv[1]
        patterns_candidate = THEME_ROOT / "patterns" / requested
        root_candidate = THEME_ROOT / requested
        direct_candidate = Path(requested)
        if patterns_candidate.is_dir():
            search_dir = patterns_candidate
        elif root_candidate.is_dir():
            search_dir = root_candidate
        elif direct_candidate.is_dir():
            search_dir = direct_candidate
        else:
            print(f"❌ Error: Directory '{requested}' not found.")
            return 1

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    output = """<?php
/**
 * Title: Page All Patterns TEST
 * Description: Page to test all Lumina theme Block Patterns
 * Slug: lumina/page-all-patterns-test
 * Categories: lumina
 * Block Types: core/page
 */
?>
"""

    directories = (
        [search_dir]
        if single_dir_mode
        else sorted(
            path
            for path in search_dir.iterdir()
            if path.is_dir() and not path.name.startswith(".")
        )
    )
    first_dir = True

    for directory in sorted(directories):
        dirname = directory.name

        if single_dir_mode:
            if "SAVE" in dirname:
                continue
        elif any(
            (
                "SAVE" in dirname,
                dirname == "07-query-loops",
                dirname == "09-hidden",
                dirname == "10-pages",
                dirname == "converted",
                dirname == "html",
            )
        ):
            continue

        files = sorted(
            path
            for path in directory.glob("*.php")
            if path.is_file() and not path.name.startswith(".")
        )
        has_patterns = False

        for pattern_file in files:
            filename = pattern_file.name
            if any(
                excluded in filename
                for excluded in ("-SAVE-", "-not-used", "TEST", "page-all-patterns")
            ):
                continue

            try:
                lines = pattern_file.read_text().splitlines()
            except (OSError, UnicodeError):
                continue

            slugs = []
            for line in lines:
                if re.search("Slug:", line, flags=re.IGNORECASE):
                    slugs.append(
                        re.sub(
                            r".*Slug:[ \t]*",
                            "",
                            line,
                            flags=re.IGNORECASE,
                        ).strip()
                    )
            slug = " ".join(slugs)

            if slug:
                if not has_patterns:
                    if not first_dir:
                        output += "\n"
                    first_dir = False
                    has_patterns = True
                output += f'<!-- wp:pattern {{"slug":"{slug}"}} /-->\n'

    OUTPUT_FILE.write_text(output)
    print(f"🎉 Created {OUTPUT_FILE.relative_to(THEME_ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
