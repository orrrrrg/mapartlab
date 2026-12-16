/* Mapart-Kern: Vorverarbeitung, Farbabgleich, Dithering, NBT-Split-Export.
 * Abgeleitet aus DaMapArts (GPL-3.0, github.com/iiroak/DaMapArts).
 * Feste Werte: Java 1.21.4. Tech: Flat (Plattform-Lücken als Farbe) oder Staircase (Classic, Valley u. a.),
 * Noobline = oberste Reihe jedes Tiles eine Reihe nach Norden kopiert,
 * Export nur Bildblöcke auf y=0 mit festen X/Z-Offsets.
 * Dieser Teil läuft auch im Web Worker: keine DOM-Zugriffe. */
const MAPART = (() => {
  const MC_VERSION = '1.21.4';
  const DATA_VERSION = 4189;
  const SUPPORT_BLOCK = 'minecraft:mud';
  const TILE = 128;
  const NONE = 0xffff;
  // Kartenfarbtöne je Farbgruppe: [dunkel, normal, hell] (DaMapArts coloursJSON, tonesRGB)
  const TONES = {"0":[[89,125,39],[109,153,48],[127,178,56]],"1":[[174,164,115],[213,201,140],[247,233,163]],"2":[[140,140,140],[171,171,171],[199,199,199]],"3":[[180,0,0],[220,0,0],[255,0,0]],"4":[[112,112,180],[138,138,220],[160,160,255]],"5":[[117,117,117],[144,144,144],[167,167,167]],"6":[[0,87,0],[0,106,0],[0,124,0]],"7":[[115,118,129],[141,144,158],[164,168,184]],"8":[[106,76,54],[130,94,66],[151,109,77]],"9":[[79,79,79],[96,96,96],[112,112,112]],"10":[[45,45,180],[55,55,220],[64,64,255]],"11":[[100,84,50],[123,102,62],[143,119,72]],"12":[[180,177,172],[220,217,211],[255,252,245]],"13":[[180,180,180],[220,220,220],[255,255,255]],"14":[[152,89,36],[186,109,44],[216,127,51]],"15":[[125,53,152],[153,65,186],[178,76,216]],"16":[[72,108,152],[88,132,186],[102,153,216]],"17":[[161,161,36],[197,197,44],[229,229,51]],"18":[[89,144,17],[109,176,21],[127,204,25]],"19":[[170,89,116],[208,109,142],[242,127,165]],"20":[[53,53,53],[65,65,65],[76,76,76]],"21":[[108,108,108],[132,132,132],[153,153,153]],"22":[[53,89,108],[65,109,132],[76,127,153]],"23":[[89,44,125],[109,54,153],[127,63,178]],"24":[[36,53,125],[44,65,153],[51,76,178]],"25":[[72,53,36],[88,65,44],[102,76,51]],"26":[[72,89,36],[88,109,44],[102,127,51]],"27":[[108,36,36],[132,44,44],[153,51,51]],"28":[[17,17,17],[21,21,21],[25,25,25]],"29":[[176,168,54],[215,205,66],[250,238,77]],"30":[[64,154,150],[79,188,183],[92,219,213]],"31":[[52,90,180],[63,110,220],[74,128,255]],"32":[[0,153,40],[0,187,50],[0,217,58]],"33":[[91,60,34],[111,74,42],[129,86,49]],"34":[[79,1,0],[96,1,0],[112,2,0]],"35":[[147,124,113],[180,152,138],[209,177,161]],"36":[[112,57,25],[137,70,31],[159,82,36]],"37":[[105,61,76],[128,75,93],[149,87,108]],"38":[[79,76,97],[96,93,119],[112,108,138]],"39":[[131,93,25],[160,114,31],[186,133,36]],"40":[[72,82,37],[88,100,45],[103,117,53]],"41":[[112,54,55],[138,66,67],[160,77,78]],"42":[[40,28,24],[49,35,30],[57,41,35]],"43":[[95,75,69],[116,92,84],[135,107,98]],"44":[[61,64,64],[75,79,79],[87,92,92]],"45":[[86,51,62],[105,62,75],[122,73,88]],"46":[[53,43,64],[65,53,79],[76,62,92]],"47":[[53,35,24],[65,43,30],[76,50,35]],"48":[[53,57,29],[65,70,36],[76,82,42]],"49":[[100,42,32],[122,51,39],[142,60,46]],"50":[[26,15,11],[31,18,13],[37,22,16]],"51":[[133,33,34],[163,41,42],[189,48,49]],"52":[[104,44,68],[127,54,83],[148,63,97]],"53":[[64,17,20],[79,21,25],[92,25,29]],"54":[[15,88,94],[18,108,115],[22,126,134]],"55":[[40,100,98],[50,122,120],[58,142,140]],"56":[[60,31,43],[74,37,53],[86,44,62]],"57":[[14,127,93],[17,155,114],[20,180,133]],"58":[[70,70,70],[86,86,86],[100,100,100]],"59":[[152,123,103],[186,150,126],[216,175,147]],"60":[[89,117,105],[109,144,129],[127,167,150]]};
  const DARK = 0, NORMAL = 1, LIGHT = 2;
  const WATER_CS = '10';
  // Ozean-Plattform: die Lücken zeigen sehr kräftiges Wasserblau – nur nehmen, wenn es wirklich klar am besten passt
  // (Abstand im Quadrat ×4 = doppelte Distanz), sonst ein normaler Block mit ähnlicher Farbe
  const OCEAN_PEN = 4;
  // Plattform-Eintrag: im Flach-Modus eine Lücke, durch die die Plattform darunter sichtbar ist
  const isPlat = (b) => (b.platform !== undefined ? !!b.platform : b.nbt === SUPPORT_BLOCK);
  // Tech-Modi: erlaubte Töne und Höhenverfahren
  const TECH = {
    flat: { tones: null },
    classic: { tones: [DARK, NORMAL, LIGHT], heights: 'classic' },
    valley: { tones: [DARK, NORMAL, LIGHT], heights: 'valley' },
    upwards: { tones: [NORMAL, LIGHT], heights: 'valley' },
    downwards: { tones: [DARK, NORMAL], heights: 'valley' },
    fulllight: { tones: [LIGHT], heights: 'classic' },
    fulldark: { tones: [DARK], heights: 'classic' },
  };
  const techOf = (o) => TECH[o && o.tech] || TECH.flat;
  // Noobline: 'mirror' = oberste Bildreihe kopiert (Standard), 'none' = keine, sonst ein fester Block
  // (Index in blocks, { nbt, support } für einen Block ausserhalb der Liste, oder 'block' für die Berechnung)
  const noobMode = (v) => (v === false || v === 'none' ? 'none' : v === undefined || v === true || v === 'mirror' ? 'mirror' : 'block');

  const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

  // ── Farbräume ──
  // "lab": wie bisher (DaMapArts "mapartcraft-default", D50)
  const labLin = (v) => { v /= 255; return v <= 0.04045 ? v / 12 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const LAB_LIN = Float64Array.from({ length: 256 }, (_, i) => labLin(i)); // ganze Werte 0–255: Tabelle (gleiche Zahlen, schneller)
  const labLinOf = (v) => ((v | 0) === v && v >= 0 && v < 256 ? LAB_LIN[v] : labLin(v));
  function rgb2lab(r, g, b) {
    const r1 = labLinOf(r), g1 = labLinOf(g), b1 = labLinOf(b);
    const x = (0.43605202 * r1 + 0.3850816 * g1 + 0.14308742 * b1) / 0.964221;
    const y = 0.22249159 * r1 + 0.71688604 * g1 + 0.060621485 * b1;
    const z = (0.013929122 * r1 + 0.097097 * g1 + 0.7141855 * b1) / 0.825211;
    const f = (t) => (t > 0.008856452 ? Math.cbrt(t) : (903.2963 * t + 16) / 116);
    const fx = f(x), fy = f(y), fz = f(z);
    return [2.55 * (116 * fy - 16) + 0.5, 500 * (fx - fy) + 0.5, 200 * (fy - fz) + 0.5];
  }
  const lin = (c) => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  // CIELAB D50 (für CIEDE2000)
  function rgb2lab50(r, g, b) {
    const r1 = lin(r), g1 = lin(g), b1 = lin(b);
    const x = (0.436065742824811 * r1 + 0.3851514688337912 * g1 + 0.14307845442264197 * b1) / 0.9642956764295676;
    const y = 0.22249319175623702 * r1 + 0.7168870538238823 * g1 + 0.06061979053616537 * b1;
    const z = (0.013923904500943465 * r1 + 0.09708128566574634 * g1 + 0.7140993584005155 * b1) / 0.8251046025104603;
    const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
    const fx = f(x), fy = f(y), fz = f(z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }
  // Oklab (Björn Ottosson), ×100 skaliert
  function rgb2oklab(r, g, b) {
    const R = lin(r), G = lin(g), B = lin(b);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2024326453 * G + 0.6892648928 * B);
    return [
      100 * (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s),
      100 * (1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s),
      100 * (0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s),
    ];
  }
  // CIEDE2000 (quadriert), wL gewichtet den Helligkeitsterm
  function ciede2000Sq(A, B, wL) {
    const [L1, a1, b1] = A, [L2, a2, b2] = B;
    const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2;
    const Cm7 = Math.pow(Cm, 7), G = 0.5 * (1 - Math.sqrt(Cm7 / (Cm7 + 6103515625)));
    const ap1 = a1 * (1 + G), ap2 = a2 * (1 + G);
    const Cp1 = Math.hypot(ap1, b1), Cp2 = Math.hypot(ap2, b2);
    let h1 = ap1 === 0 && b1 === 0 ? 0 : Math.atan2(b1, ap1); if (h1 < 0) h1 += 2 * Math.PI;
    let h2 = ap2 === 0 && b2 === 0 ? 0 : Math.atan2(b2, ap2); if (h2 < 0) h2 += 2 * Math.PI;
    const dL = L2 - L1, dC = Cp2 - Cp1, zero = Cp1 * Cp2 === 0;
    let dh = zero ? 0 : h2 - h1;
    if (dh > Math.PI) dh -= 2 * Math.PI; else if (dh < -Math.PI) dh += 2 * Math.PI;
    const dH = 2 * Math.sqrt(Cp1 * Cp2) * Math.sin(dh / 2);
    const Lp = (L1 + L2) / 2, Cp = (Cp1 + Cp2) / 2;
    let hp = h1 + h2;
    if (!zero) { hp = (h1 + h2) / 2; if (Math.abs(h1 - h2) > Math.PI) hp += hp < Math.PI ? Math.PI : -Math.PI; }
    const T = 1 - 0.17 * Math.cos(hp - Math.PI / 6) + 0.24 * Math.cos(2 * hp) + 0.32 * Math.cos(3 * hp + Math.PI / 30) - 0.2 * Math.cos(4 * hp - 63 * Math.PI / 180);
    const Lm = (Lp - 50) ** 2;
    const SL = 1 + 0.015 * Lm / Math.sqrt(20 + Lm), SC = 1 + 0.045 * Cp, SH = 1 + 0.015 * Cp * T;
    const dT = (30 * Math.PI / 180) * Math.exp(-((((180 / Math.PI) * hp - 275) / 25) ** 2));
    const Cp7 = Math.pow(Cp, 7), RT = -2 * Math.sqrt(Cp7 / (Cp7 + 6103515625)) * Math.sin(2 * dT);
    const l = dL / SL, c = dC / SC, h = dH / SH;
    return wL * l * l + c * c + h * h + RT * c * h;
  }
  // Lab mit Blau-Korrektur: CIELAB hält sehr kräftiges Blau für näher an Lila als an die anderen Blautöne
  // (bekannte Schwäche, z. B. ohne Wasserfarbe bei CrubTech → purple_concrete statt blue_concrete).
  // Nur für Zielfarben im kräftigen Blau (Oklab-Farbton 235–295°, Sättigung ab 14) wird stufenlos Oklab beigemischt,
  // alle anderen Farben rechnen genau wie vorher.
  const BLUE_K = 10; // Oklab-Abstand² × 10 ≈ Lab-Abstand² (Median über alle Kartenfarben)
  function labBlue(r, g, b) {
    const L = rgb2lab(r, g, b), o = rgb2oklab(r, g, b);
    const h = (Math.atan2(o[2], o[1]) * 180 / Math.PI + 360) % 360, C = Math.hypot(o[1], o[2]);
    const th = h < 235 || h > 295 ? 0 : h < 250 ? (h - 235) / 15 : h > 285 ? (295 - h) / 10 : 1;
    const tc = C <= 14 ? 0 : C >= 20 ? 1 : (C - 14) / 6;
    L.push(th * tc, o[0], o[1], o[2]); return L;
  }
  function labBlueDist(a, b, w) {
    const d = w * (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2, t = a[3];
    if (!t) return d;
    return (1 - t) * d + t * BLUE_K * (w * (a[4] - b[4]) ** 2 + (a[5] - b[5]) ** 2 + (a[6] - b[6]) ** 2);
  }
  const SPACES = {
    lab: { conv: labBlue, dist: labBlueDist },
    oklab: { conv: rgb2oklab, dist: (a, b, w) => w * (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 },
    ciede2000: { conv: rgb2lab50, dist: ciede2000Sq },
    lab50: { conv: rgb2lab50, dist: (a, b, w) => w * (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 }, // CIE76 D50 (wie MapartCraft «Better colour»)
    rgb: { conv: (r, g, b) => [r, g, b], dist: (a, b, w) => w * (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 }, // euklidisch in RGB
    rgbw: { conv: (r, g, b) => [r, g, b], dist: (a, b, w) => { const rm = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return (2 + rm / 256) * dr * dr + 4 * w * dg * dg + (2 + (255 - rm) / 256) * db * db; } }, // RGB gewichtet («redmean»)
  };

  // ── Vorverarbeitung ──
  /** Flächenmittel-Verkleinerung (exakte Überdeckung), separabel. src/dst: Float32Array RGB */
  function areaResize(src, sw, sh, dw, dh) {
    const pass = (inp, iw, ih, ow, horizontal) => {
      const n = horizontal ? iw : ih, m = ow, lines = horizontal ? ih : iw;
      const out = new Float32Array((horizontal ? ow * ih : iw * ow) * 3);
      const scale = n / m;
      for (let o = 0; o < m; o++) {
        const s0 = o * scale, s1 = s0 + scale;
        for (let line = 0; line < lines; line++) {
          let r = 0, g = 0, b = 0;
          for (let s = Math.floor(s0); s < Math.min(n, Math.ceil(s1)); s++) {
            const w = Math.min(s1, s + 1) - Math.max(s0, s);
            const i = (horizontal ? line * iw + s : s * iw + line) * 3;
            r += inp[i] * w; g += inp[i + 1] * w; b += inp[i + 2] * w;
          }
          const j = (horizontal ? line * ow + o : o * iw + line) * 3;
          out[j] = r / scale; out[j + 1] = g / scale; out[j + 2] = b / scale;
        }
      }
      return out;
    };
    const h = pass(src, sw, sh, dw, true);
    return pass(h, dw, sh, dh, false);
  }

  /** Nächster Nachbar (Pixel-Mitte): harte Kanten, keine Mischfarben – für Pixel Art */
  function nearestResize(src, sw, sh, dw, dh) {
    const out = new Float32Array(dw * dh * 3);
    for (let y = 0; y < dh; y++) {
      const sy = Math.min(sh - 1, Math.floor((y + 0.5) * sh / dh));
      for (let x = 0; x < dw; x++) {
        const sx = Math.min(sw - 1, Math.floor((x + 0.5) * sw / dw)), i = (sy * sw + sx) * 3, j = (y * dw + x) * 3;
        out[j] = src[i]; out[j + 1] = src[i + 1]; out[j + 2] = src[i + 2];
      }
    }
    return out;
  }
  /** Lanczos-3 (separabel): schärfer als das Flächenmittel; Kern beim Verkleinern entsprechend breiter */
  function lanczosResize(src, sw, sh, dw, dh) {
    const L = (x) => { if (x === 0) return 1; if (x <= -3 || x >= 3) return 0; const px = Math.PI * x; return 3 * Math.sin(px) * Math.sin(px / 3) / (px * px); };
    const pass = (inp, iw, ih, ow, horizontal) => {
      const n = horizontal ? iw : ih, lines = horizontal ? ih : iw, scale = n / ow, sup = 3 * Math.max(1, scale), inv = 1 / Math.max(1, scale);
      const out = new Float32Array((horizontal ? ow * ih : iw * ow) * 3);
      for (let o = 0; o < ow; o++) {
        const c = (o + 0.5) * scale - 0.5, s0 = Math.max(0, Math.floor(c - sup + 1)), s1 = Math.min(n - 1, Math.floor(c + sup));
        const wts = []; let tot = 0;
        for (let s = s0; s <= s1; s++) { const w = L((s - c) * inv); wts.push(w); tot += w; }
        for (let line = 0; line < lines; line++) {
          let r = 0, g = 0, b = 0;
          for (let s = s0, k = 0; s <= s1; s++, k++) {
            const i = (horizontal ? line * iw + s : s * iw + line) * 3, w = wts[k];
            r += inp[i] * w; g += inp[i + 1] * w; b += inp[i + 2] * w;
          }
          const j = (horizontal ? line * ow + o : o * iw + line) * 3;
          out[j] = Math.min(255, Math.max(0, r / tot)); out[j + 1] = Math.min(255, Math.max(0, g / tot)); out[j + 2] = Math.min(255, Math.max(0, b / tot));
        }
      }
      return out;
    };
    return pass(pass(src, sw, sh, dw, true), dw, sh, dh, false);
  }

  /** RGBA (Uint8) → RGB-Float über Hintergrundfarbe, dann auf Zielgrösse (Scaling: smooth = Flächenmittel, pixel, lanczos) */
  function toRgbFloat(rgba, sw, sh, dw, dh, bg, method = 'smooth') {
    const n = sw * sh, f = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = rgba[i * 4 + 3] / 255;
      for (let k = 0; k < 3; k++) f[i * 3 + k] = rgba[i * 4 + k] * a + bg[k] * (1 - a);
    }
    if (sw === dw && sh === dh) return f;
    return method === 'pixel' ? nearestResize(f, sw, sh, dw, dh) : method === 'lanczos' ? lanczosResize(f, sw, sh, dw, dh) : areaResize(f, sw, sh, dw, dh);
  }

  /** Rot-/Grün-/Blauanteil, Helligkeit, Kontrast, Sättigung (Prozent, 100 = unverändert) */
  function adjust(f, brightness, contrast, saturation, red = 100, green = 100, blue = 100) {
    if (red !== 100 || green !== 100 || blue !== 100) {
      const gr = red / 100, gg = green / 100, gb = blue / 100;
      for (let i = 0; i < f.length; i += 3) {
        f[i] = Math.min(255, f[i] * gr); f[i + 1] = Math.min(255, f[i + 1] * gg); f[i + 2] = Math.min(255, f[i + 2] * gb);
      }
    }
    if (brightness === 100 && contrast === 100 && saturation === 100) return;
    const br = brightness / 100, c = contrast / 100, s = saturation / 100;
    const m = [
      0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
      0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
      0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
    ];
    for (let i = 0; i < f.length; i += 3) {
      let r = f[i] * br, g = f[i + 1] * br, b = f[i + 2] * br;
      r = (r - 127.5) * c + 127.5; g = (g - 127.5) * c + 127.5; b = (b - 127.5) * c + 127.5;
      f[i] = m[0] * r + m[1] * g + m[2] * b;
      f[i + 1] = m[3] * r + m[4] * g + m[5] * b;
      f[i + 2] = m[6] * r + m[7] * g + m[8] * b;
      for (let k = 0; k < 3; k++) f[i + k] = f[i + k] < 0 ? 0 : f[i + k] > 255 ? 255 : f[i + k];
    }
  }

  /** Bilateral-Filter (aus DaMapArts): glättet Flächen, erhält Kanten */
  function bilateral(f, w, h, sigmaSpace, sigmaColor, radius) {
    const ks = 2 * radius + 1, sp = new Float32Array(ks * ks);
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++)
      sp[(dy + radius) * ks + dx + radius] = Math.exp((dx * dx + dy * dy) / (-2 * sigmaSpace * sigmaSpace));
    const cden = -2 * sigmaColor * sigmaColor;
    const copy = new Float32Array(f);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = (y * w + x) * 3, cr = copy[c], cg = copy[c + 1], cb = copy[c + 2];
      let sr = 0, sg = 0, sb = 0, ws = 0;
      for (let dy = -radius; dy <= radius; dy++) {
        const ny = y + dy; if (ny < 0 || ny >= h) continue;
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx; if (nx < 0 || nx >= w) continue;
          const q = (ny * w + nx) * 3, dr = cr - copy[q], dg = cg - copy[q + 1], db = cb - copy[q + 2];
          const wt = sp[(dy + radius) * ks + dx + radius] * Math.exp((dr * dr + dg * dg + db * db) / cden);
          sr += copy[q] * wt; sg += copy[q + 1] * wt; sb += copy[q + 2] * wt; ws += wt;
        }
      }
      f[c] = sr / ws; f[c + 1] = sg / ws; f[c + 2] = sb / ws;
    }
  }

  /** Sobel-Kantenmaske 0…1 (aus DaMapArts) */
  function edgeMask(f, w, h, threshold) {
    const n = w * h, gray = new Float32Array(n), m = new Float32Array(n);
    for (let i = 0; i < n; i++) gray[i] = 0.299 * f[i * 3] + 0.587 * f[i * 3 + 1] + 0.114 * f[i * 3 + 2];
    if (w < 3 || h < 3) return m;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const g = (dx, dy) => gray[(y + dy) * w + x + dx];
      const gx = -g(-1, -1) + g(1, -1) - 2 * g(-1, 0) + 2 * g(1, 0) - g(-1, 1) + g(1, 1);
      const gy = -g(-1, -1) - 2 * g(0, -1) - g(1, -1) + g(-1, 1) + 2 * g(0, 1) + g(1, 1);
      m[y * w + x] = Math.min(1, Math.hypot(gx, gy) / Math.max(1, threshold));
    }
    for (let x = 0; x < w; x++) { m[x] = m[w + x]; m[(h - 1) * w + x] = m[(h - 2) * w + x]; }
    for (let y = 0; y < h; y++) { m[y * w] = m[y * w + 1]; m[y * w + w - 1] = m[y * w + w - 2]; }
    return m;
  }

  // ── Dithering-Verfahren ──
  const KERNELS = {
    floyd: { div: 16, k: [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]] },
    atkinson: { div: 8, k: [[1, 0, 1], [2, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]] },
    sierralite: { div: 4, k: [[1, 0, 2], [-1, 1, 1], [0, 1, 1]] },
    jjn: { div: 48, k: [[1, 0, 7], [2, 0, 5], [-2, 1, 3], [-1, 1, 5], [0, 1, 7], [1, 1, 5], [2, 1, 3], [-2, 2, 1], [-1, 2, 3], [0, 2, 5], [1, 2, 3], [2, 2, 1]] },
  };
  // weitere Fehlerverteilungen (Matrizen wie bei MapartCraft: Zeile 0 = aktuelle Zeile, Spalte 2 = aktuelles Pixel)
  const fromMatrix = (m, div) => ({ div, k: m.flatMap((row, dy) => row.map((wgt, c) => [c - 2, dy, wgt])).filter(([dx, dy, wgt]) => wgt && (dy > 0 || dx > 0)) });
  Object.assign(KERNELS, {
    stucki: fromMatrix([[0, 0, 0, 8, 4], [2, 4, 8, 4, 2], [1, 2, 4, 2, 1]], 42),
    burkes: fromMatrix([[0, 0, 0, 8, 4], [2, 4, 8, 4, 2]], 32),
    sierra: fromMatrix([[0, 0, 0, 5, 3], [2, 4, 5, 4, 2], [0, 2, 3, 2, 0]], 32),
    sierra2: fromMatrix([[0, 0, 0, 4, 3], [1, 2, 3, 2, 1]], 16),
    fan: fromMatrix([[0, 0, 0, 7, 0], [1, 3, 5, 0, 0]], 16),
    shiaufan: fromMatrix([[0, 0, 0, 4, 0], [1, 1, 2, 0, 0]], 8),
    shiaufan2: fromMatrix([[0, 0, 0, 0, 8], [1, 1, 2, 4, 0]], 16),
  });
  const BAYER4 = [[1, 9, 3, 11], [13, 5, 15, 7], [4, 12, 2, 10], [16, 8, 14, 6]];
  const BAYER3 = [[1, 8, 4], [7, 6, 3], [5, 2, 9]];
  const VOID14 = [
    [132, 188, 9, 79, 51, 19, 136, 90, 156, 103, 30, 96, 185, 74], [23, 87, 114, 172, 143, 106, 35, 167, 10, 61, 152, 129, 41, 111],
    [169, 138, 46, 29, 65, 189, 83, 55, 125, 190, 81, 14, 157, 57], [8, 62, 187, 122, 155, 7, 109, 178, 25, 101, 39, 177, 94, 124],
    [84, 149, 97, 18, 89, 134, 45, 146, 70, 162, 140, 73, 31, 182], [116, 28, 164, 48, 179, 66, 165, 15, 121, 49, 6, 128, 154, 53],
    [191, 59, 127, 82, 117, 22, 107, 78, 174, 93, 192, 64, 100, 13], [77, 145, 5, 186, 38, 150, 193, 40, 135, 24, 118, 32, 171, 133],
    [36, 173, 104, 67, 130, 80, 4, 98, 58, 160, 71, 142, 54, 95], [115, 21, 50, 159, 20, 147, 170, 123, 184, 12, 105, 181, 3, 166],
    [153, 88, 183, 119, 92, 43, 68, 26, 85, 148, 44, 86, 126, 69], [17, 137, 72, 11, 194, 113, 161, 139, 52, 112, 163, 27, 195, 47],
    [175, 108, 42, 144, 34, 75, 2, 102, 196, 16, 76, 141, 110, 91], [33, 63, 158, 99, 168, 120, 180, 60, 37, 131, 176, 56, 1, 151],
  ];
  const BAYER2 = [[1, 3], [4, 2]];
  const BAYER8 = [[1, 33, 9, 41, 3, 35, 11, 43], [49, 17, 57, 25, 51, 19, 59, 27], [13, 45, 5, 37, 15, 47, 7, 39], [61, 29, 53, 21, 63, 31, 55, 23], [4, 36, 12, 44, 2, 34, 10, 42], [52, 20, 60, 28, 50, 18, 58, 26], [16, 48, 8, 40, 14, 46, 6, 38], [64, 32, 56, 24, 62, 30, 54, 22]];
  const CLUSTER4 = [[13, 6, 7, 14], [5, 1, 2, 8], [12, 4, 3, 9], [16, 11, 10, 15]];
  const HALFTONE8 = [[25, 11, 13, 27, 36, 48, 50, 38], [9, 1, 3, 15, 46, 60, 62, 52], [23, 7, 5, 17, 44, 58, 64, 54], [31, 21, 19, 29, 34, 42, 56, 40], [35, 47, 49, 37, 26, 12, 14, 28], [45, 59, 61, 51, 10, 2, 4, 16], [43, 57, 63, 53, 24, 8, 6, 18], [33, 41, 55, 39, 32, 22, 20, 30]];
  const ORDERED = { bayer2: BAYER2, bayer3: BAYER3, bayer4: BAYER4, bayer8: BAYER8, cluster4: CLUSTER4, halftone8: HALFTONE8, bluenoise: VOID14 };
  // Muster drehen (wie MapartCraft): Schwelle aus der gedrehten, periodisch fortgesetzten Matrix, bilinear geglättet
  function rotatedThreshold(m, x, y, cos, sin) {
    const n = m.length, c = (n - 1) / 2, dx = (x % n) - c, dy = (y % n) - c;
    const sx = c + dx * cos + dy * sin, sy = c - dx * sin + dy * cos;
    const x0 = Math.floor(sx), y0 = Math.floor(sy), tx = sx - x0, ty = sy - y0, wr = (v) => ((v % n) + n) % n;
    const a = m[wr(y0)][wr(x0)], b = m[wr(y0)][wr(x0 + 1)], d = m[wr(y0 + 1)][wr(x0)], e = m[wr(y0 + 1)][wr(x0 + 1)];
    const top = a + (b - a) * tx, bot = d + (e - d) * tx;
    return top + (bot - top) * ty;
  }
  const ORDERED_AMP = 64; // Musteramplitude bei 100 % Stärke

  // Schneller Farbspeicher (24-Bit-Farbe → Zahl ≥ 0, sonst -1): offene Adressierung statt Map, wächst bei Bedarf
  function IntMap() { this.bits = 12; this.keys = new Int32Array(1 << 12).fill(-1); this.vals = new Int32Array(1 << 12); this.n = 0; }
  IntMap.prototype.get = function (k) {
    const keys = this.keys, m = keys.length - 1;
    for (let i = Math.imul(k, -1640531535) >>> (32 - this.bits); ; i = (i + 1) & m) { const kk = keys[i]; if (kk === k) return this.vals[i]; if (kk === -1) return -1; }
  };
  IntMap.prototype.set = function (k, v) {
    if (++this.n * 2 > this.keys.length) { // verdoppeln
      const ok = this.keys, ov = this.vals; this.bits++; this.keys = new Int32Array(1 << this.bits).fill(-1); this.vals = new Int32Array(1 << this.bits);
      for (let i = 0; i < ok.length; i++) if (ok[i] !== -1) this.put(ok[i], ov[i]);
    }
    this.put(k, v);
  };
  IntMap.prototype.put = function (k, v) {
    const keys = this.keys, m = keys.length - 1;
    let i = Math.imul(k, -1640531535) >>> (32 - this.bits); while (keys[i] !== -1 && keys[i] !== k) i = (i + 1) & m;
    keys[i] = k; this.vals[i] = v;
  };

  const DEFAULTS = {
    dither: 'floyd', strength: 100, serpentine: false, calmDark: true, edgeMask: false, edgeThreshold: 40,
    space: 'lab', lumWeight: 1, brightness: 100, contrast: 100, saturation: 100, red: 100, green: 100, blue: 100, maxColours: 0,
    denoise: false, denoiseStrength: 25, background: [255, 255, 255], tech: 'flat', noobline: 'mirror',
    rotation: 0, gamma: 100, autoLevels: false, denoiseMethod: 'none', islands: 0, autoPalette: 0, resize: 'smooth',
  };

  /**
   * Farbabgleich mit Kartenschattierung im Flach-Modus. Alles liegt auf y=0 über der Mud-Plattform:
   *   Block nach Block = normal, Block nach Mud-Lücke = hell (Lücke liegt tiefer),
   *   Mud nach Block = dunkel, Mud nach Mud = normal, Wasser = immer hell (Tiefe 1).
   * Erste Reihe jedes Splits: Noobline ist eine Kopie → immer normal.
   * f: vorverarbeitetes RGB-Float. Liefert indices, tones, rgba (Vorschau mit echten Kartenfarben).
   */
  function quantizeFloat(f, width, height, blocks, enabled, o) {
    o = { ...DEFAULTS, ...o };
    const space = SPACES[o.space] || SPACES.lab;
    const wL = o.lumWeight;
    const tech = techOf(o);
    // Plattform «Void» liefert keine Farbe (durchsichtig); bei Staircase gibt es keine Plattform-Lücken
    const usable = blocks.map((b, i) => !!enabled[i] && !(isPlat(b) && (b.isVoid || b.noGaps || tech.tones)));
    if (!usable.some(Boolean)) throw new Error('No blocks selected.');
    const isMud = blocks.map(isPlat);
    const isWater = blocks.map((b) => b.cs === WATER_CS && !isPlat(b));
    const holeTone = (b, t) => (b.holeTone !== undefined ? b.holeTone : t); // Ocean: tiefes Wasser, immer dunkel
    // Noobline none: Vorschau wie mit Noobline (viele haben sie in der Plattform schon fest verbaut) – keine hellere erste Reihe
    const nm = noobMode(o.noobline) === 'none' ? 'block' : noobMode(o.noobline); // wie eine feste Noobline-Reihe auf Kartenhöhe
    const buildPals = (us) => {
    // Zustand 0 = Block davor (oder erste Reihe), 1 = Mud-Lücke davor
    let pals = [0, 1].map((st) => {
      const list = [];
      blocks.forEach((b, i) => {
        if (!us[i]) return;
        const tone = isWater[i] ? LIGHT : isMud[i] ? holeTone(b, st === 1 ? NORMAL : DARK) : (st === 1 ? LIGHT : NORMAL);
        const rgb = (TONES[b.cs] || [b.rgb, b.rgb, b.rgb])[tone];
        list.push({ i, tone, rgb, c: space.conv(...rgb), pen: isMud[i] && b.water ? OCEAN_PEN : 1 });
      });
      return { list, cache: new IntMap() };
    });
    if (tech.tones) { // Staircase: jeder Block in allen erlaubten Tönen, keine Lücken; Wasser immer hell
      const list = [];
      blocks.forEach((b, i) => {
        if (!us[i]) return;
        for (const tone of isWater[i] ? [LIGHT] : tech.tones) {
          const rgb = (TONES[b.cs] || [b.rgb, b.rgb, b.rgb])[tone];
          list.push({ i, tone, rgb, c: space.conv(...rgb) });
        }
      });
      const pal = { list, cache: new IntMap() };
      pals[0] = pals[1] = pal;
      isMud.fill(false);
    }
    // Ohne Noobline liegt nördlich der ersten Reihe nur die Plattform (tiefer):
    // Flat → wie nach einer Lücke; Staircase → erste Reihe immer hell
    // Flat: Kopie → erste Reihe normal; fester Block → wie nach einem Block; keine → wie nach einer Lücke
    let firstRowPal = nm === 'none' && !tech.tones ? pals[1] : nm === 'block' && !tech.tones ? pals[0] : nm === 'none' ? (() => {
      const list = [];
      blocks.forEach((b, i) => {
        if (!us[i]) return;
        const rgb = (TONES[b.cs] || [b.rgb, b.rgb, b.rgb])[LIGHT];
        list.push({ i, tone: LIGHT, rgb, c: space.conv(...rgb) });
      });
      return { list, cache: new IntMap() };
    })() : tech.tones ? pals[0] : (() => { // erste Reihe: Mud normal (Noobline leer), Blöcke normal
      const list = [];
      blocks.forEach((b, i) => {
        if (!us[i]) return;
        const tone = isWater[i] ? LIGHT : isMud[i] ? holeTone(b, NORMAL) : NORMAL;
        const rgb = (TONES[b.cs] || [b.rgb, b.rgb, b.rgb])[tone];
        list.push({ i, tone, rgb, c: space.conv(...rgb), pen: isMud[i] && b.water ? OCEAN_PEN : 1 });
      });
      return { list, cache: new IntMap() };
    })();
      return { pals, firstRowPal };
    };
    const { pals, firstRowPal } = buildPals(usable);
    // Erste Reihe ohne Nachbar im Norden: Flat ohne Noobline nur ganz oben (die Karten liegen lückenlos auf gleicher Höhe,
    // nördlich jeder weiteren Karte steht die letzte Reihe der vorherigen); sonst die erste Reihe jeder Karte
    const firstRow = (y) => (nm === 'none' && !tech.tones ? y + (o.yOffset || 0) === 0 : y % TILE === 0);
    // Gewinn-Messung: für jeden nicht gewählten Block zählen, an wie vielen Stellen er näher an der (gedithterten)
    // Zielfarbe läge als der gewählte Block – also ob er beim Anwählen Pixel bekäme (gleiche Töne/Regeln wie oben)
    const cand = o.gainCands ? blocks.map((b, i) => !!o.gainCands[i] && !usable[i] && !isPlat(b)) : null;
    const gp = cand && cand.some(Boolean) ? buildPals(cand) : null;
    const gain = gp ? new Uint32Array(blocks.length) : null, gainLists = [];
    const gpOf = (pal) => (pal === firstRowPal ? gp.firstRowPal : pal === pals[1] ? gp.pals[1] : gp.pals[0]);
    function nearest(p, r, g, b) {
      const key = (r << 16) | (g << 8) | b;
      const hit = p.cache.get(key);
      if (hit >= 0) return p.list[hit];
      const c = space.conv(r, g, b);
      let best = 0, bd = Infinity;
      for (let j = 0; j < p.list.length; j++) { const q = p.list[j], d = space.dist(c, q.c, wL) * (q.pen || 1); if (d < bd) { bd = d; best = j; } }
      p.cache.set(key, best);
      return p.list[best];
    }

    const n = width * height;
    const buf = new Float32Array(f);
    const em = o.edgeMask ? edgeMask(f, width, height, o.edgeThreshold) : null;
    const strength = Math.max(0, Math.min(200, o.strength)) / 100;
    const rot = (o.rotation || 0) * Math.PI / 180, rcos = Math.cos(rot), rsin = Math.sin(rot);
    const kernel = KERNELS[o.dither];
    const calm = !!kernel && o.calmDark !== false; // nur bei Fehlerverteilung (Floyd usw.): sonst keine hellen Farbpunkte im Dunkeln
    const matrix = ORDERED[o.dither];
    const indices = new Uint16Array(n).fill(NONE);
    const tones = new Uint8Array(n);
    const out = new Uint8ClampedArray(n * 4);
    if (o.dither === 'dizzy') {
      dizzy(buf, width, height, em, strength, firstRowPal, pals, isMud, nearest, indices, tones, firstRow);
      return tech.tones ? colourise(indices, tones, blocks) : retone(indices, width, height, blocks, isMud, isWater, nm, o.yOffset || 0);
    }
    // «Improved pattern» (Paar-Dithering): die zwei nächsten Kartenfarben suchen, die Zielfarbe auf die Strecke dazwischen
    // projizieren und mit einem Bayer-8×8-Schwellwert eine der beiden wählen – ruhiges Muster ohne Fehlerverschleppung
    const pairOf = (pal, r, g, b) => {
      const key = (r << 16) | (g << 8) | b; pal.pcache = pal.pcache || new Map();
      let hit = pal.pcache.get(key); if (hit) return hit;
      const c = space.conv(r, g, b); let a = null, b2 = null, da = Infinity, db = Infinity;
      for (const e of pal.list) { const d = space.dist(c, e.c, wL) * (e.pen || 1); if (d < da) { b2 = a; db = da; a = e; da = d; } else if (d < db) { b2 = e; db = d; } }
      let t = 0;
      if (b2) { const vx = b2.rgb[0] - a.rgb[0], vy = b2.rgb[1] - a.rgb[1], vz = b2.rgb[2] - a.rgb[2], L = vx * vx + vy * vy + vz * vz; t = L ? Math.max(0, Math.min(1, ((r - a.rgb[0]) * vx + (g - a.rgb[1]) * vy + (b - a.rgb[2]) * vz) / L)) : 0; }
      hit = { a, b: b2 || a, t }; pal.pcache.set(key, hit); return hit;
    };
    const pairMode = o.dither === 'pair';
    const prevMud = new Uint8Array(width);
    for (let y = 0; y < height; y++) {
      const first = firstRow(y);
      const rtl = o.serpentine && kernel && (y & 1) === 1;
      for (let s = 0; s < width; s++) {
        const x = rtl ? width - 1 - s : s;
        const p = y * width + x;
        let r = buf[p * 3], g = buf[p * 3 + 1], b = buf[p * 3 + 2];
        if (calm) { // «Calm dark areas»: aufgestauter Fehler darf die Farbe nur begrenzt verschieben – je dunkler, desto weniger
          const fr = f[p * 3], fg = f[p * 3 + 1], fb = f[p * 3 + 2], lim = 20 + 0.5 * Math.max(fr, fg, fb);
          r = r < fr - lim ? fr - lim : r > fr + lim ? fr + lim : r; g = g < fg - lim ? fg - lim : g > fg + lim ? fg + lim : g; b = b < fb - lim ? fb - lim : b > fb + lim ? fb + lim : b;
          buf[p * 3] = r; buf[p * 3 + 1] = g; buf[p * 3 + 2] = b;
        }
        const damp = em ? 1 - em[p] : 1;
        if (matrix && strength > 0 && damp > 0.2) {
          const nm = matrix.length;
          const yy = y + (o.yOffset || 0); // grosse Maparts: Streifen setzen das Muster nahtlos fort
          const mv = rot ? rotatedThreshold(matrix, x, yy, rcos, rsin) : matrix[yy % nm][x % nm];
          const t = (mv / (nm * nm + 1) - 0.5) * ORDERED_AMP * strength * damp;
          r += t; g += t; b += t;
        }
        const pal = first ? firstRowPal : pals[prevMud[x]];
        let c;
        if (pairMode && damp > 0.2) {
          const pr = pairOf(pal, clamp(r), clamp(g), clamp(b)), yy = y + (o.yOffset || 0);
          const thr = (BAYER8[yy % 8][x % 8] - 0.5) / 64;
          c = pr.t * Math.min(1, strength) > thr ? pr.b : pr.a;
        } else c = nearest(pal, clamp(r), clamp(g), clamp(b));
        if (gain) { // welche nicht gewählten Blöcke wären hier näher? Je Farbe nur einmal rechnen (gleiches Ergebnis, viel schneller)
          const cr = clamp(r), cg = clamp(g), cb = clamp(b), key = (cr << 16) | (cg << 8) | cb, gpal = gpOf(pal);
          const gc = c.gcache || (c.gcache = new IntMap()); // je gewähltem Eintrag (gehört zu genau einer Palette)
          let h = gc.get(key), hits;
          if (h < 0) {
            const tc = space.conv(cr, cg, cb), bd = space.dist(tc, c.c, wL); hits = [];
            for (const e of gpal.list) if (space.dist(tc, e.c, wL) < bd && !hits.includes(e.i)) hits.push(e.i);
            h = gainLists.length; gainLists.push(hits); gc.set(key, h);
          } else hits = gainLists[h];
          for (let j = 0; j < hits.length; j++) gain[hits[j]]++;
        }
        prevMud[x] = isMud[c.i] ? 1 : 0;
        indices[p] = c.i; tones[p] = c.tone;
        out[p * 4] = c.rgb[0]; out[p * 4 + 1] = c.rgb[1]; out[p * 4 + 2] = c.rgb[2]; out[p * 4 + 3] = 255;
        if (!kernel || strength === 0) continue;
        const er = (clamp(buf[p * 3]) - c.rgb[0]) * strength, eg = (clamp(buf[p * 3 + 1]) - c.rgb[1]) * strength, eb = (clamp(buf[p * 3 + 2]) - c.rgb[2]) * strength;
        for (const [dx0, dy, wgt] of kernel.k) {
          const dx = rtl ? -dx0 : dx0;
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || nx >= width || ny >= height) continue;
          const q = ny * width + nx;
          const k = (wgt / kernel.div) * (em ? 1 - em[q] : 1); // an Kanten kein Fehler hinein
          buf[q * 3] += er * k; buf[q * 3 + 1] += eg * k; buf[q * 3 + 2] += eb * k;
        }
      }
    }
    return { indices, tones, rgba: out, gain };
  }

  /**
   * Dizzy Dithering (nach liamappelbe, gist c2c76ad1…): Pixel werden in zufälliger, aber fester Reihenfolge
   * verarbeitet; der Fehler geht zu gleichen Teilen an die noch offenen Nachbarn links, rechts, oben, unten.
   * Ergebnis: kein Richtungsmuster und keine «Würmer». Fester Startwert, damit Vorschau und Export gleich sind.
   */
  function dizzy(buf, width, height, em, strength, firstRowPal, pals, isMud, nearest, indices, tones, firstRow) {
    const n = width * height;
    const order = new Uint32Array(n);
    for (let i = 0; i < n; i++) order[i] = i;
    let s = 0x9e3779b9 ^ n; // mulberry32
    const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = order[i]; order[i] = order[j]; order[j] = t; }
    const done = new Uint8Array(n);
    const nb = [0, 0, 0, 0];
    for (let k = 0; k < n; k++) {
      const p = order[k], x = p % width, y = (p - x) / width;
      const r = clamp(buf[p * 3]), g = clamp(buf[p * 3 + 1]), b = clamp(buf[p * 3 + 2]);
      // Ton hängt vom nördlichen Nachbarn ab; ist der noch offen, wird «Block» angenommen (danach exakt nachgerechnet)
      const pal = firstRow(y) ? firstRowPal : pals[done[p - width] && isMud[indices[p - width]] ? 1 : 0];
      const c = nearest(pal, r, g, b);
      indices[p] = c.i; tones[p] = c.tone; done[p] = 1;
      if (strength === 0) continue;
      let m = 0;
      if (x + 1 < width && !done[p + 1]) nb[m++] = p + 1;
      if (y + 1 < height && !done[p + width]) nb[m++] = p + width;
      if (x > 0 && !done[p - 1]) nb[m++] = p - 1;
      if (y > 0 && !done[p - width]) nb[m++] = p - width;
      if (!m) continue;
      const er = (r - c.rgb[0]) * strength / m, eg = (g - c.rgb[1]) * strength / m, eb = (b - c.rgb[2]) * strength / m;
      for (let i = 0; i < m; i++) {
        const q = nb[i], f = em ? 1 - em[q] : 1;
        buf[q * 3] += er * f; buf[q * 3 + 1] += eg * f; buf[q * 3 + 2] += eb * f;
      }
    }
  }

  /** Vorschaufarben aus Block und Ton (Staircase: Ton frei wählbar) */
  function colourise(indices, tones, blocks) {
    const n = indices.length, out = new Uint8ClampedArray(n * 4);
    for (let p = 0; p < n; p++) {
      const i = indices[p]; if (i === NONE) continue;
      const rgb = (TONES[blocks[i].cs] || [blocks[i].rgb, blocks[i].rgb, blocks[i].rgb])[tones[p]];
      out[p * 4] = rgb[0]; out[p * 4 + 1] = rgb[1]; out[p * 4 + 2] = rgb[2]; out[p * 4 + 3] = 255;
    }
    return { indices, tones, rgba: out };
  }

  /** Töne und Vorschaufarben exakt aus den gewählten Blöcken bestimmen (Kartenschattierung im Flach-Modus) */
  function retone(indices, width, height, blocks, isMud, isWater, nm = 'mirror', yOff = 0) {
    nm = noobMode(nm); if (nm === 'none') nm = 'block'; // none: wie eine (in der Plattform verbaute) feste Noobline
    const n = width * height, tones = new Uint8Array(n), out = new Uint8ClampedArray(n * 4);
    for (let p = 0; p < n; p++) {
      // ohne Noobline (Flat): nur die oberste Reihe der ganzen Mapart hat im Norden nichts; an Kartengrenzen zählt die Reihe davor
      const i = indices[p], y = Math.floor(p / width), first = nm === 'none' ? y + yOff === 0 : y % TILE === 0;
      if (i === NONE) continue; // leer (durchsichtig)
      // erste Reihe: mit Noobline Kopie (normal), ohne Noobline liegt nördlich die Plattform (wie eine Lücke)
      const northMud = first ? nm === 'none' : isMud[indices[p - width]];
      const mirror = first && nm === 'mirror'; // Kopie: Lücke unter Lücke bzw. Block neben gleichem Block → normal
      const tone = isWater[i] ? LIGHT : isMud[i] ? (blocks[i].holeTone !== undefined ? blocks[i].holeTone : northMud || mirror ? NORMAL : DARK) : (northMud ? LIGHT : NORMAL);
      const rgb = (TONES[blocks[i].cs] || [blocks[i].rgb, blocks[i].rgb, blocks[i].rgb])[tone];
      tones[p] = tone; out[p * 4] = rgb[0]; out[p * 4 + 1] = rgb[1]; out[p * 4 + 2] = rgb[2]; out[p * 4 + 3] = 255;
    }
    return { indices, tones, rgba: out };
  }

  /**
   * Smart-Blockauswahl: Vollblöcke nach echtem Nutzen statt nach Häufigkeit.
   * 1. Pflicht: Ein Vollblock kommt sicher dazu, wenn er für eine erkennbare Fläche (≥ 0,1 % der Pixel, mind. 12)
   *    eine deutlich bessere Farbe liefert als alles andere (ΔE ≥ 8), z. B. Redstone-Block für kräftiges Rot.
   * 2. Nutzen: Auf einer verkleinerten Kopie wird mit denselben Dithering-Einstellungen gerechnet. Schritt für Schritt
   *    kommt der Vollblock dazu, der die Abweichung vom Original am stärksten senkt – aber nur, solange er sie um
   *    mindestens 1 % verbessert. Blöcke, die kaum einen Unterschied machen, bleiben weg.
   */
  function smartSelect(f, w, h, blocks, enabled, o) {
    // ── 1. Pflichtfarben (ohne Dithering, CIELAB) ──
    const s = Math.min(1, 256 / Math.max(w, h)), sw = Math.max(1, Math.round(w * s)), sh = Math.max(1, Math.round(h * s));
    const img = sw === w && sh === h ? f : areaResize(f, w, h, sw, sh);
    const m = sw * sh, labs = new Float32Array(m * 3);
    for (let p = 0; p < m; p++) { const L = rgb2lab50(img[p * 3], img[p * 3 + 1], img[p * 3 + 2]); labs[p * 3] = L[0]; labs[p * 3 + 1] = L[1]; labs[p * 3 + 2] = L[2]; }
    const distTo = (b) => {
      const t = rgb2lab50(...b.rgb), d = new Float32Array(m);
      for (let p = 0; p < m; p++) d[p] = Math.hypot(labs[p * 3] - t[0], labs[p * 3 + 1] - t[1], labs[p * 3 + 2] - t[2]);
      return d;
    };
    const cur = new Float32Array(m).fill(1000);
    blocks.forEach((b, i) => { if (!b.full && enabled[i]) { const d = distTo(b); for (let p = 0; p < m; p++) if (d[p] < cur[p]) cur[p] = d[p]; } });
    const dist = new Map();
    blocks.forEach((b, i) => { if (b.full && !b.alt) dist.set(i, distTo(b)); });
    const chosen = blocks.map(() => false);
    const minStrong = Math.max(12, 0.001 * m);
    for (;;) {
      let best = -1, bestStrong = 0;
      for (const [i, d] of dist) {
        if (chosen[i]) continue;
        let strong = 0;
        for (let p = 0; p < m; p++) if (cur[p] - d[p] >= 8) strong++;
        if (strong > bestStrong) { bestStrong = strong; best = i; }
      }
      if (best < 0 || bestStrong < minStrong) break;
      chosen[best] = true;
      const d = dist.get(best);
      for (let p = 0; p < m; p++) if (d[p] < cur[p]) cur[p] = d[p];
    }
    // ── 2. Nutzen mit Dithering auf kleiner Kopie ──
    const k = Math.min(1, 112 / Math.max(w, h)), tw = Math.max(8, Math.round(w * k)), th = Math.max(8, Math.round(h * k));
    const small = areaResize(f, w, h, tw, th);
    const withSet = (extra) => blocks.map((b, i) => (b.alt ? false : b.full ? chosen[i] || extra === i : !!enabled[i]));
    const evalDev = (en) => { const q = quantizeFloat(small, tw, th, blocks, en, o); return metrics(small, q.rgba, q.indices, tw, th).deviation; };
    // Kandidaten: Vollblöcke, die ein Probelauf mit allen Vollblöcken überhaupt nennenswert nutzt
    const trial = quantizeFloat(small, tw, th, blocks, blocks.map((b, i) => (b.alt ? false : b.full ? true : !!enabled[i])), o);
    const use = new Uint32Array(blocks.length);
    for (const i of trial.indices) use[i]++;
    let cands = blocks.map((b, i) => i).filter((i) => blocks[i].full && !blocks[i].alt && !chosen[i] && use[i] >= Math.max(3, 0.002 * tw * th));
    let dev = evalDev(withSet(-1));
    while (cands.length) {
      let best = -1, bestDev = dev;
      for (const i of cands) { const d = evalDev(withSet(i)); if (d < bestDev) { bestDev = d; best = i; } }
      if (best < 0 || dev - bestDev < 0.01 * dev) break;
      chosen[best] = true; dev = bestDev;
      cands = cands.filter((i) => i !== best);
    }
    return chosen;
  }

  /**
   * Seltene Blöcke nach Wirkung aussortieren (Piston-Clear und Vollblöcke, Mud bleibt immer).
   * Auf einer verkleinerten Kopie, mit denselben Dithering-Einstellungen, die seltensten zuerst:
   *   – unter 0,3 % der Pixel: immer weg,
   *   – unter 2 % der Pixel: weg, wenn die Abweichung vom Original dadurch um weniger als 1,25 % steigt
   *     (gemessen mit 9×9-Weichzeichnung, damit zufällige Dither-Umverteilung nicht zählt).
   * Ausnahme: gebündelte Sonderfarbe (≥ 50 % der Pixel mit gleichen Nachbarn, ΔE ≥ 15 zu allen anderen),
   * z. B. Redstone für eine rote Krawatte, bleibt.
   */
  /**
   * Kastenweichzeichnung (2R+1)², getrennt in Zeilen und Spalten, mit laufender Summe (gleiches Ergebnis wie Pixel
   * für Pixel aufsummieren, nur viel schneller). src: RGB (stride 3) oder RGBA (stride 4) → Float32Array RGB.
   */
  function boxBlur(src, stride, w, h, R) {
    const n = w * h, a = new Float32Array(n * 3), b = new Float32Array(n * 3);
    for (let y = 0; y < h; y++) for (let k = 0; k < 3; k++) {
      let s = 0, lo = 0, hi = -1; const row = y * w;
      for (let x = 0; x < w; x++) {
        const want = Math.min(w - 1, x + R); while (hi < want) { hi++; s += src[(row + hi) * stride + k]; }
        const from = Math.max(0, x - R); while (lo < from) { s -= src[(row + lo) * stride + k]; lo++; }
        a[(row + x) * 3 + k] = s / (hi - lo + 1);
      }
    }
    for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) {
      let s = 0, lo = 0, hi = -1;
      for (let y = 0; y < h; y++) {
        const want = Math.min(h - 1, y + R); while (hi < want) { hi++; s += a[(hi * w + x) * 3 + k]; }
        const from = Math.max(0, y - R); while (lo < from) { s -= a[(lo * w + x) * 3 + k]; lo++; }
        b[(y * w + x) * 3 + k] = s / (hi - lo + 1);
      }
    }
    return b;
  }
  // Abweichung mit 9×9-Weichzeichnung: ruhiger als 5×5, damit zufällige Dither-Umverteilung nicht als Unterschied zählt
  function smoothDev(ref, rgba, w, h) {
    const A = boxBlur(ref, 3, w, h, 4), B = boxBlur(rgba, 4, w, h, 4);
    let e = 0; for (let i = 0; i < A.length; i++) e += Math.abs(A[i] - B[i]);
    return e / A.length;
  }

  function pruneByImpact(f, w, h, blocks, en, o) {
    const k = Math.min(1, 160 / Math.max(w, h)), tw = Math.max(8, Math.round(w * k)), th = Math.max(8, Math.round(h * k));
    const small = areaResize(f, w, h, tw, th), n = tw * th;
    const cur = en.slice();
    const lab = blocks.map((b) => rgb2lab50(...b.rgb));
    let q = quantizeFloat(small, tw, th, blocks, cur, o);
    let dev = smoothDev(small, q.rgba, tw, th);
    const tried = new Set();
    for (let pass = 0; pass < 3; pass++) {
      const count = new Uint32Array(blocks.length), clustered = new Uint32Array(blocks.length);
      for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
        const p = y * tw + x, i = q.indices[p];
        count[i]++;
        let same = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if ((dx || dy) && nx >= 0 && ny >= 0 && nx < tw && ny < th && q.indices[ny * tw + nx] === i) same++;
        }
        if (same >= 3) clustered[i]++;
      }
      const used = blocks.map((b, i) => i).filter((i) => count[i] > 0);
      const cands = used.filter((i) => !isPlat(blocks[i]) && count[i] < 0.02 * n && !tried.has(i)).sort((a, b) => count[a] - count[b]);
      if (!cands.length) break;
      let changed = false;
      for (const i of cands) {
        tried.add(i);
        let gap = Infinity;
        for (const j of used) if (j !== i && cur[j]) gap = Math.min(gap, Math.hypot(lab[i][0] - lab[j][0], lab[i][1] - lab[j][1], lab[i][2] - lab[j][2]));
        if (clustered[i] >= 0.5 * count[i] && count[i] >= 0.0005 * n && gap >= 15) continue; // gebündelte Sonderfarbe bleibt
        cur[i] = false;
        if (count[i] < 0.003 * n) { q = quantizeFloat(small, tw, th, blocks, cur, o); dev = smoothDev(small, q.rgba, tw, th); changed = true; continue; } // sehr selten: immer weg
        const q2 = quantizeFloat(small, tw, th, blocks, cur, o);
        const d2 = smoothDev(small, q2.rgba, tw, th);
        if (d2 - dev < 0.0125 * dev) { q = q2; dev = Math.min(dev, d2); changed = true; }
        else cur[i] = true;
      }
      if (!changed) break;
    }
    return cur;
  }

  /** Abweichung (mittlerer Fehler nach 5×5-Weichzeichnung, so sieht das Auge Dithering) und Block-Wechsel in % */
  function metrics(ref, rgba, indices, w, h) {
    const n = w * h;
    const A = boxBlur(ref, 3, w, h, 2);
    const B = boxBlur(rgba, 4, w, h, 2);
    let e = 0; for (let i = 0; i < A.length; i++) e += Math.abs(A[i] - B[i]);
    let ch = 0, pairs = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (x + 1 < w) { pairs++; if (indices[p] !== indices[p + 1]) ch++; }
      if (y + 1 < h) { pairs++; if (indices[p] !== indices[p + w]) ch++; }
    }
    return { deviation: e / A.length, changes: (100 * ch) / pairs };
  }


  /**
   * Smart-Vorschläge für Vollblöcke: rechnet das Bild mit allen Blöcken («All») und bewertet jeden Vollblock
   * nach Menge (Anteil am Bild) und Bündelung (Anteil seiner Pixel mit mindestens 4 gleichen Nachbarn).
   * Vorgeschlagen wird, was bei «All» viel gebraucht wird (≥ 3 %, oder ≥ 1 % und ≥ 20 % gebündelt) oder gebündelt eine Fläche bildet (≥ 25 px, ≥ 50 % gebündelt).
   */
  function suggestFull(f, w, h, blocks, o) {
    const q = quantizeFloat(f, w, h, blocks, blocks.map((b) => !b.alt), o);
    const idx = q.indices, n = w * h;
    const count = new Uint32Array(blocks.length), clustered = new Uint32Array(blocks.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = y * w + x, b = idx[p];
      if (b === NONE) continue;
      count[b]++;
      if (!blocks[b].full) continue;
      let same = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < w && yy < h && idx[yy * w + xx] === b) same++;
      }
      if (same >= 4) clustered[b]++;
    }
    return blocks.map((b, i) => {
      if (!b.full || b.alt || !count[i]) return null;
      const share = count[i] / n, cluster = clustered[i] / count[i];
      const rec = share >= 0.03 || (share >= 0.01 && cluster >= 0.2) || (count[i] >= 25 && cluster >= 0.5);
      return { count: count[i], share, cluster, rec, score: share * (0.5 + cluster) };
    });
  }

  /**
   * Gesamte Berechnung: src = RGBA des Zuschnitts (sw×sh), Ziel w×h.
   * Liefert indices, tones, rgba, metrics.
   */

  // ── Bild aufräumen (vor dem Farbabgleich) ──
  /** Auto-Levels: jeden Kanal auf 0.5 % … 99.5 % strecken */
  function autoLevels(f, fixed) {
    const n = f.length / 3, levels = [];
    for (let c = 0; c < 3; c++) {
      if (fixed) { const [lo, hi] = fixed[c]; levels.push(fixed[c]); if (hi - lo < 8) continue; const k = 255 / (hi - lo); for (let i = c; i < f.length; i += 3) f[i] = Math.max(0, Math.min(255, (f[i] - lo) * k)); continue; }
      const hist = new Uint32Array(256);
      for (let i = c; i < f.length; i += 3) hist[Math.max(0, Math.min(255, Math.round(f[i])))]++;
      let lo = 0, hi = 255, acc = 0;
      for (; lo < 255; lo++) { acc += hist[lo]; if (acc > n * 0.005) break; }
      acc = 0; for (; hi > 0; hi--) { acc += hist[hi]; if (acc > n * 0.005) break; }
      levels.push([lo, hi]);
      if (hi - lo < 8) continue;
      const k = 255 / (hi - lo);
      for (let i = c; i < f.length; i += 3) f[i] = Math.max(0, Math.min(255, (f[i] - lo) * k));
    }
    return levels;
  }
  /** Gamma: 100 = unverändert, mehr = heller in den Mitteltönen */
  function gammaAdjust(f, g) {
    const e = 100 / g, lut = new Float32Array(256);
    for (let i = 0; i < 256; i++) lut[i] = 255 * Math.pow(i / 255, e);
    for (let i = 0; i < f.length; i++) { const v = Math.max(0, Math.min(255, f[i])), a = Math.floor(v), t = v - a; f[i] = a >= 255 ? lut[255] : lut[a] + (lut[a + 1] - lut[a]) * t; }
  }
  /** Median je Kanal (entfernt Körnung und Einzelpixel, Kanten bleiben) */
  function median(f, w, h, r) {
    const copy = new Float32Array(f), vals = new Float32Array((2 * r + 1) ** 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) {
      let k = 0;
      for (let dy = -r; dy <= r; dy++) { const ny = Math.min(h - 1, Math.max(0, y + dy)); for (let dx = -r; dx <= r; dx++) vals[k++] = copy[(ny * w + Math.min(w - 1, Math.max(0, x + dx))) * 3 + c]; }
      const a = vals.subarray(0, k).sort(); f[(y * w + x) * 3 + c] = a[k >> 1];
    }
  }
  /** Guided Filter (selbstgeführt je Kanal): glättet Flächen, erhält Kanten */
  function guided(f, w, h, r, eps) {
    const n = w * h;
    const box = (src) => { // Kastenmittel mit Summentabelle
      const S = new Float64Array((w + 1) * (h + 1)), out = new Float32Array(n);
      for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += src[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + row; } }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
        out[y * w + x] = (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
      }
      return out;
    };
    for (let c = 0; c < 3; c++) {
      const I = new Float32Array(n), II = new Float32Array(n);
      for (let p = 0; p < n; p++) { I[p] = f[p * 3 + c] / 255; II[p] = I[p] * I[p]; }
      const mI = box(I), mII = box(II), a = new Float32Array(n), b = new Float32Array(n);
      for (let p = 0; p < n; p++) { const v = mII[p] - mI[p] * mI[p]; a[p] = v / (v + eps); b[p] = mI[p] - a[p] * mI[p]; }
      const ma = box(a), mb = box(b);
      for (let p = 0; p < n; p++) f[p * 3 + c] = Math.max(0, Math.min(255, (ma[p] * I[p] + mb[p]) * 255));
    }
  }
  /** Inseln entfernen: zusammenhängende Flächen eines Blocks (und Tons) unter «size» Pixeln bekommen den häufigsten Nachbarn */
  function removeIslands(q, w, h, blocks, size, o) {
    const n = w * h, idx = q.indices, tn = q.tones, seen = new Uint8Array(n), stack = new Int32Array(n);
    const stairs = !!techOf(o).tones;
    const key = (p) => (stairs ? idx[p] * 4 + tn[p] : idx[p]);
    let changed = false;
    for (let s = 0; s < n; s++) {
      if (seen[s] || idx[s] === NONE) continue;
      const k = key(s); let top = 0, cnt = 0; stack[top++] = s; seen[s] = 1;
      const comp = [], border = new Map();
      while (top) {
        const p = stack[--top]; comp.push(p); cnt++;
        const x = p % w, y = (p - x) / w;
        for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const q2 = ny * w + nx;
          if (idx[q2] === NONE) continue;
          const k2 = key(q2);
          if (k2 === k) { if (!seen[q2]) { seen[q2] = 1; stack[top++] = q2; } } else border.set(q2, k2);
        }
      }
      if (cnt >= size || !border.size) continue;
      const votes = new Map(); for (const [p2, k2] of border) votes.set(k2, (votes.get(k2) || 0) + 1);
      const bestK = [...votes.entries()].sort((a, b) => b[1] - a[1])[0][0];
      const src = [...border.entries()].find(([, k2]) => k2 === bestK)[0];
      for (const p of comp) { idx[p] = idx[src]; tn[p] = tn[src]; }
      changed = true;
    }
    if (!changed) return q;
    if (stairs) return colourise(idx, tn, blocks);
    return retone(idx, w, h, blocks, blocks.map(isPlat), blocks.map((b) => b.cs === WATER_CS && !isPlat(b)), o.noobline, o.yOffset || 0);
  }
  /** Automatische Palette: k-means in Lab (k Farben), dann je Zentrum die nächste verfügbare Kartenfarbe */
  function autoPaletteSet(f, w, h, blocks, enabled, k, o) {
    const step = Math.max(1, Math.floor(Math.sqrt((w * h) / 12000)));
    const pts = [];
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) { const p = (y * w + x) * 3; pts.push(rgb2lab50(f[p], f[p + 1], f[p + 2])); }
    const m = pts.length; k = Math.min(+k, m);
    const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
    // k-means++ mit festem Zufall (gleiches Bild → gleiche Palette)
    let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const cent = [pts[Math.floor(rnd() * m)].slice()], dist = new Float64Array(m).fill(Infinity);
    while (cent.length < k) {
      let sum = 0; const c = cent[cent.length - 1];
      for (let i = 0; i < m; i++) { dist[i] = Math.min(dist[i], d2(pts[i], c)); sum += dist[i]; }
      let r = rnd() * sum, i = 0; for (; i < m - 1; i++) { r -= dist[i]; if (r <= 0) break; }
      cent.push(pts[i].slice());
    }
    const asg = new Int32Array(m);
    for (let it = 0; it < 12; it++) {
      for (let i = 0; i < m; i++) { let b = 0, bd = Infinity; for (let j = 0; j < k; j++) { const d = d2(pts[i], cent[j]); if (d < bd) { bd = d; b = j; } } asg[i] = b; }
      const acc = cent.map(() => [0, 0, 0, 0]);
      for (let i = 0; i < m; i++) { const a = acc[asg[i]]; a[0] += pts[i][0]; a[1] += pts[i][1]; a[2] += pts[i][2]; a[3]++; }
      acc.forEach((a, j) => { if (a[3]) cent[j] = [a[0] / a[3], a[1] / a[3], a[2] / a[3]]; });
    }
    // Kartenfarben mit den Tönen, die die Bauweise erlaubt
    const tones = techOf(o).tones || [NORMAL];
    const cand = [];
    blocks.forEach((b, i) => { if (!enabled[i] || isPlat(b) || !TONES[b.cs]) return; for (const t of tones) cand.push([b.cs, rgb2lab50(...TONES[b.cs][t])]); });
    const keep = new Set();
    for (const c of cent) { let best = null, bd = Infinity; for (const [cs, lab] of cand) { const d = d2(c, lab); if (d < bd) { bd = d; best = cs; } } if (best !== null) keep.add(best); }
    return keep;
  }

  // Vorbereitung (Grösse, Farbe, Filter) – gleich für die Berechnung und die genaue Gewinn-Messung
  function prepImage(src, sw, sh, w, h, o, onProgress) {
    const f = toRgbFloat(src, sw, sh, w, h, o.background, o.resize);
    const ref = new Float32Array(f);
    const levels = o.autoLevels ? autoLevels(f, o.levels) : null;
    adjust(f, o.brightness, o.contrast, o.saturation, o.red, o.green, o.blue);
    if (o.gamma && o.gamma !== 100) gammaAdjust(f, o.gamma);
    onProgress && onProgress(0.15);
    const dn = o.denoiseMethod && o.denoiseMethod !== 'none' ? o.denoiseMethod : o.denoise ? 'bilateral' : 'none';
    const st = Math.max(1, o.denoiseStrength);
    if (dn === 'bilateral') bilateral(f, w, h, 1 + st / 25, 5 + st, Math.min(5, 1 + Math.round(st / 20)));
    else if (dn === 'median') median(f, w, h, st > 60 ? 2 : 1);
    else if (dn === 'guided') guided(f, w, h, st > 60 ? 3 : 2, (st / 100) ** 2 * 0.04 + 0.0005);
    return { f, ref, levels };
  }
  /**
   * Genaue Menge je nicht gewähltem Block: das Bild mit «Auswahl + dieser Block» wirklich rechnen und seine Pixel
   * zählen (wie MATERIAL: erste Reihe jeder Map doppelt). Läuft nach der eigentlichen Berechnung im Worker.
   */
  function refineGain(src, sw, sh, w, h, blocks, enabled, opts, cands, pre) {
    const o = { ...DEFAULTS, ...opts };
    const f = pre || prepImage(src, sw, sh, w, h, o).f; // pre: schon vorbereitetes Bild (Worker rechnet Block für Block)
    const out = {};
    for (const c of cands) {
      const en = blocks.map((b, i) => !!enabled[i] || i === c);
      let q = quantizeFloat(f, w, h, blocks, en, o);
      if (o.islands > 0) for (let pass = 0; pass < 3; pass++) { const r = removeIslands(q, w, h, blocks, o.islands, o); if (r === q) break; q = r; }
      const cnt = new Array(blocks.length).fill(0); // Menge aller Blöcke in diesem Fall (für den Platz in der Rangliste)
      const dbl = noobMode(o.noobline) !== 'none'; // erste Reihe jeder Karte doppelt nur mit Noobline
      q.indices.forEach((k, p) => { if (k < blocks.length) cnt[k] += dbl && ((p / w) | 0) % TILE === 0 ? 2 : 1; });
      out[c] = cnt;
    }
    return out;
  }
  function processImage(src, sw, sh, w, h, blocks, enabled, opts, onProgress) {
    const o = { ...DEFAULTS, ...opts };
    const { f, ref, levels } = prepImage(src, sw, sh, w, h, o, onProgress);
    onProgress && onProgress(0.35);
    // Smart-Blockauswahl: Vollblöcke nur dazunehmen, wenn sie das Bild spürbar verbessern (siehe smartSelect).
    // Die Piston-Clear-Blöcke bleiben, wie sie ausgewählt sind.
    let useEnabled = enabled, smartFull = null;
    // Farben begrenzen (Pop Art, wie «Low-Block» bei MapartCraft): nur die k Kartenfarben, die das Bild ohne Dithering
    // am meisten braucht; danach wird mit diesen wie gewohnt gedithert
    if (o.maxColours > 0) {
      const q0 = quantizeFloat(f, w, h, blocks, enabled, { ...o, dither: 'none' });
      const count = new Map();
      for (const i of q0.indices) if (i !== NONE) { const k = blocks[i].cs; count.set(k, (count.get(k) || 0) + 1); }
      const keep = new Set([...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, o.maxColours).map((e) => e[0]));
      useEnabled = blocks.map((b, i) => !!enabled[i] && keep.has(b.cs));
    }
    if (o.autoPalette > 0) {
      const keep = autoPaletteSet(f, w, h, blocks, useEnabled, o.autoPalette, o);
      useEnabled = blocks.map((b, i) => !!useEnabled[i] && (keep.has(b.cs) || isPlat(b)));
    }
    if (o.smartFull) {
      smartFull = smartSelect(f, w, h, blocks, useEnabled, o);
      useEnabled = blocks.map((b, i) => (b.full ? smartFull[i] : !!useEnabled[i]));
      onProgress && onProgress(0.5);
    }
    const withGain = (en) => (o.gain ? { ...o, gainCands: blocks.map((b, i) => !en[i]) } : o); // Gewinn der nicht gewählten Blöcke mitmessen
    let q;
    // Smart räumt danach auf: seltene Blöcke (auch Piston-Clear) fliegen raus, wenn sie das Bild kaum verändern
    // (die volle Grösse wird erst danach gerechnet – vorher wäre das Ergebnis ohnehin verworfen worden)
    if (o.smartFull) {
      useEnabled = pruneByImpact(f, w, h, blocks, useEnabled, o);
      q = quantizeFloat(f, w, h, blocks, useEnabled, withGain(useEnabled));
      // Was im fertigen Bild unter 25 Pixeln bleibt, lohnt das Sammeln nie
      const count = new Uint32Array(blocks.length);
      for (const i of q.indices) count[i]++;
      const tiny = blocks.map((b, i) => i).filter((i) => useEnabled[i] && count[i] > 0 && count[i] < 25 && !isPlat(blocks[i]));
      if (tiny.length) { for (const i of tiny) useEnabled[i] = false; q = quantizeFloat(f, w, h, blocks, useEnabled, withGain(useEnabled)); } // nur dann nochmals
      smartFull = useEnabled.slice();
    } else q = quantizeFloat(f, w, h, blocks, useEnabled, withGain(useEnabled));
    const gain = q.gain ? Array.from(q.gain, (v) => v / (w * h)) : null; // Anteil am Bild, den der Block angewählt bekäme
    if (o.islands > 0) for (let pass = 0; pass < 3; pass++) { const r = removeIslands(q, w, h, blocks, o.islands, o); if (r === q) break; q = r; }
    const suggest = o.suggestFull ? suggestFull(f, w, h, blocks, o) : null;
    onProgress && onProgress(0.9);
    const original = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) { original[i * 4] = ref[i * 3]; original[i * 4 + 1] = ref[i * 3 + 1]; original[i * 4 + 2] = ref[i * 3 + 2]; original[i * 4 + 3] = 255; }
    return { ...q, gain, original, smartFull, suggest, enabledUsed: useEnabled, levels, metrics: metrics(ref, q.rgba, q.indices, w, h) };
  }

  /**
   * Grosse Maparts (über 16 × 16 Maps, bis 65 × 65): in Streifen von einer Map-Reihe rechnen, damit weder
   * riesige Leinwände noch Gleitkomma-Puffer fürs ganze Bild nötig sind (Browser frieren sonst ein oder stürzen ab).
   * 1. Plan auf einer verkleinerten Kopie: Blockauswahl (Smart, Colours, Auto palette), Vorschläge, Auto-Levels.
   * 2. Jede Map-Reihe einzeln mit dieser festen Auswahl; Ergebnis direkt in die grossen Felder.
   * source: Bild/ImageBitmap; crop: {sx, sy, sw, sh}; makeCanvas(w, h) liefert eine Leinwand (Offscreen im Worker).
   */
  function processLarge(source, crop, w, h, blocks, enabled, opts, makeCanvas, onProgress) {
    const o = { ...DEFAULTS, ...opts };
    const draw = (sx, sy, sw, sh, cw, ch) => {
      const c = makeCanvas(cw, ch), ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingEnabled = o.resize !== 'pixel'; ctx.imageSmoothingQuality = 'high'; // Pixel: harte Kanten
      ctx.drawImage(source, sx, sy, sw, sh, 0, 0, cw, ch);
      return ctx.getImageData(0, 0, cw, ch).data;
    };
    // 1. Plan
    const ps = Math.min(1, 768 / Math.max(w, h)), pw = Math.max(16, Math.round(w * ps)), ph = Math.max(16, Math.round(h * ps));
    const plan = processImage(draw(crop.sx, crop.sy, crop.sw, crop.sh, pw, ph), pw, ph, pw, ph, blocks, enabled, { ...o, islands: 0 });
    onProgress && onProgress(0.05);
    // 2. Streifen
    const n = w * h, indices = new Uint16Array(n), tones = new Uint8Array(n), rgba = new Uint8ClampedArray(n * 4), original = new Uint8ClampedArray(n * 4);
    const rows = Math.ceil(h / TILE);
    const k = Math.max(1, Math.min(2, Math.floor(crop.sw / w))); // Quelle höchstens doppelt so fein wie das Ziel
    const so = { ...o, smartFull: false, suggestFull: false, gain: false, maxColours: 0, autoPalette: 0, levels: plan.levels };
    let dev = 0;
    for (let z = 0; z < rows; z++) {
      const y0 = z * TILE, sh = Math.min(TILE, h - y0);
      const src = draw(crop.sx, crop.sy + crop.sh * y0 / h, crop.sw, crop.sh * sh / h, w * k, sh * k);
      const r = processImage(src, w * k, sh * k, w, sh, blocks, plan.enabledUsed, { ...so, yOffset: y0 });
      indices.set(r.indices, y0 * w); tones.set(r.tones, y0 * w); rgba.set(r.rgba, y0 * w * 4); original.set(r.original, y0 * w * 4);
      dev += r.metrics.deviation * sh;
      onProgress && onProgress(0.05 + 0.95 * (z + 1) / rows);
    }
    if (!techOf(o).tones) { // Flat: Töne über die ganze Fläche neu, damit die Streifengrenzen die echte Reihe davor sehen
      const t = retone(indices, w, h, blocks, blocks.map(isPlat), blocks.map((b) => b.cs === WATER_CS && !isPlat(b)), o.noobline);
      tones.set(t.tones); rgba.set(t.rgba);
    }
    return { indices, tones, rgba, original, smartFull: plan.smartFull, suggest: plan.suggest, gain: plan.gain, metrics: { ...plan.metrics, deviation: dev / h } };
  }

  /** Rückwärtskompatibel: einfache Variante für Tests (rgba in Zielgrösse) */
  function quantize(rgba, width, height, blocks, enabled, dither) {
    const f = toRgbFloat(rgba, width, height, width, height, [0, 0, 0]);
    return quantizeFloat(f, width, height, blocks, enabled, { dither: dither ? 'floyd' : 'none' });
  }

  // ── Physischer Aufbau eines 128×128-Tiles ──
  /**
   * Liefert Bildblöcke [{x,y,z,key}] mit key = Blockindex, alle auf y=0.
   * Keine Supportblöcke: die Ebene kommt eine Ebene über eine vorhandene
   * Mud-Plattform. Pixel mit Mud (SUPPORT_BLOCK) oder NONE bleiben frei.
   * Noobline: Reihe z=1 (oberste Bildreihe) blockgenau nach z=0 kopiert.
   * Feste Offsets x = Spalte, z = Reihe + 1 (keine Normalisierung).
   */
  function buildTileBlocks(indices, totalWidth, mx, mz, blocks, stairs) {
    if (stairs && techOf(stairs).tones) return buildStairTile(indices, totalWidth, mx, mz, blocks, stairs);
    const nm = noobMode(stairs ? stairs.noobline : 'mirror'), dz = nm === 'none' ? 0 : 1;
    const placed = [];
    const nk = nm === 'block' ? noobKey(stairs) : 0;
    if (nm === 'block') for (let col = 0; col < TILE; col++) placed.push({ x: col, y: 0, z: 0, key: nk });
    for (let col = 0; col < TILE; col++) {
      for (let row = 0; row < TILE; row++) {
        const idx = indices[(mz * TILE + row) * totalWidth + mx * TILE + col];
        if (idx === NONE || isPlat(blocks[idx])) continue;
        const block = { x: col, y: 0, z: row + dz, key: idx };
        if (row === 0 && nm === 'mirror') placed.push({ ...block, z: 0 });
        placed.push(block);
      }
    }
    // Ohne tragenden Untergrund (Void, Ocean): Teppiche, Druckplatten usw. brauchen einen Stützblock darunter (y=-1)
    if (stairs && stairs.flatSupport) {
      const sup = [];
      for (const b of placed) {
        const needs = b.key === -2 ? !!stairs.noobline.support : b.key >= 0 && blocks[b.key].support;
        if (needs) sup.push({ x: b.x, y: -1, z: b.z, key: -1 });
      }
      if (sup.length) { for (const b of placed) b.y += 1; for (const b of sup) b.y += 1; placed.push(...sup); }
    }
    return placed;
  }

  /**
   * Staircase-Tile: jede Spalte (Nord → Süd) bekommt Höhen passend zu den Tönen:
   * hell = höher als der Block nördlich, normal = gleich hoch, dunkel = tiefer. Reihe z=0 ist die Noobline
   * (Plattformblock) als Bezug für die erste Bildreihe. Classic: Stufen genau ±1. Valley: so tief wie möglich
   * (nach jedem Abstieg zurück auf den Boden). Blöcke mit «support» (Teppiche, Druckplatten …) bekommen darunter
   * einen Plattformblock. Wasser und leere Pixel geben keine Bedingung vor. Danach liegt der tiefste Block auf y=0.
   */
  /**
   * «All blocks (optimized)» und «All double (optimized)» wie in MapartCraft/DaMapArts (schematic.ts):
   * Für jede Bildreihe wird entschieden, ob der Block nördlich davon (bzw. die Noobline) eine bzw. zwei Stützen
   * darunter bekommt – abhängig von den Tönen (hell/normal/dunkel) und davon, ob Blöcke eine Stütze brauchen.
   * Die letzte Reihe bekommt ihre Stützen selbst. Doppelte Positionen und Stützen unter leeren Pixeln fallen weg.
   */
  function optimizedSupports(placed, x, t, colIdx, h, dz, hasNoob, noobNeeds, double, needs, plat) {
    const n = t.length, tone = (r) => (t[r] < 0 ? NORMAL : t[r]), need = (r) => needs(colIdx[r]);
    const out = [];
    const add = (z, y) => out.push({ x, y, z, key: plat });
    for (let row = 0; row < n; row++) {
      const prevH = h[row], curH = h[row + 1], zPrev = row - 1 + dz; // zPrev: Block nördlich (Noobline bei row 0)
      const dark = tone(row) === DARK, light = tone(row) === LIGHT, normal = tone(row) === NORMAL;
      if (!double) {
        if (row === 0) {
          if (dark || (normal && need(0))) add(zPrev, prevH - 1);
          if (dark && need(0)) add(zPrev, prevH - 2);
        } else if (row === 1) {
          if (tone(0) === LIGHT || dark || need(0) || (normal && need(1))) add(zPrev, prevH - 1);
          if (dark && need(1)) add(zPrev, prevH - 2);
        } else {
          if (row === n - 1) {
            if (light || need(row) || (normal && need(row - 1))) add(row + dz, curH - 1);
            if (light && need(row - 1)) add(row + dz, curH - 2);
          }
          const qLight = tone(row - 1) === LIGHT, qNormal = tone(row - 1) === NORMAL;
          if (qLight || dark || need(row - 1) || (normal && need(row)) || (qNormal && need(row - 2))) add(zPrev, prevH - 1);
          if ((dark && need(row)) || (qLight && need(row - 2))) add(zPrev, prevH - 2);
        }
      } else if (row === 0) {
        add(zPrev, prevH - 1);
        if (dark) add(zPrev, prevH - 2);
      } else {
        if (row === n - 1) {
          add(row + dz, curH - 1);
          if (light) add(row + dz, curH - 2);
        }
        add(zPrev, prevH - 1);
        if (tone(row - 1) === LIGHT || dark) add(zPrev, prevH - 2);
      }
    }
    if (noobNeeds && hasNoob) add(0, h[0] - 1); // Teppich als Noobline braucht immer eine Stütze
    const seen = new Set(placed.filter((b) => b.x === x).map((b) => `${b.y},${b.z}`));
    for (const b of out) {
      if (b.z < 0 || (b.z === 0 && dz === 1 && !hasNoob)) continue;
      if (!hasNoob && b.z < dz) continue;
      const row = b.z - dz;
      if (row >= 0 && colIdx[row] < 0) continue; // kein Block über dieser Stelle
      const k = `${b.y},${b.z}`;
      if (!seen.has(k)) { seen.add(k); placed.push(b); }
    }
  }

  // Schlüssel des Noobline-Blocks: Index in blocks oder -2 für einen eigenen Block ({ nbt, support })
  const noobKey = (stairs) => (typeof stairs.noobline === 'number' ? stairs.noobline : -2);
  function columnHeights(t, mode) {
    // t[r]: Ton der Reihe r (0..n-1) oder -1 = frei; Rückgabe h[0..n] mit h[0] = Noobline
    const n = t.length, h = new Int32Array(n + 1);
    if (mode === 'classic') {
      for (let r = 0; r < n; r++) h[r + 1] = h[r] + (t[r] === LIGHT ? 1 : t[r] === DARK ? -1 : 0);
    } else {
      const need = new Int32Array(n + 1); // Mindesthöhe aus den Bedingungen weiter südlich
      for (let r = n - 1; r >= 0; r--) need[r] = t[r] === DARK ? need[r + 1] + 1 : t[r] === NORMAL ? need[r + 1] : 0;
      h[0] = need[0];
      for (let r = 0; r < n; r++) {
        const k = r + 1;
        h[k] = t[r] === LIGHT ? Math.max(need[k], h[r] + 1) : t[r] === NORMAL ? h[r] : need[k];
      }
    }
    return h;
  }
  function buildStairTile(indices, totalWidth, mx, mz, blocks, stairs) {
    const mode = techOf(stairs).heights, tones = stairs.tones;
    const nm = noobMode(stairs.noobline), dz = nm === 'none' ? 0 : 1; // ohne Noobline: erste Reihe hell über der Plattform
    // Stützen und Noobline aus dem Plattformblock; bei Void/Ocean ein eigener Stützblock (stairs.support, Schlüssel -1)
    const pi = blocks.findIndex(isPlat);
    const plat = stairs.support && (pi < 0 || blocks[pi].nbt !== stairs.support) ? -1 : pi;
    const isWater = blocks.map((b) => b.cs === WATER_CS && !isPlat(b));
    // Stützen wie bei MapartCraft «Add blocks under»: none, important (nur unter Blöcken, die eine Stütze brauchen),
    // all = «All blocks (optimized)», double = «All double (optimized)»: Regeln aus DaMapArts/MapartCraft (siehe optimizedSupports)
    const where = stairs.where || 'important';
    const addSup = (x, y, z, needs) => {
      if (where === 'important' && needs) placed.push({ x, y: y - 1, z, key: plat });
    };
    const placed = [];
    const t = new Int8Array(TILE);
    for (let col = 0; col < TILE; col++) {
      for (let row = 0; row < TILE; row++) {
        const p = (mz * TILE + row) * totalWidth + mx * TILE + col, idx = indices[p];
        t[row] = idx === NONE || isWater[idx] ? -1 : tones[p];
      }
      const h = columnHeights(t, mode);
      if (nm !== 'none') { // Noobline in passender Höhe: Kopie des ersten Bildblocks oder fester Block, Stütze falls nötig
        const first = indices[(mz * TILE) * totalWidth + mx * TILE + col];
        const key = nm === 'block' ? noobKey(stairs) : first === NONE || isWater[first] || isPlat(blocks[first]) ? plat : first;
        placed.push({ x: col, y: h[0], z: 0, key });
        addSup(col, h[0], 0, key === -2 ? !!stairs.noobline.support : key >= 0 && !!blocks[key].support);
      }
      const colIdx = new Int32Array(TILE);
      for (let row = 0; row < TILE; row++) {
        const idx = indices[(mz * TILE + row) * totalWidth + mx * TILE + col];
        colIdx[row] = idx === NONE ? -1 : idx;
        if (idx === NONE) continue;
        const y = h[row + 1];
        placed.push({ x: col, y, z: row + dz, key: idx });
        addSup(col, y, row + dz, !!blocks[idx].support);
      }
      if (where === 'all' || where === 'double') {
        const noobNeeds = nm === 'none' ? false : nm === 'block' ? (noobKey(stairs) === -2 ? !!stairs.noobline.support : !!blocks[noobKey(stairs)].support) : false;
        optimizedSupports(placed, col, t, colIdx, h, dz, nm !== 'none', noobNeeds, where === 'double', (i) => i >= 0 && !!blocks[i].support, plat);
      }
    }
    let minY = Infinity;
    for (const b of placed) if (b.y < minY) minY = b.y;
    for (const b of placed) b.y -= minY;
    return placed;
  }

  // ── NBT-Writer ──
  class W {
    constructor() { this.a = new Uint8Array(1 << 16); this.v = new DataView(this.a.buffer); this.o = 0; }
    grow(n) {
      if (this.o + n <= this.a.length) return;
      let len = this.a.length; while (len < this.o + n) len *= 2;
      const na = new Uint8Array(len); na.set(this.a); this.a = na; this.v = new DataView(na.buffer);
    }
    u8(x) { this.grow(1); this.v.setInt8(this.o, x); this.o += 1; }
    i16(x) { this.grow(2); this.v.setInt16(this.o, x); this.o += 2; }
    i32(x) { this.grow(4); this.v.setInt32(this.o, x); this.o += 4; }
    str(s) { const b = new TextEncoder().encode(s); this.i16(b.length); this.grow(b.length); this.a.set(b, this.o); this.o += b.length; }
    tag(type, name) { this.u8(type); this.str(name); }
    i64(hi, lo) { this.i32(hi | 0); this.i32(lo | 0); } // 64 Bit als zwei 32-Bit-Hälften (oben, unten)
    bytes() { return this.a.slice(0, this.o); }
  }
  const T = { end: 0, byte: 1, int: 3, long: 4, byteArray: 7, string: 8, list: 9, compound: 10, longArray: 12 };

  function tileToNBT(placed, blocks, noob = true, support = null, noobBlock = null, dataVersion = DATA_VERSION, supportArgs = null) {
    // Palette: nur exportierte Bildblöcke, in Blockreihenfolge (Schlüssel -1 = eigener Stützblock am Ende)
    const used = new Set(placed.map((b) => b.key));
    const order = [];
    blocks.forEach((_, i) => { if (used.has(i)) order.push(i); });
    if (used.has(-1)) order.push(-1);
    if (used.has(-2)) order.push(-2);
    const entry = (k) => (k === -2 ? { nbt: noobBlock.nbt, args: noobBlock.args || {} } : k < 0 ? { nbt: support || 'minecraft:cobblestone', args: supportArgs || {} } : blocks[k]);
    const stateOf = new Map(order.map((k, i) => [k, i]));

    const w = new W();
    w.tag(T.compound, '');
    // blocks
    w.tag(T.list, 'blocks'); w.u8(T.compound); w.i32(placed.length);
    for (const b of placed) {
      w.tag(T.list, 'pos'); w.u8(T.int); w.i32(3); w.i32(b.x); w.i32(b.y); w.i32(b.z);
      w.tag(T.int, 'state'); w.i32(stateOf.get(b.key));
      w.u8(T.end);
    }
    w.tag(T.list, 'entities'); w.u8(T.compound); w.i32(0);
    // palette
    w.tag(T.list, 'palette'); w.u8(T.compound); w.i32(order.length);
    for (const k of order) {
      w.tag(T.string, 'Name'); w.str(entry(k).nbt);
      const args = Object.entries(entry(k).args || {});
      if (args.length) {
        w.tag(T.compound, 'Properties');
        for (const [ak, av] of args) { w.tag(T.string, ak); w.str(av); }
        w.u8(T.end);
      }
      w.u8(T.end);
    }
    let maxY = 0; for (const b of placed) if (b.y > maxY) maxY = b.y;
    w.tag(T.list, 'size'); w.u8(T.int); w.i32(3); w.i32(TILE); w.i32(maxY + 1); w.i32(noob ? TILE + 1 : TILE);
    w.tag(T.string, 'author'); w.str('mapart-split');
    w.tag(T.int, 'DataVersion'); w.i32(dataVersion);
    w.u8(T.end);
    return w.bytes();
  }

  async function gzip(bytes) {
    const cs = new CompressionStream('gzip');
    const res = new Response(new Blob([bytes]).stream().pipeThrough(cs));
    return new Uint8Array(await res.arrayBuffer());
  }

  // ── ZIP (Store, ohne Kompression – NBT ist bereits gzip) ──
  const CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(d) { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

  function zip(files) {
    const enc = new TextEncoder();
    const parts = [], central = [];
    let offset = 0;
    const now = new Date();
    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    for (const f of files) {
      const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
      h.setUint16(8, 0, true); h.setUint16(10, dosTime, true); h.setUint16(12, dosDate, true);
      h.setUint32(14, crc, true); h.setUint32(18, size, true); h.setUint32(22, size, true);
      h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(10, 0, true); c.setUint16(12, dosTime, true); c.setUint16(14, dosDate, true);
      c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true);
      c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), name);
      offset += 30 + name.length + size;
    }
    const cenSize = central.reduce((s, p) => s + p.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, cenSize, true); e.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }

  /** Erzeugt das ZIP mit einer NBT-Datei pro Map (Dateiname: name_X_Z.nbt) */
  /**
   * Litematica-Datei (.litematic) für ein Tile: eine Region, Palette mit «air» an erster Stelle,
   * Blockzustände dicht gepackt (Index = (y·Z + z)·X + x, je Eintrag «bits» Bit, auch über Long-Grenzen).
   */
  function tileToLitematic(placed, blocks, name, o) {
    const used = new Set(placed.map((b) => b.key)), order = [];
    blocks.forEach((_, i) => { if (used.has(i)) order.push(i); });
    if (used.has(-1)) order.push(-1);
    if (used.has(-2)) order.push(-2);
    const entry = (k) => (k === -2 ? { nbt: o.noobBlock.nbt, args: o.noobBlock.args || {} } : k < 0 ? { nbt: o.support || 'minecraft:cobblestone', args: o.supportArgs || {} } : blocks[k]);
    const stateOf = new Map(order.map((k, i) => [k, i + 1])); // 0 = Luft
    let maxY = 0; for (const b of placed) if (b.y > maxY) maxY = b.y;
    const X = TILE, Y = maxY + 1, Z = o.noob ? TILE + 1 : TILE, vol = X * Y * Z;
    const bits = Math.max(2, Math.ceil(Math.log2(order.length + 1)));
    const nLongs = Math.ceil((vol * bits) / 64), words = new Uint32Array(nLongs * 2);
    for (const b of placed) {
      const v = stateOf.get(b.key), p = ((b.y * Z + b.z) * X + b.x) * bits, wi = p >>> 5, off = p & 31;
      words[wi] |= (v << off) >>> 0;
      if (off + bits > 32) words[wi + 1] |= v >>> (32 - off);
    }
    const w = new W(), now = Date.now(), hi = Math.floor(now / 2 ** 32), lo = now >>> 0;
    const xyz = (n, a, b, c) => { w.tag(T.compound, n); w.tag(T.int, 'x'); w.i32(a); w.tag(T.int, 'y'); w.i32(b); w.tag(T.int, 'z'); w.i32(c); w.u8(T.end); };
    const emptyList = (n) => { w.tag(T.list, n); w.u8(T.compound); w.i32(0); };
    w.tag(T.compound, '');
    w.tag(T.int, 'MinecraftDataVersion'); w.i32(o.dataVersion);
    w.tag(T.int, 'Version'); w.i32(6);
    w.tag(T.int, 'SubVersion'); w.i32(1);
    w.tag(T.compound, 'Metadata');
    w.tag(T.string, 'Name'); w.str(name); w.tag(T.string, 'Author'); w.str('mapart-split'); w.tag(T.string, 'Description'); w.str('');
    w.tag(T.int, 'RegionCount'); w.i32(1); w.tag(T.int, 'TotalBlocks'); w.i32(placed.length); w.tag(T.int, 'TotalVolume'); w.i32(vol);
    w.tag(T.long, 'TimeCreated'); w.i64(hi, lo); w.tag(T.long, 'TimeModified'); w.i64(hi, lo);
    xyz('EnclosingSize', X, Y, Z);
    w.u8(T.end);
    w.tag(T.compound, 'Regions');
    w.tag(T.compound, name);
    xyz('Position', 0, 0, 0); xyz('Size', X, Y, Z);
    w.tag(T.list, 'BlockStatePalette'); w.u8(T.compound); w.i32(order.length + 1);
    w.tag(T.string, 'Name'); w.str('minecraft:air'); w.u8(T.end);
    for (const k of order) {
      w.tag(T.string, 'Name'); w.str(entry(k).nbt);
      const args = Object.entries(entry(k).args || {});
      if (args.length) { w.tag(T.compound, 'Properties'); for (const [ak, av] of args) { w.tag(T.string, ak); w.str(av); } w.u8(T.end); }
      w.u8(T.end);
    }
    w.tag(T.longArray, 'BlockStates'); w.i32(nLongs);
    for (let j = 0; j < nLongs; j++) w.i64(words[2 * j + 1], words[2 * j]);
    emptyList('Entities'); emptyList('TileEntities'); emptyList('PendingBlockTicks'); emptyList('PendingFluidTicks');
    w.u8(T.end); // Region
    w.u8(T.end); // Regions
    w.u8(T.end); // Wurzel
    return w.bytes();
  }

  /** Kartendatei map_N.dat: Farbbyte = Kartenfarbe·4 + Ton (0 = durchsichtig), gesperrt (locked) */
  function tileToMapDat(indices, tones, totalWidth, mx, mz, blocks, mapIds, dataVersion, versionIdx) {
    const w = new W();
    w.tag(T.compound, '');
    w.tag(T.compound, 'data');
    w.tag(T.byte, 'scale'); w.u8(0);
    if (versionIdx >= 4) { w.tag(T.string, 'dimension'); w.str('minecraft:overworld'); } else { w.tag(T.byte, 'dimension'); w.u8(0); }
    w.tag(T.byte, 'trackingPosition'); w.u8(0);
    w.tag(T.byte, 'unlimitedTracking'); w.u8(0);
    if (versionIdx >= 2) { w.tag(T.byte, 'locked'); w.u8(1); }
    if (versionIdx === 0) { w.tag(2, 'width'); w.i16(128); w.tag(2, 'height'); w.i16(128); }
    w.tag(T.int, 'xCenter'); w.i32(0); w.tag(T.int, 'zCenter'); w.i32(0);
    w.tag(T.list, 'banners'); w.u8(T.compound); w.i32(0);
    w.tag(T.list, 'frames'); w.u8(T.compound); w.i32(0);
    w.tag(T.byteArray, 'colors'); w.i32(TILE * TILE);
    for (let z = 0; z < TILE; z++) for (let x = 0; x < TILE; x++) {
      const p = (mz * TILE + z) * totalWidth + mx * TILE + x, i = indices[p];
      const id = i === NONE || blocks[i].isVoid ? 0 : (mapIds[blocks[i].cs] || 0) * 4 + tones[p];
      w.u8((id << 24) >> 24);
    }
    w.u8(T.end); // data
    if (versionIdx >= 1) { w.tag(T.int, 'DataVersion'); w.i32(dataVersion); }
    w.u8(T.end);
    return w.bytes();
  }

  async function exportSplitZip(indices, mapsX, mapsZ, blocks, baseName, onProgress, extra = [], stairs = null) {
    const files = [];
    const total = mapsX * mapsZ;
    for (let mz = 0; mz < mapsZ && !(stairs && stairs.noNbt); mz++) { // noNbt: ZIP ohne NBT-Dateien
      for (let mx = 0; mx < mapsX; mx++) {
        const placed = buildTileBlocks(indices, mapsX * TILE, mx, mz, blocks, stairs);
        const nbt = tileToNBT(placed, blocks, !stairs || noobMode(stairs.noobline) !== 'none', stairs && stairs.support, stairs && typeof stairs.noobline === 'object' ? stairs.noobline : null, (stairs && stairs.dataVersion) || DATA_VERSION, stairs && stairs.supportArgs);
        files.push({ name: `${baseName}_${mx}_${mz}.nbt`, data: await gzip(nbt) });
        onProgress && onProgress(files.length / total);
      }
    }
    // Zusätzlich auf Wunsch: Litematica-Dateien und Kartendateien (map.dat), je eine pro Map
    const dv = (stairs && stairs.dataVersion) || DATA_VERSION;
    for (let mz = 0; mz < mapsZ; mz++) {
      for (let mx = 0; mx < mapsX; mx++) {
        if (stairs && stairs.litematic) {
          const placed = buildTileBlocks(indices, mapsX * TILE, mx, mz, blocks, stairs);
          const lit = tileToLitematic(placed, blocks, `${baseName}_${mx}_${mz}`, { noob: noobMode(stairs.noobline) !== 'none', support: stairs.support, supportArgs: stairs.supportArgs,
            noobBlock: typeof stairs.noobline === 'object' ? stairs.noobline : null, dataVersion: dv });
          files.push({ name: `${baseName}_${mx}_${mz}.litematic`, data: await gzip(lit) });
        }
        if (stairs && stairs.mapdat && stairs.mapIds) {
          const dat = tileToMapDat(indices, stairs.tones, mapsX * TILE, mx, mz, blocks, stairs.mapIds, dv, stairs.versionIdx ?? 11);
          files.push({ name: `map_${(stairs.mapStart || 0) + mz * mapsX + mx}.dat`, data: await gzip(dat) });
        }
      }
    }
    return zip(files.concat(extra)); // extra: weitere Dateien, z. B. die Projektdatei
  }

  const retoneFlat = (indices, w, h, blocks) => retone(indices, w, h, blocks, blocks.map(isPlat), blocks.map((b) => b.cs === WATER_CS && !isPlat(b)));
  return { MC_VERSION, DATA_VERSION, SUPPORT_BLOCK, TILE, NONE, TONES, DEFAULTS, TECH, isPlat, noobMode, columnHeights, tileToLitematic, tileToMapDat, colourise, processLarge, refineGain, prepFloat: (src, sw, sh, w, h, opts) => prepImage(src, sw, sh, w, h, { ...DEFAULTS, ...opts }).f, retoneFlat, quantize, quantizeFloat, processImage, metrics, buildTileBlocks, tileToNBT, exportSplitZip };
})();
if (typeof module !== 'undefined') module.exports = MAPART;
