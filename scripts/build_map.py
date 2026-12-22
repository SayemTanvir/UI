"""Generate the offline map from one shared district coverage (Shapely 2.1+)."""
import json
from pathlib import Path
from urllib.request import urlopen

import shapely
from shapely.affinity import affine_transform
from shapely.geometry import shape

root = Path(__file__).resolve().parents[1]
assets = root / "design/assets"
source = root / "tmp/map/bd2.geojson"
url = ("https://www.geoboundaries.org/data/snapshots/"
       "1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/"
       "gbOpen/BGD/ADM2/geoBoundaries-BGD-ADM2_simplified.geojson")
if not source.exists():
    source.parent.mkdir(parents=True, exist_ok=True)
    with urlopen(url, timeout=60) as response:
        source.write_bytes(response.read())

rows = json.loads((assets / 'contacts.json').read_text(encoding='utf8'))
directory = {row[5]: (row[0], row[1]) for row in rows}
features = json.loads(source.read_text(encoding='utf8'))['features']
# Geographic names in the source and in the DSS directories use different spellings.
aliases = {
    'Brahamanbaria': 'Brahmanbaria', "Cox's Bazar": 'Coxsbazar',
    'Jhalokati': 'Jhalokathi', 'Khagrachhari': 'Khagrachari',
    'Lakshmipur': 'Laksmipur', 'Maulvibazar': 'Moulvibazar',
    'Narsingdi': 'Norshingdi', 'Nawabganj': 'Chapainawabganj', 'Netrakona': 'Netrokona'
}
names = [f['properties']['shapeName'] for f in features]
keys = [aliases.get(n, n) for n in names]
assert set(keys) == directory.keys() and len(keys) == 64

# Simplify shared edges only once. Dissolve the same paths to make the division
# outlines, so the active district fits its division even at the coastline.
raw = [shape(f['geometry']) for f in features]
assert shapely.coverage_is_valid(raw)
areas = shapely.coverage_simplify(raw, .012)
assert shapely.coverage_is_valid(areas)

def svg_path(geometry):
    return ''.join(
        'M' + ' '.join(f'{x:.1f},{y:.1f}' for x,y in list(ring.coords)[:-1]) + 'Z'
        for part in shapely.get_parts(geometry)
        for ring in (part.exterior, *part.interiors)
    )

divisions = [[] for _ in range(8)]
districts = {}
for key, name, geo in zip(keys, names, areas):
    index, district = directory[key]
    # Equirectangular projection, standard parallel 23.6 degrees north.
    area = affine_transform(geo, [91.65, 0, 0, -100, 9 - 88*91.65, 2670])
    divisions[index].append(area)
    # The marker is a label point in the district interior, not a specific office.
    x,y = shapely.maximum_inscribed_circle(area, tolerance=.25).coords[0]
    x,y = round(x,1),round(y,1)
    assert shapely.contains_xy(area,x,y)
    districts[district] = dict(division=index, name=name, x=x, y=y, path=svg_path(area))

data = dict(divisions=[svg_path(shapely.coverage_union_all(parts)) for parts in divisions],
            districts=districts)
output = assets / 'office-map.json'
output.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print(output, output.stat().st_size, 'bytes, districts per division:', [len(d) for d in divisions])
