#!/usr/bin/env python3
import urllib.parse
"""Rigenera le immagini binarie (non versionabili via API testuale): foto Wikimedia Commons in WebP,
loghi Superpartes dal sito pubblico, font Oswald (OFL). Salta i file già presenti."""
import io, json, os, time, urllib.request
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {"User-Agent": "superpartes-demo/1.0 (+https://github.com/TheAche77/superpartes-demo)"}
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
cr = json.load(open(f"{ROOT}/img/credits.json"))
for c in cr:
    if os.path.exists(f"{ROOT}/img/{c['slug']}-800.webp"): continue
    q = "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url&iiurlwidth=1600&titles=" + urllib.parse.quote(c["title"])
    p = next(iter(json.loads(get(q))["query"]["pages"].values()))
    im = Image.open(io.BytesIO(get(p["imageinfo"][0]["thumburl"]))).convert("RGB")
    for w in (1600, 800):
        r = im.copy(); r.thumbnail((w, w * 2)); r.save(f"{ROOT}/img/{c['slug']}-{w}.webp", "WEBP", quality=72, method=6)
    time.sleep(1)
A = f"{ROOT}/assets"
logos = {"logo-superpartes-light": "2025/08/logo-superpartes-light.png", "superpartes-logo": "2025/08/superpartes-logo.png"}
for name, path in logos.items():
    if not os.path.exists(f"{A}/{name}.webp"):
        Image.open(io.BytesIO(get("https://www.superpartesmfo.com/wp-content/uploads/" + path))).save(f"{A}/{name}.webp", "WEBP", lossless=True)
if not os.path.exists(f"{A}/favicon.png"):
    im = Image.open(io.BytesIO(get("https://www.superpartesmfo.com/wp-content/uploads/2025/08/superpartes-logo-favicon.png"))); im.thumbnail((64, 64)); im.save(f"{A}/favicon.png")
if not os.path.exists(f"{A}/oswald-var.woff2"):
    open(f"{A}/oswald-var.woff2", "wb").write(get("https://fonts.gstatic.com/s/oswald/v57/TK3iWkUHHAIjg752GT8G.woff2"))
og = f"{A}/og-superpartes.jpg"
if not os.path.exists(og):
    im = Image.open(f"{ROOT}/img/ponte-vecchio-tramonto-1600.webp").convert("RGB")
    W, H = 1200, 630; r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    im.crop((l, t, l + W, t + H)).save(og, "JPEG", quality=82, optimize=True, progressive=True)
print("assets ok")
