// Prüft Staircase: Ton jedes Pixels = Höhenvergleich mit dem obersten Block nördlich (inkl. Noobline)
const fs = require('fs'); const M = require('./core.js'); const B = JSON.parse(fs.readFileSync('blocks.json'));
const W = 128, H = 128, rgba = new Uint8ClampedArray(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 4; rgba[p] = (x * 2) % 256; rgba[p + 1] = (y * 2) % 256; rgba[p + 2] = (x ^ y) % 256; rgba[p + 3] = 255; }
let ok = true;
const WC = B.findIndex((b) => b.nbt === 'minecraft:white_carpet');
for (const noobline of ['mirror', 'none', WC]) for (const tech of Object.keys(M.TECH).filter((t) => t !== 'flat')) for (const dither of ['floyd', 'dizzy', 'bayer4']) {
  const q = M.processImage(rgba, W, H, W, H, B, B.map(() => true), { dither, tech, noobline });
  const placed = M.buildTileBlocks(q.indices, W, 0, 0, B, { tech, tones: q.tones, noobline });
  const top = new Map(); let maxY = 0, bad = 0, dup = new Set(), clash = 0;
  for (const b of placed) { const k = b.x + ',' + b.z; if (!top.has(k) || b.y > top.get(k).y) top.set(k, b); maxY = Math.max(maxY, b.y); const kk = k + ',' + b.y; if (dup.has(kk)) clash++; dup.add(kk); }
  const toneCount = [0, 0, 0];
  const dz = noobline === 'none' ? 0 : 1, floor = Math.min(...placed.map((b) => b.y)) - 1;
  // Noobline none: gedachte (in der Plattform verbaute) Noobline in der Höhe, die sie mit Noobline hätte
  let virt = null;
  if (noobline === 'none') {
    const pm = M.buildTileBlocks(q.indices, W, 0, 0, B, { tech, tones: q.tones, noobline: 'mirror' }), tm = new Map();
    for (const b of pm) { const k = b.x + ',' + b.z; if (!tm.has(k) || b.y > tm.get(k).y) tm.set(k, b); }
    virt = (x) => { const shift = top.get(x + ',0').y - tm.get(x + ',1').y; return { y: tm.get(x + ',0').y + shift }; };
  }
  for (let z = dz; z < H + dz; z++) for (let x = 0; x < W; x++) {
    const b = top.get(x + ',' + z), n = top.get(x + ',' + (z - 1)) || (virt ? virt(x) : { y: floor }), p = (z - dz) * W + x;
    if (b.key !== q.indices[p]) bad++;
    if (B[b.key].cs === '10') continue;
    const t = b.y > n.y ? 2 : b.y === n.y ? 1 : 0; toneCount[q.tones[p]]++;
    if (t !== q.tones[p]) bad++;
  }
  const minY = Math.min(...placed.map((b) => b.y));
  console.log(String(noobline).padEnd(6), tech.padEnd(9), dither.padEnd(7), 'Höhe', maxY + 1, 'Töne', toneCount.join('/'), 'Fehler', bad, 'Doppelt', clash, 'minY', minY);
  if (bad || clash || minY !== 0) ok = false;
}
console.log(ok ? 'STAIRCASE OK' : 'STAIRCASE FEHLER');

// Flat: Töne aus der Quantisierung = nachgerechnete Töne (none wie eine verbaute Noobline)
for (const noobline of ['mirror', 'none', WC]) for (const dither of ['floyd', 'atkinson']) {
  const q = M.processImage(rgba, W, H, W, H, B, B.map(() => true), { dither, noobline });
  const r = M.retoneFlat ? null : null;
  const isP = B.map(M.isPlat), isW = B.map((b) => b.cs === '10');
  let bad = 0;
  for (let p = 0; p < W * H; p++) {
    const y = Math.floor(p / W), first = y === 0, i = q.indices[p];
    const nm = first ? false : isP[q.indices[p - W]], mir = first && noobline === 'mirror'; // none = wie eine feste (verbaute) Noobline
    const t = isW[i] ? 2 : isP[i] ? (nm || mir ? 1 : 0) : (nm ? 2 : 1);
    if (t !== q.tones[p]) bad++;
  }
  const placed = M.buildTileBlocks(q.indices, W, 0, 0, B, { tech: 'flat', noobline });
  const zs = placed.map((b) => b.z);
  const row0 = new Set(placed.filter((b) => b.z === 0).map((b) => b.key));
  console.log('flat', String(noobline).padEnd(6), dither, 'Noobline-Blöcke', row0.size, typeof noobline === 'number' ? (row0.has(WC) && row0.size === 1 ? 'nur white_carpet' : 'FALSCH') : '', 'Tonfehler', bad, 'z', Math.min(...zs), '-', Math.max(...zs));
  if (bad) ok = false;
}
console.log(ok ? 'ALLES OK' : 'FEHLER');
