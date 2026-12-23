import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class DocumentationSourceTests(unittest.TestCase):
    def test_reference_json_is_documented_without_becoming_a_style_variation(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            (root / "utils").mkdir()
            for name in ("docs-theme.py", "docs-variables.py"):
                shutil.copy(ROOT / "utils" / name, root / "utils" / name)

            def write_json(path, data):
                destination = root / path
                destination.parent.mkdir(parents=True, exist_ok=True)
                destination.write_text(json.dumps(data), encoding="utf-8")

            write_json("theme.json", {"settings": {"custom": {"shared": "base"}}})
            write_json("styles/colors/variation.json", {
                "title": "Selectable variation",
                "settings": {
                    "color": {"palette": [{"slug": "active", "color": "#111111"}]},
                    "custom": {"variationOnly": "active", "sharedWithReference": "variation"},
                },
            })
            write_json("src/json/colors/reference.json", {
                "title": "Reference palette",
                "settings": {
                    "color": {"palette": [{"slug": "reference", "color": "#222222"}]},
                    "custom": {"colorOnly": "color reference", "sharedWithReference": "reference"},
                },
            })
            write_json("src/json/global/reference.json", {
                "settings": {"custom": {"globalOnly": "global reference", "shared": "reference"}},
            })

            for name in ("docs-theme.py", "docs-variables.py"):
                result = subprocess.run(
                    [sys.executable, str(root / "utils" / name)],
                    capture_output=True, text=True, check=True,
                )
                self.assertNotIn("Warning reading JSON", result.stdout)

            for extension in ("md", "html"):
                theme = (root / "docs" / "theme" / f"theme.{extension}").read_text(encoding="utf-8")
                self.assertIn("Selectable variation", theme)
                self.assertIn("Reference palette", theme)
                self.assertIn("src/json/colors/reference.json", theme)
                self.assertIn("Documentation-only reference; not a theme style variation.", theme)
                self.assertIn("#222222", theme)

                variables = (root / "docs" / "theme" / f"variables.{extension}").read_text(encoding="utf-8")
                self.assertIn("src/json/colors/reference.json", variables)
                self.assertIn("src/json/global/reference.json", variables)
                self.assertIn("*(Documentation reference)* color reference (reference.json)", variables)
                self.assertIn("*(Documentation reference)* global reference (reference.json)", variables)
                self.assertIn("*(Style Variation)* variation (variation.json)", variables)

    def test_reference_files_are_outside_style_variations(self):
        for folder, name in (
            ("colors", "910-default-all.json"),
            ("global", "910-all-variables.json"),
        ):
            self.assertTrue((ROOT / "src" / "json" / folder / name).is_file())
            self.assertFalse(any((ROOT / "styles").rglob(name)))


if __name__ == "__main__":
    unittest.main()
