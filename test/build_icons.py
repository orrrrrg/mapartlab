# Rendert Inventar-Icons (wie im Spiel: GUI-Ansicht 30°/225°) aus den Minecraft-1.21.4-Modellen
import json, os, sys, math
import numpy as np
from PIL import Image
A = sys.argv[1]  # .../assets/minecraft
S = 48           # Ausgabe 48 px (2× für scharfe 24-px-Anzeige)
def jl(p):
    with open(p) as f: return json.load(f)
def strip(n): return n.split(':', 1)[1] if ':' in n else n
_tex = {}
def tex(name):
    name = strip(name)
    if name in _tex: return _tex[name]
    p = f'{A}/textures/{name}.png'
    if not os.path.exists(p): _tex[name] = None; return None
    im = Image.open(p).convert('RGBA'); w, h = im.size
    if h > w: im = im.crop((0, 0, w, w))  # animiert: erstes Bild
    _tex[name] = np.asarray(im).astype(np.float32); return _tex[name]
def model(name):
    name = strip(name); p = f'{A}/models/{name}.json'
    m = jl(p); chain = [m]
    while 'parent' in chain[-1]:
        par = strip(chain[-1]['parent'])
        if par.startswith('builtin/'): chain.append({'builtin': par}); break
        chain.append(jl(f'{A}/models/{par}.json'))
    textures, elements, display, builtin = {}, None, None, None
    for c in reversed(chain):
        textures.update(c.get('textures', {}))
        if 'elements' in c: elements = c['elements']
        if 'display' in c and 'gui' in c['display']: display = c['display']['gui']
        if 'builtin' in c: builtin = c['builtin']
    def res(t, d=0):
        while t and t.startswith('#') and d < 10: t = textures.get(t[1:]); d += 1
        return t
    return {'tex': {k: res(v) for k, v in textures.items()}, 'el': elements, 'gui': display, 'builtin': builtin, 'chain': chain}
def rotm(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    if axis == 'x': return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    if axis == 'y': return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def faces_of(e):
    (x0, y0, z0), (x1, y1, z1) = e['from'], e['to']
    L = lambda a, b, t: a + (b - a) * t
    return {
        'up': (lambda u, v: (L(x0, x1, u), y1, L(z0, z1, v)), [x0, z0, x1, z1]),
        'down': (lambda u, v: (L(x0, x1, u), y0, L(z1, z0, v)), [x0, 16 - z1, x1, 16 - z0]),
        'north': (lambda u, v: (L(x1, x0, u), L(y1, y0, v), z0), [16 - x1, 16 - y1, 16 - x0, 16 - y0]),
        'south': (lambda u, v: (L(x0, x1, u), L(y1, y0, v), z1), [x0, 16 - y1, x1, 16 - y0]),
        'west': (lambda u, v: (x0, L(y1, y0, v), L(z0, z1, u)), [z0, 16 - y1, z1, 16 - y0]),
        'east': (lambda u, v: (x1, L(y1, y0, v), L(z1, z0, u)), [16 - z1, 16 - y1, 16 - z0, 16 - y0]),
    }
def render3d(m, tints, extra=None):
    gui = m['gui'] or {'rotation': [30, 225, 0], 'translation': [0, 0, 0], 'scale': [0.625] * 3}
    rx, ry, rz = gui.get('rotation', [0, 0, 0]); sc = gui.get('scale', [1, 1, 1])[0]; tr = gui.get('translation', [0, 0, 0])
    R = rotm('x', rx) @ rotm('y', ry) @ rotm('z', rz)
    img = np.zeros((S, S, 4), np.float32); zb = np.full((S, S), -1e9)
    k = S / 16.0
    ys, xs = np.mgrid[0:S, 0:S]; px = (xs + 0.5) / k - 8; py = 8 - (ys + 0.5) / k  # Bildschirm in Modelleinheiten
    for e in m['el'] or []:
        er = e.get('rotation')
        def xf(p):
            p = np.array(p, float)
            if er:
                o = np.array(er['origin'], float); Mx = rotm(er['axis'], er['angle']); q = Mx @ (p - o)
                if er.get('rescale'):
                    f = 1 / math.cos(math.radians(abs(er['angle']))); ax = 'xyz'.index(er['axis'])
                    for i in range(3):
                        if i != ax: q[i] *= f
                p = q + o
            p = p - 8
            if extra is not None: p = extra @ p
            p = R @ p * sc + np.array(tr, float)
            return p
        F = faces_of(e)
        for d, f in e.get('faces', {}).items():
            if d not in F: continue
            t = tex(m['tex'].get(f['texture'][1:], f['texture']) if f['texture'].startswith('#') else f['texture'])
            if t is None: continue
            pos, duv = F[d]; uv = f.get('uv', duv)
            Ap = xf(pos(0, 0)); E1 = xf(pos(1, 0)) - Ap; E2 = xf(pos(0, 1)) - Ap
            ON = {'up': (0, 1, 0), 'down': (0, -1, 0), 'north': (0, 0, -1), 'south': (0, 0, 1), 'west': (-1, 0, 0), 'east': (1, 0, 0)}[d]
            n = xf(np.array(ON, float) + 8) - xf(np.array([8.0, 8.0, 8.0]))  # Aussen-Normale der Fläche (nach allen Drehungen)
            nl = np.linalg.norm(n)
            if nl < 1e-6: continue
            n = n / nl
            det = E1[0] * E2[1] - E1[1] * E2[0]
            if abs(det) < 1e-6: continue
            dx = px - Ap[0]; dy = py - Ap[1]
            u = (dx * E2[1] - dy * E2[0]) / det; v = (E1[0] * dy - E1[1] * dx) / det
            ok = (u >= 0) & (u < 1) & (v >= 0) & (v < 1)
            if not ok.any(): continue
            z = Ap[2] + u * E1[2] + v * E2[2]
            rot = f.get('rotation', 0)
            uu, vv = u, v
            if rot == 90: uu, vv = v, 1 - u
            elif rot == 180: uu, vv = 1 - u, 1 - v
            elif rot == 270: uu, vv = 1 - v, u
            th, tw = t.shape[:2]
            tu = (uv[0] + (uv[2] - uv[0]) * uu) / 16 * tw; tv = (uv[1] + (uv[3] - uv[1]) * vv) / 16 * th
            ti = np.clip(np.floor(tv).astype(int), 0, th - 1); tj = np.clip(np.floor(tu).astype(int), 0, tw - 1)
            col = t[ti, tj]
            vis = ok & (col[..., 3] > 127) & (z > zb)
            if not vis.any(): continue
            sh = 1.0 if n[1] > 0.5 else 0.5 if n[1] < -0.5 else (0.84 if n[0] < 0 else 0.68)
            if not f.get('shade', e.get('shade', True)) is not False: pass
            rgb = col[..., :3] * sh
            ti_ = f.get('tintindex')
            if ti_ is not None and ti_ < len(tints) and tints[ti_] is not None: rgb = rgb * np.array(tints[ti_]) / 255
            img[vis, :3] = rgb[vis]; img[vis, 3] = 255; zb[vis] = z[vis]
    return img
def flat(m, tints):
    img = np.zeros((S, S, 4), np.float32)
    for li in range(3):
        t = tex(m['tex'].get(f'layer{li}', '')) if m['tex'].get(f'layer{li}') else None
        if t is None: continue
        im = Image.fromarray(t.astype(np.uint8)).resize((S, S), Image.NEAREST); a = np.asarray(im).astype(np.float32)
        if li < len(tints) and tints[li] is not None: a[..., :3] *= np.array(tints[li]) / 255
        m_ = a[..., 3] > 127; img[m_] = a[m_]
    return img
def find_model(o):
    if isinstance(o, dict):
        if o.get('type', '').endswith('model') and 'model' in o: return o
        for k in ('fallback', 'on_false', 'model'):
            if k in o and isinstance(o[k], dict):
                r = find_model(o[k]);
                if r: return r
        for k in ('cases', 'entries'):
            for c in o.get(k, []) or []:
                r = find_model(c.get('model', c));
                if r: return r
    return None
def tint_rgb(t):
    if t is None: return None
    ty = t.get('type', '')
    if 'constant' in ty: v = t['value'] & 0xFFFFFF; return ((v >> 16) & 255, (v >> 8) & 255, v & 255)
    if 'grass' in ty: return (0x79, 0xC0, 0x5A)
    if 'foliage' in ty: return (0x48, 0xB5, 0x18)
    if 'dye' in ty or 'firework' in ty or 'potion' in ty or 'map' in ty: v = t.get('default', 0xFFFFFF) & 0xFFFFFF; return ((v >> 16) & 255, (v >> 8) & 255, v & 255)
    return None
def render_id(bid):
    base, var = (bid.split('@') + [''])[:2]
    if base == 'air': return None
    if base == 'water':
        m = {'tex': {'all': 'block/water_still'}, 'el': [{'from': [0, 0, 0], 'to': [16, 16, 16], 'faces': {d: {'texture': '#all', 'tintindex': 0} for d in ['up', 'north', 'south', 'east', 'west', 'down']}}], 'gui': None}
        return render3d(m, [(0x3F, 0x76, 0xE4)])
    ip = f'{A}/items/{base}.json'
    if not os.path.exists(ip): return None
    it = jl(ip)['model']; fm = find_model(it)
    if not fm: return None
    tints = [tint_rgb(t) for t in fm.get('tints', [])]
    m = model(fm['model'])
    extra = None
    if var == 'h': extra = rotm('y', 90) @ rotm('x', 90)  # liegender Stamm (axis x)
    if m['el']: return render3d(m, tints, extra)
    if m['builtin'] == 'builtin/generated' or 'layer0' in m['tex']: return flat(m, tints)
    return None
ids = json.load(open(sys.argv[2])); out = []; names = []
for bid in ids:
    try: r = render_id(bid)
    except Exception as ex: print('ERR', bid, ex); r = None
    if r is None: print('skip', bid); continue
    out.append(r.clip(0, 255).astype(np.uint8)); names.append(bid)
sheet = np.concatenate(out, axis=1)
Image.fromarray(sheet).save(sys.argv[3]); json.dump(names, open(sys.argv[4], 'w'))
print(len(names), 'icons')
