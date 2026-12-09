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
async def js(pg, code, wait=600): await pg.evaluate(code); await pg.wait_for_timeout(wait)
def setsel(id_, v): return f"(()=>{{const s=document.getElementById('{id_}');s.value='{v}';s.dispatchEvent(new Event('change'))}})()"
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
        await pg.set_input_files('#file', PIC); await pg.wait_for_timeout(3500)
        await js(pg, setsel('preset', 'pixelart'), 2500)  # saubere Flächen für die Beispiele
        # Überblick über die ganze Seite
        await shot(pg, 'overview', [0, 0, 1900, 1150], [('.presetsec', 'r'), ('.techsec', 'r'), ('.optsec:has(#opts)', 'r'), ('.blocksec', 'r'), ('.seg.erase', 'c'), ('#cv', 'c'), ('.sizesec', 'l'), ('.accsec', 'l'), ('.matsec', 'l'), ('.dlsec', 'l')], 0, 1200)
        # PRESET
        await js(pg, "document.querySelector('[data-for=presetOpts]').click()")
        await shot(pg, 'preset', '.presetsec', [('#userPreset + .dd', 'l'), ('.presetsec .gear', 'r'), ('.presetsec .partrow', 'l'), ('#presetLyBtn', 'l'), ('#presetName', 'l'), ('#presetSave', 'r'), ('#presetDown', 'r'), ('#presetUp', 'r'), ('#presetLinkGo', 'r'), ('#presetRestore', 'r')])
        await js(pg, "document.getElementById('presetLyBtn').click()", 300)
        await js(pg, "document.querySelector('#presetLyList [data-ly=\"2\"]').click()", 200)
        ps = await rect(pg, '.presetsec'); ll = await rect(pg, '#presetLyList')
        await shot(pg, 'preset2', [ps[0], ps[1], ps[2], ll[1] + ll[3] - ps[1]], [('#presetLyBtn', 'l'), ('#presetLyList [data-ly="none"]', 'r'), ('#presetLyList [data-ly="2"]', 'r')])
        await js(pg, "document.querySelector('#presetLyList [data-ly=\"none\"]').click()", 200)
        await pg.mouse.click(950, 1120); await js(pg, "document.querySelector('[data-for=presetOpts]').click()")
        # TECH
        await js(pg, "document.querySelector('[data-for=techOpts]').click()")
        await shot(pg, 'tech', '.techsec', [('#techMode + .dd', 'l'), ('#platRow', 'l'), ('#noobline + .dd', 'l')])
        await js(pg, setsel('techMode', 'stairs') + ';' + setsel('where', 'all'), 2500)
        await shot(pg, 'tech2', '.techsec', [('#techMode + .dd', 'l'), ('#stairRow', 'l'), ('#whereRow', 'l'), ('#supRow', 'l'), ('#noobline + .dd', 'l')])
        await js(pg, setsel('where', 'none') + ';' + setsel('techMode', 'flat') + ";" + "document.querySelector('[data-for=techOpts]').click()", 2500)
        # IMAGE
        await js(pg, "document.querySelector('[data-for=opts]').click()")
        await shot(pg, 'image', '.optsec:has(#opts)', [('#preset + .dd', 'l'), ('#opts .optsub[data-sec=scaling] > summary', 'r'), ('#opts .optsub[data-sec=dither] > summary', 'r'), ('#opts .optsub[data-sec=image] > summary', 'r'), ('#opts .optsub[data-sec=balance] > summary', 'r'), ('#optreset', 'r')])
        await js(pg, "document.querySelector('[data-for=opts]').click()")
        # BLOCKS: Übersicht
        bs = await rect(pg, '.blocksec')
        await shot(pg, 'blocks', [bs[0], bs[1], bs[2], 400], [('#blockCount', 'l'), ('#blockMode', 'l'), ('.blocksec .gear', 'r'), ('#filterRow', 'l'), ('#blkSort', 'r'), ('.blk[aria-pressed=true]', 'l'), ('.blk .sw', 'r')], 0)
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
        await shot(pg, 'preview', '.stage', [('#viewMode', 'l'), ('.gridchk', 'c'), ('.split-control', 'c'), ('#dimMode', 'c'), ('.seg.zoom', 'c'), ('#cv', 'c')], 0, 1200)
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
