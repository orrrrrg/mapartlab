from pathlib import Path

source_dir = Path(__file__).resolve().parent
template = (source_dir / 'template.html').read_text(encoding='utf-8')
core = (source_dir / 'core.js').read_text(encoding='utf-8')
blocks = (source_dir / 'blocks.json').read_text(encoding='utf-8')
presets = (source_dir / 'presets.json').read_text(encoding='utf-8')
colours = (source_dir / 'colours.json').read_text(encoding='utf-8')
i18n = (source_dir / 'i18n.json').read_text(encoding='utf-8')
import base64
font = base64.b64encode((source_dir / 'MapPixel.ttf').read_bytes()).decode()
font_small = base64.b64encode((source_dir / 'MapPixelSmall.ttf').read_bytes()).decode()
import json as _json
_p2n = (source_dir.parent / 'assets' / 'png2nbt.js').read_text(encoding='utf-8')
p2n = _json.dumps(_p2n).replace('</', '<\\/')  # Generator als Text für den Web Worker (läuft auch bei file://)
html = template.replace('/*__P2N__*/', p2n).replace('/*__CORE__*/', core).replace('/*__BLOCKS__*/', blocks).replace('/*__PRESETS__*/', presets).replace('/*__COLOURS__*/', colours).replace('/*__I18N__*/', i18n).replace('/*__FONT__*/', font).replace('/*__FONT_SMALL__*/', font_small)
# Bilder als verlustfreies WebP (kleiner zum Herunterladen; Pixel genau gleich). block-icons: 2 Reihen (WebP max. 16383 px breit)
from PIL import Image as _Img
import hashlib as _hl
_assets = source_dir.parent / 'assets'
for _n in ('textures', 'block-cubes', 'block-icons', 'textures-extra'):
    _src, _dst = _assets / f'{_n}.png', _assets / f'{_n}.webp'
    if _dst.exists() and _dst.stat().st_mtime >= _src.stat().st_mtime: continue
    _im = _Img.open(_src).convert('RGBA')
    if _n == 'block-icons':  # 48-px-Icons in 2 Reihen zu je 183
        _k = (_im.width // 48 + 1) // 2; _two = _Img.new('RGBA', (_k * 48, 144), (0, 0, 0, 0))  # Reihe 2 bei y 96: leerer Streifen dazwischen (kein Durchscheinen beim Verkleinern)
        for _i in range(_im.width // 48): _two.paste(_im.crop((_i * 48, 0, _i * 48 + 48, 48)), ((_i % _k) * 48, (_i // _k) * 96))
        _im = _two
    _im.save(_dst, 'WEBP', lossless=True, exact=True, quality=100, method=6)
# Versionsnummer an die Dateien hängen: neue Datei = neue Adresse (Browser-Speicher bleibt sonst gültig)
for _n in ('textures.webp', 'block-cubes.webp', 'block-icons.webp', 'textures-extra.webp', 'png2nbt.js'):
    _h = _hl.sha1((_assets / _n).read_bytes()).hexdigest()[:8]
    html = html.replace(f'assets/{_n}', f'assets/{_n}?v={_h}')
(source_dir.parent / 'index.html').write_text(html, encoding='utf-8')
print(len(html))
