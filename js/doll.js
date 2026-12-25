// 🧍 Karakter çizici — katmanlı görseller (img/dz-atlas.webp) tuvalde birleştirilir. Kahraman parçaları Betül Hoca'nın CapCut görselinden, ötekiler aynı vücuda göre çizildi.
export const SKINS = ["#ffe3d2", "#fbd0b2", "#e3ab82", "#bd8058", "#82502f"];
export const COLORS = { red: "#e8414c", blue: "#3b7bea", green: "#35ae62", yellow: "#ffd23f", black: "#43434e", white: "#ffffff", pink: "#ff93bd", purple: "#9764e2", orange: "#ff9640", brown: "#a06a3c", grey: "#a9b0ba", gold: "#ffc531", silver: "#d3dae6" };
export const HAIR = { blonde: "#ffd86b", dark: "#4a3a3c", brown: "#8c5530", red: "#d9572f" };
export const EYES = { blue: "#3a7bd5", brown: "#6b3e1e", green: "#3a9b5c", black: "#1d1d1d" };
// sprite: [atlas x, y, w, h, konum x, y] · tuval 638×961
const M = {"umbrella-":[0,0,132,669,97,122],"b_ls1":[134,0,351,633,137,85],"hairb_girl":[487,0,515,521,37,64],"b_ls2":[1004,0,187,518,366,31],"suit1":[1193,0,308,511,151,417],"suit2":[1503,0,308,511,151,417],"body":[1813,0,329,507,139,421],"h_ls1":[2144,0,316,486,155,75],"headscarf":[0,671,349,465,138,68],"cape1":[351,671,534,457,99,397],"pyjamas":[887,671,323,449,144,430],"cape2":[1212,671,534,433,2,419],"uniform-":[1748,671,237,433,201,438],"b_lc1":[1987,671,519,426,53,130],"hair_girl":[0,1138,490,400,57,54],"h_sw2":[492,1138,349,377,138,75],"b_lw2":[843,1138,497,371,64,161],"coat":[1342,1138,323,370,144,426],"dress":[1667,1138,269,369,165,436],"h_ss2":[1938,1138,320,364,153,75],"raincoat":[0,1540,341,359,136,412],"head":[343,1540,359,319,133,123],"head_round":[704,1540,359,314,133,123],"head_square":[1065,1540,359,312,133,123],"under":[1426,1540,185,307,210,440],"hair_boy":[1613,1540,431,297,94,10],"h_sw1":[2046,1540,367,275,131,51],"cardigan":[0,1901,323,262,144,437],"h_lw2":[325,1901,316,259,155,75],"h_c1":[643,1901,442,259,92,48],"h_ls2":[1087,1901,316,255,155,75],"backpack":[1405,1901,270,251,165,427],"jumper":[1677,1901,323,250,144,430],"jeans":[2002,1901,244,250,198,625],"trousers":[2248,1901,237,246,201,625],"jacket":[0,2165,323,245,144,426],"uniform":[325,2165,323,244,144,437],"cap":[650,2165,309,243,158,20],"shirt":[961,2165,323,239,144,432],"h_ss3":[1286,2165,316,239,155,75],"hat":[1604,2165,413,224,106,14],"uniform+":[2019,2165,100,223,266,430],"blouse":[2121,2165,242,221,176,436],"t-shirt":[0,2412,243,218,178,437],"h_c2":[245,2412,299,208,163,89],"boots1":[546,2412,340,206,128,740],"gloves1":[888,2412,366,205,123,515],"boots2":[1256,2412,317,204,152,732],"b_ss2":[1575,2412,336,201,145,255],"boots":[1913,2412,332,183,139,762],"backpack*":[2247,2412,137,180,232,439],"coat+":[2386,2412,78,176,273,557],"bag":[2466,2412,130,171,104,686],"scarf":[0,2632,154,168,235,422],"gloves2":[156,2632,342,167,137,542],"armour1":[500,2632,357,165,146,418],"b_c2":[859,2632,458,158,84,7],"handbag":[1319,2632,106,152,389,687],"mask1":[1427,2632,333,147,148,238],"skirt":[1762,2632,232,147,183,621],"umbrella":[1996,2632,198,143,5,140],"socks":[2196,2632,311,142,149,789],"shorts":[0,2802,205,137,203,625],"crown":[207,2802,234,132,198,5],"mask2":[443,2802,304,128,167,259],"trainers":[749,2802,332,115,139,830],"beard":[1083,2802,264,100,180,350],"collar2":[1349,2802,238,97,205,428],"sunglasses":[1589,2802,305,93,158,285],"collar1":[1896,2802,239,92,204,400],"shoes":[2137,2802,329,91,141,853],"glasses":[0,2941,283,88,169,285],"gloves":[285,2941,335,77,136,634],"sunglasses-":[622,2941,232,77,190,293],"lash_f":[856,2941,241,76,184,286],"lash_m":[1099,2941,219,74,195,288],"belt1":[1320,2941,159,65,216,599],"cap+":[1481,2941,69,65,278,107],"eyes":[1552,2941,198,62,209,297],"necklace":[1752,2941,81,57,272,439],"bow":[1835,2941,105,56,260,440],"ring":[1942,2941,47,56,438,633],"em_star":[1991,2941,54,53,282,477],"em_bolt":[2047,2941,54,53,282,477],"em_heart":[2103,2941,54,53,282,477],"em_moon":[2159,2941,54,53,282,477],"earrings":[2215,2941,323,46,151,384],"belt":[0,3031,156,45,221,618],"trainers+":[158,3031,329,43,142,904],"belt+":[489,3031,40,38,283,624],"watch":[531,3031,51,34,149,621],"necklace+":[584,3031,25,33,300,485],"mouth2":[611,3031,51,32,286,381],"brow_h":[664,3031,220,30,196,249],"watch+":[886,3031,31,30,159,623],"brow_m":[919,3031,222,25,195,250],"blush":[1143,3031,241,22,186,360],"brow_f":[1386,3031,219,19,196,250],"handbag+":[1607,3031,18,18,430,792],"mouth":[1627,3031,55,17,283,381],"freckles":[1684,3031,213,16,202,358]};
const W = 638, H = 961;
export const FRAME = { vh: 975, cx: 311, fy: 933, pad: 16 }; // görünüm yüksekliği, gövde ortası, ayak çizgisi
const HS = {
  "long-straight": [[["b_ls1"], ["h_ls1"]], [["b_ls2"], ["h_ls2"]]],
  "long-wavy": [[["hairb_girl"], ["hair_girl"]], [["b_lw2"], ["h_lw2"]]],
  "long-curly": [[["b_lc1"], ["h_c1"]], [["b_c2"], ["h_c2"]]],
  "short-straight": [[[], ["hair_boy"]], [["b_ss2"], ["h_ss2"]], [[], ["h_ss3"]]],
  "short-wavy": [[[], ["h_sw1"]], [["b_ss2"], ["h_sw2"]]],
  "short-curly": [[[], ["h_c1"]], [["b_c2"], ["h_c2"]]]
};
export const hairN = (c) => (HS[`${c.hl}-${c.hs}`] || HS["short-straight"]).length;
// parça → çizim sırası: [z, sprite, renk türü] · 1: gri ton · b: mavi yerler · p: pembe yerler · s: gümüş yerler · 0: sabit
const WZ = {
  "t-shirt": [[40, "t-shirt", 1]], shirt: [[40, "shirt", 1]], blouse: [[40, "blouse", 1]], jumper: [[46, "jumper", 1]],
  cardigan: [[50, "cardigan", 1]], jacket: [[50, "jacket", 1]], coat: [[50, "coat", 1], [50, "coat+", 0]], raincoat: [[50, "raincoat", 1]], armour: [[49, "armour1", "b"]],
  trousers: [[32, "trousers", 1]], jeans: [[32, "jeans", 1]], shorts: [[32, "shorts", 1]], skirt: [[36, "skirt", 1]],
  dress: [[42, "dress", 1]], uniform: [[42, "uniform-", 0], [42, "uniform", 1], [43, "uniform+", 0]], pyjamas: [[42, "pyjamas", 1]], costume: [[30, "suit1", "b"]], "costume#2": [[30, "suit2", "p"]],
  shoes: [[34, "shoes", 1]], trainers: [[34, "trainers", 1], [34, "trainers+", 0]], boots: [[35, "boots", 1]], "super boots": [[35, "boots1", "b"]], "super boots#2": [[35, "boots2", "p"]],
  belt: [[47, "belt", 1], [47, "belt+", 0]], "belt#2": [[47, "belt1", "s"]], gloves: [[54, "gloves", 1]], "super gloves": [[54, "gloves1", "b"]], "super gloves#2": [[54, "gloves2", "p"]], watch: [[55, "watch", 1], [55, "watch+", 0]], handbag: [[53, "handbag", 1], [53, "handbag+", 0]],
  umbrella: [[2, "umbrella-", 0], [2, "umbrella", 1]], backpack: [[8, "backpack", 1], [52, "backpack*", 1]], cape: [[4, "cape1", "b"], [56, "collar1", "b"]], "cape#2": [[4, "cape2", "p"], [56, "collar2", "p"]],
  necklace: [[52, "necklace", 1], [52, "necklace+", 0]], scarf: [[58, "scarf", 1]], earrings: [[74, "earrings", 1]], sunglasses: [[68, "sunglasses-", 0], [68, "sunglasses", 1]], mask: [[66, "mask1", "b"]], "mask#2": [[66, "mask2", "p"]],
  socks: [[31, "socks", 1]], bow: [[57, "bow", 1]], ring: [[55, "ring", 1]], bag: [[53, "bag", 1]], glasses: [[67, "glasses", 0]],
  hat: [[80, "hat", 1]], cap: [[80, "cap", 1], [80, "cap+", 0]], headscarf: [[78, "headscarf", 1]], crown: [[80, "crown", "s"]]
};
const zOf = (en, va) => WZ[va === 2 && WZ[en + "#2"] ? en + "#2" : en] || [];
// ekrandaki nokta → çizim ölçüsü (uzun, ince karakter)
export const toArt = (x, y, w, h) => { const q = h / FRAME.vh; return [((x - w / 2) / (0.98 * q) + FRAME.cx) / 0.42 - 240, ((y - (h - FRAME.pad * q)) / q + FRAME.fy) / 0.42]; };
export const hasV2 = (en) => !!WZ[en + "#2"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let atlas = null, ready = null;
const waiting = new Set(), cache = new Map();
export function loadArt() {
  return (ready ||= new Promise((ok) => { const im = new Image(); im.onload = () => { atlas = im; ok(true); waiting.forEach(paint); waiting.clear(); }; im.onerror = () => { ready = null; ok(false); }; im.src = "img/dz-atlas.webp?v=3"; }));
}
// kahraman parçalarında yalnız ana rengi değiştir; çizgi, siyah, altın kalır
function tintMain(p, mode, col) {
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue; const r = p[i], g = p[i + 1], b = p[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, s = mx ? d / mx : 0; let k, t;
    if (mode === "s") { if (s > 0.24 || mx < 70) continue; k = 1; t = mx / 225; }
    else { if (s < 0.16 || mx < 50) continue; const h = mx === r ? ((g - b) / d) * 60 : mx === g ? 120 + ((b - r) / d) * 60 : 240 + ((r - g) / d) * 60, H = (h + 360) % 360;
      if (mode === "b" ? H < 184 || H > 236 : H < 296 || H > 352) continue; k = Math.min(1, s / (mode === "b" ? 0.72 : 0.52)); t = mx / (mode === "b" ? 205 : 235); }
    for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, (255 + (col[c] - 255) * k) * t);
  }
}
function sprite(name, hex, mode = 1) {
  const key = name + (hex || ""), hit = cache.get(key); if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
  const [x, y, w, h] = M[name], c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: !!hex }); g.drawImage(atlas, x, y, w, h, 0, 0, w, h);
  if (hex) { // gri ton → renk: 0 çizgi · 176 gölge · 230 düz · 255 parlama
    const col = rgb(hex), lut = [0, 1, 2].map((k) => Uint8ClampedArray.from({ length: 256 }, (_, v) => { const t = Math.min(v / 230, 1), dk = col[k] * 0.2, hi = v > 230 ? (v - 230) / 25 * 0.5 : 0; const a = dk + (col[k] - dk) * t; return a + (255 - a) * hi; }));
    const d = g.getImageData(0, 0, w, h), p = d.data; if (mode !== 1) tintMain(p, mode, col); else for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { p[i] = lut[0][p[i]]; p[i + 1] = lut[1][p[i + 1]]; p[i + 2] = lut[2][p[i + 2]]; }
    g.putImageData(d, 0, 0);
  }
  cache.set(key, c); if (cache.size > 220) cache.delete(cache.keys().next().value);
  return c;
}
const AURA = { "flying": ["#bfe6ff", "☁️"], "super speed": ["#fff0a3", "💨"], "super strength": ["#ffd0b0", "💥"], "invisibility": ["#e6d8ff", "✨"], "ice power": ["#c4f1ff", "❄️"], "fire power": ["#ffc59b", "🔥"], "talking to animals": ["#cdf5c8", "🐾"] };
const EYEC = { blue: "#2f7be0", brown: "#a8602f", green: "#2fa65c", black: "#4a4a5c" };
function drawDoll(g, c) {
  const w = c.wear || {}, va = c.va || {}, has = (k) => k in w, L = [], put = (z, n, hex, m = 1) => L.push([z, n, hex, m]);
  const sk = SKINS[c.skin ?? 1], hc = HAIR[c.hc] || HAIR.dark, sty = HS[`${c.hl}-${c.hs}`] || HS["short-straight"], st = sty[(c.hv ?? (c.g === "f" && c.hl === "short" && c.hs !== "curly" ? 1 : 0)) % sty.length], f = c.g !== "m";
  if (!has("headscarf")) { st[0].forEach((n) => put(6, n, hc)); st[1].forEach((n) => put(70, n, hc)); }
  put(10, "body", sk); if (!has("costume")) put(24, "under");
  if (f) put(61, "blush"); if (c.fr) put(61, "freckles"); if (c.br && !f) put(61.5, "beard", hc);
  put(62, "eyes", c.eye === "blue" ? null : EYEC[c.eye] || EYEC.brown, "b"); put(62.1, f ? "lash_f" : "lash_m"); put(63, c.hero && !has("mask") ? "brow_h" : f ? "brow_f" : "brow_m", hc); put(62, c.br && !f ? "mouth" : f || c.hero ? "mouth2" : "mouth");
  if (c.gl && !has("sunglasses")) put(67, "glasses");
  if (has("costume") && !["armour", "coat", "raincoat", "jumper", "shirt", "blouse", "t-shirt"].some(has) && c.em && va.costume !== 2) put(45, "em_" + c.em);
  Object.keys(w).forEach((k) => zOf(k, va[k]).forEach(([z, n, t]) => put(k === "belt" && (has("coat") || has("raincoat")) ? 51 : z, n, t ? COLORS[w[k]] || COLORS.blue : null, t || 1)));
  const at = (G, n, hex, m, dx = 0, dy = 0) => { const q = M[n]; G.drawImage(sprite(n, hex, m), q[4] + dx, q[5] + dy); };
  const top = has("hat") || has("cap") ? 172 : 0; // şapka varsa saçın üstünü gizle
  const hd = document.createElement("canvas"); hd.width = W; hd.height = H; const hg = hd.getContext("2d"); at(hg, c.face === "round" ? "head_round" : c.face === "square" ? "head_square" : "head", sk);
  if (!has("headscarf")) { hg.globalCompositeOperation = "source-atop"; hg.globalAlpha = 0.17; st[1].forEach((n) => at(hg, n, "#000000", 1, 4, 13)); }
  L.push([60, null]); L.sort((x, y) => x[0] - y[0]);
  L.forEach(([z, n, hex, m]) => { if (!n) return g.drawImage(hd, 0, 0); const cut = top && (z === 70 || z === 6); if (cut) { g.save(); g.beginPath(); g.moveTo(0, H); g.lineTo(0, 300); g.quadraticCurveTo(70, 205, 172, top); g.lineTo(455, top); g.quadraticCurveTo(560, 205, W, 300); g.lineTo(W, H); g.closePath(); g.clip(); } if (c.es === "small" && /^(eyes|lash_)/.test(n)) [[243, 0], [372, 307]].forEach(([ex, x0]) => { g.save(); g.translate(ex, 332); g.scale(0.76, 0.76); g.translate(-ex, -332); g.beginPath(); g.rect(x0, 0, x0 ? W : 307, H); g.clip(); at(g, n, hex, m); g.restore(); });
    else at(g, n, hex, m); if (cut) g.restore(); });
  if (c.mark) { g.save(); g.lineWidth = 13; c.mark.forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse((x + 240) * 0.42, y * 0.42, a * 0.42 + 5, b * 0.42 + 5, 0, 0, 7); g.fillStyle = "rgba(255,59,48,.30)"; g.fill(); g.strokeStyle = "#ff3b30"; g.stroke(); }); g.restore(); }
}
let paint = function (cv) {
  if (!atlas) { waiting.add(cv); loadArt(); return; }
  let c; try { c = JSON.parse(decodeURIComponent(cv.dataset.dz)); } catch (e) { return; }
  const s = Number(cv.dataset.s), k = Math.min(window.devicePixelRatio || 1, 2.5); cv.width = Math.round(s * k); cv.height = Math.round(s * 1.5 * k);
  const g = cv.getContext("2d"), q = cv.height / FRAME.vh; g.imageSmoothingQuality = "high"; g.setTransform(q, 0, 0, q, cv.width / 2, cv.height);
  if (c.hero && c.power && AURA[c.power]) {
    const [col, e] = AURA[c.power], gr = g.createRadialGradient(0, -500, 40, 0, -500, 320); gr.addColorStop(0, col); gr.addColorStop(1, col + "00"); g.fillStyle = gr; g.fillRect(-325, -975, 650, 975);
    if (s > 60) { g.font = "58px sans-serif"; g.textAlign = "center"; [[-262, -820], [262, -760], [-272, -560], [268, -330]].forEach(([x, y]) => g.fillText(e, x, y)); }
  }
  g.fillStyle = "rgba(40,40,80,.14)"; g.beginPath(); g.ellipse(-4, -16, 176, 15, 0, 0, 7); g.fill();
  const sy = c.ht === "tall" ? 1 : c.ht === "short" ? 0.82 : 0.91, sx = sy * (c.bd === "medium weight" ? 1.09 : 0.98);
  g.translate(0, -FRAME.pad); g.scale(sx, sy); if (c.hero && c.power === "invisibility") g.globalAlpha = 0.6; g.translate(-FRAME.cx, -FRAME.fy);
  if (g.globalAlpha < 1) { const t = document.createElement("canvas"); t.width = W; t.height = H; drawDoll(t.getContext("2d"), c); g.drawImage(t, 0, 0); } else drawDoll(g, c);
};
export function thumb(en, color, size = 90, va = 1) {
  return `<canvas class="dz-th" data-th="${en}" data-va="${va}" data-c="${color}" data-s="${size}"></canvas>`;
}
export const boxOf = (en, va) => { const s = zOf(en, va).map(([, n]) => M[n]); const x = Math.min(...s.map((m) => m[4])), y = Math.min(...s.map((m) => m[5])); return { x, y, w: Math.max(...s.map((m) => m[4] + m[2])) - x, h: Math.max(...s.map((m) => m[5] + m[3])) - y }; };
function paintTh(cv) {
  if (!atlas) { waiting.add(cv); loadArt(); return; }
  const en = cv.dataset.th, va = Number(cv.dataset.va), b = boxOf(en, va), s = Number(cv.dataset.s), k = Math.min(window.devicePixelRatio || 1, 2.5), f = Math.min(s / b.w, (s * 1.25) / b.h, 0.75);
  cv.width = Math.ceil(b.w * f * k); cv.height = Math.ceil(b.h * f * k); cv.style.width = b.w * f + "px"; cv.style.height = b.h * f + "px";
  const g = cv.getContext("2d"); g.imageSmoothingQuality = "high"; g.setTransform(f * k, 0, 0, f * k, -b.x * f * k, -b.y * f * k);
  [...zOf(en, va)].sort((x, y) => x[0] - y[0]).forEach(([, n, t]) => { const m = M[n]; g.drawImage(sprite(n, t ? COLORS[cv.dataset.c] || COLORS.blue : null, t || 1), m[4], m[5]); });
}
export function repaint(cv) { cv.dataset.th ? paintTh(cv) : paint(cv); }
{ const one = paint; paint = (cv) => (cv.dataset.th ? paintTh(cv) : one(cv)); }
export function dollHTML(c, size = 180) {
  return `<canvas class="dz-svg dz-cv" data-s="${size}" data-dz="${encodeURIComponent(JSON.stringify(c))}" style="width:${size}px;height:${size * 1.5}px"></canvas>`;
}
// sayfaya eklenen tuvalleri kendiliğinden boya
if (typeof MutationObserver !== "undefined") new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType !== 1) return; if (n.matches(".dz-cv,.dz-th")) paint(n); n.querySelectorAll?.(".dz-cv,.dz-th").forEach((x) => paint(x)); }))).observe(document.documentElement, { childList: true, subtree: true });
