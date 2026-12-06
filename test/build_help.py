# Erzeugt die Bilder der Kurzanleitung (assets/help/*.png): Screenshots der Seite mit nummerierten Markierungen.
# Aufruf: python3 test/build_help.py <beispielbild> (braucht Playwright)
import asyncio, os, sys, json
from PIL import Image, ImageDraw, ImageFont
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets', 'help'); PIC = sys.argv[1]
D = 2; MARK = (232, 230, 224); INK = (24, 24, 23)
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: FONT = ImageFont.load_default()
async def rect(pg, sel):
    return await pg.evaluate("(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return r.width&&r.height?[r.left,r.top,r.width,r.height]:null}", sel)
async def shot(pg, name, clip, marks, pad=10):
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
    if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.png')); print(name, im.size)
async def js(pg, code, wait=600): await pg.evaluate(code); await pg.wait_for_timeout(wait)
def setsel(id_, v): return f"(()=>{{const s=document.getElementById('{id_}');s.value='{v}';s.dispatchEvent(new Event('change'))}})()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await (await b.new_context(viewport={'width': 1900, 'height': 1150}, color_scheme='dark', device_scale_factor=D)).new_page()
        await pg.goto('file://' + os.path.join(ROOT, 'index.html')); await js(pg, "localStorage.clear(); indexedDB.deleteDatabase('mapart')"); await pg.reload(); await pg.wait_for_timeout(800)
        # UPLOAD
        await shot(pg, 'upload', '#wrap', [('#empty', 'c')], 6)
        await pg.set_input_files('#file', PIC); await pg.wait_for_timeout(3500)
        await js(pg, setsel('layer', '2')); await pg.set_input_files('#file', PIC); await pg.wait_for_timeout(600)
        await shot(pg, 'upload2', '#askNew .askin', [('#askLayer', 'l'), ('#askProject', 'l'), ('#askCancel', 'l')])
        await js(pg, "document.getElementById('askCancel').click()")
        await js(pg, setsel('preset', 'pixelart'), 2500)  # saubere Flächen für die Beispiele
        # PRESET
        await js(pg, "document.querySelector('[data-for=presetOpts]').click()")
        await shot(pg, 'preset', '.presetsec', [('#userPreset + .dd', 'l'), ('.presetsec .gear', 'r'), ('.presetsec .partrow', 'l'), ('#presetName', 'l'), ('#presetSave', 'r'), ('#presetDown', 'r')])
        await js(pg, "document.querySelector('[data-for=presetOpts]').click()")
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
        # BLOCKS
        await shot(pg, 'blocks', [24, 236, 320, 430], [('#blockCount', 'l'), ('#blockMode', 'l'), ('.blocksec .gear', 'r'), ('#filterRow .fbox', 'l'), ('#blkSort', 'r'), ('.blk[aria-pressed=true]', 'l'), ('.blk .sw', 'r')], 0)
        await js(pg, "document.querySelector('[data-for=blocksOpts]').click()")
        await shot(pg, 'blocks2', [24, 236, 320, 380], [('#mcVersion + .dd', 'l'), ('#colourCfg .cfgrow', 'l')], 0)
        await js(pg, "document.querySelector('[data-for=blocksOpts]').click()")
        # SIZE
        await shot(pg, 'size', '.sizesec', [('#mx', 'l'), ('#mz', 'l'), ('#smart-size', 'l'), ('#dims', 'l')])
        # MATERIALS
        await js(pg, "document.querySelector('#mat .matrow').click()")
        mr = await rect(pg, '.matsec')
        await shot(pg, 'materials', [mr[0], mr[1], mr[2], 300], [('#matCount', 'l'), ('#unit', 'r'), ('#mat .matrow[aria-pressed=true]', 'l'), ('#mat .matrow:nth-child(3) .n', 'r')], 0)
        await js(pg, "document.querySelectorAll('#mat .matrow[aria-pressed=true]').forEach(r=>r.click())", 600)
        # Material anklicken → nur dieses Material in der Vorschau (rote Schrift «2b»)
        await js(pg, "[...document.querySelectorAll('#mat .matrow')].find(r=>/redstone/.test(r.textContent)).click()", 900)
        cv = await rect(pg, '#cv'); ms = await rect(pg, '.matsec')
        await shot(pg, 'isolate', [cv[0] - 20, min(cv[1], ms[1]) - 10, ms[0] + ms[2] - cv[0] + 30, cv[3] * 0.55], [([*cv], 'l'), ('#mat .matrow[aria-pressed=true]', 'l')], 0)
        await js(pg, "document.querySelectorAll('#mat .matrow[aria-pressed=true]').forEach(r=>r.click())", 600)
        # Magic Wand: einen Buchstaben («b») anklicken → alle zusammenhängenden Pixel desselben Blocks
        await js(pg, "document.getElementById('lasso').click()", 300)
        await js(pg, "document.querySelector('#selMenu [data-sel=wand]').click()", 300)
        await pg.mouse.click(cv[0] + cv[2] * 0.475, cv[1] + cv[3] * 0.33); await pg.wait_for_timeout(600)
        tb = await rect(pg, '.seg.erase')
        await shot(pg, 'select', [tb[0] - 10, tb[1] - 10, tb[2] + 20, cv[1] + cv[3] * 0.55 - tb[1]], [('#lasso', 'c'), ([cv[0] + cv[2] * 0.415, cv[1] + cv[3] * 0.05, cv[2] * 0.215, cv[3] * 0.45], 'r')], 0)
        await pg.keyboard.press('Escape'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        # PREVIEW
        await js(pg, "document.getElementById('mx').value='2';document.getElementById('mx').dispatchEvent(new Event('input'))", 5000)
        await js(pg, "(()=>{const s=document.getElementById('split');s.value='1_0';s.onchange()})()")
        await shot(pg, 'preview', '.stage', [('#viewMode', 'l'), ('.gridchk', 'c'), ('.split-control', 'c'), ('.seg.zoom', 'c'), ('#back', 'l'), ('#cv', 'c')], 0)
        await js(pg, "(()=>{const s=document.getElementById('split');s.value='all';s.onchange()})()")
        # TOOLS
        await shot(pg, 'tools', '.seg.erase', [('.seg.erase .dd', 'l'), ('#lasso', 'c'), ('#fill', 'c'), ('#eraser', 'c'), ('#pen', 'c'), ('#colour', 'c'), ('.brushctl', 'c'), ('#undo', 'c')], 8)
        await js(pg, "document.querySelector('.seg.erase .dd').click()")
        await shot(pg, 'tools2', '.ddlist.layerdd', [('.ddlist.layerdd [data-eye="2"]', 'l'), ('.ddlist.layerdd .ddopt[data-v="0"]', 'r'), ('.ddlist.layerdd .ddopt[data-v="1"]', 'r')], 8)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        # EXPORT
        await js(pg, "document.getElementById('zipGear').click()")
        dz = await rect(pg, '.dlsec'); zo = await rect(pg, '#zipOpts')
        await shot(pg, 'export', [dz[0], zo[1], dz[2], dz[1] + dz[3] - zo[1]], [('#fname', 'l'), ('#export', 'r'), ('#zipGear', 'r'), ('#zipOpts', 'l')], 16)
        await b.close()
asyncio.run(main())
