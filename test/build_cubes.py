# Hängt isometrische Würfel (wie assets/block-cubes.png) für zusätzliche Blöcke an.
# items: [[name, g, k] oder [name, g, k, "slab"]] — g/k = Zeile/Spalte in textures.png (32 px).
# "slab": Halbstufe (die Textur zeigt die Halbstufe von der Seite, nur die untere Hälfte ist gefüllt).
import sys, json
from PIL import Image
tex = Image.open(sys.argv[1]).convert('RGBA'); cubes = Image.open(sys.argv[2]).convert('RGBA')
items = json.loads(sys.argv[3])
def render(g, k, shape=None):
    sp = tex.crop((k*32, g*32, k*32+32, g*32+32))
    out = Image.new('RGBA', (32, 32), (0,0,0,0))
    slab = shape == 'slab'
    top_off = 8 if slab else 0          # Oberseite liegt bei Halbstufen tiefer
    side_h = 8 if slab else 16
    def samp(u, v, f, half=False):
        if not (0 <= u < 1 and 0 <= v < 1): return None
        if half: v = 0.5 + v * 0.5       # nur die gefüllte untere Hälfte der Halbstufen-Textur
        r, gg, b, a = sp.getpixel((min(31, int(u*32)), min(31, int(v*32))))
        if a < 128: return None
        return (round(r*f), round(gg*f), round(b*f), 255)
    for py in range(32):
        for px in range(32):
            x, y = px + .5, py + .5
            dx, dy = x - 16, y - 1 - top_off
            u = (dx/14 + dy/7)/2; v = (dy/7 - dx/14)/2
            c = None
            if 0 <= u < 1 and 0 <= v < 1: c = samp(u, v, 1.0, slab)
            elif x < 16:
                s = (x-2)/14; t = (y-8-top_off-7*s)/side_h; c = samp(s, t, 0.84, slab)
            else:
                s = (x-16)/14; t = (y-15-top_off+7*s)/side_h; c = samp(s, t, 0.68, slab)
            if c: out.putpixel((px, py), c)
    return out
n0 = cubes.width // 32
new = Image.new('RGBA', ((n0 + len(items))*32, 32), (0,0,0,0)); new.paste(cubes, (0, 0))
for i, it in enumerate(items): new.paste(render(it[1], it[2], it[3] if len(it) > 3 else None), ((n0+i)*32, 0))
new.save(sys.argv[4]); print(n0, new.width//32)
