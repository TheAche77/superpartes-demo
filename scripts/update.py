#!/usr/bin/env python3
"""Aggiorna data/news.json, data/fx.json e (ogni 2 ore) data/summary.json.
Solo fonti pubbliche (RSS ufficiali, BCE). Nessuna chiave nel repository:
la sintesi è scritta automaticamente a partire dai soli titoli."""
import json, os, re, sys, time, html, urllib.request, email.utils, datetime as dt
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sp_filter
import markets

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
UA = {"User-Agent": "SuperpartesDemoBot/1.0 (+https://theache77.github.io/superpartes-demo/)"}

FEEDS = [
    # (categoria, fonte, url)
    ("mercati", "Il Sole 24 Ore · Finanza", "https://www.ilsole24ore.com/rss/finanza.xml"),
    ("mercati", "ANSA · Economia", "https://www.ansa.it/sito/notizie/economia/economia_rss.xml"),
    ("mercati", "Wall Street Italia", "https://www.wallstreetitalia.com/feed/"),
    ("economia", "Il Sole 24 Ore · Economia", "https://www.ilsole24ore.com/rss/economia.xml"),
    ("global", "BBC · Business", "https://feeds.bbci.co.uk/news/business/rss.xml"),
    ("global", "CNBC · Top News", "https://www.cnbc.com/id/10001147/device/rss/rss.html"),
    ("lusso", "Il Sole 24 Ore · Moda", "https://www.ilsole24ore.com/rss/moda.xml"),
    ("immobiliare", "Il Sole 24 Ore · Casa", "https://www.ilsole24ore.com/rss/casa.xml"),
    ("firenze", "ANSA · Toscana", "https://www.ansa.it/toscana/notizie/toscana_rss.xml"),
    ("firenze", "FirenzeToday", "https://www.firenzetoday.it/rss"),
    ("firenze", "La Nazione · Firenze", "https://www.lanazione.it/firenze/rss"),
    ("istituzioni", "BCE · Comunicati", "https://www.ecb.europa.eu/rss/press.html"),
]
PER_FEED = 8
# Cronaca nera esclusa dal flusso: non pertinente per il pubblico del sito.
EXCLUDE = re.compile(r"\b(mort[oaie]|uccis|omicid|incidente|arrest|rapin|furt|accoltell|aggress|violenz|spaccio|droga|cadavere|suicid|stupr|incendio|investit|feriti?|schianto|tragedia|lutto|killed|dead|murder)", re.I)

def get(url, timeout=20):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

def clean(s):
    s = html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()
    return re.sub(r"\s+", " ", s)

def parse_date(s):
    if not s: return None
    try:
        d = email.utils.parsedate_to_datetime(s)
    except Exception:
        try: d = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
        except Exception: return None
    if d.tzinfo is None: d = d.replace(tzinfo=dt.timezone.utc)
    return d.astimezone(dt.timezone.utc)

def fetch_feed(cat, src, url):
    root = ET.fromstring(get(url))
    out = []
    items = root.iter("item")
    for it in items:
        title = clean(it.findtext("title"))
        link = (it.findtext("link") or "").strip()
        d = parse_date(it.findtext("pubDate") or it.findtext("{http://purl.org/dc/elements/1.1/}date"))
        if not title or not link.startswith("http"): continue
        if cat == "firenze" and EXCLUDE.search(title): continue
        desc = clean(re.sub(r"<[^>]+>", " ", it.findtext("description") or ""))
        if desc.lower().startswith(title.lower()[:40]) or len(desc) < 25: desc = ""
        if len(desc) > 170: desc = desc[:167].rsplit(" ", 1)[0] + "…"
        out.append({"t": title, "src": src, "cat": cat, "link": link, "d": desc,
                    "time": d.isoformat().replace("+00:00", "Z") if d else None})
        if len(out) >= PER_FEED: break
    return out

def news():
    items, status = [], []
    for cat, src, url in FEEDS:
        try:
            got = fetch_feed(cat, src, url)
            items += got; status.append({"src": src, "url": url, "ok": True, "n": len(got)})
        except Exception as e:
            status.append({"src": src, "url": url, "ok": False, "err": type(e).__name__})
        time.sleep(0.5)
    seen, uniq = set(), []
    for i in items:
        k = i["link"]
        if k in seen: continue
        seen.add(k); uniq.append(i)
    uniq.sort(key=lambda i: i["time"] or "", reverse=True)
    return uniq, status

def fx():
    x = get("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml")
    root = ET.fromstring(x)
    ns = "{http://www.ecb.int/vocabulary/2002-08-01/eurofxref}"
    day = None; rates = {}
    for c in root.iter(ns + "Cube"):
        if c.get("time"): day = c.get("time")
        if c.get("currency"): rates[c.get("currency")] = float(c.get("rate"))
    keep = ["USD", "GBP", "CHF", "JPY", "CNY", "HKD", "SGD", "AUD", "CAD", "INR", "BRL"]
    return {"date": day, "rates": {k: rates[k] for k in keep if k in rates},
            "source": "BCE – tassi di cambio di riferimento dell'euro",
            "source_url": "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.it.html"}

PROMPT = """Sei un redattore economico. Riporta solo ciò che è scritto nei titoli: non aggiungere tendenze, verbi o valutazioni che il titolo non contiene. Ti do un elenco numerato di titoli di notizie pubbliche (fonte e ora).
Scrivi in italiano una "Sintesi del giorno" per famiglie e imprenditori con patrimoni importanti interessati a Firenze e all'Italia.
Regole tassative:
- Usa SOLO informazioni presenti nei titoli. Non aggiungere numeri, nomi o fatti che non ci sono.
- 5 punti, ciascuno di massimo 30 parole, ciascuno cita tra parentesi quadre i numeri dei titoli usati, es. [3, 7].
- Nessun consiglio di investimento, nessuna previsione, nessun giudizio su titoli o strumenti finanziari.
- Copri temi diversi: mercati/economia, immobiliare o lusso, Firenze/Toscana, contesto internazionale.
Rispondi SOLO con JSON valido: {"punti":[{"testo":"...","fonti":[n,...]}, ...]}
TITOLI:
"""

def llm(prompt):
    # Se è presente la chiave nella variabile d'ambiente locale si usa il servizio con chiave;
    # in GitHub Actions si usa il servizio senza chiave. Solo titoli pubblici vengono inviati.
    # B-005: endpoint e modello arrivano solo da variabili d'ambiente / configurazione del workflow,
    # nessun URL di servizio scritto nel codice. La chiave è letta solo da GROQ_API_KEY (secrets di GitHub).
    key = os.environ.get("GROQ_API_KEY", "").strip()
    url = os.environ.get("LLM_API_URL", "").strip()
    model = os.environ.get("LLM_MODEL", "").strip()
    if not (key and url):
        # senza chiave (o senza endpoint principale): servizio di riserva senza chiave
        key = ""
        url = os.environ.get("LLM_FALLBACK_URL", "").strip()
        model = os.environ.get("LLM_FALLBACK_MODEL", "").strip() or "openai"
    label = "Sintesi automatica"
    if not url:
        raise RuntimeError("endpoint della sintesi non configurato (variabili LLM_API_URL / LLM_FALLBACK_URL)")
    headers = {"Content-Type": "application/json", "User-Agent": UA["User-Agent"]}
    if key: headers["Authorization"] = "Bearer " + key
    body = json.dumps({"model": model, "temperature": 0.2, "max_tokens": 2500,
                       "messages": [{"role": "user", "content": prompt}]}).encode()
    req = urllib.request.Request(url, data=body, headers=headers)
    with urllib.request.urlopen(req, timeout=90) as r:
        raw = r.read().decode("utf-8", "replace")
    try:
        txt = json.loads(raw)["choices"][0]["message"]["content"]
    except Exception:
        print("risposta modello non valida:", (raw[:300].replace(key, "***") if key else raw[:300]), file=sys.stderr)
        raise
    return txt, label

def summary(items, force=False):
    path = os.path.join(DATA, "summary.json")
    old = None
    if os.path.exists(path):
        old = json.load(open(path))
        age = time.time() - dt.datetime.fromisoformat(old["generated"].replace("Z", "+00:00")).timestamp()
        if age < 2 * 3600 - 300 and not force:
            return old
    pool = items[:40]
    lines = [f"{n+1}. {i['t']} ({i['src']}, {i['time'] or 's.d.'})" for n, i in enumerate(pool)]
    try:
        txt, label = llm(PROMPT + "\n".join(lines))
        m = re.search(r"\{.*\}", txt, re.S)
        if not m:
            print("testo modello senza JSON:", txt[:300], file=sys.stderr)
        data = json.loads(m.group(0))
        punti = []
        for p in data.get("punti", [])[:6]:
            refs = [int(n) for n in p.get("fonti", []) if str(n).isdigit() and 1 <= int(n) <= len(pool)]
            if not refs or not p.get("testo"): continue  # punto senza fonte verificabile: scartato
            punti.append({"testo": re.sub(r"\s*\[[\d,\s]+\]\s*", " ", clean(p["testo"])).strip(),
                          "fonti": [{"src": pool[n-1]["src"], "t": pool[n-1]["t"], "link": pool[n-1]["link"]} for n in refs]})
        if len(punti) < 3: raise ValueError("sintesi troppo corta")
        return {"generated": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
                "model": label, "punti": punti, "n_titoli": len(pool)}
    except Exception as e:
        print("sintesi non aggiornata:", type(e).__name__, str(e)[:200], file=sys.stderr)
        return old

def main():
    os.makedirs(DATA, exist_ok=True)
    items, status = news()
    rejects = []
    items = sp_filter.filter_items(items, rejects)
    now = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    if len(items) >= 10:
        json.dump({"updated": now, "items": items, "feeds": status}, open(os.path.join(DATA, "news.json"), "w"), ensure_ascii=False)
    try:
        json.dump(fx(), open(os.path.join(DATA, "fx.json"), "w"), ensure_ascii=False)
    except Exception as e:
        print("fx non aggiornato:", e, file=sys.stderr)
    s = summary(items, force=("--force-summary" in sys.argv or os.environ.get("FORCE_SUMMARY") == "true"))
    fresh = s is not None and s.get("filtro") is None
    if fresh:
        s = sp_filter.filter_summary(s, rejects)
    if s: json.dump(s, open(os.path.join(DATA, "summary.json"), "w"), ensure_ascii=False)
    try:
        w = json.loads(get("https://api.open-meteo.com/v1/forecast?latitude=43.7696&longitude=11.2558&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Europe%2FRome&forecast_days=1"))
        json.dump({"updated": now, "source": "Open-Meteo (open-meteo.com), dati CC BY 4.0", "current": w.get("current"), "daily": w.get("daily")},
                  open(os.path.join(DATA, "weather.json"), "w"), ensure_ascii=False)
    except Exception as e:
        print("meteo non aggiornato:", e, file=sys.stderr)
    try:
        print("mercati:", markets.update(os.path.join(DATA, "markets.json")))
    except Exception as e:
        print("mercati non aggiornati:", e, file=sys.stderr)
    sp_filter.write_rejects(DATA, rejects)
    print(f"ok {now} items={len(items)} feeds_ok={sum(1 for s in status if s['ok'])}/{len(status)}")

if __name__ == "__main__":
    main()
