#!/usr/bin/env python3
# Title: Build & Maintenance Scripts Catalog Generator
# Description: Reads documentation headers from CLI utility scripts and generates docs/theme/scripts.html and docs/theme/scripts.md.
# Parameter: No arguments required; run directly or through npm.
# Usage:
#   python3 ./utils/docs-scripts.py
#   npm run docs:scripts

import html
import os
import re
from pathlib import Path

THEME_ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = THEME_ROOT / "docs" / "theme"
DOCS_DIR.mkdir(parents=True, exist_ok=True)
theme_root = str(THEME_ROOT)
md_file = str(DOCS_DIR / "scripts.md")
html_file = str(DOCS_DIR / "scripts.html")

utils_dir = os.path.join(theme_root, "utils")

def parse_script_header(path):
    fields = {
        "title": "",
        "description": [],
        "params": [],
        "usage": [],
    }
    active_field = None

    with open(path, encoding="utf-8") as source:
        for line_number, raw_line in enumerate(source):
            if line_number > 80:
                break

            line = raw_line.rstrip("\n")
            if line.startswith("#!"):
                continue
            if line.startswith("#"):
                comment = line[1:]
            elif line.startswith("//"):
                comment = line[2:]
            else:
                break

            if comment.startswith(" "):
                comment = comment[1:]

            marker = re.match(
                r"^(Title|Description|Parameter|Usage):\s*(.*)$",
                comment,
            )
            if marker:
                field, value = marker.groups()
                key = {
                    "Title": "title",
                    "Description": "description",
                    "Parameter": "params",
                    "Usage": "usage",
                }[field]

                active_field = key
                if key == "params":
                    fields[key].append(value.strip())
                elif key == "title":
                    fields[key] = value.strip()
                elif key == "description":
                    fields[key].append(value.strip())
                elif value.strip():
                    fields[key].append(value.strip())
                continue

            if active_field in ("description", "usage"):
                fields[active_field].append(comment.strip())

            if not comment.strip():
                active_field = None

    fields["description"] = " ".join(fields["description"]).strip()
    fields["usage"] = "\n".join(fields["usage"]).strip()

    missing = [
        key for key in ("title", "description")
        if not fields[key]
    ]
    if not fields["usage"]:
        missing.append("usage")
    if missing:
        raise ValueError(
            f"{os.path.basename(path)} is missing documentation: "
            + ", ".join(missing)
        )

    return fields

script_records = []

if os.path.exists(utils_dir):
    for filename in sorted(os.listdir(utils_dir)):
        fpath = os.path.join(utils_dir, filename)
        if not os.path.isfile(fpath) or filename.startswith('.'):
            continue

        ext = os.path.splitext(filename)[1].lower()
        if ext not in ('.sh', '.py', '.js', '.zsh'):
            continue

        rel_path = f"utils/{filename}"
        stype = "Shell" if ext in ('.sh', '.zsh') else ("Python" if ext == '.py' else "JavaScript")

        header = parse_script_header(fpath)

        script_records.append({
            "name": filename,
            "title": header["title"],
            "path": rel_path,
            "type": stype,
            "description": header["description"],
            "params": header["params"],
            "usage": header["usage"],
        })

# Write scripts.md
with open(md_file, 'w', encoding='utf-8') as f:
    f.write("# Lumina Theme Architecture: Utilities & Build Scripts Catalog\n\n")
    f.write("| Script Name | Language | Description & Usage | File Location |\n")
    f.write("| :--- | :--- | :--- | :--- |\n")
    for s in script_records:
        param_str = "<br>".join([f"• {p}" for p in s['params']]) if s['params'] else ""
        desc_md = f"**{s['title']}**<br>{s['description']}"
        if param_str:
            desc_md += f"<br><br>**Options & Parameters:**<br>{param_str}"
        desc_md += f"<br><br>**Usage:**<br>```bash\n{s['usage']}\n```"
        f.write(f"| **`{s['name']}`** | `{s['type']}` | {desc_md} | `{s['path']}` |\n")

# Write scripts.html
html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Lumina Theme Utilities & Build Scripts Catalog</title>
	<style>
		:root {{
			--bg: #0f172a;
			--card: #1e293b;
			--border: #334155;
			--text: #f8fafc;
			--text-sub: #94a3b8;
			--accent: #38bdf8;
			--font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
		}}
		body {{ background: var(--bg); color: var(--text); font-family: var(--font); padding: 2rem; margin: 0; }}
		.container {{ max-width: 1400px; margin: 0 auto; }}
		header {{ margin-bottom: 2rem; border-bottom: 1px solid var(--border); padding-bottom: 1rem; }}
		header h1 {{ margin: 0 0 0.5rem 0; font-size: 2rem; }}
		header a {{ color: var(--accent); text-decoration: none; font-size: 0.9rem; }}
		table {{ width: 100%; border-collapse: collapse; background: var(--card); border-radius: 8px; overflow: hidden; table-layout: fixed; }}
		th, td {{ padding: 1.25rem; text-align: left; border-bottom: 1px solid var(--border); vertical-align: top; word-wrap: break-word; }}
		th {{ background: #0f172a; color: var(--accent); font-weight: 600; text-transform: uppercase; font-size: 0.85rem; letter-spacing: 0.05em; }}
		th:nth-child(1) {{ width: 20%; }}
		th:nth-child(2) {{ width: 10%; }}
		th:nth-child(3) {{ width: 52%; }}
		th:nth-child(4) {{ width: 18%; }}
		tr:last-child td {{ border-bottom: none; }}
		code {{ background: #0f172a; color: var(--accent); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.85rem; display: inline-block; word-break: break-all; }}
		pre {{ background: #0f172a; color: #cbd5e1; padding: 0.85rem; border-radius: 6px; font-size: 0.825rem; line-height: 1.45; overflow-x: auto; border: 1px solid var(--border); white-space: pre-wrap; margin: 0.75rem 0 0 0; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }}
		.badge {{ display: inline-block; padding: 0.25rem 0.55rem; border-radius: 4px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }}
		.badge-shell {{ background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }}
		.badge-python {{ background: rgba(251, 191, 36, 0.15); color: #fbbf24; border: 1px solid rgba(251, 191, 36, 0.3); }}
		.badge-javascript {{ background: rgba(244, 63, 94, 0.15); color: #fb7185; border: 1px solid rgba(244, 63, 94, 0.3); }}
		.script-title {{ font-size: 1.05rem; font-weight: 600; color: #f8fafc; margin-bottom: 0.35rem; }}
		.desc-text {{ color: var(--text-sub); font-size: 0.9rem; line-height: 1.55; }}
		.params-header {{ font-size: 0.8rem; font-weight: 700; text-transform: uppercase; color: #94a3b8; margin-top: 0.85rem; margin-bottom: 0.35rem; letter-spacing: 0.03em; }}
		.params-list {{ list-style: none; padding-left: 0; margin: 0; color: #cbd5e1; font-size: 0.85rem; line-height: 1.6; }}
		.params-list li {{ margin-bottom: 0.2rem; position: relative; padding-left: 1rem; }}
		.params-list li::before {{ content: "•"; position: absolute; left: 0; color: var(--accent); }}
	</style>
</head>
<body>
	<div class="container">
		<header>
			<h1>Lumina Theme Utilities & Build Scripts Catalog</h1>
			<a href="../index.html">&larr; Back to Documentation Portal</a>
		</header>
		<table>
			<thead>
				<tr>
					<th>Script Name</th>
					<th>Language</th>
					<th>Description, Parameters &amp; Usage</th>
					<th>File Location</th>
				</tr>
			</thead>
			<tbody>
"""

for s in script_records:
    tclass = f"badge-{s['type'].lower()}"
    
    params_html = ""
    if s['params']:
        items = "".join([f"<li>{html.escape(p)}</li>" for p in s['params']])
        params_html = f'<div class="params-header">Options &amp; Parameters:</div><ul class="params-list">{items}</ul>'

    usage_html = (
        '<div class="params-header">Usage Examples:</div>'
        f'<pre>{html.escape(s["usage"])}</pre>'
    )

    html_content += f"""				<tr>
					<td><strong><code>{html.escape(s['name'])}</code></strong></td>
					<td><span class="badge {tclass}">{s['type']}</span></td>
					<td>
						<div class="script-title">{html.escape(s['title'])}</div>
						<div class="desc-text">{html.escape(s['description'])}</div>
						{params_html}
						{usage_html}
					</td>
					<td><code>{html.escape(s['path'])}</code></td>
				</tr>
"""

html_content += """			</tbody>
		</table>
	</div>
</body>
</html>
"""

with open(html_file, 'w', encoding='utf-8') as f:
    f.write(html_content)

print(f"🎉 Successfully generated {md_file} and {html_file}")
