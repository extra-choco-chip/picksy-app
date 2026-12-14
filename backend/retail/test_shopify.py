import io
import unittest

from shopify import convert

HEADER = ("Handle,Title,Status,Published,Variant Price,Option1 Name,Option1 Value,"
          "Variant Inventory Qty,Variant Inventory Tracker,Variant Inventory Policy\n")


def fixture(count):
    return HEADER + "".join(
        f"style-{i},Style {i},active,TRUE,799.00,Size,M,3,shopify,deny\n"
        f"style-{i},,,,799,,L,0,shopify,deny\n"
        for i in range(count)
    )


def parse(data, single=True):
    return convert(io.StringIO(data), "Test", "shop.example", "2026-01-01", single)


class ImportTest(unittest.TestCase):
    def test_scale(self):
        items = parse(fixture(500))
        self.assertEqual(len(items), 500)
        self.assertTrue(all(x["sizes"] == ["M"] and x["price"] == 799 for x in items))
        self.assertEqual(items[-1]["url"], "https://shop.example/products/style-499")

    def test_unknown_and_sold_out(self):
        self.assertIsNone(parse(fixture(1), False)[0]["sizes"])
        self.assertIsNone(parse(fixture(1).replace("deny", "continue"))[0]["sizes"])
        self.assertEqual(parse(fixture(1).replace(",3,", ",0,"))[0]["sizes"], [])

    def test_visibility(self):
        for old, new in [("active", "draft"), ("TRUE", "false")]:
            self.assertEqual(len(parse(fixture(2).replace(old, new, 1))), 1)

    def test_current_columns(self):
        data = fixture(1).replace("Handle", "URL handle").replace("Published", "Published on online store")
        data = data.replace("Variant Price", "Price").replace("Variant Inventory Qty", "Inventory quantity")
        self.assertEqual(parse(data)[0]["sku"], "style-0")

    def test_invalid_variants(self):
        for old, new in [("799.00", "789"), ("799.00", "799.99"), ("799.00", ""),
                         ("style-0", "../other"), ("799", "NaN"), ("Title", "Handle")]:
            with self.subTest(new=new), self.assertRaises(ValueError):
                parse(fixture(1).replace(old, new))
