# Erzeugt test/colours.json (kompakt) aus coloursJSON.json (MapartCraft Local Studio, gleiches Format wie DaMapArts):
# Blöcke je Kartenfarbe mit Namen je Version. Versionen/DataVersions aus supportedVersions.json (3. Argument), sonst Liste unten.
import json, sys
src = sys.argv[1] if len(sys.argv) > 1 else '../DaMapArts/src/lib/data/coloursJSON.json'
c = json.load(open(src))
V0 = ['1.12.2', '1.13.2', '1.14.4', '1.15.2', '1.16.5', '1.17.1', '1.18.2', '1.19', '1.20', '1.21', '1.21.2', '1.21.4', '1.21.5']
DV0 = [1343, 1631, 1976, 2230, 2586, 2730, 2975, 3105, 3463, 3953, 4080, 4189, 4325]
if len(sys.argv) > 3:
    sv = list(json.load(open(sys.argv[3])).values()); V = [x['MCVersion'] for x in sv]; DV = [x['NBTVersion'] for x in sv]
else: V, DV = V0, DV0
SKIP = {'water', 'lava', 'fire', 'soul_fire'}  # Flüssigkeiten/Feuer nicht wählbar
def res(b, v):
    x = b['validVersions'].get(v)
    if isinstance(x, str): x = b['validVersions'][x[1:]]
    return x
out = {}
for cs, g in c.items():
    lst = []
    for i, b in g['blocks'].items():
        mod = next((res(b, v)['NBTName'] for v in reversed(V) if res(b, v)), None)
        if mod in SKIP or mod is None: continue
        ch, prev = [], 'x'
        for k, v in enumerate(V):
            x = res(b, v)
            cur = [x['NBTName'], x.get('NBTArgs') or {}] if x else None
            if cur != prev: ch.append([k] + (cur if cur else [None, {}])); prev = cur
        lst.append({'i': int(i), 'id': mod, 'n': b['displayName'], 's': bool(b.get('supportBlockMandatory')), 'v': ch})
    out[cs] = lst
json.dump({'versions': V, 'dataVersions': DV, 'colours': out, 'mapIds': {cs: g['mapdatId'] for cs, g in c.items()}}, open(sys.argv[2] if len(sys.argv) > 2 else 'colours.json', 'w'), separators=(',', ':'))
