import json
import os
import urllib.request

OUT_DIR = os.path.join(os.path.dirname(__file__), "raw")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "BlueArchiveGiftCalc/1.0 (local dev script)"
}

URLS = {
    "wiki_affection.json": "https://bluearchive.wiki/w/api.php?action=parse&page=Affection&prop=text&format=json",
    "schale_jp_students.json": "https://schaledb.com/data/jp/students.json",
    "schale_en_students.json": "https://schaledb.com/data/en/students.json",
    "schale_jp_items.json": "https://schaledb.com/data/jp/items.json",
    "schale_en_items.json": "https://schaledb.com/data/en/items.json",
    "wikiru_gifts.html": "https://bluearchive.wikiru.jp/?%E8%B4%88%E3%82%8A%E7%89%A9",
}

for filename, url in URLS.items():
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = resp.read()
        out_path = os.path.join(OUT_DIR, filename)
        with open(out_path, "wb") as f:
            f.write(data)
        print(f"OK: {filename} ({len(data)} bytes)")
    except Exception as e:
        print(f"ERR: {filename} -> {e}")
