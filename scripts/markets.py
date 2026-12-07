"""Indici di mercato (dati ritardati) da Yahoo Finance chart API pubblica, senza chiave.
Stooq (richiesto in origine) risponde con una verifica anti-bot JavaScript: non viene aggirata.
Nessun valore inventato: se una serie non risponde si tiene l'ultimo valore valido con il suo orario."""
import json, os, time, urllib.request, datetime as dt
UA = {"User-Agent": "Mozilla/5.0 (superpartes-demo/1.0; +https://github.com/TheAche77/superpartes-demo)"}
SYMS = [("^GSPC","S&P 500"),("^DJI","Dow Jones"),("^IXIC","Nasdaq Composite"),("FTSEMIB.MI","FTSE MIB"),("^GDAXI","DAX"),
        ("^FCHI","CAC 40"),("^FTSE","FTSE 100"),("^STOXX50E","Euro Stoxx 50"),("^N225","Nikkei 225"),("^HSI","Hang Seng"),
        ("GC=F","Oro (future)"),("BZ=F","Brent (future)"),("BTC-USD","Bitcoin")]
def fetch(sym):
    u = "https://query1.finance.yahoo.com/v8/finance/chart/" + urllib.request.quote(sym) + "?range=1mo&interval=1d"
    d = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20).read())["chart"]["result"][0]
    m = d["meta"]; raw = d["indicators"]["quote"][0]["close"]; ts = d["timestamp"]
    closes = [c for c in raw if c is not None]
    price = m.get("regularMarketPrice")
    if price is None or len(closes) < 2: raise ValueError("serie incompleta")
    # barra di oggi = ultima; chiusura precedente = barra immediatamente prima (se manca: variazione non disponibile)
    i = len(raw) - 1
    if raw[i] is None or abs(raw[i] - price) / price > 0.02: prev = raw[i]  # ultima barra = sessione chiusa precedente
    else: prev = raw[i - 1] if i >= 1 else None
    if prev is None:
        return {"value": round(price, 2), "prev_close": None, "change": None, "change_pct": None, "currency": m.get("currency"),
                "market_time": dt.datetime.fromtimestamp(m["regularMarketTime"], dt.timezone.utc).isoformat().replace("+00:00","Z"),
                "spark": [round(c, 2) for c in closes[-20:]], "source_url": "https://finance.yahoo.com/quote/" + urllib.request.quote(sym)}
    return {"value": round(price, 2), "prev_close": round(prev, 2), "change": round(price - prev, 2),
            "change_pct": round((price - prev) / prev * 100, 2), "currency": m.get("currency"),
            "market_time": dt.datetime.fromtimestamp(m["regularMarketTime"], dt.timezone.utc).isoformat().replace("+00:00","Z"),
            "spark": [round(c, 2) for c in closes[-20:]],
            "source_url": "https://finance.yahoo.com/quote/" + urllib.request.quote(sym)}
def update(path):
    old = {}
    try: old = {x["symbol"]: x for x in json.load(open(path)).get("items", [])}
    except Exception: pass
    now = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds").replace("+00:00","Z")
    items, errs = [], []
    for sym, name in SYMS:
        try:
            x = fetch(sym); x.update({"symbol": sym, "name": name, "fetched": now, "stale": False}); items.append(x)
        except Exception as e:
            errs.append(f"{sym}: {type(e).__name__}")
            if sym in old: o = dict(old[sym]); o["stale"] = True; items.append(o)
        time.sleep(0.4)
    if items:
        json.dump({"updated": now, "source": "Yahoo Finance (dati ritardati)", "source_url": "https://finance.yahoo.com/markets/",
                   "note": "Stooq non utilizzabile: verifica anti-bot", "items": items, "errors": errs}, open(path, "w"), ensure_ascii=False)
    return len(items), errs
if __name__ == "__main__":
    print(update(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "markets.json")))
