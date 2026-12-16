# Erzeugt die Bilder der Kurzanleitung (assets/help/*.png) mit nummerierten Markierungen
# und schreibt die Bildgrössen nach test/help_sizes.json (für die HELP-Daten in template.html).
# Aufruf: python3 test/build_help.py <beispielbild> (braucht Playwright) – gedacht für das 2b2t-Logo.
import asyncio, os, sys, json
from PIL import Image, ImageDraw, ImageFont
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets', 'help'); PIC = sys.argv[1]
D = 2; MARK = (232, 230, 224); INK = (24, 24, 23)
SIZES = {}
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: FONT = ImageFont.load_default()
async def rect(pg, sel):
    return await pg.evaluate("(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return r.width&&r.height?[r.left,r.top,r.width,r.height]:null}", sel)
async def shot(pg, name, clip, marks, pad=10, maxw=1600):
    c = await rect(pg, clip) if isinstance(clip, str) else clip
    x0, y0, w, h = c[0] - pad, c[1] - pad, c[2] + 2 * pad, c[3] + 2 * pad
    await pg.screenshot(path='/tmp/_h.png')
    im = Image.open('/tmp/_h.png').convert('RGB').crop((int(x0 * D), int(y0 * D), int((x0 + w) * D), int((y0 + h) * D)))
    d = ImageDraw.Draw(im)
    for n, (sel, pos) in enumerate(marks, 1):
        r = sel if isinstance(sel, list) else await rect(pg, sel)
        if not r: print('  fehlt', name, sel); continue
        bx = ((r[0] - x0) * D - 3, (r[1] - y0) * D - 3, (r[0] + r[2] - x0) * D + 3, (r[1] + r[3] - y0) * D + 3)
        d.rectangle(bx, outline=MARK, width=2)
        cx = bx[0] if pos == 'l' else bx[2] if pos == 'r' else (bx[0] + bx[2]) / 2
        cy = bx[1]; rr = 14
        d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=MARK, outline=INK, width=2)
        t = str(n); tw = d.textlength(t, font=FONT); d.text((cx - tw / 2, cy - 12), t, fill=INK, font=FONT)
    if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.png')); SIZES[name] = [round(im.width / 2), round(im.height / 2)]; print(name, im.size)
def sample(): # Landschaft mit Himmel, Sonne und Hügeln – weiche Verläufe für COMPARE
    W, H = 512, 512; im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H; d.line([(0, y), (W, y)], fill=(int(40 + 180 * t), int(90 + 110 * t), int(200 - 60 * t)))
    d.ellipse((330, 70, 430, 170), fill=(255, 214, 120))
    for k, (c, off) in enumerate((((70, 130, 70), 300), ((40, 100, 50), 360), ((120, 90, 60), 430))):
        pts = [(x, off + 40 * __import__('math').sin(x / (60 + 20 * k) + k)) for x in range(0, W + 8, 8)] + [(W, H), (0, H)]
        d.polygon(pts, fill=c)
    from PIL import ImageFilter
    im = im.filter(ImageFilter.GaussianBlur(2)); p = '/tmp/_cmp_sample.png'; im.save(p); return p
async def js(pg, code, wait=600): await pg.evaluate(code); await pg.wait_for_timeout(wait)
def setsel(id_, v): return f"(()=>{{const s=document.getElementById('{id_}');s.value='{v}';s.dispatchEvent(new Event('change'))}})()"
def setpre(label): return f"(()=>{{const s=document.getElementById('preset');s.value=[...s.options].find(o=>o.textContent==='{label}').value;s.dispatchEvent(new Event('change'))}})()"
def setlayer(n): return setsel('layer', str(n))
async def drag(pg, x0, y0, x1, y1, steps=8):
    await pg.mouse.move(x0, y0); await pg.mouse.down(); await pg.mouse.move(x1, y1, steps=steps); await pg.mouse.up(); await pg.wait_for_timeout(400)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await (await b.new_context(viewport={'width': 1900, 'height': 1150}, color_scheme='dark', device_scale_factor=D)).new_page()
        await pg.goto('file://' + os.path.join(ROOT, 'index.html')); await js(pg, "localStorage.clear(); indexedDB.deleteDatabase('mapart')"); await pg.reload(); await pg.wait_for_timeout(1200)
        # START: Knöpfe oben links (leere Karte)
        ob = await rect(pg, '#openBtn'); vm = await rect(pg, '#viewMode')
        await shot(pg, 'start', [ob[0], ob[1], vm[0] - ob[0] - 8, ob[3]], [('#openBtn', 'c'), ('#trashBtn', 'c'), ('#setBtn', 'c'), ('#helpBtn', 'c')], 10)
        await js(pg, "document.getElementById('setAcc').checked=true;document.getElementById('setAcc').onchange()", 300)  # Palette accuracy für den Guide einblenden
        await pg.set_input_files('#file', PIC); await pg.wait_for_timeout(3500)
        await js(pg, setpre('Pixel Art'), 2500)  # saubere Flächen für die Beispiele
        # Überblick über die ganze Seite
        await shot(pg, 'overview', [0, 0, 1900, 1150], [('.techsec', 'r'), ('.optsec:has(#opts)', 'r'), ('.blocksec', 'r'), ('.seg.erase', 'c'), ('#cv', 'c'), ('.sizesec', 'l'), ('.accsec', 'l'), ('.matsec', 'l'), ('.dlsec', 'l')], 0, 1200)
        # PRESETS: Tech-Liste – «Add Preset +» wird zum Namensfeld, darunter «Manage presets»
        await js(pg, "document.querySelector('#techPreset + .dd').click()", 400)
        await js(pg, "document.querySelector('.ddlist[data-for=techPreset] .ddopt[data-v=\"__add\"]').click()", 300)
        await pg.keyboard.type('My flat'); await pg.wait_for_timeout(200)
        ul = await rect(pg, '.ddlist[data-for=techPreset]'); ts = await rect(pg, '.techsec')
        await shot(pg, 'presetlist', [ts[0], ts[1], max(ts[2], ul[0] + ul[2] - ts[0]) + 4, ul[1] + ul[3] - ts[1]], [('#techPreset + .dd', 'l'), ('.ddlist[data-for=techPreset] .padin', 'l'), ('.ddlist[data-for=techPreset] .paddgo', 'r'), ('.ddlist[data-for=techPreset] .ddopt[data-v="__manage"]', 'l')])
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(600)
        # Manage presets über die Liste
        await js(pg, "document.querySelector('#techPreset + .dd').click()", 400)
        await js(pg, "document.querySelector('.ddlist[data-for=techPreset] .ddopt[data-v=\"__manage\"]').click()", 600)
        await shot(pg, 'presetmanage', '#pmgOv .pmcard', [('#presetManage .pmrow:nth-of-type(3) .pmn', 'l'), ('#presetManage .pmrow:nth-of-type(3) .pmc', 'l'), ('#presetManage .pmrow:nth-of-type(3) .pmlink', 'l'), ('#presetManage .pmrow:nth-of-type(3) .pmed', 'r'), ('#presetManage .pmrow:nth-of-type(3) .pmdel', 'r'), ('#pmAddNew', 'l'), ('#pmUpNew', 'r'), ('#presetRestore', 'l'), ('#presetDown', 'r')], 0)
        # Fenster «Add preset» (aus Manage presets)
        await js(pg, "document.getElementById('pmAddNew').click()", 400)
        await js(pg, "document.getElementById('presetName').value='2b2t';document.getElementById('presetName').dispatchEvent(new Event('input'))", 200)
        await shot(pg, 'preset', '#pmOv .pmcard', [('#presetName', 'l'), ('#presetSave', 'r'), ('#pmIncSec .pminc', 'l'), ('#pmLyList', 'l')], 0)
        await js(pg, "document.getElementById('pmX').click()", 300)
        # Fenster «Edit tech preset» (✎ bei Color Suppression)
        await js(pg, "[...document.querySelectorAll('#presetManage .pmrow')].find(r=>r.querySelector('.pmn').textContent==='Color Suppression').querySelector('.pmed').click()", 500)
        await shot(pg, 'preset2', '#pmOv .pmcard', [('#presetName', 'l'), ('#pmNew .presethint', 'l'), ('#pmLinks', 'l'), ('#pmRestore', 'l')], 0)
        await js(pg, "document.getElementById('pmX').click()", 300)
        # Fenster «Upload presets»
        await js(pg, "document.getElementById('pmUpNew').click()", 400)
        await shot(pg, 'presetup', '#pupOv .pmcard', [('#presetUp', 'r'), ('#presetLinkGo', 'r')], 0)
        await js(pg, "document.getElementById('pupX').click()", 300)
        await js(pg, "document.getElementById('presetDown').click()", 400)
        await shot(pg, 'presetdl', '#pdlOv .pmcard', [('#pdlAll', 'l'), ('#pdlList', 'l'), ('#pdlGo', 'l')], 0)
        await js(pg, "document.getElementById('pdlX').click()", 300)
        await js(pg, "document.getElementById('pmgX').click()", 300)
        await js(pg, "document.querySelector('#techPreset + .dd').click()", 300)
        await js(pg, "[...document.querySelectorAll('.ddlist[data-for=techPreset] .ddopt')].find(o=>o.textContent.trim()==='Flat Full Block').click()", 2500)
        # TECH
        await js(pg, "document.querySelector('[data-for=techOpts]').click()")
        await shot(pg, 'tech', '.techsec', [('#techPreset + .dd', 'l'), ('#modeRow', 'l'), ('#platRow', 'l'), ('#noobline + .dd', 'l')])
        await js(pg, setsel('techMode', 'suppress'), 2500)
        await js(pg, "document.getElementById('cspType').value='twolayer';document.getElementById('cspType').dispatchEvent(new Event('change'))", 1500)
        await shot(pg, 'tech3', '.techsec', [('#modeRow', 'l'), ('#cspTypeRow', 'l'), ('#cspGapRow', 'l'), ('#cspDirRow', 'l'), ('#cspWaterRow', 'l'), ('#cspSepRow', 'l')])
        await js(pg, "document.getElementById('cspType').value='crubtech';document.getElementById('cspType').dispatchEvent(new Event('change'))", 800)
        await js(pg, setsel('techMode', 'flat'), 2500)
        await js(pg, setsel('techMode', 'stairs') + ';' + setsel('where', 'all'), 2500)
        await shot(pg, 'tech2', '.techsec', [('#modeRow', 'l'), ('#stairRow', 'l'), ('#whereRow', 'l'), ('#supRow', 'l'), ('#noobline + .dd', 'l')])
        await js(pg, setsel('where', 'none') + ';' + setsel('techMode', 'flat') + ";" + "document.querySelector('[data-for=techOpts]').click()", 2500)
        # IMAGE
        await js(pg, "document.querySelector('[data-for=opts]').click()")
        await shot(pg, 'image', '.optsec:has(#opts)', [('#preset + .dd', 'l'), ('#opts .optsub[data-sec=scaling] > summary', 'r'), ('#opts .optsub[data-sec=dither] > summary', 'r'), ('#opts .optsub[data-sec=image] > summary', 'r'), ('#opts .optsub[data-sec=balance] > summary', 'r'), ('#optreset', 'r')])
        await js(pg, "document.querySelector('[data-for=opts]').click()")
        # BLOCKS: wie früher ohne Plattform-Lücken (Surface none) und mit allen Blöcken (Palette Universal)
        await js(pg, setsel('platform', 'none'), 2500)
        await js(pg, "(()=>{const s=document.getElementById('blockPal');s.value=[...s.options].find(o=>o.textContent==='Universal').value;s.dispatchEvent(new Event('change'))})()", 2500)
        # BLOCKS: Übersicht
        bs = await rect(pg, '.blocksec')
        await shot(pg, 'blocks', [bs[0], bs[1], bs[2], 400], [('#blockCount', 'l'), ('#blockPal + .dd', 'l'), ('.blocksec .gear', 'r'), ('#blockMode', 'l'), ('#filterRow .fbox', 'l'), ('#blkSort', 'r'), ('.blk[aria-pressed=true]', 'l'), ('.blk .sw', 'r')], 0)
        cv = await rect(pg, '#cv')
        SIZES['acc_full'] = await pg.evaluate("document.querySelector('#accInfo b').textContent")
        await shot(pg, 'withfull', cv, [], 0, 520)
        # ohne Full blocks: weniger Farben – Rot wird Orange, Blau wird Violett
        await js(pg, "document.getElementById('bmFull').click()", 3000)
        await shot(pg, 'nofull', cv, [], 0, 520)
        # Sortierung Items: dunkle (nicht benutzte) Blöcke zeigen «~Anzahl» – so viele würde man brauchen
        await js(pg, setsel('blkSort', 'items'), 3000)
        rb = await pg.evaluate("(()=>{const e=[...document.querySelectorAll('.blk')].find(x=>/redstone_block/.test(x.textContent)); const r=e.getBoundingClientRect(); return [r.left,r.top,r.width,r.height]})()")
        SIZES['acc_nofull'] = await pg.evaluate("document.querySelector('#accInfo b').textContent")
        await shot(pg, 'blocks3', [bs[0], bs[1], bs[2], 330], [('#bmFull', 'c'), ('#blkSort', 'r'), (rb, 'l')], 0)
        await js(pg, "document.getElementById('bmFull').click()", 3000)
        await js(pg, setsel('blkSort', 'color'), 1500)
        await js(pg, "document.querySelector('[data-for=blocksOpts]').click()")
        await shot(pg, 'blocks2', [bs[0], bs[1], bs[2], 380], [('#mcVersion + .dd', 'l'), ('#colourCfg .cfgrow', 'l')], 0)
        await js(pg, "document.querySelector('[data-for=blocksOpts]').click()")
        # SIZE
        sz = await rect(pg, '.sizesec'); ac = await rect(pg, '.accsec')
        await shot(pg, 'size', [sz[0], sz[1], sz[2], ac[1] + ac[3] - sz[1]], [('#mx', 'l'), ('#mz', 'l'), ('#smartStep', 'c'), ('#smart-size', 'l'), ('#dims', 'l'), ('#accInfo', 'r')])
        # MATERIALS
        await js(pg, "document.querySelector('#mat .matrow').click()")
        mr = await rect(pg, '.matsec')
        await shot(pg, 'materials', [mr[0], mr[1], mr[2], 300], [('#matCount', 'l'), ('#unit', 'r'), ('#mat .matrow[aria-pressed=true]', 'l'), ('#mat .matrow:nth-child(3) .n', 'r')], 0)
        await js(pg, "document.querySelectorAll('#mat .matrow[aria-pressed=true]').forEach(r=>r.click())", 600)
        await js(pg, "[...document.querySelectorAll('#mat .matrow')].find(r=>/redstone/.test(r.textContent)).click()", 900)
        ms = await rect(pg, '.matsec')
        await shot(pg, 'isolate', [cv[0] - 20, min(cv[1], ms[1]) - 10, ms[0] + ms[2] - cv[0] + 30, cv[3] + 20], [([*cv], 'l'), ('#mat .matrow[aria-pressed=true]', 'l')], 0, 1200)
        await js(pg, "document.querySelectorAll('#mat .matrow[aria-pressed=true]').forEach(r=>r.click())", 600)
        # PREVIEW: ganze Map
        await shot(pg, 'preview', '.stage', [('#viewMode', 'l'), ('#cmpBtn', 'c'), ('.gridchk', 'c'), ('.split-control', 'c'), ('#dimMode', 'c'), ('.seg.zoom', 'c'), ('#cv', 'c')], 0, 1200)
        # TOOLS
        await shot(pg, 'tools', '.seg.erase', [('.seg.erase .dd', 'l'), ('#lasso', 'c'), ('#move', 'c'), ('#fill', 'c'), ('#eraser', 'c'), ('#pen', 'c'), ('#histBtn', 'c'), ('#undo', 'c')], 8)
        # Pen: Optionen unter der Leiste, einzelne Pixel zeichnen
        await js(pg, "document.getElementById('pen').click()", 400)
        tb = await rect(pg, '.seg.erase'); to = await rect(pg, '#toolOpts')
        await shot(pg, 'pen', [min(tb[0], to[0]) - 4, tb[1], max(tb[0] + tb[2], to[0] + to[2]) - min(tb[0], to[0]) + 8, to[1] + to[3] - tb[1]], [('#pen', 'c'), ('#colour', 'l'), ('#brushRange', 'c'), ('#brush', 'r')], 8)
        await js(pg, "document.getElementById('pen').click()", 300)
        # Magic Wand auf das «b» → Deselect-Knopf
        await js(pg, "document.getElementById('lasso').click()", 300)
        await js(pg, "document.querySelector('#selMenu [data-sel=wand]').click()", 300)
        await pg.mouse.click(cv[0] + cv[2] * 0.47, cv[1] + cv[3] * 0.3); await pg.wait_for_timeout(700)
        dsb = await rect(pg, '#deselBtn'); sx = min(tb[0], dsb[0]) - 10
        await shot(pg, 'select', [sx, tb[1] - 10, tb[0] + tb[2] + 10 - sx, cv[1] + cv[3] * 0.6 - tb[1]], [('#lasso', 'c'), ('#deselBtn', 'r'), ('#optTol', 'r')], 0)
        # Move mit Auswahl: Rahmen mit Ecken und Mittelpunkten
        await js(pg, "document.getElementById('move').click()", 600)
        await shot(pg, 'move', [cv[0] - 10, cv[1] - 10, cv[2] + 20, cv[3] * 0.62], [('#xfBox .plh[data-h="nw"]', 'l'), ('#xfBox .plh[data-h="e"]', 'r')], 0, 900)
        await js(pg, "document.getElementById('move').click()", 300)
        await js(pg, "document.getElementById('deselBtn').click()", 300)
        await js(pg, "document.getElementById('lasso').click()", 300)  # Wand aus
        # History: ein Strich auf Layer 3, dann Liste
        await js(pg, setlayer(3), 300); await js(pg, "document.getElementById('pen').click()", 300)
        await drag(pg, cv[0] + cv[2] * 0.1, cv[1] + cv[3] * 0.9, cv[0] + cv[2] * 0.6, cv[1] + cv[3] * 0.9)
        await js(pg, "document.getElementById('pen').click()", 300)
        await js(pg, "document.getElementById('histBtn').click()", 400)
        hl = await rect(pg, '#histList')
        await shot(pg, 'history', [hl[0] - 40, tb[1], hl[2] + 60, hl[1] + hl[3] - tb[1]], [('#histBtn', 'c'), ('#histList [data-h="0"]', 'l'), ('#histList [data-h="-1"]', 'l')], 8)
        await js(pg, "document.getElementById('histBtn').click()", 300)
        # LAYERS: Liste (Layer 3 heisst «Line»)
        await js(pg, "document.querySelector('.seg.erase .dd').click()", 300)
        await pg.hover('.ddlist.layerdd .ddopt[data-v="3"]'); await pg.click('.lyname[data-ren="3"]'); await pg.keyboard.type('Line'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
        if await pg.evaluate("document.querySelector('.ddlist.layerdd').hidden"): await js(pg, "document.querySelector('.seg.erase .dd').click()", 300)
        await shot(pg, 'layers', '.ddlist.layerdd', [('.ddlist.layerdd [data-eye="1"]', 'l'), ('.ddlist.layerdd .ddopt[data-v="1"] .lyname', 'r'), ('.ddlist.layerdd .ddopt[data-v="3"] .lydel', 'r'), ('.ddlist.layerdd .ddopt[data-v="4"] .lyadd', 'r'), ('.ddlist.layerdd .ddopt[data-v="3"] .lynum', 'l')], 8)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await js(pg, "document.getElementById('setBtn').click()", 300); await js(pg, "document.getElementById('setBgMap').click()", 400)
        await shot(pg, 'bgmenu', '#bgMenu', [('.bgmcolor input', 'r'), ('#bgPresets [data-bg=""]', 'l'), ('#bgPresets [data-bg="paper"]', 'r'), ('#bgCustom', 'l')], 8)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200); await js(pg, "document.getElementById('setDone').click()", 300)
        # PREVIEW: Split – eine von 4 Maps
        await js(pg, "document.getElementById('mx').value='2';document.getElementById('mx').dispatchEvent(new Event('input'))", 5000)
        await js(pg, "(()=>{const s=document.getElementById('split');s.value='1_0';s.onchange()})()", 1500)
        await shot(pg, 'split', '.stage', [('.split-control', 'c'), ('#back', 'l'), ('#cv', 'c')], 0, 1200)
        await js(pg, "(()=>{const s=document.getElementById('split');s.value='all';s.onchange()})()")
        # PREVIEW: 3D – alle Maps, eine Map beim Überfahren umrandet
        await js(pg, "document.getElementById('dimMode').click()", 1500)
        st = await rect(pg, '#isoStage'); await pg.mouse.move(st[0] + st[2] * 0.62, st[1] + st[3] * 0.55); await pg.wait_for_timeout(500); sr = await rect(pg, '.stage')
        await shot(pg, 'preview3d', '.stage', [('#dimMode', 'c'), ([sr[0] + 600 * sr[2] / 1200, sr[1] + 432 * sr[2] / 1200, 560 * sr[2] / 1200, 280 * sr[2] / 1200], 'c'), ('.seg.zoom', 'c')], 0, 1200)
        await pg.mouse.move(5, 5); await js(pg, "document.getElementById('dimMode').click()", 600)
        # EXPORT
        await js(pg, "document.getElementById('zipGear').click()")
        dz = await rect(pg, '.dlsec'); zo = await rect(pg, '#zipOpts')
        await shot(pg, 'export', [dz[0], zo[1], dz[2], dz[1] + dz[3] - zo[1]], [('#fname', 'l'), ('#export', 'r'), ('#zipGear', 'r'), ('#zipOpts', 'l')], 16)
        # COMPARE: mit einem weichen Verlaufsbild (beim Logo sähen alle Dithering-Arten gleich aus)
        await pg.set_input_files('#file', sample()); await pg.wait_for_timeout(3500)
        await js(pg, setpre('Standard'), 2500)
        await js(pg, "document.getElementById('cmpBtn').click()", 800)
        await js(pg, "document.querySelector('.cmpcat[data-cat=dithering] .cmpcatbtn').click()", 500)
        await pg.wait_for_function("document.querySelectorAll('#cmpGrid .cmpcard').length>3 && !document.querySelector('#cmpGrid .cmpwait') && ![...document.querySelectorAll('#cmpGrid .cmpfid')].some(e=>!e.textContent)", timeout=120000)
        await pg.mouse.move(5, 5); await pg.wait_for_timeout(400)
        d1 = await rect(pg, '.cmpcat[data-cat=dithering]'); d4 = await rect(pg, '.cmpcat[data-cat=adjust]')
        await shot(pg, 'comparemode', '.stage', [('#cmpBtn', 'c'), ('.cmpcat[data-cat=presets]', 'c'), ([d1[0], d1[1], d4[0] + d4[2] - d1[0], d1[3]], 'c'), ('label.cmporig', 'c'), ('.cmpsize', 'c'), ('#cmpGrid .cmpcard.cur', 'l'), ('#cmpGrid .cmpcard:nth-child(3) .cmphov', 'r')], 0, 1200)
        await js(pg, "document.getElementById('cmpBtn').click()", 600)
        await b.close()

    # Vergleich mit / ohne Full blocks nebeneinander (1 | 2)
    A = Image.open(os.path.join(OUT, 'withfull.png')); B = Image.open(os.path.join(OUT, 'nofull.png')); g = 24
    im = Image.new('RGB', (A.width + B.width + g, A.height), (36, 36, 34)); im.paste(A, (0, 0)); im.paste(B, (A.width + g, 0)); d = ImageDraw.Draw(im)
    for n, x in ((1, 22), (2, A.width + g + 22)):
        d.ellipse((x - 14, 8, x + 14, 36), fill=MARK, outline=INK, width=2); t = str(n); d.text((x - d.textlength(t, font=FONT) / 2, 10), t, fill=INK, font=FONT)
    im.save(os.path.join(OUT, 'compare.png')); SIZES['compare'] = [im.width // 2, im.height // 2]
    for n in ('withfull', 'nofull'): os.remove(os.path.join(OUT, n + '.png')); SIZES.pop(n, None)
    json.dump(SIZES, open(os.path.join(ROOT, 'test', 'help_sizes.json'), 'w'), indent=1)
asyncio.run(main())
