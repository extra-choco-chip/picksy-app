"""Run against the built standalone demo. See docs/release-review.md."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


def shopping(browser, url, width, blocked):
    page = browser.new_page(viewport={"width": width, "height": 844})
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    if blocked:
        page.add_init_script("Storage.prototype.setItem=()=>{throw Error('blocked')}")
    page.goto(url)

    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def check_width():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    check_width()
    camera = button("Image search")
    camera.click()
    expect(page.get_by_role("dialog", name="Image search")).to_be_visible()
    page.keyboard.press("Escape")
    expect(camera).to_be_focused()

    query = "burgundy fitted top under ₹1,200"
    search = page.get_by_label("Search styles")
    search.fill(query)
    search.press("Enter")
    page.locator(".card").first.click()
    button("XS").click()
    expect(button("XS")).to_have_attribute("aria-pressed", "true")
    expect(page.locator(".offer a").first).to_be_visible()
    check_width()
    button("Set target price").click()
    target = page.get_by_label("Notify below")
    target.fill("0")
    expect(button("Save alert")).to_be_disabled()
    target.fill("800")
    button("Save alert").click()
    expect(button("₹800")).to_be_visible()
    if blocked:
        expect(page.get_by_text("Browser storage is unavailable", exact=False)).to_be_visible()
    page.go_back()
    expect(search).to_have_value(query)
    page.go_forward()
    expect(button("₹800")).to_be_visible()
    button("Back to Search").click()
    expect(search).to_have_value(query)
    if not blocked:
        page.reload()
    page.locator("nav").get_by_text("Saved").click()
    button("Alerts").click()
    expect(page.get_by_text("XS · Below ₹800", exact=False)).to_be_visible()
    check_width()
    button("Remove").click()
    expect(button("Remove")).to_have_count(0)
    assert not errors, errors
    page.close()
    print(f"Passed at {width}px with writes blocked = {blocked}")


def wishlist(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 844})
    page.set_default_timeout(4000)
    external = []
    page.on("request", lambda r: external.append(r.url) if not r.url.startswith(url) else None)

    def show():
        page.goto(url)
        page.locator("nav").get_by_text("Saved").click()
        page.get_by_role("button", name="Wishlist").click()

    show()
    for name, price in [("Dress", "900"), ("Shirt", "1200")]:
        page.get_by_label("Product link").fill(f"https://{name}.example/item")
        page.get_by_label("Item name").fill(name)
        page.get_by_label("Price (₹)").fill(price)
        page.get_by_label("Size", exact=True).fill("M")
        page.get_by_label("Notes").fill("Try this")
        page.get_by_text("Save link", exact=True).click()
    show()
    cards = page.locator(".wishGrid article")
    expect(cards).to_have_count(2)
    page.get_by_text("Lowest price first").click()
    expect(cards.first).to_contain_text("Dress")
    cards.first.get_by_text("Edit").click()
    page.get_by_label("Price (₹)").fill("1500")
    page.get_by_text("Save changes").click()
    expect(cards.first).to_contain_text("Shirt")
    cards.first.get_by_text("Remove link").click()
    expect(cards).to_have_count(1)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not external, external
    page.close()
    print(f"Wishlist passed at {width}px")


def screenshot_import(browser, url, width):
    page = browser.new_page(viewport={"width": 800, "height": 440})
    price = '₹1,299' if width == 360 else 'INR 1,299'
    page.set_content(f'<body style="font:40px/2 Arial;padding:25px">ZARA<br>Black Midi Dress<br>{price}<br>Size: S M L</body>')
    image = page.screenshot()
    page.set_viewport_size({"width": width, "height": 820})
    requests = []
    page.on("request", lambda r: requests.append((r.url, r.method)))
    page.goto(url)
    page.locator("nav").get_by_text("Saved").click()
    page.get_by_role("button", name="Wishlist").click()
    page.get_by_label("Import screenshot").set_input_files(
        {"name": "sample.png", "mimeType": "image/png", "buffer": image}
    )
    expect(page.get_by_label("Item name")).to_have_value("Black Midi Dress", timeout=30000)
    expect(page.get_by_label("Brand or store")).to_have_value("ZARA")
    if page.get_by_text("Use ₹1299", exact=True).count():
        expect(page.get_by_label("Price (₹)")).to_have_value("")
        page.get_by_text("Use ₹1299", exact=True).click()
    expect(page.get_by_label("Price (₹)")).to_have_value("1299")
    expect(page.locator(".wishGrid article")).to_have_count(0)
    page.get_by_role("button", name="M", exact=True).click()
    page.get_by_label("Price (₹)").fill("1199")
    page.get_by_text("Save item", exact=True).click()
    page.reload()
    page.locator("nav").get_by_text("Saved").click()
    page.get_by_role("button", name="Wishlist").click()
    card = page.locator(".wishGrid article")
    expect(card).to_contain_text("₹1,199")
    expect(card).to_contain_text("Size M")
    assert not card.locator("a").count()
    assert all(path.startswith(url) and method == "GET" for path, method in requests)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.close()
    print(f"Screenshot passed at {width}px")


if __name__ == "__main__":
    dist = Path(__file__).resolve().parents[1] / "dist"
    assert (dist / "index.html").exists(), "Run npm run build first"
    handler = partial(SimpleHTTPRequestHandler, directory=str(dist))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        for width in (360, 1280):
            screenshot_import(browser, f"http://127.0.0.1:{server.server_port}/", width)
            wishlist(browser, f"http://127.0.0.1:{server.server_port}/", width)
            for blocked in (False, True):
                shopping(browser, f"http://127.0.0.1:{server.server_port}/", width, blocked)
        browser.close()
        server.shutdown()
