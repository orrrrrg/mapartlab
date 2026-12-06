# Würfel für Blöcke mit Ausrichtung (Stämme: stehend/liegend) und für Waterlogged-Blätter.
# Stehend: oben Jahresringe, Seiten Rinde. Liegend: oben Rinde, linke Seite Jahresringe.
# Ersetzt den vorhandenen Würfel «id» (stehend) und hängt «id@h» (liegend) und «id@w» (waterlogged) an.
# Aufruf: python3 build_variants.py textures.png block-cubes.png colours.json cubes.json(Liste, wird ergänzt)
import sys, json
from PIL import Image
tex = Image.open(sys.argv[1]).convert('RGBA'); cubes = Image.open(sys.argv[2]).convert('RGBA')
col = json.load(open(sys.argv[3]))['colours']; names = json.load(open(sys.argv[4]))
def sprite(cs, i): return tex.crop((i*32, cs*32, i*32+32, cs*32+32))
def render(top, left, right):
    out = Image.new('RGBA', (32, 32), (0,0,0,0))
    def samp(sp, u, v, f):
        if not (0 <= u < 1 and 0 <= v < 1): return None
        r, g, b, a = sp.getpixel((min(31, int(u*32)), min(31, int(v*32))))
        return None if a < 128 else (round(r*f), round(g*f), round(b*f), 255)
    for py in range(32):
        for px in range(32):
            x, y = px + .5, py + .5
            dx, dy = x - 16, y - 1
            u = (dx/14 + dy/7)/2; v = (dy/7 - dx/14)/2
            c = None
            if 0 <= u < 1 and 0 <= v < 1: c = samp(top, u, v, 1.0)
            elif x < 16: s = (x-2)/14; c = samp(left, s, (y-8-7*s)/16, 0.84)
            else: s = (x-16)/14; c = samp(right, s, (y-15+7*s)/16, 0.68)
            if c: out.putpixel((px, py), c)
    return out
var = {}
for cs, lst in col.items():
    for e in lst:
        a = e['v'][-1][2]
        if 'axis' in a: var.setdefault(e['id'], {})['v' if a['axis'] == 'y' else 'h'] = sprite(int(cs), e['i'])
        if a.get('waterlogged') == 'true': var.setdefault(e['id'], {})['w'] = sprite(int(cs), e['i'])
tiles = [cubes.crop((k*32, 0, k*32+32, 32)) for k in range(cubes.width // 32)]
def put(name, img):
    if name in names: tiles[names.index(name)] = img
    else: names.append(name); tiles.append(img)
for id_, t in var.items():
    if 'v' in t and 'h' in t:
        put(id_, render(t['v'], t['h'], t['h']))
        put(id_ + '@h', render(t['h'], t['v'], t['h']))
    if 'w' in t: put(id_ + '@w', render(t['w'], t['w'], t['w']))
new = Image.new('RGBA', (len(tiles)*32, 32), (0,0,0,0))
for k, im in enumerate(tiles): new.paste(im, (k*32, 0))
new.save(sys.argv[2]); json.dump(names, open(sys.argv[4], 'w')); print(len(names))
