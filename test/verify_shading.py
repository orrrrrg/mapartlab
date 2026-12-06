"""Simuliert die Kartenfarben aus den exportierten NBT-Dateien und vergleicht mit der Vorschau.
Plattform (Mud) liegt unter y=0; Noobline steht auf z=0."""
import gzip, json, zipfile, sys
import struct
_src = open('verify.py').read().split('\n')
_i = next(k for k, l in enumerate(_src) if l.startswith('def parse'))
_j = next(k for k in range(_i + 1, len(_src)) if _src[k] and not _src[k][0].isspace())
exec('\n'.join(_src[_i:_j]))
e = json.load(open('expected_shading.json')); W = e['W']
names, cs, tones, rgba, T = e['nbt'], e['cs'], e['tones'], e['rgba'], e['tonesRGB']
mud_cs = cs[names.index('minecraft:mud')]
z = zipfile.ZipFile('shade_split.zip'); ok = True; cnt = [0, 0, 0]
for mz in range(2):
    for mx in range(2):
        n = parse(gzip.decompress(z.read(f'shade_{mx}_{mz}.nbt')))
        pal = [p['Name'] for p in n['palette']]
        top = {}
        for b in n['blocks']:
            x, y, zz = b['pos']; top[(x, zz)] = (y, pal[b['state']], b['pos'])
        bad = 0
        for x in range(128):
            for r in range(128):
                p = (mz * 128 + r) * W + mx * 128 + x
                cur = top.get((x, r + 1)); north = top.get((x, r))
                hc = cur[0] if cur else -1; hn = north[0] if north else -1
                c = cs[names.index(cur[1])] if cur else mud_cs
                if cur and any(cs[i] == c and names[i] == cur[1] for i in range(len(cs))) and c == '10': t = 2
                else: t = 2 if hc > hn else 1 if hc == hn else 0
                cnt[t] += 1
                exp_rgb = T[c][t]
                if t != tones[p] or exp_rgb != rgba[p*4:p*4+3]: bad += 1
        print(f'shade_{mx}_{mz}.nbt: Abweichungen Ton/Farbe = {bad}')
        ok &= bad == 0
print('Töne dunkel/normal/hell:', cnt)
print('SCHATTIERUNG OK' if ok else 'FEHLER')
