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
    os.makedirs(os.path.dirname(f"{ROOT}/img/{c['slug']}-800.webp"), exist_ok=True)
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

FONTS=f"{A}/fonts"; os.makedirs(FONTS, exist_ok=True)
# OFL: Cormorant Garamond, Source Sans 3 (latin). Browser-like UA: gstatic may otherwise return a different file.
_fua=dict(UA); _fua["User-Agent"]="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
def getfont(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=_fua), timeout=60).read()
FONT_FILES={
    "cormorant-garamond-600-normal-latin.woff2":"https://fonts.gstatic.com/s/cormorantgaramond/v21/co3bmX5slCNuHLi8bLeY9MK7whWMhyjYqXtKky2F7g.woff2",
    "cormorant-garamond-500-italic-latin.woff2":"https://fonts.gstatic.com/s/cormorantgaramond/v21/co3smX5slCNuHLi8bLeY9MK7whWMhyjYrGFEsdtdc62E6zd5wDD-iNM8A_6pUKz9.woff2",
    "source-sans-3-400-normal-latin.woff2":"https://fonts.gstatic.com/s/sourcesans3/v20/nwpStKy2OAdR1K-IwhWudF-R3w8aZejf5Hc.woff2",
    "bodoni-moda-normal-400-700-latin.woff2":"https://fonts.gstatic.com/s/bodonimoda/v28/aFTQ7PxzY382XsXX63LUYJSKSKg.woff2",
    "lato-normal-400-latin.woff2":"https://fonts.gstatic.com/s/lato/v25/S6uyw4BMUTPHjx4wXg.woff2",
    "lato-normal-700-latin.woff2":"https://fonts.gstatic.com/s/lato/v25/S6u9w4BMUTPHh6UVSwiPGQ.woff2",
    "lato-italic-400-latin.woff2":"https://fonts.gstatic.com/s/lato/v25/S6u8w4BMUTPHjxsAXC-q.woff2",
}
for name,url in FONT_FILES.items():
    dest=f"{FONTS}/{name}"
    if not os.path.exists(dest):
        open(dest,"wb").write(getfont(url))
og = f"{A}/og-superpartes.jpg"
if not os.path.exists(og):
    im = Image.open(f"{ROOT}/img/ponte-vecchio-tramonto-1600.webp").convert("RGB")
    W, H = 1200, 630; r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    im.crop((l, t, l + W, t + H)).save(og, "JPEG", quality=82, optimize=True, progressive=True)
print("assets ok")
