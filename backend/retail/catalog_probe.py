"""One anonymous Shopify development query. Report counts only, with no persistence."""
import argparse
import json
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

ENDPOINT = "https://catalog.shopify.com/api/ucp/mcp"
PROFILE = "https://shopify.dev/ucp/agent-profiles/examples/2026-08-25/valid-with-capabilities.json"


def query(text):
    arguments = {
        "meta": {"ucp-agent": {"profile": PROFILE}},
        "catalog": {
            "query": text,
            "context": {"address_country": "IN", "currency": "INR", "language": "en"},
            "filters": {"ships_to": {"country": "IN"}},
            "pagination": {"limit": 5},
        },
    }
    return {"jsonrpc": "2.0", "id": 1, "method": "tools/call",
            "params": {"name": "search_catalog", "arguments": arguments}}


def matching(products, domain):
    def matches(variant):
        link = urlsplit(variant.get("url", ""))
        return (link.scheme == "https" and link.hostname in {domain, "www." + domain}
                and variant.get("price", {}).get("currency") == "INR")

    return sum(any(matches(v) for v in p.get("variants", [])) for p in products)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query")
    parser.add_argument("domain", help="Expected seller hostname without www")
    args = parser.parse_args()
    request = Request(ENDPOINT, data=json.dumps(query(args.query)).encode(),
                      headers={"Content-Type": "application/json",
                               "Accept": "application/json, text/event-stream"})
    with urlopen(request, timeout=30) as response:
        data = json.load(response)
    products = data.get("result", {}).get("structuredContent", {}).get("products")
    if not isinstance(products, list):
        raise SystemExit("No catalogue response. Check the test profile and rate limits.")
    print(matching(products, args.domain.lower()), "of", len(products),
          "products have a variant on the requested domain priced in INR")
