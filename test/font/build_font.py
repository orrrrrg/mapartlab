# Erzeugt die Pixelschrift MapPixel.ttf (Minecraft-Stil) aus glyphs.py; build.py bettet sie in die Seite ein.
import sys, os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
OUT=os.path.join(os.path.dirname(HERE),'MapPixel.ttf')
from glyphs import G
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
PX=128; UPM=1024; ASC=8*PX; DESC=2*PX   # 1 Pixel = 1/8 em, Versalhöhe 7 Pixel
names=['.notdef','space']; cmap={}; glyphs={}; metrics={}
def mk(rows, w):
    pen=TTGlyphPen(None)
    for r,row in enumerate(rows):
        x=0
        while x<len(row):
            if row[x]=='#':
                x0=x
                while x<len(row) and row[x]=='#': x+=1
                yb=(6-r)*PX  # Zeile 6 sitzt auf der Grundlinie
                pen.moveTo((x0*PX,yb)); pen.lineTo((x0*PX,yb+PX)); pen.lineTo((x*PX,yb+PX)); pen.lineTo((x*PX,yb)); pen.closePath()
            else: x+=1
    return pen.glyph()
glyphs['.notdef']=mk(["#####","#   #","#   #","#   #","#   #","#   #","#####"],5); metrics['.notdef']=(6*PX,0)
for ch,rows in G.items():
    n='space' if ch==' ' else 'uni%04X'%ord(ch)
    w=len(rows[0]) if rows else 3
    glyphs[n]=mk(rows,w); metrics[n]=((w+1)*PX,0); cmap[ord(ch)]=n
    if n not in names: names.append(n)
fb=FontBuilder(UPM,isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=ASC,descent=-DESC)
fb.setupNameTable({'familyName':'MapPixel','styleName':'Regular'})
fb.setupOS2(sTypoAscender=ASC,sTypoDescender=-DESC,usWinAscent=ASC,usWinDescent=DESC,sxHeight=5*PX,sCapHeight=7*PX)
fb.setupPost(); fb.save(OUT)
print(len(cmap),'Zeichen')
