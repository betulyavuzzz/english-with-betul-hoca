// 🧍 Karakter çizici — katmanlı görseller (img/dz-atlas.webp) tuvalde birleştirilir. Kahraman parçaları Betül Hoca'nın CapCut görselinden, ötekiler aynı vücuda göre çizildi.
export const SKINS = ["#ffe3d2", "#fbd0b2", "#e3ab82", "#bd8058", "#82502f"];
export const COLORS = { red: "#e8414c", blue: "#3b7bea", green: "#35ae62", yellow: "#ffd23f", black: "#43434e", white: "#ffffff", pink: "#ff93bd", purple: "#9764e2", orange: "#ff9640", brown: "#a06a3c", grey: "#a9b0ba", gold: "#ffc531", silver: "#d3dae6" };
export const HAIR = { blonde: "#ffd86b", dark: "#4a3a3c", brown: "#8c5530", red: "#d9572f" };
export const EYES = { blue: "#3a7bd5", brown: "#6b3e1e", green: "#3a9b5c", black: "#1d1d1d" };
// sprite: [atlas x, y, w, h, konum x, y] · tuval 638×961
const M = {"umbrella-":[0,0,132,669,97,122],"b_ls1":[134,0,351,633,137,85],"hairb_girl":[487,0,515,521,37,64],"b_ls2":[1004,0,187,518,366,31],"suit1":[1193,0,308,511,151,417],"suit2":[1503,0,308,511,151,417],"body":[1813,0,329,507,139,421],"h_ls1":[2144,0,316,486,155,75],"headscarf":[0,671,349,465,138,68],"cape1":[351,671,534,457,99,397],"pyjamas":[887,671,323,449,144,430],"cape2":[1212,671,534,433,2,419],"uniform-":[1748,671,237,433,201,438],"b_lc1":[1987,671,519,426,53,130],"hair_girl":[0,1138,490,400,57,54],"h_sw2":[492,1138,349,377,138,75],"b_lw2":[843,1138,497,371,64,161],"coat":[1342,1138,323,370,144,426],"dress":[1667,1138,269,369,165,436],"h_ss2":[1938,1138,320,364,153,75],"raincoat":[0,1540,341,359,136,412],"head":[343,1540,359,319,133,123],"head_round":[704,1540,359,314,133,123],"head_square":[1065,1540,359,312,133,123],"under":[1426,1540,185,307,210,440],"hair_boy":[1613,1540,431,297,94,10],"h_sw1":[2046,1540,367,275,131,51],"cardigan":[0,1901,323,262,144,437],"h_lw2":[325,1901,316,259,155,75],"h_c1":[643,1901,442,259,92,48],"h_ls2":[1087,1901,316,255,155,75],"backpack":[1405,1901,270,251,165,427],"jumper":[1677,1901,323,250,144,430],"jeans":[2002,1901,244,250,198,625],"trousers":[2248,1901,237,246,201,625],"jacket":[0,2165,323,245,144,426],"uniform":[325,2165,323,244,144,437],"cap":[650,2165,309,243,158,20],"shirt":[961,2165,323,239,144,432],"h_ss3":[1286,2165,316,239,155,75],"hat":[1604,2165,413,224,106,14],"uniform+":[2019,2165,100,223,266,430],"blouse":[2121,2165,242,221,176,436],"t-shirt":[0,2412,243,218,178,437],"h_c2":[245,2412,299,208,163,89],"boots1":[546,2412,340,206,128,740],"gloves1":[888,2412,366,205,123,515],"boots2":[1256,2412,317,204,152,732],"b_ss2":[1575,2412,336,201,145,255],"boots":[1913,2412,332,183,139,762],"backpack*":[2247,2412,137,180,232,439],"coat+":[2386,2412,78,176,273,557],"bag":[2466,2412,130,171,104,686],"scarf":[0,2632,154,168,235,422],"gloves2":[156,2632,342,167,137,542],"armour1":[500,2632,357,165,146,418],"b_c2":[859,2632,458,158,84,7],"handbag":[1319,2632,106,152,389,687],"mask1":[1427,2632,333,147,148,238],"skirt":[1762,2632,232,147,183,621],"umbrella":[1996,2632,198,143,5,140],"socks":[2196,2632,311,142,149,789],"shorts":[0,2802,205,137,203,625],"crown":[207,2802,234,132,198,5],"mask2":[443,2802,304,128,167,259],"trainers":[749,2802,332,115,139,830],"beard":[1083,2802,264,100,180,350],"collar2":[1349,2802,238,97,205,428],"sunglasses":[1589,2802,305,93,158,285],"collar1":[1896,2802,239,92,204,400],"shoes":[2137,2802,329,91,141,853],"glasses":[0,2941,283,88,169,285],"gloves":[285,2941,335,77,136,634],"sunglasses-":[622,2941,232,77,190,293],"lash_f":[856,2941,241,76,184,286],"lash_m":[1099,2941,219,74,195,288],"belt1":[1320,2941,159,65,216,599],"cap+":[1481,2941,69,65,278,107],"eyes":[1552,2941,198,62,209,297],"necklace":[1752,2941,81,57,272,439],"bow":[1835,2941,105,56,260,440],"ring":[1942,2941,47,56,438,633],"em_star":[1991,2941,54,53,282,477],"em_bolt":[2047,2941,54,53,282,477],"em_heart":[2103,2941,54,53,282,477],"em_moon":[2159,2941,54,53,282,477],"earrings":[2215,2941,323,46,151,384],"belt":[0,3031,156,45,221,618],"trainers+":[158,3031,329,43,142,904],"belt+":[489,3031,40,38,283,624],"watch":[531,3031,51,34,149,621],"necklace+":[584,3031,25,33,300,485],"mouth2":[611,3031,51,32,286,381],"brow_h":[664,3031,220,30,196,249],"watch+":[886,3031,31,30,159,623],"brow_m":[919,3031,222,25,195,250],"blush":[1143,3031,241,22,186,360],"brow_f":[1386,3031,219,19,196,250],"handbag+":[1607,3031,18,18,430,792],"mouth":[1627,3031,55,17,283,381],"freckles":[1684,3031,213,16,202,358]};
// 🦸 35 kostüm · görseller img/suits/<no>.webp (arka, gövde, iç, başlık katmanları) ve img/suits/th.webp (askı)
// [İngilizce, Türkçe, ilk renk, 1: rengi değişmez, başlık türü, arka türü, efekt, ana renk açısı, katmanlar [x,g,y,konumX,konumY], askı yeri, askı ölçüsü]
export const SUITS = [["star","yıldız","blue",0,"band","cape","star",218,[[0,442,408,73,430],[444,341,514,134,429],0,[787,412,126,107,120]],[0,0,195,250],[73,377,442,566]],
["ninja","ninja","black",1,"hood","cape","smoke",-1,[[0,517,307,73,295],[519,340,514,134,429],[861,291,286,167,184],[1154,375,403,125,76]],[212,0,149,250],[73,76,517,867]],
["fire","ateş","red",0,"band","cape","fire",6,[[0,454,429,73,430],[456,341,563,134,380],0,[799,316,223,155,23]],[424,0,182,250],[73,319,454,624]],
["ice","buz","blue",0,"band","cape","snow",205,[[0,442,418,73,420],[444,341,552,134,391],0,[787,315,201,155,45]],[636,0,181,250],[73,332,442,611]],
["princess","prenses","pink",0,"band","none","sparkle",335,[[0,277,130,163,571],[279,358,511,123,432],0,[639,312,166,157,76]],[848,0,152,250],[123,353,358,590]],
["robot","robot","grey",1,"hood","pack","spark",-1,[[0,317,322,143,435],[319,341,514,134,429],[662,291,286,167,184],[955,437,474,94,5]],[1060,0,116,250],[94,5,437,938]],
["rainbow","gökkuşağı","white",1,"hood","tail","rainbow",-1,[[0,217,186,360,626],[219,341,501,134,442],[562,291,286,167,184],[855,375,478,125,1]],[1272,0,120,250],[125,1,452,942]],
["explorer","kaşif","brown",1,"hat","pack","leaf",-1,[[0,327,286,138,388],[329,341,503,134,440],0,[672,413,235,106,33]],[0,252,131,250],[134,293,341,650]],
["lightning","şimşek","yellow",0,"band","cape","bolt",47,[[0,454,429,73,430],[456,341,576,134,367],0,[799,471,156,77,115]],[212,252,194,250],[73,359,454,584]],
["galaxy","galaksi","purple",1,"band","cape","galaxy",-1,[[0,442,408,73,430],[444,341,514,134,429],0,[787,413,175,104,76]],[424,252,185,250],[73,347,442,596]],
["astronaut","astronot","white",1,"hood","pack","star",-1,[[0,312,254,145,421],[314,340,501,134,442],[656,291,286,167,184],[949,428,403,99,76]],[636,252,123,250],[99,76,428,867]],
["pirate","korsan","red",0,"hat","cape","coin",352,[[0,425,404,144,442],[427,340,514,134,429],0,[769,454,244,86,19]],[848,252,166,250],[134,287,435,656]],
["knight","şövalye","blue",0,"hood","cape","sparkle",218,[[0,442,408,73,430],[444,340,514,134,429],[786,291,286,167,184],[1079,382,460,125,19]],[1060,252,120,250],[73,19,442,924]],
["football","futbol","green",0,"band","none","ball",142,[0,[0,396,503,134,440],0,[398,355,89,135,182]],[1272,252,182,250],[134,399,396,544]],
["tiger","kaplan","orange",0,"hood","tail","paw",28,[[0,230,245,349,555],[232,340,501,134,442],[574,291,286,167,184],[867,375,411,125,68]],[0,504,130,250],[125,68,454,875]],
["leopard","leopar","yellow",0,"hood","tail","paw",42,[[0,230,245,349,555],[232,340,501,134,442],[574,291,286,167,184],[867,375,408,125,71]],[212,504,130,250],[125,71,454,872]],
["dragon","ejderha","green",0,"hood","wing","fire",135,[[0,598,468,9,332],[600,342,559,134,384],[944,291,286,167,184],[1237,538,464,44,15]],[424,504,161,250],[9,15,598,928]],
["butterfly","kelebek","purple",0,"band","wing","sparkle",272,[[0,572,477,15,307],[574,341,501,134,442],0,[917,315,215,155,31]],[636,504,210,233],[15,307,572,636]],
["flower","çiçek","green",1,"band","wing","petal",-1,[[0,507,323,48,396],[509,340,516,134,427],0,[851,321,118,152,128]],[848,504,210,232],[48,382,507,561]],
["ocean","okyanus","blue",0,"band","cape","bubble",190,[[0,442,408,73,430],[444,381,514,115,429],0,[827,316,160,155,86]],[1060,504,188,250],[73,356,442,587]],
["dinosaur","dinozor","green",0,"hood","tail","leaf",112,[[0,263,183,345,656],[265,343,501,134,442],[610,291,286,167,184],[903,488,429,69,50]],[1272,504,151,250],[69,50,539,893]],
["bee","arı","yellow",0,"band","wing","honey",46,[[0,541,310,31,356],[543,340,503,134,440],0,[885,315,197,155,49]],[0,756,210,236],[31,334,541,609]],
["cat","kedi","black",1,"hood","tail","paw",-1,[[0,230,245,349,555],[232,340,501,134,442],[574,291,286,167,184],[867,375,438,125,41]],[212,756,126,250],[125,41,454,902]],
["ladybird","uğur böceği","red",0,"band","wing","leaf",354,[[0,521,309,41,384],[523,340,501,134,442],0,[865,315,188,155,58]],[424,756,210,243],[41,340,521,603]],
["panda","panda","white",1,"hood","none","bamboo",-1,[0,[0,389,501,134,442],[391,291,286,167,184],[684,375,411,125,68]],[636,756,114,250],[125,68,398,875]],
["music","müzik","pink",0,"band","none","note",330,[0,[0,341,508,134,435],0,[343,444,297,91,82]],[848,756,127,250],[134,274,341,669]],
["gamer","oyuncu","black",1,"band","none","pixel",-1,[0,[0,341,504,134,439],0,[343,466,409,80,29]],[1060,756,116,250],[134,207,341,736]],
["pilot","pilot","blue",0,"hat","none","plane",222,[0,[0,340,514,134,429],0,[342,425,233,100,51]],[1272,756,131,250],[134,295,340,648]],
["wizard","sihirbaz","purple",0,"hat","cape","magic",264,[[0,442,408,73,430],[444,398,610,119,333],0,[844,437,280,94,0]],[0,1008,163,250],[73,261,444,682]],
["samurai","samuray","red",0,"hat","pack","petal",354,[[0,521,408,41,228],[523,340,501,134,442],0,[865,435,289,95,29]],[212,1008,182,250],[41,228,521,715]],
["candy","şeker","pink",0,"band","none","candy",338,[[0,491,400,56,262],[493,341,511,134,432],0,[836,315,109,155,137]],[424,1008,180,250],[56,262,491,681]],
["heart","kalp","red",0,"band","wing","heart",348,[[0,428,321,87,295],[430,341,507,134,436],0,[773,315,128,155,118]],[636,1008,165,250],[87,295,428,648]],
["diamond","elmas","blue",0,"band","cape","sparkle",200,[[0,454,429,73,430],[456,341,535,134,408],0,[799,315,193,155,53]],[848,1008,187,250],[73,337,454,606]],
["firefighter","itfaiyeci","black",1,"hat","pack","water",-1,[[0,299,302,152,396],[301,341,505,134,438],0,[644,421,234,102,41]],[1060,1008,131,250],[134,294,341,649]],
["disco","disko","silver",1,"band","none","disco",-1,[0,[0,349,523,132,417],0,[351,355,148,135,115]],[1272,1008,151,250],[132,364,349,576]]];
export const suitOf = (va) => SUITS[va - 3];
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
const isSuit = (en, va) => en === "costume" && Number(va) > 2;
const suitImg = new Map(); // no → görsel ya da yükleniyor
function loadSuit(va) {
  let e = suitImg.get(va); if (e) return e.p;
  e = { im: null }; suitImg.set(va, e);
  e.p = new Promise((ok) => { const im = new Image(); im.onload = () => { e.im = im; ok(true); }; im.onerror = () => { suitImg.delete(va); ok(false); }; im.src = va ? `img/suits/${va}.webp?v=1` : "img/suits/th.webp?v=1"; });
  return e.p;
}
// kostüm katmanı → istenen renkte tuval (ana renk açısındaki yerler boyanır)
const lay = new Map();
function suitLayer(va, k, colName) {
  const S = suitOf(va), q = S[8][k], im = suitImg.get(va)?.im; if (!q || !im) return null;
  const hex = S[3] || !colName || colName === S[2] ? "" : COLORS[colName] || "", key = `${va}|${k}|${hex}`; let c = lay.get(key); if (c) { lay.delete(key); lay.set(key, c); return c; }
  c = document.createElement("canvas"); c.width = q[1]; c.height = q[2]; const g = c.getContext("2d", { willReadFrequently: !!hex }); g.drawImage(im, q[0], 0, q[1], q[2], 0, 0, q[1], q[2]);
  if (hex) { const d = g.getImageData(0, 0, q[1], q[2]); tintHue(d.data, S[7], rgb(hex)); g.putImageData(d, 0, 0); }
  lay.set(key, c); if (lay.size > 16) lay.delete(lay.keys().next().value); return c;
}
function tintHue(p, hue, col) {
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue; const r = p[i], g = p[i + 1], b = p[i + 2], mx = Math.max(r, g, b), d = mx - Math.min(r, g, b), s = mx ? d / mx : 0; if (s < 0.2 || mx < 40) continue;
    const h = (mx === r ? ((g - b) / d) * 60 : mx === g ? 120 + ((b - r) / d) * 60 : 240 + ((r - g) / d) * 60) + 360, df = Math.abs(((h - hue + 540) % 360) - 180); if (df > 27) continue;
    const k = Math.min(1, s / 0.62) * Math.min(1, (27 - df) / 6), t = Math.min(1.12, mx / 232); for (let c = 0; c < 3; c++) { const v = (255 + (col[c] - 255) * Math.min(1, s / 0.62)) * t; p[i + c] = Math.min(255, p[i + c] * (1 - Math.min(1, k * 1.6)) + v * Math.min(1, k * 1.6)); }
  }
}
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
function drawDoll(g, c, part = null, closed = false) {
  const w = c.wear || {}, va = c.va || {}, has = (k) => k in w, L = [], put = (z, n, hex, m = 1) => L.push([z, n, hex, m]);
  const sk = SKINS[c.skin ?? 1], hc = HAIR[c.hc] || HAIR.dark, sty = HS[`${c.hl}-${c.hs}`] || HS["short-straight"], st = sty[(c.hv ?? (c.g === "f" && c.hl === "short" && c.hs !== "curly" ? 1 : 0)) % sty.length], f = c.g !== "m";
  if (!has("headscarf")) { st[0].forEach((n) => put(6, n, hc)); st[1].forEach((n) => put(70, n, hc)); }
  put(10, "body", sk); if (!has("costume")) put(24, "under");
  if (f) put(61, "blush"); if (c.fr) put(61, "freckles"); if (c.br && !f) put(61.5, "beard", hc);
  put(62, "eyes", c.eye === "blue" ? null : EYEC[c.eye] || EYEC.brown, "b"); put(62.1, f ? "lash_f" : "lash_m"); put(63, c.hero && !has("mask") ? "brow_h" : f ? "brow_f" : "brow_m", hc); put(62, c.br && !f ? "mouth" : f || c.hero ? "mouth2" : "mouth");
  if (c.gl && !has("sunglasses")) put(67, "glasses");
  if (has("costume") && !["armour", "coat", "raincoat", "jumper", "shirt", "blouse", "t-shirt"].some(has) && c.em && (va.costume || 1) === 1) put(45, "em_" + c.em);
  Object.keys(w).filter((k) => !isSuit(k, va[k])).forEach((k) => zOf(k, va[k]).forEach(([z, n, t]) => put(k === "belt" && (has("coat") || has("raincoat")) ? 51 : z, n, t ? COLORS[w[k]] || COLORS.blue : null, t || 1)));
  const at = (G, n, hex, m, dx = 0, dy = 0) => { const q = M[n]; G.drawImage(sprite(n, hex, m), q[4] + dx, q[5] + dy); };
  const S = isSuit("costume", va.costume) && has("costume") ? suitOf(va.costume) : null, headFree = !["hat", "cap", "headscarf", "crown", "bow"].some(has), hood = S && headFree && S[4] === "hood";
  if (S) { const put2 = (z, k) => S[8][k] && L.push([z, { s: k }]); if (!has("cape") && !has("backpack")) put2(3, 0); put2(30, 1); if (headFree) { if (hood) put2(59, 2); put2(72, 3); } if (hood) for (let i = L.length - 1; i >= 0; i--) if (L[i][0] === 6 || L[i][0] === 74) L.splice(i, 1); }
  const top = has("hat") || has("cap") || (S && headFree && S[4] === "hat") ? 172 : 0; // şapka varsa saçın üstünü gizle
  const hd = document.createElement("canvas"); hd.width = W; hd.height = H; const hg = hd.getContext("2d"); at(hg, c.face === "round" ? "head_round" : c.face === "square" ? "head_square" : "head", sk);
  if (!has("headscarf")) { hg.globalCompositeOperation = "source-atop"; hg.globalAlpha = 0.17; st[1].forEach((n) => at(hg, n, "#000000", 1, 4, 13)); }
  L.push([60, null]); L.sort((x, y) => x[0] - y[0]);
  L.forEach(([z, n, hex, m]) => { if (part && !(z >= part[0] && z < part[1])) return; if (!n) return g.drawImage(hd, 0, 0);
    if (n.s !== undefined) { const im = suitLayer(va.costume, n.s, w.costume), q = S[8][n.s]; if (im) g.drawImage(im, q[3], q[4]); return; }
    if (closed && /^(eyes|lash_)/.test(n)) { if (n === "eyes") { g.strokeStyle = "#2a1a20"; g.lineWidth = 7; g.lineCap = "round"; [243, 372].forEach((x) => { g.beginPath(); g.moveTo(x - 33, 334); g.quadraticCurveTo(x, 358, x + 33, 334); g.stroke(); }); } return; }
    if (hood && z === 70) { g.save(); g.beginPath(); g.ellipse(313, 336, 142, 128, 0, 0, 7); g.clip(); at(g, n, hex, m); g.restore(); return; } const cut = top && (z === 70 || z === 6); if (cut) { g.save(); g.beginPath(); g.moveTo(0, H); g.lineTo(0, 300); g.quadraticCurveTo(70, 205, 172, top); g.lineTo(455, top); g.quadraticCurveTo(560, 205, W, 300); g.lineTo(W, H); g.closePath(); g.clip(); } if (c.es === "small" && /^(eyes|lash_)/.test(n)) [[243, 0], [372, 307]].forEach(([ex, x0]) => { g.save(); g.translate(ex, 332); g.scale(0.76, 0.76); g.translate(-ex, -332); g.beginPath(); g.rect(x0, 0, x0 ? W : 307, H); g.clip(); at(g, n, hex, m); g.restore(); });
    else at(g, n, hex, m); if (cut) g.restore(); });
  if (c.mark) { g.save(); g.lineWidth = 13; c.mark.forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse((x + 240) * 0.42, y * 0.42, a * 0.42 + 5, b * 0.42 + 5, 0, 0, 7); g.fillStyle = "rgba(255,59,48,.30)"; g.fill(); g.strokeStyle = "#ff3b30"; g.stroke(); }); g.restore(); }
}
let paint = function (cv) {
  if (!atlas) { waiting.add(cv); loadArt(); return; }
  let c; try { c = JSON.parse(decodeURIComponent(cv.dataset.dz)); } catch (e) { return; }
  const sv = c.wear?.costume && Number(c.va?.costume) > 2 ? Number(c.va.costume) : 0;
  if (sv && !suitOf(sv)) delete c.va.costume;
  else if (sv && !suitImg.get(sv)?.im) { const was = cv.dataset.dz; loadSuit(sv).then((ok) => { if (ok && cv.dataset.dz === was) paint(cv); }); return; }
  if (cv.closest?.(".dz-ch") && !calm()) return live(cv, c);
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
// ---------- 🎬 Canlı sahne: nefes, göz kırpma, dalgalanan pelerin, çırpan kanat, kostüme özel efekt, ışıklı dönüşüm
const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const FX = { // [şekil, renkler, yön (−1 yukarı · 1 aşağı · 0 yerinde parlar), boy, sayı]
  star: ["star", ["#ffd84a", "#ffffff", "#7db4ff"], 0, 20, 12], smoke: ["puff", ["#8f8aa8", "#6d6885"], -1, 34, 10], fire: ["flame", ["#ffcf3a", "#ff8a1f", "#ff4a2a"], -1, 26, 20], snow: ["snow", ["#ffffff", "#bfeaff"], 1, 18, 18], sparkle: ["spark", ["#ffffff", "#ffe27a", "#ffb3dc"], 0, 26, 14], spark: ["spark", ["#7fe8ff", "#ffb14a"], 0, 22, 12], rainbow: ["star", ["#ff5464", "#ff9a3c", "#ffdc46", "#54d078", "#509cff", "#a668f0"], -1, 18, 16], leaf: ["leaf", ["#5cc46a", "#9ad84f", "#e0a94a"], 1, 20, 12], bolt: ["bolt", ["#fff27a", "#8fe6ff"], 0, 40, 7], galaxy: ["spark", ["#ffffff", "#c79bff", "#7fe0ff", "#ff9be0"], 0, 24, 18], coin: ["coin", ["#ffd24a"], 1, 15, 9], ball: ["spark", ["#ffffff", "#8ef0a8"], 0, 20, 8], paw: ["paw", ["#ffb25a", "#ff9aa8"], -1, 17, 8], petal: ["leaf", ["#ff9cc4", "#ffd0e2", "#ffffff"], 1, 17, 16], bubble: ["bubble", ["#aef0ff", "#ffffff"], -1, 20, 14], honey: ["hex", ["#ffc93a", "#ffe28a"], -1, 17, 10], bamboo: ["leaf", ["#5fc05a", "#a5de7a"], 1, 21, 11], note: ["note", ["#ff5fae", "#46d6ff", "#ffd84a", "#8a5cff"], -1, 34, 9], pixel: ["pixel", ["#50faaa", "#46dcff", "#ff50be", "#9664ff"], -1, 17, 18], plane: ["puff", ["#ffffff", "#e6f2ff"], 2, 40, 8], magic: ["star", ["#ffe05a", "#8ff0ff", "#d9a8ff"], -1, 20, 16], candy: ["candy", ["#ff5a96", "#6ee2ce", "#ffd84a", "#966eff"], 1, 16, 12], heart: ["heart", ["#ff4d7a", "#ffa3c2", "#ffffff"], -1, 19, 13], water: ["drop", ["#7cd4ff", "#c4eeff"], 1, 15, 16], disco: ["spot", ["#ff5fbe", "#5fd8ff", "#ffe05a", "#a06bff", "#7affc8"], 0, 34, 14]
};
function shape(g, k, r, col) {
  g.fillStyle = col; g.beginPath();
  if (k === "star" || k === "spark") { const n = k === "star" ? 5 : 4, q = k === "star" ? 0.46 : 0.2; for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n - Math.PI / 2, d = i % 2 ? r * q : r; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } }
  else if (k === "flame") { g.moveTo(0, -r * 1.3); g.quadraticCurveTo(r, -r * 0.1, r * 0.62, r * 0.5); g.quadraticCurveTo(0, r * 1.2, -r * 0.62, r * 0.5); g.quadraticCurveTo(-r * 0.9, -r * 0.1, 0, -r * 1.3); }
  else if (k === "snow") { g.strokeStyle = col; g.lineWidth = r * 0.2; g.lineCap = "round"; for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3, x = Math.cos(a) * r, y = Math.sin(a) * r; g.moveTo(-x, -y); g.lineTo(x, y); } g.stroke(); return; }
  else if (k === "leaf") g.ellipse(0, 0, r, r * 0.46, 0, 0, 7);
  else if (k === "bolt") [[0.25, -1], [-0.6, 0.15], [-0.05, 0.12], [-0.3, 1], [0.6, -0.2], [0.05, -0.15]].forEach(([x, y]) => g.lineTo(x * r, y * r));
  else if (k === "coin") { g.ellipse(0, 0, r, r, 0, 0, 7); g.fill(); g.fillStyle = "#fff3b8"; g.beginPath(); g.ellipse(-r * 0.2, -r * 0.2, r * 0.45, r * 0.45, 0, 0, 7); }
  else if (k === "paw") { g.ellipse(0, r * 0.3, r * 0.62, r * 0.5, 0, 0, 7); [[-0.75, -0.2], [-0.28, -0.7], [0.28, -0.7], [0.75, -0.2]].forEach(([x, y]) => { g.moveTo(x * r + r * 0.24, y * r); g.arc(x * r, y * r, r * 0.24, 0, 7); }); }
  else if (k === "bubble") { g.arc(0, 0, r, 0, 7); g.globalAlpha *= 0.35; g.fill(); g.globalAlpha /= 0.35; g.strokeStyle = "#fff"; g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(-r * 0.35, -r * 0.35, r * 0.2, 0, 7); g.fillStyle = "#fff"; }
  else if (k === "hex") for (let i = 0; i < 6; i++) g.lineTo(Math.cos((i * Math.PI) / 3) * r, Math.sin((i * Math.PI) / 3) * r);
  else if (k === "note") { g.ellipse(-r * 0.3, r * 0.5, r * 0.34, r * 0.26, -0.3, 0, 7); g.rect(-r * 0.04, -r * 0.7, r * 0.14, r * 1.2); g.moveTo(r * 0.1, -r * 0.7); g.quadraticCurveTo(r * 0.7, -r * 0.4, r * 0.45, r * 0.1); g.quadraticCurveTo(r * 0.5, -r * 0.3, r * 0.1, -r * 0.35); }
  else if (k === "pixel") g.rect(-r / 2, -r / 2, r, r);
  else if (k === "candy") { g.arc(0, 0, r * 0.62, 0, 7); g.moveTo(r * 0.5, 0); g.lineTo(r * 1.2, -r * 0.5); g.lineTo(r * 1.2, r * 0.5); g.moveTo(-r * 0.5, 0); g.lineTo(-r * 1.2, -r * 0.5); g.lineTo(-r * 1.2, r * 0.5); }
  else if (k === "heart") { g.moveTo(0, r); g.bezierCurveTo(-r * 1.5, 0, -r * 0.8, -r * 1.1, 0, -r * 0.35); g.bezierCurveTo(r * 0.8, -r * 1.1, r * 1.5, 0, 0, r); }
  else if (k === "drop") { g.moveTo(0, -r * 1.2); g.quadraticCurveTo(r, r * 0.3, 0, r * 0.8); g.quadraticCurveTo(-r, r * 0.3, 0, -r * 1.2); }
  else { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, col); q.addColorStop(1, col + "00"); g.fillStyle = q; g.arc(0, 0, r, 0, 7); }
  g.fill();
}
const rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
// efekt parçacıkları: konum yalnız zamandan hesaplanır (bellek tutmaz) · front: karakterin önündekiler
function fxDraw(g, name, t, front) {
  const f = FX[name]; if (!f) return; const [k, cols, dir, size, n] = f;
  for (let i = 0; i < n; i++) {
    if ((i % 3 === 0) !== front) continue; const life = 2.2 + rnd(i, 1) * 2.4, u = t / life + rnd(i, 2), cyc = Math.floor(u), p = u - cyc, s = i + cyc * 57; let x = (rnd(s, 3) - 0.5) * 600, y = -60 - rnd(s, 4) * 860, a = Math.sin(p * Math.PI), sc = size * (0.6 + rnd(s, 5) * 0.7), rot = 0;
    if (front && Math.abs(x) < 130) x = Math.sign(x || 1) * (130 + Math.abs(x)); // yüzün önünü kapatma
    if (dir === -1) { y = -20 - rnd(s, 4) * 420 - p * 470; x += Math.sin(p * 7 + i) * 16; if (k === "flame") sc *= 1.15 - p * 0.8; }
    else if (dir === 1) { y = -930 + rnd(s, 4) * 300 + p * 620; x += Math.sin(p * 6 + i) * 34; rot = k === "leaf" || k === "candy" ? p * 5 + i : k === "snow" ? p * 2 : 0; }
    else if (dir === 2) x = -360 + ((rnd(s, 3) + p) % 1) * 720;
    else { sc *= 0.35 + 0.65 * a; rot = k === "bolt" ? (rnd(s, 6) - 0.5) * 0.7 : 0; if (k === "bolt") a = p < 0.28 ? (Math.floor(p * 40) % 2 ? 1 : 0.35) : 0; }
    if (a < 0.03) continue; g.save(); g.globalAlpha = Math.min(1, a * 1.25) * (k === "puff" ? 0.5 : k === "spot" ? 0.6 : 1); g.translate(x, y); g.rotate(rot); shape(g, k, sc, cols[s % cols.length]); g.restore();
  }
}
const PARTS = [[-1, 5], [5, 9], [9, 57.5], [57.5, 99]]; // arka · arka saç · gövde · baş
// katman, ekrandaki boyuna küçültülüp saklanır: her karede büyük resim ölçeklenmesin (yavaş telefonlar)
function group(c, i, closed, f) { const o = document.createElement("canvas"); o.width = W; o.height = H; drawDoll(o.getContext("2d"), c, PARTS[i], closed); if (f >= 1) return o; const p = document.createElement("canvas"); p.width = Math.ceil(W * f); p.height = Math.ceil(H * f); const g = p.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(o, 0, 0, W, H, 0, 0, W * f, H * f); p.f = f; return p; }
function waves(g, im, y0, amp, t, sp = 2.1) { // yatay dilimlerle kumaş dalgası
  const f = im.f || 1, n = 20; g.drawImage(im, 0, 0, W * f, y0 * f, 0, 0, W, y0);
  for (let y = y0; y < H; y += n) { const k = (y - y0) / (H - y0), dx = Math.sin(t * sp - k * 4.6) * amp * k, sx = 1 + Math.sin(t * sp * 0.8 - k * 3) * 0.035 * k, h = Math.min(n + 0.8, H - y); g.drawImage(im, 0, y * f, W * f, h * f, 311 - 311 * sx + dx, y, W * sx, h); }
}
let held = 0; export const hold = () => { held = performance.now() + 140; }; // askı kayarken sahne beklesin
function live(cv, c) {
  const st = (cv._live ||= { t0: performance.now() }), was = cv.dataset.dz; if (st.key === was && st.on) return;
  const nude = { ...c, ht: "tall", bd: "slim" }; st.key = was; st.c = c; const f = Math.min(1, (Number(cv.dataset.s) * 1.5 * Math.min(window.devicePixelRatio || 1, 2)) / FRAME.vh); st.g = [0, 1, 2, 3].map((i) => group(nude, i, false, f)); st.shut = group(nude, 3, true, f);
  st.S = c.wear?.costume && Number(c.va?.costume) > 2 ? suitOf(Number(c.va.costume)) : null; st.back = c.wear?.cape ? "cape" : c.wear?.backpack ? "pack" : st.S?.[5] || "none";
  frame(cv, st, performance.now()); if (st.on) return; st.on = true; st.gap = 30; let last = 0;
  const loop = (now) => { if (!cv.isConnected) { st.on = false; return; } if (now - last > st.gap && now > held && !document.hidden) { last = now; const t1 = performance.now(); frame(cv, st, now); const d = performance.now() - t1; st.cost = (st.cost || d) * 0.8 + d * 0.2; st.gap = Math.min(90, Math.max(30, st.cost * 3)); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
function frame(cv, st, now) {
  const c = st.c, s = Number(cv.dataset.s), k = Math.min(window.devicePixelRatio || 1, 2), t = (now - st.t0) / 1000, w = Math.round(s * k), h = Math.round(s * 1.5 * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext("2d"), q = h / FRAME.vh; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingQuality = "medium"; g.setTransform(q, 0, 0, q, w / 2, h);
  const b = st.burst ? (now - st.burst) / 1000 : 9, name = st.S?.[6];
  if (c.hero && c.power && AURA[c.power]) { const [col, e] = AURA[c.power], pu = 320 + Math.sin(t * 2) * 14, gr = g.createRadialGradient(0, -500, 40, 0, -500, pu); gr.addColorStop(0, col); gr.addColorStop(1, col + "00"); g.fillStyle = gr; g.fillRect(-325, -975, 650, 975); if (!name) { g.font = "58px sans-serif"; g.textAlign = "center"; [[-262, -820], [262, -760], [-272, -560], [268, -330]].forEach(([x, y], i) => g.fillText(e, x, y + Math.sin(t * 1.6 + i * 1.7) * 14)); } }
  if (b < 1.5) { const a = b < 0.9 ? 1 : (1.5 - b) / 0.6, col = COLORS[c.wear?.costume] || "#ffe27a", lw = 210 + Math.sin(b * 20) * 14, l = g.createLinearGradient(-lw, 0, lw, 0); [[0, "00"], [0.3, "88"], [0.5, "ee"], [0.7, "88"], [1, "00"]].forEach(([p, x]) => l.addColorStop(p, (p === 0.5 ? "#ffffff" : col) + x)); g.save(); g.globalAlpha = a * 0.85; g.fillStyle = l; g.fillRect(-lw, -975, lw * 2, 975); g.restore(); }
  g.fillStyle = "rgba(40,40,80,.14)"; g.beginPath(); g.ellipse(-4, -16, 176, 15, 0, 0, 7); g.fill();
  if (name) fxDraw(g, name, t, false);
  // karakter: katmanlar ayrı ayrı oynar
  const sy = c.ht === "tall" ? 1 : c.ht === "short" ? 0.82 : 0.91, sx = sy * (c.bd === "medium weight" ? 1.09 : 0.98), br = 1 + Math.sin(t * 2.1) * 0.007, a = Math.sin(t * 1.25) * 0.016, blink = t % 3.7 > 3.56 || (t % 11 > 10.6 && t % 11 < 10.72);
  const T = (st.tmp ||= document.createElement("canvas")); if (T.width !== w) { T.width = w; T.height = h; } const o = T.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, w, h); o.imageSmoothingQuality = "medium";
  const spin = b < 0.75 ? Math.cos(b * Math.PI * 2 / 0.75 * 2) : 1, hop = b < 0.75 ? Math.sin((b / 0.75) * Math.PI) * 46 : 0; o.setTransform(q, 0, 0, q, w / 2, h); o.translate(0, -FRAME.pad - hop); o.scale(sx * (Math.abs(spin) < 0.08 ? 0.08 : spin), sy * br); o.translate(-FRAME.cx, -FRAME.fy);
  const turn = (im, r, x, y, f) => { o.save(); o.translate(x, y); o.rotate(r); o.translate(-x, -y); f ? f() : o.drawImage(im, 0, 0, W, H); o.restore(); }, [B, HB, G, HD] = st.g;
  if (st.back === "cape") waves(o, B, 440, 24, t); else if (st.back === "wing") { const fast = name === "honey" || name === "leaf" ? 15 : 3.2, f = 1 - (0.5 + 0.5 * Math.sin(t * fast)) * (fast > 9 ? 0.16 : 0.2); o.save(); o.translate(301, 545); o.scale(f, 1 + (1 - f) * 0.25); o.translate(-301, -545); o.drawImage(B, 0, 0, W, H); o.restore(); } else if (st.back === "tail") turn(B, Math.sin(t * 2.4) * 0.075, 366, 730); else if (st.back === "pack") turn(B, a * 0.6, 311, 700); else o.drawImage(B, 0, 0, W, H);
  turn(HB, a, 311, 445, () => waves(o, HB, 300, 7, t, 1.7)); o.drawImage(G, 0, 0, W, H); o.save(); o.translate(0, Math.sin(t * 2.1 + 0.6) * 1.6); turn(blink ? st.shut : HD, a, 311, 445); o.restore();
  if (b < 0.95) { o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-atop"; o.globalAlpha = b < 0.5 ? 0.94 : (0.95 - b) / 0.45; o.fillStyle = "#fffdf2"; o.fillRect(0, 0, w, h); o.globalAlpha = 1; o.globalCompositeOperation = "source-over"; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (c.hero && c.power === "invisibility") g.globalAlpha = 0.55 + Math.sin(t * 2) * 0.15; g.drawImage(T, 0, 0); g.restore();
  if (name) fxDraw(g, name, t, true);
  if (b < 1.5) { const f = FX[name] || FX.sparkle; g.save(); g.globalAlpha = Math.max(0, 1 - b / 0.9); g.strokeStyle = "#ffffff"; g.lineWidth = 16 * (1 - b / 1.5); [0, 0.14].forEach((d) => { const u = Math.max(0, b - d); g.beginPath(); g.ellipse(0, -430, u * 480, u * 520, 0, 0, 7); g.stroke(); }); g.restore();
    for (let i = 0; i < 26; i++) { const an = rnd(i, 9) * 6.28, d = (90 + rnd(i, 8) * 330) * (1 - Math.pow(1 - Math.min(1, Math.max(0, b - 0.35) / 1.1), 3)); if (b < 0.35) break; g.save(); g.globalAlpha = Math.max(0, 1 - (b - 0.35) / 1.1); g.translate(Math.cos(an) * d, -470 + Math.sin(an) * d * 1.15); g.rotate(an + b * 3); shape(g, i % 2 ? "spark" : f[0], f[3] * (i % 2 ? 1.1 : 1), i % 2 ? "#fff6c8" : f[1][i % f[1].length]); g.restore(); } }
}
export function transform(cv) { if (!cv || calm()) return; (cv._live ||= { t0: performance.now() }).burst = performance.now(); }
export function thumb(en, color, size = 90, va = 1) {
  return `<canvas class="dz-th" data-th="${en}" data-va="${va}" data-c="${color}" data-s="${size}"></canvas>`;
}
export const boxOf = (en, va) => { if (isSuit(en, va)) { const b = suitOf(va)[10]; return { x: b[0], y: b[1], w: b[2], h: b[3] }; } const s = zOf(en, va).map(([, n]) => M[n]); const x = Math.min(...s.map((m) => m[4])), y = Math.min(...s.map((m) => m[5])); return { x, y, w: Math.max(...s.map((m) => m[4] + m[2])) - x, h: Math.max(...s.map((m) => m[5] + m[3])) - y }; };
function paintTh(cv) {
  if (!atlas) { waiting.add(cv); loadArt(); return; }
  const en = cv.dataset.th, va = Number(cv.dataset.va), b = boxOf(en, va), s = Number(cv.dataset.s), k = Math.min(window.devicePixelRatio || 1, 2.5), f = Math.min(s / b.w, (s * 1.25) / b.h, 0.75);
  const su = isSuit(en, va) && suitOf(va); if (su && !suitImg.get(0)?.im) { loadSuit(0).then((ok) => ok && cv.isConnected && paintTh(cv)); cv.style.width = b.w * f + "px"; cv.style.height = b.h * f + "px"; return; }
  cv.width = Math.ceil(b.w * f * k); cv.height = Math.ceil(b.h * f * k); cv.style.width = b.w * f + "px"; cv.style.height = b.h * f + "px";
  const g = cv.getContext("2d"); g.imageSmoothingQuality = "high"; g.setTransform(f * k, 0, 0, f * k, -b.x * f * k, -b.y * f * k);
  if (su) { const q = su[9], hex = su[3] || cv.dataset.c === su[2] ? "" : COLORS[cv.dataset.c]; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(suitImg.get(0).im, q[0], q[1], q[2], q[3], 0, 0, cv.width, cv.height); if (hex) { const d = g.getImageData(0, 0, cv.width, cv.height); tintHue(d.data, su[7], rgb(hex)); g.putImageData(d, 0, 0); } return; }
  [...zOf(en, va)].sort((x, y) => x[0] - y[0]).forEach(([, n, t]) => { const m = M[n]; g.drawImage(sprite(n, t ? COLORS[cv.dataset.c] || COLORS.blue : null, t || 1), m[4], m[5]); });
}
export function repaint(cv) { cv.dataset.th ? paintTh(cv) : paint(cv); }
{ const one = paint; paint = (cv) => (cv.dataset.th ? paintTh(cv) : one(cv)); }
export function dollHTML(c, size = 180) {
  return `<canvas class="dz-svg dz-cv" data-s="${size}" data-dz="${encodeURIComponent(JSON.stringify(c))}" style="width:${size}px;height:${size * 1.5}px"></canvas>`;
}
// sayfaya eklenen tuvalleri kendiliğinden boya
if (typeof MutationObserver !== "undefined") new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType !== 1) return; if (n.matches(".dz-cv,.dz-th")) paint(n); n.querySelectorAll?.(".dz-cv,.dz-th").forEach((x) => paint(x)); }))).observe(document.documentElement, { childList: true, subtree: true });
