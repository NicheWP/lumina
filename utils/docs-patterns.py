#!/usr/bin/env python3
# Title: Block Patterns Catalog Generator
# Description: Parses DocBlock metadata across PHP pattern files and generates docs/theme/patterns.html and docs/theme/patterns.md.
# Parameter: No arguments required; run directly or through npm.
# Usage:
#   ./utils/docs-patterns.py
#   npm run docs:patterns

import re
from pathlib import Path


SCRIPT_DIR = Path(__file__).resolve().parent
THEME_ROOT = SCRIPT_DIR.parent
DOCS_DIR = THEME_ROOT / "docs" / "theme"
MD_FILE = DOCS_DIR / "patterns.md"
HTML_FILE = DOCS_DIR / "patterns.html"


def field(content: str, name: str) -> str:
    match = re.search(
        rf"^[ \t]*\*[ \t]*{name}:[ \t]*(.+?)\r?$",
        content,
        flags=re.MULTILINE | re.IGNORECASE,
    )
    return match.group(1).strip() if match else ""


def main() -> None:
    DOCS_DIR.mkdir(parents=True, exist_ok=True)
    patterns_dir = THEME_ROOT / "patterns"
    pattern_files = sorted(
        path
        for path in patterns_dir.glob("**/*.php")
        if not any(part.startswith(".") for part in path.relative_to(patterns_dir).parts)
        and "converted" not in path.relative_to(patterns_dir).parts
        and not re.search(r"-(?:SAVE|TEST)(?:[-.]|$)", path.name)
    )

    if not pattern_files:
        print(f"⚠️  No pattern files found in {THEME_ROOT}/patterns")
        return

    rows = []
    for pattern_file in pattern_files:
        try:
            content = pattern_file.read_text()
        except (OSError, UnicodeError):
            continue

        row = {
            "title": field(content, "Title"),
            "slug": field(content, "Slug"),
            "cats": field(content, "Categories"),
            "desc": field(content, "Description"),
        }
        if row["title"] and row["slug"]:
            rows.append(row)

    markdown = [
        "# Lumina Theme Architecture: Block Patterns Catalog\n",
        "| Title | Slug | Categories | Description |",
        "| :--- | :--- | :--- | :--- |",
    ]
    markdown.extend(
        f'| **{row["title"]}** | `{row["slug"]}` | `{row["cats"]}` | {row["desc"]} |'
        for row in rows
    )
    MD_FILE.write_text("\n".join(markdown) + "\n")

    html = """<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Lumina Block Patterns & Template Parts Catalog</title>
	<style>
		:root {
			--bg: #0f172a;
			--card: #1e293b;
			--border: #334155;
			--text: #f8fafc;
			--text-sub: #94a3b8;
			--accent: #38bdf8;
			--font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
		}
		body { background: var(--bg); color: var(--text); font-family: var(--font); padding: 2rem; margin: 0; }
		.container { max-width: 1200px; margin: 0 auto; }
		header { margin-bottom: 2rem; border-bottom: 1px solid var(--border); padding-bottom: 1rem; }
		header h1 { margin: 0 0 0.5rem 0; font-size: 2rem; }
		header a { color: var(--accent); text-decoration: none; font-size: 0.9rem; }
		table { width: 100%; border-collapse: collapse; background: var(--card); border-radius: 8px; overflow: hidden; }
		th, td { padding: 1rem; text-align: left; border-bottom: 1px solid var(--border); }
		th { background: #0f172a; color: var(--accent); font-weight: 600; text-transform: uppercase; font-size: 0.85rem; }
		tr:last-child td { border-bottom: none; }
		code { background: #0f172a; color: var(--accent); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.875rem; }
		.desc { color: var(--text-sub); font-size: 0.9rem; }
	</style>
</head>
<body>
	<div class="container">
		<header>
			<h1>Lumina Block Patterns Catalog</h1>
			<a href="../index.html">&larr; Back to Documentation Portal</a>
		</header>
		<table>
			<thead>
				<tr>
					<th>Title</th>
					<th>Slug</th>
					<th>Categories</th>
					<th>Description</th>
				</tr>
			</thead>
			<tbody>
"""
    for row in rows:
        html += "\t\t\t\t<tr>\n"
        html += f'\t\t\t\t\t<td><strong>{row["title"]}</strong></td>\n'
        html += f'\t\t\t\t\t<td><code>{row["slug"]}</code></td>\n'
        html += f'\t\t\t\t\t<td><code>{row["cats"]}</code></td>\n'
        html += f'\t\t\t\t\t<td class="desc">{row["desc"]}</td>\n'
        html += "\t\t\t\t</tr>\n"
    html += """			</tbody>
		</table>
	</div>
</body>
</html>
"""
    HTML_FILE.write_text(html)

    print(f"🎉 Generated both {MD_FILE.relative_to(THEME_ROOT)} and {HTML_FILE.relative_to(THEME_ROOT)}")


if __name__ == "__main__":
    main()
