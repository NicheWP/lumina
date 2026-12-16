import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "utils"))
import patterns2php


class PatternMetadataTests(unittest.TestCase):
    def test_normalizes_categories_and_adds_semantic_categories(self):
        source = '<!-- wp:columns {"metadata":{"categories":["lumina","columns","pricing"]}} -->'
        self.assertEqual(
            patterns2php.category_list("columns-pricing-tables", "", source),
            ["lumina", "column", "services"],
        )
        self.assertEqual(
            patterns2php.category_list("image-gallery-card", "", ""),
            ["lumina", "gallery"],
        )
        self.assertEqual(
            patterns2php.category_list("query-loop-2-columns", "", ""),
            ["lumina", "posts"],
        )

    def test_cover_and_query_contexts_override_filename_heuristics(self):
        cover = '<!-- wp:cover {"metadata":{"categories":["lumina","column","media"]}} -->'
        self.assertEqual(
            patterns2php.category_list("columns-image-contact-glass", "", cover),
            ["lumina", "media", "contact"],
        )
        self.assertEqual(
            patterns2php.detect_block_type("columns-image-contact-glass", "", cover),
            "core/cover",
        )
        self.assertEqual(
            patterns2php.detect_block_type("query-loop-2-columns", "", ""),
            "core/query",
        )

    def test_page_starter_type_takes_precedence_over_a_cover(self):
        cover = '<!-- wp:cover {"metadata":{"categories":["lumina","column"]}} -->'
        self.assertEqual(
            patterns2php.category_list("page-services", "", cover),
            ["lumina", "services"],
        )
        self.assertEqual(
            patterns2php.detect_block_type("page-services", "", cover),
            "core/post-content",
        )


if __name__ == "__main__":
    unittest.main()
