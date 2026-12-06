# Erzeugt MapPixelSmall.ttf (kleine Pixelschrift für Blocknamen) aus glyphs_small.py; build.py bettet sie ein.
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from glyphs_small import G
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
OUT = os.path.join(os.path.dirname(HERE), 'MapPixelSmall.ttf')
PX = 128; UPM = 1024; ASC = 6 * PX; DESC = 1 * PX   # 1 Pixel = 1/8 em, Versalhöhe 5 Pixel; je 1 Pixel Luft oben und unten → Versalien mittig
def mk(rows):
    pen = TTGlyphPen(None)
    for r, row in enumerate(rows):
        x = 0
        while x < len(row):
            if row[x] == '#':
                x0 = x
                while x < len(row) and row[x] == '#': x += 1
                yb = (4 - r) * PX
                pen.moveTo((x0 * PX, yb)); pen.lineTo((x0 * PX, yb + PX)); pen.lineTo((x * PX, yb + PX)); pen.lineTo((x * PX, yb)); pen.closePath()
            else: x += 1
    return pen.glyph()
names = ['.notdef']; cmap = {}; glyphs = {'.notdef': mk(["###", "# #", "# #", "# #", "###"])}; metrics = {'.notdef': (4 * PX, 0)}
for ch, rows in G.items():
    n = 'space' if ch == ' ' else 'uni%04X' % ord(ch)
    w = max(map(len, rows), default=2)
    glyphs[n] = mk(rows); metrics[n] = ((w + 1) * PX, 0); cmap[ord(ch)] = n
    if n not in names: names.append(n)
fb = FontBuilder(UPM, isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=ASC, descent=-DESC)
fb.setupNameTable({'familyName': 'MapPixelSmall', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=ASC, sTypoDescender=-DESC, usWinAscent=ASC, usWinDescent=DESC, sxHeight=4 * PX, sCapHeight=5 * PX)
fb.setupPost(); fb.save(OUT)
print(len(cmap), 'Zeichen')
