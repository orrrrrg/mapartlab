# Builds assets/textures-extra.png (32 px cells): '#top' = own top face, '#side' = side of slabs/stairs and blocks with a distinct top (Minecraft 1.21.4 assets in /tmp/mca); newer blocks: flat faces from their 3D icons; leaves tinted like in the inventory
from PIL import Image
A='/tmp/mca/assets/minecraft'
C=json.load(open('/home/claude/v3/new/test/colours.json')); cols=C['colours'] if 'colours' in C else C
ids=sorted({e['id'] for l in cols.values() for e in l})
def strip(n): return n.split(':',1)[1] if ':' in n else n
def jl(p): return json.load(open(p))
def model(name):
    name=strip(name); chain=[]; p=f'{A}/models/{name}.json'
    if not os.path.exists(p): return None
    m=jl(p); chain=[m]
    while 'parent' in chain[-1]:
        par=strip(chain[-1]['parent'])
        if par.startswith('builtin/'): break
        pp=f'{A}/models/{par}.json'
        if not os.path.exists(pp): break
        chain.append(jl(pp))
    tex={}; el=None
    for c in reversed(chain):
        tex.update(c.get('textures',{}))
        if 'elements' in c: el=c['elements']
    def res(t,d=0):
        while t and t.startswith('#') and d<10: t=tex.get(t[1:]); d+=1
        return strip(t) if t else None
    return {'tex':{k:res(v) for k,v in tex.items()},'el':el,'chain':[strip(c.get('parent','')) for c in chain]}
def item_model(i):
    p=f'{A}/items/{i}.json'
    if os.path.exists(p):
        m=jl(p).get('model',{})
        if m.get('type')=='minecraft:model': return strip(m['model'])
    return 'block/'+i
def faces(m):
    up=side=None
    for e in (m['el'] or []):
        f=e.get('faces',{})
        if 'up' in f and up is None: up=f['up']['texture']
        for s in ('south','east','north','west'):
            if s in f and side is None: side=f[s]['texture']
    r=lambda t: m['tex'].get(t[1:]) if t and t.startswith('#') else (strip(t) if t else None)
    return r(up), r(side)
out={}; miss=[]
for i in ids:
    m=model(item_model(i))
    if not m or not m['el']: miss.append(i); continue
    up,side=faces(m)
    special = i.endswith('_slab') or i.endswith('_stairs') or i=='sculk_shrieker'
    if special: out[i+'#side']=side
    if up and up!=side: out[i+'#top']=up; out[i+'#side']=side # Seite auch: textures.png zeigt bei Stämmen die Oberseite (Kartenfarbe)
print('missing',len(miss), [x for x in miss if x.endswith(('_slab','_stairs'))][:40])
keys=sorted(k for k,v in out.items() if v and os.path.exists(f'{A}/textures/{v}.png') and k not in ('grass_block#top','tnt#top','grindstone#top','composter#top','mangrove_roots#top','grass_block#side','tnt#side','grindstone#side','composter#side','mangrove_roots#side'))
print(len(keys)); print([k for k in keys if k.endswith('#top')])
atlas=Image.new('RGBA',(32*len(keys),32),(0,0,0,0))
for n,k in enumerate(keys):
    im=Image.open(f'{A}/textures/{out[k]}.png').convert('RGBA'); w,h=im.size
    if h>w: im=im.crop((0,0,w,w))
    atlas.paste(im.resize((32,32),Image.NEAREST),(n*32,0))
atlas.save('/home/claude/v3/new/assets/textures-extra.png', optimize=True)
json.dump(keys,open('/tmp/tx/keys.json','w'))
print(os.path.getsize('/home/claude/v3/new/assets/textures-extra.png'))

# ── Flache Texturen für neue Blöcke, die in textures.png nur als 3D-Würfel-Icon vorliegen (Oberseite/linke Seite entzerrt) ──
T=Image.open('/home/claude/v3/new/assets/textures.png').convert('RGBA')
pos={}
for cs,l in cols.items():
    for e in l: pos.setdefault(e['id'],(int(cs),e['i']))
import re
flat={}
def cell(n): r,c=pos[n]; return T.crop((c*32,r*32,c*32+32,r*32+32))
def unwarp(im, face):
    out=Image.new('RGBA',(16,16))
    for j in range(16):
        for i in range(16):
            u,v=(i+.5)/16,(j+.5)/16
            if face=='top': x=16+14*(u-v); y=7.5*(u+v)
            else: x=2+14*u; y=7.5+7.5*u+16*v
            p=im.getpixel((min(31,int(x)),min(31,int(y))))
            if face=='left': p=tuple(min(255,int(ch/0.8)) for ch in p[:3])+(255,)
            out.putpixel((i,j),p[:3]+(255,))
    return out.resize((32,32),Image.NEAREST)
for n in pos:
    if not re.search(r'cinnabar|sulfur|poplar',n) or re.search(r'slab|stairs|spike|shelf|leaves',n): continue
    im=cell(n)
    if max(im.getpixel(p)[3] for p in [(0,0),(31,0),(0,31),(31,31)])>10 or im.getpixel((16,16))[3]<200: continue
    if re.search(r'_log$',n): flat[n+'#top']=unwarp(im,'top'); flat[n+'#side']=unwarp(im,'left')
    else: flat[n]=unwarp(im,'top')
# Laub: Minecraft-Textur (grau) mit der Laubfarbe einfärben (wie im Inventar); Löcher bleiben durchsichtig
TINT={'oak_leaves':0x48B518,'jungle_leaves':0x48B518,'acacia_leaves':0x48B518,'dark_oak_leaves':0x48B518,'spruce_leaves':0x619961,'birch_leaves':0x80A755,'mangrove_leaves':0x92C810}
def tint(path,rgb,alpha=1.0):
    im=Image.open(path).convert('RGBA'); r,g,b=(rgb>>16)&255,(rgb>>8)&255,rgb&255; o=Image.new('RGBA',im.size)
    for y in range(im.height):
        for x in range(im.width):
            p=im.getpixel((x,y)); o.putpixel((x,y),(p[0]*r//255,p[1]*g//255,p[2]*b//255,int(p[3]*alpha)))
    return o.resize((32,32),Image.NEAREST)
for n,c in TINT.items(): flat[n]=tint(f'{A}/textures/block/{n}.png',c)
# Leaf Litter (erst ab 1.21.5, nicht in den Texturen): Eichenlaub-Muster in trockenem Braun, nur die halbe Fläche bedeckt
_ll=tint(f'{A}/textures/block/oak_leaves.png',0xA0703A)
_m=Image.open(f'{A}/textures/block/acacia_leaves.png').convert('RGBA').resize((32,32),Image.NEAREST)
for y in range(32):
    for x in range(32):
        if (x//4+y//4)%2 and _m.getpixel((x,y))[3]>0: _ll.putpixel((x,y),(0,0,0,0))
flat['leaf_litter']=_ll
print('flat', sorted(flat))
allk=keys+sorted(flat)
atlas=Image.new('RGBA',(32*len(allk),32),(0,0,0,0))
for n,k in enumerate(allk):
    if k in flat: atlas.paste(flat[k],(n*32,0)); continue
    im=Image.open(f'{A}/textures/{out[k]}.png').convert('RGBA'); w,h=im.size
    if h>w: im=im.crop((0,0,w,w))
    atlas.paste(im.resize((32,32),Image.NEAREST),(n*32,0))
atlas.save('/home/claude/v3/new/assets/textures-extra.png', optimize=True)
json.dump(allk,open('/tmp/tx/keys.json','w')); print(len(allk), os.path.getsize('/home/claude/v3/new/assets/textures-extra.png'))
