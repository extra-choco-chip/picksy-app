"""Convert a merchant's INR Shopify product CSV into a private review file."""
import argparse
import csv
import datetime as dt
import json
import re
from decimal import Decimal, InvalidOperation
from pathlib import Path

REGISTRY = Path(__file__).resolve().parents[2] / "frontend" / "merchants.json"
ALIASES = {
    "handle": "url handle", "published": "published on online store",
    "variant price": "price", "variant inventory qty": "inventory quantity",
    "variant inventory tracker": "inventory tracker",
    "variant inventory policy": "continue selling when out of stock",
}


def convert(stream, store, host, day, single_location=False):
    if not re.fullmatch(r"(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}", host):
        raise ValueError("Expected a bare merchant hostname")
    if dt.date.fromisoformat(day).isoformat() != day or dt.date.fromisoformat(day) > dt.date.today():
        raise ValueError("Expected an export date through today")
    reader = csv.DictReader(stream, strict=True)
    headers = [key.strip().lower() for key in reader.fieldnames or []]
    reader.fieldnames = [ALIASES.get(key, key) for key in headers]
    required = {"url handle", "title", "price", "published on online store", "status"}
    if len(set(reader.fieldnames)) != len(headers) or required.difference(reader.fieldnames):
        raise ValueError("Missing or duplicate Shopify columns")
    groups = {}
    for row in reader:
        if None in row or None in row.values():
            raise ValueError(f"Malformed CSV at line {reader.line_num}")
        handle = row["url handle"].strip()
        if not re.fullmatch("[a-z0-9-]+", handle):
            raise ValueError(f"Invalid handle at line {reader.line_num}")
        groups.setdefault(handle, []).append({k: v.strip() for k, v in row.items()})

    result = []
    for handle, rows in groups.items():
        def unique(key):
            values = {r[key] for r in rows if r.get(key)}
            if len(values) > 1:
                raise ValueError(f"Conflicting {key} for {handle}")
            return next(iter(values), "")

        if unique("status").lower() != "active" or unique("published on online store").lower() != "true":
            continue
        name = unique("title")
        if not name or len(name) > 150:
            raise ValueError(f"Invalid title for {handle}")
        options = [f"option{i}" for i in range(1, 4)]
        size_key = next((k+" value" for k in options if unique(k+" name").lower() == "size"), None)
        prices, available = set(), set()
        known = single_location and bool(size_key)
        for row in rows:
            if not row["price"]:
                if any(row.get(k+" value") for k in options) or row.get("sku") or row.get("variant sku"):
                    raise ValueError(f"Missing variant price for {handle}")
                continue
            try:
                price = Decimal(row["price"])
            except InvalidOperation as exc:
                raise ValueError(f"Invalid price for {handle}") from exc
            if not price.is_finite() or not 0 < price <= 9007199254740991 or price != price.to_integral_value():
                raise ValueError(f"Expected positive whole rupees for {handle}")
            prices.add(int(price))
            size = row.get(size_key, "")
            qty = row.get("inventory quantity", "")
            if (not re.fullmatch(r"[A-Za-z0-9 -]{1,16}", size)
                    or row.get("inventory tracker", "").lower() != "shopify"
                    or row.get("continue selling when out of stock", "").lower() not in ("deny", "false")
                    or not re.fullmatch("-?[0-9]+", qty)):
                known = False
            elif int(qty) > 0:
                available.add(size)
        if len(prices) != 1:
            raise ValueError(f"{handle} needs one shared price across variants")
        result.append(dict(store=store, sku=handle, name=name, price=prices.pop(),
                           url=f"https://{host}/products/{handle}", reviewed=day,
                           source="feed", sizes=sorted(available) if known else None))
    if not result:
        raise ValueError("No active, published products")
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    parser.add_argument("--store", required=True)
    parser.add_argument("--date", required=True)
    parser.add_argument("--currency", required=True, choices=["INR"])
    parser.add_argument("--single-location", action="store_true")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    host = json.loads(REGISTRY.read_text(encoding="utf8")).get(args.store)
    if not host:
        parser.error("Merchant missing from frontend/merchants.json")
    with args.csv.open(encoding="utf-8-sig", newline="") as stream:
        products = convert(stream, args.store, host, args.date, args.single_location)
    print(len(products), "products,", sum(p["sizes"] is None for p in products), "with unknown stock")
    if args.output:
        with args.output.open("x", encoding="utf8") as out:
            json.dump(products, out, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
