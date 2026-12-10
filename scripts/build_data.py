import json
import os
import re
from bs4 import BeautifulSoup

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(BASE_DIR, "scripts", "raw")
DATA_DIR = os.path.join(BASE_DIR, "data")
os.makedirs(DATA_DIR, exist_ok=True)

with open(os.path.join(RAW_DIR, "wiki_affection.json"), encoding="utf-8") as f:
    wiki_html = json.load(f)["parse"]["text"]["*"]
with open(os.path.join(RAW_DIR, "schale_jp_students.json"), encoding="utf-8") as f:
    jp_students = json.load(f)
with open(os.path.join(RAW_DIR, "schale_en_students.json"), encoding="utf-8") as f:
    en_students = json.load(f)
with open(os.path.join(RAW_DIR, "schale_jp_items.json"), encoding="utf-8") as f:
    jp_items = json.load(f)
with open(os.path.join(RAW_DIR, "schale_en_items.json"), encoding="utf-8") as f:
    en_items = json.load(f)

soup = BeautifulSoup(wiki_html, "html.parser")

WIKI_TO_SCHALE_REPLACEMENTS = [
    ("Arisu", "Aris"),
    ("(Bunny Girl)", "(Bunny)"),
    ("(School Uniform)", "(School)"),
    ("(Battle)", "(Armed)"),
    ("(Sportswear)", "(Track)"),
    ("(Camping)", "(Camp)"),
    ("(Cheerleader)", "(Cheer Squad)"),
    ("(Pajama)", "(Pajamas)"),
    ("(Idol)", "(Pop Idol)"),
    ("(Riding)", "(Cycling)"),
    ("(Kid)", "(Small)"),
    ("Shiroko＊Terror", "Shiroko*Terror"),
]

en_name_to_sid = {st["Name"].lower(): sid for sid, st in en_students.items()}

def resolve_wiki_student(wiki_title):
    t = wiki_title.strip()
    if t.lower() in en_name_to_sid:
        return en_name_to_sid[t.lower()]
    norm = t
    for old, new in WIKI_TO_SCHALE_REPLACEMENTS:
        norm = norm.replace(old, new)
    return en_name_to_sid.get(norm.lower())

def kata_to_hira(text):
    res = []
    for ch in text:
        code = ord(ch)
        if 0x30A1 <= code <= 0x30F6:
            res.append(chr(code - 0x60))
        else:
            res.append(ch)
    return "".join(res)

# Parse Wiki table
rows = soup.find_all("table")[4].find_all("tr")[1:]
wiki_student_portraits = {}
wiki_gift_meta = {}
unresolved = set()

for r in rows:
    tds = r.find_all("td")
    if len(tds) < 4:
        continue
    img = tds[0].find("img")
    icon_url = ""
    icon_key = ""
    if img and img.get("src"):
        src = img["src"]
        icon_url = "https:" + src if src.startswith("//") else src
        m = re.search(r"/([^/]+?)\.png", icon_url)
        if m:
            icon_key = m.group(1).lower()

    name_a = tds[1].find("a")
    name_en = name_a.get_text(strip=True) if name_a else ""
    wiki_url = "https://bluearchive.wiki" + name_a["href"] if name_a and name_a.get("href") else ""

    gear_sids = []
    if r.get("data-gear") == "yes":
        for a in tds[1].find_all("a"):
            href = a.get("href", "")
            title = a.get("title", "")
            if href.startswith("/wiki/") and not href.startswith("/wiki/Affection/") and not href.startswith("/wiki/File:") and title:
                sid = resolve_wiki_student(title)
                if sid:
                    if sid not in gear_sids:
                        gear_sids.append(sid)
                else:
                    unresolved.add(title)

    wiki_fav = set()
    wiki_like = set()
    for col_idx, target_set in [(2, wiki_fav), (3, wiki_like)]:
        for a in tds[col_idx].find_all("a"):
            title = a.get("title")
            if not title:
                continue
            sid = resolve_wiki_student(title)
            simg = a.find("img")
            if sid:
                target_set.add(sid)
                if simg and simg.get("src") and sid not in wiki_student_portraits:
                    ssrc = simg["src"]
                    wiki_student_portraits[sid] = "https:" + ssrc if ssrc.startswith("//") else ssrc
            else:
                unresolved.add(title)

    if icon_key:
        wiki_gift_meta[icon_key] = {
            "iconUrl": icon_url,
            "wikiUrl": wiki_url,
            "nameEn": name_en,
            "gearStudents": gear_sids,
            "wikiFav": wiki_fav,
            "wikiLike": wiki_like,
        }

print(f"Unresolved wiki students: {len(unresolved)}", sorted(unresolved))

SCHOOL_NAMES = {
    "Abydos": "アビドス",
    "Gehenna": "ゲヘナ",
    "Trinity": "トリニティ",
    "Millennium": "ミレニアム",
    "Hyakkiyako": "百鬼夜行",
    "Shanhaijing": "山海経",
    "RedWinter": "レッドウィンター",
    "Valkyrie": "ヴァルキューレ",
    "Arius": "アリウス",
    "SRT": "SRT",
    "Highlander": "ハイランダー",
    "WildHunt": "ワイルドハント",
    "Odyssey": "オデッセイ海洋",
    "Sakugawa": "柵川中学",
    "Tokiwadai": "常盤台中学",
    "ETC": "その他・コラボ",
}

SCHOOL_NAMES_EN = {
    "Abydos": "Abydos",
    "Gehenna": "Gehenna",
    "Trinity": "Trinity",
    "Millennium": "Millennium",
    "Hyakkiyako": "Hyakkiyako",
    "Shanhaijing": "Shanhaijing",
    "RedWinter": "Red Winter",
    "Valkyrie": "Valkyrie",
    "Arius": "Arius",
    "SRT": "SRT",
    "Highlander": "Highlander",
    "WildHunt": "Wild Hunt",
    "Odyssey": "Odyssey",
    "Sakugawa": "Sakugawa",
    "Tokiwadai": "Tokiwadai",
    "ETC": "Other / Collab",
}

# Build students list
students_out = []
seen_schools = set()
for sid, st in sorted(jp_students.items(), key=lambda kv: (kv[1].get("Name", ""), int(kv[0]))):
    school = st.get("School", "ETC")
    seen_schools.add(school)
    en_name = en_students.get(sid, {}).get("Name", "")
    jp_name = st.get("Name", "")
    fam_ruby = st.get("FamilyNameRuby", "") or ""
    per_ruby = st.get("PersonalNameRuby", "") or ""
    ruby = " ".join(filter(None, [
        kata_to_hira(jp_name),
        kata_to_hira(fam_ruby),
        kata_to_hira(per_ruby),
        (st.get("FamilyName") or ""),
        en_name.lower(),
    ]))
    schale_icon = f"https://schaledb.com/images/student/icon/{sid}.webp"
    students_out.append({
        "id": sid,
        "name": jp_name,
        "nameEn": en_name,
        "ruby": ruby,
        "school": school,
        "star": st.get("StarGrade", 3),
        "icon": wiki_student_portraits.get(sid, schale_icon),
        "fallbackIcon": schale_icon,
    })

print("All schools found:", sorted(seen_schools))

# Also verify gear students from SchaleDB Gear field if present!
# Parse wikiru.jp gift display order (#c4808b3c) - ONLY for ordering, NOT for student preferences
wikiru_order_map = {}
wikiru_path = os.path.join(RAW_DIR, "wikiru_gifts.html")
if os.path.exists(wikiru_path):
    with open(wikiru_path, encoding="utf-8", errors="replace") as f:
        wikiru_html = f.read()
    wsoup = BeautifulSoup(wikiru_html, "html.parser")
    anchor = wsoup.find(id="c4808b3c")
    heading = anchor.find_parent(["h2", "h3", "h4"]) if anchor else None
    order_idx = 0
    if heading:
        cur = heading.find_next_sibling()
        while cur:
            if cur.name == "h2":
                break
            tables = [cur] if cur.name == "table" else cur.find_all("table")
            for t in tables:
                for tr in t.find_all("tr")[1:]:
                    tds = tr.find_all(["th", "td"])
                    if len(tds) >= 2:
                        nm = re.sub(r"\s+", " ", tds[1].get_text(" ", strip=True)).strip()
                        if nm and nm != "_____":
                            norm_nm = nm.replace("～", "〜")
                            if norm_nm not in wikiru_order_map:
                                order_idx += 1
                                wikiru_order_map[norm_nm] = order_idx
            cur = cur.find_next_sibling()
    # Universal bouquets order from wikiru page appearance
    univ_names = ["きらめきの花束", "初音ミクのフォトカード", "美しい花束", "さわやかな花束"]
    univ_pos = sorted([(wikiru_html.find(nm), nm) for nm in univ_names])
    for _, nm in univ_pos:
        order_idx += 1
        wikiru_order_map[nm] = order_idx
    print(f"Loaded wikiru display order for {len(wikiru_order_map)} gifts")

# Let's build gifts list from SchaleDB Favor items + Wiki metadata
favor_items = [v for v in jp_items.values() if v.get("Category") == "Favor"]
favor_items.sort(key=lambda g: g["Id"])

UNIVERSAL_IDS = {5996, 5997, 5998, 5999}
gifts_out = []
mismatch_count = 0

for g in favor_items:
    gid = g["Id"]
    icon_key = g.get("Icon", "").lower()
    wmeta = wiki_gift_meta.get(icon_key, {})
    is_ssr = (g.get("Rarity") == "SSR")
    rarity_num = 3 if is_ssr else 2
    is_universal = gid in UNIVERSAL_IDS

    if is_universal:
        # 5996/5997: +240 to all, 5998/5999: +60 to all
        base_exp = 240 if g.get("ExpValue", 20) == 60 else 60
    else:
        base_exp = 120 if is_ssr else 20

    gtags = set(g.get("Tags", []))
    prefs = {}

    if not is_universal:
        for sid, st in jp_students.items():
            ftags = set(st.get("FavorItemTags", []))
            utags = set(st.get("FavorItemUniqueTags", []))
            matches = len(ftags & gtags) + len(utags & gtags)
            if matches <= 0:
                continue
            if not is_ssr:
                # SR: 1 -> Liked (+40), 2 -> Favorite (+60), 3 -> Beloved (+80)
                tier = min(matches, 3)
                exp = 20 * (tier + 1)
            else:
                # SSR: 1 -> Favorite (+180), 2 or 3 -> Beloved (+240)
                if matches == 1:
                    tier = 1
                    exp = 180
                else:
                    tier = 3 if matches >= 3 else 2
                    exp = 240
            prefs[sid] = {"tier": tier, "exp": exp}

        # Cross-check against Wiki table for students present in Wiki
        if wmeta:
            w_fav = wmeta["wikiFav"]
            w_like = wmeta["wikiLike"]
            schale_fav = {sid for sid, p in prefs.items() if p["tier"] >= 2}
            schale_like = {sid for sid, p in prefs.items() if p["tier"] == 1}
            # Only compare for students who appear in wiki_student_portraits
            known = set(wiki_student_portraits.keys())
            diff_fav = (schale_fav & known) ^ w_fav
            diff_like = (schale_like & known) ^ w_like
            if diff_fav or diff_like:
                mismatch_count += 1
                print(f"DIFF on {gid} {g['Name']}: fav_diff={[(s, jp_students[s]['Name']) for s in diff_fav]} like_diff={[(s, jp_students[s]['Name']) for s in diff_like]}")

    jp_name = re.sub(r"\s+", " ", g.get("Name", "")).strip()
    en_item = en_items.get(str(gid), {})
    en_name = re.sub(r"\s+", " ", en_item.get("Name", "") or wmeta.get("nameEn", "")).strip()
    desc = re.sub(r"\s+", " ", g.get("Desc", "")).strip()
    desc_en = re.sub(r"\s+", " ", en_item.get("Desc", "")).strip()
    schale_icon = f"https://schaledb.com/images/item/icon/{icon_key}.webp"

    norm_jp = jp_name.replace("～", "〜")
    display_order = wikiru_order_map.get(norm_jp, 10000 + gid)

    gifts_out.append({
        "id": str(gid),
        "order": display_order,
        "name": jp_name,
        "nameEn": en_name,
        "desc": desc,
        "descEn": desc_en,
        "rarity": rarity_num,
        "isUniversal": is_universal,
        "baseExp": base_exp,
        "icon": wmeta.get("iconUrl") or schale_icon,
        "fallbackIcon": schale_icon,
        "wikiUrl": wmeta.get("wikiUrl", "https://bluearchive.wiki/wiki/Affection"),
        "gearStudents": wmeta.get("gearStudents", []),
        "prefs": prefs,
    })

gifts_out.sort(key=lambda x: (x["order"], int(x["id"])))

print(f"\nTotal students: {len(students_out)}")
print(f"Total gifts: {len(gifts_out)} (SR={sum(1 for g in gifts_out if g['rarity']==2)}, SSR={sum(1 for g in gifts_out if g['rarity']==3 and not g['isUniversal'])}, Universal={sum(1 for g in gifts_out if g['isUniversal'])})")
print(f"Total wiki vs SchaleDB diffs: {mismatch_count}")

# Ensure all seen schools have a display label
schools_out = {code: SCHOOL_NAMES.get(code, code) for code in sorted(seen_schools)}
schools_en_out = {code: SCHOOL_NAMES_EN.get(code, code) for code in sorted(seen_schools)}

payload = {
    "source": "bluearchive.wiki/wiki/Affection + SchaleDB",
    "schools": schools_out,
    "schoolsEn": schools_en_out,
    "students": students_out,
    "gifts": gifts_out,
}

out_js_path = os.path.join(DATA_DIR, "gifts_data.js")
with open(out_js_path, "w", encoding="utf-8") as f:
    f.write("// Auto-generated by scripts/build_data.py\n")
    f.write("window.BA_GIFT_DATA = ")
    json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

print(f"Wrote {out_js_path} ({os.path.getsize(out_js_path)} bytes)")
