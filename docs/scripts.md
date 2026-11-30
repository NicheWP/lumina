# Lumina Theme Architecture: Utilities & Build Scripts Catalog

| Script Name | Language | Description & Usage | File Location |
| :--- | :--- | :--- | :--- |
| **`crop-images.py`** | `Python` | **Image Cropper, Rescaler & EXIF Embedder**<br>Recursively crops and resizes source images, embeds EXIF metadata, preserves macOS extended attributes, and exports WebP files.<br><br>**Options & Parameters:**<br>• CROP=center|top|bottom|none - Positional crop anchor strategy (default: center).<br>• TARGET_W=1600 TARGET_H=900 - Output pixel dimensions and aspect ratio.<br>• QUALITY=85 - WebP compression quality percentage.<br>• SOURCE_DIR=path - Input directory containing source images.<br>• OUTPUT_DIR=path - Destination directory for processed images.<br><br>**Usage:**<br>```bash
python3 utils/crop-images.py
CROP=top TARGET_W=1200 TARGET_H=1600 SOURCE_DIR="./zz_unused/raw-headshots" python3 utils/crop-images.py
CROP=none SOURCE_DIR="./zz_unused/raw-photos" python3 utils/crop-images.py
``` | `utils/crop-images.py` |
| **`dir-tree.sh`** | `Shell` | **Directory Tree Visualizer**<br>Generates a clean ASCII visual directory tree for a theme folder while ignoring hidden system files and dotfiles.<br><br>**Options & Parameters:**<br>• [target_dir] - Optional relative directory path to inspect (defaults to the theme root).<br><br>**Usage:**<br>```bash
./utils/dir-tree.sh assets/images
./utils/dir-tree.sh patterns
``` | `utils/dir-tree.sh` |
| **`docs-parts.sh`** | `Shell` | **Template Parts Documentation Generator**<br>Parses theme.json templateParts metadata and scans the parts directory to generate docs/parts.html and docs/parts.md.<br><br>**Options & Parameters:**<br>• No arguments required; run directly or through npm.<br><br>**Usage:**<br>```bash
./utils/docs-parts.sh
npm run docs:parts
``` | `utils/docs-parts.sh` |
| **`docs-patterns.sh`** | `Shell` | **Block Patterns Catalog Generator**<br>Parses DocBlock metadata across PHP pattern files and generates docs/patterns.html and docs/patterns.md.<br><br>**Options & Parameters:**<br>• No arguments required; run directly or through npm.<br><br>**Usage:**<br>```bash
./utils/docs-patterns.sh
npm run docs:patterns
``` | `utils/docs-patterns.sh` |
| **`docs-scripts.sh`** | `Shell` | **Build & Maintenance Scripts Catalog Generator**<br>Reads documentation headers from CLI utility scripts and generates docs/scripts.html and docs/scripts.md.<br><br>**Options & Parameters:**<br>• No arguments required; run directly or through npm.<br><br>**Usage:**<br>```bash
./utils/docs-scripts.sh
npm run docs:scripts
``` | `utils/docs-scripts.sh` |
| **`docs-templates.sh`** | `Shell` | **Page Templates Catalog Generator**<br>Scans the templates directory and cross-references theme.json customTemplates metadata to generate docs/templates.html and docs/templates.md.<br><br>**Options & Parameters:**<br>• No arguments required; run directly or through npm.<br><br>**Usage:**<br>```bash
./utils/docs-templates.sh
npm run docs:templates
``` | `utils/docs-templates.sh` |
| **`docs-theme.sh`** | `Shell` | **Theme Design Tokens Reference Generator**<br>Generates HTML and Markdown references for selected JSON sections in theme.json and color style variations.<br><br>**Options & Parameters:**<br>• Edit JSON_SECTIONS in this script to include additional JSON paths.<br><br>**Usage:**<br>```bash
./utils/docs-theme.sh
npm run docs:theme
``` | `utils/docs-theme.sh` |
| **`docs-variables.sh`** | `Shell` | **Custom CSS Variables Specification Generator**<br>Scans theme.json, style variations, SCSS, PHP, and JavaScript to generate the custom-property reference in docs/variables.html and docs/variables.md.<br><br>**Options & Parameters:**<br>• No arguments required; run directly or through npm.<br><br>**Usage:**<br>```bash
./utils/docs-variables.sh
npm run docs:variables
``` | `utils/docs-variables.sh` |
| **`generate-test-pattern-page.sh`** | `Shell` | **Master Test Pattern Generator**<br>Combines active PHP block-pattern calls into patterns/99-page-all-patterns-TEST.php for rapid visual auditing in the Site Editor.<br><br>**Options & Parameters:**<br>• [subfolder] - Optional pattern subfolder to restrict generation, such as 01-heroes.<br><br>**Usage:**<br>```bash
./utils/generate-test-pattern-page.sh
./utils/generate-test-pattern-page.sh 01-heroes
``` | `utils/generate-test-pattern-page.sh` |
| **`patterns2php.sh`** | `Shell` | **Lumina Theme Pattern Converter**<br>Converts HTML block layouts into production-ready WordPress PHP patterns with translation helpers, asset URI helpers, and block comment manifests.<br><br>**Options & Parameters:**<br>• -f or --force - Overwrite existing converted PHP pattern files.<br>• [filter_keyword] - Convert only filenames containing a keyword such as hero.<br>• [custom_folder] - Use a custom relative source directory such as parts.<br><br>**Usage:**<br>```bash
./utils/patterns2php.sh
./utils/patterns2php.sh --force
./utils/patterns2php.sh hero
./utils/patterns2php.sh parts header -f
``` | `utils/patterns2php.sh` |
| **`theme-zip.sh`** | `Shell` | **Versioned WordPress Theme ZIP Builder**<br>Packages the theme runtime files into a version-named installable ZIP while excluding development and scratch files.<br><br>**Options & Parameters:**<br>• No arguments required; reads the Version header from style.css.<br><br>**Usage:**<br>```bash
npm run theme-zip
``` | `utils/theme-zip.sh` |
