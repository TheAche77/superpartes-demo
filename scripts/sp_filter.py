#!/usr/bin/env python3
"""Filtro qualità prima di ogni pubblicazione (Superpartes demo).
- notizie: scarta voci senza URL http(s) o senza data/ora; de-duplica per link e per titolo normalizzato.
- sintesi: scarta i punti che contengono numeri assenti dai titoli citati; impone il disclaimer.
- registra gli scarti in data/rejects.json (solo dati pubblici)."""
import json, os, re, datetime as dt

DISCLAIMER = "Sintesi automatica di notizie pubbliche — non costituisce consulenza finanziaria."
NUM = re.compile(r"\d+(?:[.,]\d+)*")

def _norm_title(t):
    return re.sub(r"[^a-z0-9àèéìòù]+", " ", t.lower()).strip()

def _nums(text):
    out = set()
    for n in NUM.findall(text or ""):
        out.add(n); out.add(n.replace(",", ".")); out.add(n.replace(".", ","))
        out.add(re.sub(r"[.,]", "", n))
    return out

def filter_items(items, rejects):
    seen_l, seen_t, ok = set(), set(), []
    for i in items:
        why = None
        if not str(i.get("link", "")).startswith(("http://", "https://")): why = "senza URL fonte"
        elif not i.get("time"): why = "senza data/ora"
        elif not i.get("src"): why = "senza nome fonte"
        elif i["link"] in seen_l or _norm_title(i["t"]) in seen_t: why = "duplicato"
        if why:
            rejects.append({"tipo": "notizia", "motivo": why, "t": i.get("t"), "src": i.get("src")}); continue
        seen_l.add(i["link"]); seen_t.add(_norm_title(i["t"])); ok.append(i)
    return ok

def filter_summary(summary, rejects):
    if not summary: return summary
    good = []
    for p in summary.get("punti", []):
        src_text = " ".join(f.get("t", "") for f in p.get("fonti", []))
        allowed = _nums(src_text)
        bad = [n for n in NUM.findall(p.get("testo", "")) if n not in allowed and n.replace(",", ".") not in allowed]
        if not p.get("fonti"):
            rejects.append({"tipo": "sintesi", "motivo": "punto senza fonte", "testo": p.get("testo")}); continue
        if bad:
            rejects.append({"tipo": "sintesi", "motivo": "numeri non presenti nei titoli citati: " + ", ".join(bad), "testo": p.get("testo")}); continue
        good.append(p)
    summary = dict(summary, punti=good, disclaimer=DISCLAIMER, filtro="sp_filter v1: fonti, date, duplicati, numeri verificati")
    return summary if len(good) >= 3 else None

def write_rejects(data_dir, rejects):
    path = os.path.join(data_dir, "rejects.json")
    json.dump({"generated": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
               "n": len(rejects), "scarti": rejects[:200]}, open(path, "w"), ensure_ascii=False, indent=1)
