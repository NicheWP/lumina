# Lumina Theme Architecture: Utilities & Build Scripts Catalog

| Script Name | Language | Description & Usage | File Location |
| :--- | :--- | :--- | :--- |
| **`crop-images.py`** | `Python` | **Image Cropper, Rescaler & EXIF Embedder**<br>Recursively crops and resizes source images, embeds EXIF metadata, preserves macOS extended attributes, and exports WebP files.<br><br>**Options & Parameters:**<br>• CROP=center|top|bottom|none - Positional crop anchor strategy (default: center).<br>• TARGET_W=1600 TARGET_H=900 - Custom dimensions; only valid with SOURCE_DIR pointing to one leaf image folder.<br>• LOGO_W=256 - Maximum output width for assets in logo directories, with proportional height.<br>• QUALITY=85 - WebP compression quality percentage.<br>• SOURCE_DIR=path - Input directory containing source images.<br>• OUTPUT_DIR=path - Destination directory for processed images.<br><br>**Usage:**<br>```bash
npm run images:crop
npm run images:crop -- (pass no arguments; configure behavior with environment variables)
CROP=none SOURCE_DIR="./zz_unused/raw-photos" npm run images:crop
``` | `utils/crop-images.py` |
| **`dir-tree.py`** | `Python` | **Directory Tree Visualizer**<br>Generates a clean ASCII visual directory tree for a theme folder while ignoring hidden system files and dotfiles.<br><br>**Options & Parameters:**<br>• [target_dir] - Optional relative directory path to inspect (defaults to the theme root).<br><br>**Usage:**<br>```bash
npm run dir-tree
npm run dir-tree -- assets/images
``` | `utils/dir-tree.py` |
| **`docs-parts.py`** | `Python` | **Template Parts Documentation Generator**<br>Parses theme.json templateParts metadata and scans the parts directory to generate docs/theme/parts.html and docs/theme/parts.md.<br><br>**Options & Parameters:**<br>• No arguments required; run directly or through npm.<br><br>**Usage:**<br>```bash
python3 ./utils/docs-parts.py
npm run docs:parts
``` | `utils/docs-parts.py` |
| **`docs-patterns.py`** | `Python` | **Block Patterns Catalog Generator**<br>Parses DocBlock metadata across PHP pattern files and generates docs/theme/patterns.html and docs/theme/patterns.md.<br><br>**Options & Parameters:**<br>• No arguments required; run directly or through npm.<br><br>**Usage:**<br>```bash
./utils/docs-patterns.py
npm run docs:patterns
``` | `utils/docs-patterns.py` |
| **`docs-scripts.py`** | `Python` | **Build & Maintenance Scripts Catalog Generator**<br>Reads documentation headers from CLI utility scripts and generates docs/theme/scripts.html and docs/theme/scripts.md.<br><br>**Options & Parameters:**<br>• No arguments required; run directly or through npm.<br><br>**Usage:**<br>```bash
python3 ./utils/docs-scripts.py
npm run docs:scripts
``` | `utils/docs-scripts.py` |
| **`docs-templates.py`** | `Python` | **Page Templates Catalog Generator**<br>Scans the templates directory and cross-references theme.json customTemplates metadata to generate docs/theme/templates.html and docs/theme/templates.md.<br><br>**Options & Parameters:**<br>• No arguments required; run directly or through npm.<br><br>**Usage:**<br>```bash
python3 ./utils/docs-templates.py
npm run docs:templates
``` | `utils/docs-templates.py` |
| **`docs-theme.py`** | `Python` | **Theme Design Tokens Reference Generator**<br>Generates HTML and Markdown references for selected JSON sections in theme.json, color variations, and documentation references.<br><br>**Options & Parameters:**<br>• Edit JSON_SECTIONS in this script to include additional JSON paths.<br><br>**Usage:**<br>```bash
python3 ./utils/docs-theme.py
npm run docs:theme
``` | `utils/docs-theme.py` |
| **`docs-variables.py`** | `Python` | **Custom CSS Variables Specification Generator**<br>Scans theme.json, style variations, documentation references, SCSS, PHP, and JavaScript to generate the custom-property reference in docs/theme/variables.html and docs/theme/variables.md.<br><br>**Options & Parameters:**<br>• No arguments required; run directly or through npm.<br><br>**Usage:**<br>```bash
python3 ./utils/docs-variables.py
npm run docs:variables
``` | `utils/docs-variables.py` |
| **`patterns-page.py`** | `Python` | **Master Test Pattern Generator**<br>Combines active PHP block-pattern calls into patterns/99-page-all-patterns-TEST.php for rapid visual auditing in the Site Editor.<br><br>**Options & Parameters:**<br>• [subfolder] - Optional pattern subfolder to restrict generation, such as 01-heroes.<br><br>**Usage:**<br>```bash
npm run patterns:test-page
npm run patterns:test-page -- 01-banners
``` | `utils/patterns-page.py` |
| **`patterns2php.py`** | `Python` | **Lumina Theme Pattern Converter**<br>Converts HTML block layouts into production-ready WordPress PHP patterns with translation helpers, asset URI helpers, and block comment manifests.<br><br>**Options & Parameters:**<br>• -f or --force - Overwrite existing converted PHP pattern files.<br>• [filter_keyword] - Convert only filenames containing a keyword such as hero.<br>• [custom_folder] - Use a custom relative source directory such as parts.<br><br>**Usage:**<br>```bash
npm run patterns:convert
npm run patterns:convert -- --force
npm run patterns:convert -- hero
npm run patterns:convert -- parts header -f
``` | `utils/patterns2php.py` |
