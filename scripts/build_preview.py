"""Build an offline, self-contained interactive preview with no remote dependencies."""
from pathlib import Path
from base64 import b64encode
import json

root = Path(__file__).resolve().parents[1]
src = root / "design/preview"
assets = root / "design/assets"
dest = root / "output/DSS-Interactive.html"
dest.parent.mkdir(exist_ok=True)
get = lambda p: p.read_text(encoding="utf-8")
encoded = lambda file: b64encode((assets / file).read_bytes()).decode("ascii")
events = json.loads(get(assets / "highlights/events.json"))
contacts_path = assets / 'contacts.json'
if contacts_path.is_file():
    contacts = get(contacts_path)
else:
    places = json.loads(get(assets / 'offices.json'))
    contacts = json.dumps([[i, district, area, "", "", slug] for i, district, area, slug in places], ensure_ascii=False)
if not all((assets / name).is_file() for name in [
    *(f'official{i}.jpg' for i in range(4)), *('highlights/'+e['file'] for e in events)
]):
    raise SystemExit('Run python scripts/fetch_photos.py once to download the official photographs.')
english = json.loads(get(src / "en.json")) | json.loads(get(src / "places.en.json"))
for event in events:
    event["image"] = "data:image/jpeg;base64," + encoded("highlights/" + event["file"])
tokens = {
    "PREFS": get(src / "preferences.js"),
    "ENGLISH": json.dumps(english, ensure_ascii=False),
    "JS": "\n".join(get(src / s) for s in ("heritage.js", "locations.js", "highlights.js", "directory.js", "journey.js", "interface.js")),
    "CSS": "\n".join(get(src / s) for s in ("style.css", "heritage.css", "highlights.css", "preferences.css", "citizen.css", "journey.css", "refinement.css")),
    "EVENTS": json.dumps(events,ensure_ascii=False),
    "MEMBERS":get(assets/"members.json"), "CONTACTS":contacts,
    "MAP":get(assets/"office-map.json"),
    "PADDY":encoded("paddy.png"),"SKYLINE":encoded("dss-riverside.png"),
    "FACES":json.dumps(["data:image/jpeg;base64,"+encoded(f"official{i}.jpg") for i in range(4)]),
    "DATA": get(src / "data.json"), "ICONS": get(assets / "icons.json"),
    "LICENSES": "\n".join(get(p) for p in sorted(assets.glob("*LICENSE*"))).replace("--", "- -"),
    "FONT": encoded("NotoSansBengali.ttf"), "SEAL": encoded("govt-logo.png"),
    "PHOTO": encoded("assistance.png")
}
html = get(src / "template.html")
for key, value in tokens.items():
    html = html.replace("{{" + key + "}}", value)
dest.write_text(html,encoding="utf-8")
study=get(root/'scripts/usability.html').replace('{{FONT}}',tokens['FONT'])
(dest.parent/'DSS-Usability-Test.html').write_text(study,encoding='utf-8')
print(dest, dest.stat().st_size)
