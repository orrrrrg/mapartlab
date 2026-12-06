import gzip
import json
import struct
import sys
import zipfile


def parse(data):
    offset = 0

    def read(size):
        nonlocal offset
        chunk = data[offset:offset + size]
        offset += size
        return chunk

    def string():
        length, = struct.unpack('>H', read(2))
        return read(length).decode()

    def value(tag):
        if tag == 3:
            return struct.unpack('>i', read(4))[0]
        if tag == 8:
            return string()
        if tag == 9:
            entry_type = read(1)[0]
            length = value(3)
            return [value(entry_type) for _ in range(length)]
        if tag == 10:
            compound = {}
            while entry_type := read(1)[0]:
                key = string()
                compound[key] = value(entry_type)
            return compound
        raise ValueError(f'Unexpected NBT tag: {tag}')

    assert read(1) == b'\x0a'
    string()
    result = value(10)
    assert offset == len(data)
    return result


with open('expected.json') as fixture:
    expected = json.load(fixture)

names = expected['nbt']
NONE = 0xFFFF
found_waterlogged_leaves = False
found_mud_pixel = found_mud_noobline = found_none_pixel = False
with zipfile.ZipFile(sys.argv[1]) as archive:
    assert archive.testzip() is None
    assert len(archive.namelist()) == 4
    for mz in range(2):
        for mx in range(2):
            name = f'test_{mx}_{mz}.nbt'
            nbt = parse(gzip.decompress(archive.read(name)))
            palette = nbt['palette']
            placed = {tuple(block['pos']): palette[block['state']] for block in nbt['blocks']}
            assert len(placed) == len(nbt['blocks'])
            assert nbt['DataVersion'] == 4189

            indices = expected['indices']
            width = expected['W']
            lookup = {}
            for z in range(129):
                row = max(0, z - 1) + 128 * mz
                for x in range(128):
                    index = indices[row * width + 128 * mx + x]
                    if index == NONE:
                        assert (x, 0, z) not in placed, (name, x, z)
                        found_none_pixel = True
                        continue
                    if names[index] == 'minecraft:mud':
                        # Mud als Bildfarbe: kein Block, Mud-Plattform liegt darunter
                        assert (x, 0, z) not in placed, (name, x, z)
                        found_mud_pixel = True
                        found_mud_noobline |= z == 0
                        continue
                    state = {'Name': names[index]}
                    args = expected['args'][index]
                    if args:
                        state['Properties'] = args
                    lookup[(x, 0, z)] = state
                    if names[index] == 'minecraft:oak_leaves':
                        assert state['Properties']['waterlogged'] == 'true'
                        assert state['Properties']['persistent'] == 'true'
                        found_waterlogged_leaves = True

            assert placed == lookup, name
            assert nbt['size'] == [128, 1, 129], name
            # Palette: nur exportierte Bildblöcke, kein Mud, keine Luft, keine Duplikate
            assert all(state['Name'] not in ('minecraft:mud', 'minecraft:air') for state in palette), name
            assert {block['state'] for block in nbt['blocks']} == set(range(len(palette))), name
            assert len({json.dumps(state, sort_keys=True) for state in palette}) == len(palette), name
            if (mx, mz) == (1, 1):
                # Mud-only Split: leer, Datei trotzdem vorhanden
                assert nbt['blocks'] == [] and palette == [], name
            if (mx, mz) == (1, 0):
                # freie Kanten links/oben: Offsets bleiben fest (keine Normalisierung)
                assert min(x for x, _, _ in placed) == 2, name
                assert min(z for _, _, z in placed) == 3, name
            if (mx, mz) == (0, 1):
                assert max(x for x, _, _ in placed) == 126, name
                assert max(z for _, _, z in placed) == 127, name
            print(f'{name}: {len(placed)} Blöcke, Noobline und Blockzustände OK')

assert found_waterlogged_leaves and found_none_pixel
assert found_mud_pixel and found_mud_noobline
