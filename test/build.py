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
(source_dir.parent / 'index.html').write_text(html, encoding='utf-8')
print(len(html))
