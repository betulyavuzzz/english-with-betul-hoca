// 🎨 Karakter Atölyesi — 3. Ünite (Physical appearance · Clothes · Routines)
// Kağıt bebek: karakter kur, İngilizce tarif oku/dinle, sınıf podyumu.
import { esc, toast, speak } from "./ui.js?v=87";

// ---------- Veri
export const SKINS = ["#ffe0c7", "#f6cba6", "#e0a77c", "#b97a52", "#7c4a2d"];
export const COLORS = { red: "#e63946", blue: "#2f6fde", green: "#2a9d55", yellow: "#f4c430", black: "#2b2b2b", white: "#f7f7f7", pink: "#f48fb1", purple: "#8e5bd6", orange: "#f39237", brown: "#8b5a2b", grey: "#9aa0a6" };
const HAIR = { blonde: "#f2cf63", dark: "#2a211c", brown: "#7a4a22", red: "#c0482a" };
const EYES = { blue: "#3a7bd5", brown: "#6b3e1e", green: "#3a9b5c", black: "#1d1d1d" };
export const OPT = {
  ht: ["tall", "medium height", "short"], bd: ["slim", "medium weight"], face: ["round", "oval", "square"],
  hl: ["long", "short"], hs: ["straight", "curly", "wavy"], hc: Object.keys(HAIR), eye: Object.keys(EYES)
};
// slot · en · tr · emoji · free(albümsüz açık) · çoğul
export const ITEMS = [
  ["head", "hat", "şapka", "👒", 0], ["head", "cap", "kep", "🧢", 0], ["head", "headscarf", "başörtüsü", "🧕", 0],
  ["eyes", "sunglasses", "güneş gözlüğü", "🕶️", 0, 1], ["ears", "earrings", "küpe", "💎", 0, 1],
  ["neck", "necklace", "kolye", "📿", 0], ["neck", "scarf", "atkı", "🧣", 0],
  ["top", "t-shirt", "tişört", "👕", 1], ["top", "shirt", "gömlek", "👔", 0], ["top", "blouse", "bluz", "👚", 0], ["top", "jumper", "kazak", "🧶", 0],
  ["outer", "cardigan", "hırka", "🧥", 0], ["outer", "jacket", "ceket", "🧥", 0], ["outer", "coat", "palto", "🧥", 0], ["outer", "raincoat", "yağmurluk", "🌧️", 0],
  ["full", "dress", "elbise", "👗", 1], ["full", "uniform", "okul forması", "🏫", 0], ["full", "pyjamas", "pijama", "🌙", 0, 1],
  ["bottom", "jeans", "kot pantolon", "👖", 1, 1], ["bottom", "trousers", "pantolon", "👖", 1, 1], ["bottom", "shorts", "şort", "🩳", 0, 1], ["bottom", "skirt", "etek", "🩱", 1],
  ["waist", "belt", "kemer", "🪢", 0], ["feet", "shoes", "ayakkabı", "👞", 1, 1], ["feet", "boots", "bot", "🥾", 0, 1], ["feet", "trainers", "spor ayakkabı", "👟", 1, 1],
  ["hands", "gloves", "eldiven", "🧤", 0, 1], ["wrist", "watch", "saat", "⌚", 0], ["hand", "handbag", "el çantası", "👜", 0], ["hand", "umbrella", "şemsiye", "☂️", 0],
  ["back", "backpack", "sırt çantası", "🎒", 0]
].map(([slot, en, tr, e, free, pl]) => ({ slot, en, tr, e, free: !!free, pl: !!pl }));
const IT = Object.fromEntries(ITEMS.map((i) => [i.en, i]));
const SLOTS = ["head", "eyes", "ears", "neck", "top", "outer", "full", "bottom", "waist", "feet", "hands", "wrist", "hand", "back"];
export const ROLES = ["Singer", "Footballer", "YouTuber", "Astronaut", "Detective", "Superhero", "Princess", "Prince", "Doctor", "Chef", "Pilot", "Artist", "Dancer", "Scientist", "Explorer"];
export const NAMES = ["Ada", "Ela", "Zeynep", "Elif", "Defne", "Mira", "Nil", "Duru", "Lina", "Asya", "Can", "Emir", "Aras", "Kerem", "Mert", "Ali", "Deniz", "Efe", "Arda", "Kaan", "Ruby", "Max", "Leo", "Mia", "Sam", "Zoe"];

export const blank = (g = "f") => ({ g, skin: 1, ht: "medium height", bd: "slim", face: "oval", hl: g === "f" ? "long" : "short", hs: "straight", hc: "dark", eye: "brown", gl: 0, fr: 0, br: 0, wear: { "t-shirt": "blue", jeans: "blue", trainers: "white" } });
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const itemsIn = (c) => Object.keys(c.wear || {}).filter((k) => IT[k]);
function setWear(c, en, col) {
  const it = IT[en]; const w = { ...(c.wear || {}) };
  if (w[en] && !col) { delete w[en]; return { ...c, wear: w }; }
  // aynı yuvadaki öteki parçayı çıkar; elbise/forma/pijama üst-alt ile çakışır
  Object.keys(w).forEach((k) => { const s = IT[k]?.slot; if (s === it.slot || (it.slot === "full" && (s === "top" || s === "bottom")) || ((it.slot === "top" || it.slot === "bottom") && s === "full")) delete w[k]; });
  w[en] = col || w[en] || (en === "raincoat" ? "yellow" : pick(["red", "blue", "green", "black", "pink", "purple", "white"]));
  return { ...c, wear: w };
}

// ---------- Çizim (özgün, basit katmanlı SVG)
export function charSVG(c, size = 180) {
  if (c.hero) return heroSVG(c, size);
  const sk = SKINS[c.skin ?? 1], hc = HAIR[c.hc] || HAIR.dark, ec = EYES[c.eye] || EYES.brown, w = c.wear || {};
  const col = (k) => COLORS[w[k]] || "#999";
  const tw = c.bd === "slim" ? 54 : 70, x0 = 100 - tw / 2, x1 = 100 + tw / 2;      // gövde
  const sc = c.ht === "tall" ? 1 : c.ht === "short" ? 0.84 : 0.92;
  const has = (k) => k in w, full = has("dress") || has("uniform") || has("pyjamas");
  const P = [];
  const legs = (fill, y1 = 290, stroke = "") => `<rect x="${100 - 22}" y="185" width="19" height="${y1 - 185}" rx="6" fill="${fill}" ${stroke}/><rect x="${103}" y="185" width="19" height="${y1 - 185}" rx="6" fill="${fill}" ${stroke}/>`;
  const sleeves = (fill, long = 1) => `<rect x="${x0 - 15}" y="110" width="16" height="${long ? 70 : 26}" rx="7" fill="${fill}"/><rect x="${x1 - 1}" y="110" width="16" height="${long ? 70 : 26}" rx="7" fill="${fill}"/>`;
  // sırt çantası (arkada)
  if (has("backpack")) P.push(`<rect x="${x0 - 6}" y="112" width="${tw + 12}" height="64" rx="12" fill="${col("backpack")}" opacity=".95"/>`);
  // uzun saç (arka)
  if (!has("headscarf") && c.hl === "long") P.push(c.hs === "curly" ? [...Array(9)].map((_, i) => `<circle cx="${62 + (i % 3) * 38 + (i > 5 ? 0 : 0)}" cy="${80 + Math.floor(i / 3) * 22}" r="17" fill="${hc}"/>`).join("")
    : `<path d="M58 70 Q56 ${c.hs === "wavy" ? 110 : 120} ${c.hs === "wavy" ? 66 : 60} 140 L140 140 Q${c.hs === "wavy" ? 134 : 140} 110 142 70 Z" fill="${hc}"/>${c.hs === "wavy" ? `<path d="M60 120 q8 10 0 20 M140 120 q-8 10 0 20" stroke="${hc}" stroke-width="10" fill="none"/>` : ""}`);
  // kollar, eller, bacaklar (ten)
  P.push(`<rect x="${x0 - 14}" y="110" width="14" height="72" rx="7" fill="${sk}"/><rect x="${x1}" y="110" width="14" height="72" rx="7" fill="${sk}"/>`);
  P.push(`<circle cx="${x0 - 7}" cy="186" r="8" fill="${has("gloves") ? col("gloves") : sk}"/><circle cx="${x1 + 7}" cy="186" r="8" fill="${has("gloves") ? col("gloves") : sk}"/>`);
  P.push(legs(sk));
  // alt
  if (!full) {
    if (has("jeans")) P.push(legs(col("jeans"), 282, `stroke="#1d3c78" stroke-width="1.5"`));
    else if (has("trousers")) P.push(legs(col("trousers"), 282));
    else if (has("shorts")) P.push(`<rect x="78" y="180" width="44" height="40" rx="6" fill="${col("shorts")}"/>`);
    else if (has("skirt")) P.push(`<path d="M${x0 + 4} 180 L${x1 - 4} 180 L${x1 + 10} 232 L${x0 - 10} 232 Z" fill="${col("skirt")}"/>`);
    else P.push(`<rect x="78" y="180" width="44" height="30" rx="6" fill="#d6dbe4"/>`);   // temel şort
  }
  // ayak
  const foot = (fill, boot) => `<rect x="74" y="${boot ? 262 : 280}" width="24" height="${boot ? 32 : 14}" rx="6" fill="${fill}"/><rect x="102" y="${boot ? 262 : 280}" width="24" height="${boot ? 32 : 14}" rx="6" fill="${fill}"/>`;
  if (has("boots")) P.push(foot(col("boots"), 1));
  else if (has("shoes")) P.push(foot(col("shoes")));
  else if (has("trainers")) P.push(foot(col("trainers")) + `<path d="M76 288 h20 M104 288 h20" stroke="#fff" stroke-width="2"/>`);
  // gövde (ten → boyun)
  P.push(`<rect x="92" y="96" width="16" height="16" fill="${sk}"/><rect x="${x0}" y="108" width="${tw}" height="78" rx="14" fill="${sk}"/>`);
  if (!full && !["t-shirt", "shirt", "blouse", "jumper"].some(has)) P.push(`<rect x="${x0 + 3}" y="110" width="${tw - 6}" height="76" rx="12" fill="#e4e8ef"/>`);   // temel atlet
  // tam kıyafet
  if (has("dress")) P.push(sleeves(col("dress"), 0) + `<path d="M${x0} 112 Q100 104 ${x1} 112 L${x1} 180 L${x1 + 16} 240 L${x0 - 16} 240 L${x0} 180 Z" fill="${col("dress")}"/>`);
  if (has("uniform")) P.push(sleeves("#1f3b70") + `<rect x="${x0}" y="108" width="${tw}" height="80" rx="12" fill="#1f3b70"/><path d="M92 110 L100 130 L108 110" fill="#fff"/><path d="M98 118 l2 26 l2 -26z" fill="${col("uniform")}"/>` + legs("#2a3550", 282));
  if (has("pyjamas")) P.push(sleeves(col("pyjamas")) + `<rect x="${x0}" y="108" width="${tw}" height="80" rx="12" fill="${col("pyjamas")}"/>` + legs(col("pyjamas"), 282) + [...Array(5)].map((_, i) => `<path d="M${x0} ${120 + i * 14} h${tw}" stroke="#fff" stroke-width="3" opacity=".6"/>`).join(""));
  // üst
  if (!full) {
    const top = ["t-shirt", "shirt", "blouse", "jumper"].find(has);
    if (top) {
      const f = col(top);
      P.push(sleeves(f, top !== "t-shirt") + `<rect x="${x0}" y="108" width="${tw}" height="80" rx="12" fill="${f}"/>`);
      if (top === "shirt") P.push(`<path d="M90 108 L100 120 L110 108" fill="#fff" opacity=".8"/>` + [0, 1, 2].map((i) => `<circle cx="100" cy="${132 + i * 16}" r="2" fill="#333"/>`).join(""));
      if (top === "blouse") P.push(`<path d="M86 110 q7 8 14 0 q7 8 14 0" stroke="#fff" stroke-width="3" fill="none"/>`);
      if (top === "jumper") P.push(`<path d="M${x0} 180 h${tw}" stroke="#0003" stroke-width="5"/><path d="M${x0 - 15} 176 h16 M${x1} 176 h16" stroke="#0003" stroke-width="4"/>`);
    }
  }
  // dış giyim
  const outer = ["cardigan", "jacket", "coat", "raincoat"].find(has);
  if (outer) {
    const f = col(outer), long = outer === "coat" || outer === "raincoat";
    P.push(sleeves(f) + `<path d="M${x0} 112 L95 112 L95 ${long ? 236 : 188} L${x0 - (long ? 6 : 0)} ${long ? 236 : 188} Z M${x1} 112 L105 112 L105 ${long ? 236 : 188} L${x1 + (long ? 6 : 0)} ${long ? 236 : 188} Z" fill="${f}"/>`);
    if (outer === "jacket") P.push(`<path d="M95 112 l-10 20 M105 112 l10 20" stroke="#0004" stroke-width="3"/>`);
    if (outer === "raincoat" || outer === "coat") P.push([0, 1, 2].map((i) => `<circle cx="92" cy="${130 + i * 24}" r="3" fill="#0005"/>`).join(""));
  }
  if (has("belt")) P.push(`<rect x="${x0}" y="178" width="${tw}" height="7" fill="${col("belt")}"/><rect x="96" y="177" width="9" height="9" fill="#d4af37"/>`);
  if (has("watch")) P.push(`<rect x="${x1 + 1}" y="170" width="12" height="7" rx="2" fill="${col("watch")}"/>`);
  if (has("handbag")) P.push(`<path d="M${x0 - 14} 186 q8 -14 16 0" stroke="${col("handbag")}" stroke-width="3" fill="none"/><rect x="${x0 - 18}" y="186" width="24" height="20" rx="5" fill="${col("handbag")}"/>`);
  if (has("umbrella")) P.push(`<path d="M${x1 + 7} 186 V96" stroke="#444" stroke-width="3"/><path d="M${x1 - 30} 100 Q${x1 + 7} 50 ${x1 + 44} 100 Z" fill="${col("umbrella")}"/>`);
  if (has("backpack")) P.push(`<path d="M${x0 + 6} 110 V170 M${x1 - 6} 110 V170" stroke="#0005" stroke-width="5"/>`);
  // baş
  const face = c.face === "round" ? `<circle cx="100" cy="66" r="31" fill="${sk}"/>` : c.face === "square" ? `<rect x="70" y="36" width="60" height="62" rx="14" fill="${sk}"/>` : `<ellipse cx="100" cy="66" rx="28" ry="35" fill="${sk}"/>`;
  P.push(`<circle cx="70" cy="68" r="6" fill="${sk}"/><circle cx="130" cy="68" r="6" fill="${sk}"/>` + face);
  if (has("earrings")) P.push(`<circle cx="70" cy="77" r="3.5" fill="${col("earrings")}"/><circle cx="130" cy="77" r="3.5" fill="${col("earrings")}"/>`);
  P.push(`<ellipse cx="89" cy="66" rx="5.5" ry="6" fill="#fff"/><ellipse cx="111" cy="66" rx="5.5" ry="6" fill="#fff"/><circle cx="89" cy="67" r="3.6" fill="${ec}"/><circle cx="111" cy="67" r="3.6" fill="${ec}"/><circle cx="89" cy="67" r="1.4" fill="#111"/><circle cx="111" cy="67" r="1.4" fill="#111"/>`);
  P.push(`<path d="M91 84 Q100 91 109 84" stroke="#a0453a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  if (c.fr) P.push([[84, 76], [88, 79], [92, 76], [108, 76], [112, 79], [116, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#b5653a"/>`).join(""));
  if (c.br && c.g === "m") P.push(`<path d="M74 70 Q76 104 100 106 Q124 104 126 70 Q120 92 100 94 Q80 92 74 70 Z" fill="${hc}"/><path d="M91 86 Q100 90 109 86" stroke="#a0453a" stroke-width="2" fill="none"/>`);
  // ön saç
  if (has("headscarf")) P.push(`<path d="M64 74 Q62 26 100 26 Q138 26 136 74 Q138 110 100 116 Q62 110 64 74 Z M74 70 Q74 44 100 44 Q126 44 126 70 Q126 96 100 100 Q74 96 74 70 Z" fill="${col("headscarf")}" fill-rule="evenodd"/>`);
  else if (c.hs === "curly") P.push([...Array(7)].map((_, i) => `<circle cx="${72 + i * 9.3}" cy="${40 + Math.abs(3 - i) * 3}" r="11" fill="${hc}"/>`).join(""));
  else P.push(`<path d="M68 62 Q66 30 100 30 Q134 30 132 62 Q${c.hs === "wavy" ? "124 48 112 50 Q100 40 88 50 Q76 48 68 62" : "120 44 100 44 Q80 44 68 62"} Z" fill="${hc}"/>`);
  if (c.gl && !has("sunglasses")) P.push(`<circle cx="89" cy="66" r="9" fill="none" stroke="#333" stroke-width="2.2"/><circle cx="111" cy="66" r="9" fill="none" stroke="#333" stroke-width="2.2"/><path d="M98 66 h4" stroke="#333" stroke-width="2"/>`);
  if (has("sunglasses")) P.push(`<ellipse cx="89" cy="66" rx="10" ry="7" fill="${col("sunglasses")}" opacity=".92"/><ellipse cx="111" cy="66" rx="10" ry="7" fill="${col("sunglasses")}" opacity=".92"/><path d="M99 65 h2" stroke="#222" stroke-width="2"/>`);
  if (has("hat")) P.push(`<ellipse cx="100" cy="38" rx="48" ry="9" fill="${col("hat")}"/><path d="M74 38 Q74 8 100 8 Q126 8 126 38 Z" fill="${col("hat")}"/><rect x="74" y="30" width="52" height="6" fill="#0003"/>`);
  if (has("cap")) P.push(`<path d="M68 44 Q68 16 100 16 Q132 16 132 44 Z" fill="${col("cap")}"/><path d="M100 40 Q140 38 150 46 Q120 50 100 46 Z" fill="${col("cap")}"/>`);
  if (has("necklace")) P.push(`<path d="M88 104 Q100 120 112 104" stroke="${col("necklace")}" stroke-width="2.5" fill="none"/><circle cx="100" cy="116" r="4" fill="${col("necklace")}"/>`);
  if (has("scarf")) P.push(`<rect x="82" y="98" width="36" height="14" rx="7" fill="${col("scarf")}"/><rect x="104" y="104" width="12" height="40" rx="5" fill="${col("scarf")}"/>`);
  return `<svg viewBox="0 0 200 300" width="${size}" height="${size * 1.5}" class="dz-svg"><g transform="translate(100 300) scale(${sc}) translate(-100 -300)">${P.join("")}</g></svg>`;
}

// ---------- İngilizce tarif
const art = (w) => (/^[aeiou]/i.test(w) ? "an " : "a ");

// ---------- 🦸 Süper kahraman (anime görsel katmanları, kostüm rengi değişir)
const HBASE = { f: 330, m: 218 };
export const HCOL = { red: 0, orange: 30, yellow: 52, green: 130, blue: 218, purple: 275, pink: 330, black: -1, silver: -2 };
export const POWERS = [["flying", "fly"], ["super speed", "run very fast"], ["super strength", "lift a car"], ["invisibility", "become invisible"], ["ice power", "make ice"], ["fire power", "make fire"], ["talking to animals", "talk to animals"]];
export const HNAMES = ["Star Girl", "Moon Girl", "Pink Flash", "Ice Queen", "Thunder Boy", "Iron Kid", "Blue Hawk", "Captain Speed", "Super Ada", "Super Can", "Night Star", "Fire Fox"];
const hFilter = (g, col) => {
  const t = HCOL[col] ?? HBASE[g];
  if (t === -1) return `<feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope=".38"/><feFuncG type="linear" slope=".38"/><feFuncB type="linear" slope=".42"/></feComponentTransfer>`;
  if (t === -2) return `<feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.1" intercept=".12"/><feFuncG type="linear" slope="1.1" intercept=".12"/><feFuncB type="linear" slope="1.1" intercept=".16"/></feComponentTransfer>`;
  return `<feColorMatrix type="hueRotate" values="${t - HBASE[g]}"/>${t === 52 || t === 30 ? `<feColorMatrix type="saturate" values="1.35"/>` : ""}`;
};
export function heroSVG(c, size = 180) {
  const g = c.g === "m" ? "m" : "f", col = HCOL[c.suit] != null ? c.suit : g === "f" ? "pink" : "blue", id = `hf${g}${col}`;
  return `<svg viewBox="0 0 200 300" width="${size}" height="${size * 1.5}" class="dz-svg"><defs><filter id="${id}" color-interpolation-filters="sRGB">${hFilter(g, col)}</filter></defs><image href="img/hero-${g}.webp?v=1" x="0" y="0" width="200" height="300"/><image href="img/hero-${g}-suit.webp?v=1" x="0" y="0" width="200" height="300" filter="url(#${id})"/></svg>`;
}
function heroDescribe(c) {
  const m = c.g === "m", P = m ? "He" : "She", col = c.suit || (m ? "blue" : "pink"), pw = POWERS.find((x) => x[0] === c.power) || POWERS[0];
  return `${c.name ? `This is ${c.name}. ` : ""}${P} is a superhero. ${P} has got ${m ? "short brown hair and blue eyes" : "long brown hair and brown eyes"}. ${P} is wearing ${art(col)}${col} suit, ${art(col)}${col} mask, ${art(col)}${col} cape${m ? " and gold armour" : " and a crown"}. ${m ? "His" : "Her"} superpower is ${pw[0]}. ${P} can ${pw[1]}!`;
}
export function describe(c, keys = null) {
  if (c.hero) return heroDescribe(c);
  const P = c.g === "m" ? "He" : "She", S = [];
  const want = (k) => !keys || keys.includes(k);
  if (want("ht") || want("bd")) S.push(`${P} is ${[want("ht") ? c.ht : null, want("bd") ? c.bd : null].filter(Boolean).join(" and ")}.`);
  if (want("hair") || want("eye")) {
    const hair = !c.wear?.headscarf && want("hair") ? `${c.hl} ${c.hs} ${c.hc} hair` : null;
    const parts = [hair, want("eye") ? `${c.eye} eyes` : null].filter(Boolean);
    if (parts.length) S.push(`${P} has got ${parts.join(" and ")}.`);
  }
  if (want("face")) S.push(`${P} has got ${art(c.face)}${c.face} face.`);
  if (want("fr") && c.fr) S.push(`${P} has got freckles.`);
  if (want("br") && c.br && c.g === "m") S.push(`He has got a beard.`);
  if (want("gl") && c.gl) S.push(`${P} wears glasses.`);
  const its = itemsIn(c).filter((k) => want("w:" + k));
  if (its.length) {
    const ph = its.map((k) => (IT[k].pl ? "" : art(c.wear[k])) + `${c.wear[k]} ${k}`);
    S.push(`${P} is wearing ${ph.length > 1 ? ph.slice(0, -1).join(", ") + " and " + ph[ph.length - 1] : ph[0]}.`);
  }
  return S.join(" ");
}
export const wordsOf = (c) => c.hero ? ["superhero", "suit", "mask", "cape", c.suit].filter(Boolean) : [c.ht, c.bd, c.hs, c.hc, c.face, ...itemsIn(c), c.gl ? "glasses" : null, c.fr ? "freckles" : null, c.br ? "beard" : null].filter(Boolean);

// ---------- Rastgele hedef karakter
const OUTFITS = [["t-shirt", "jeans", "trainers"], ["dress", "shoes"], ["shirt", "trousers", "shoes"], ["jumper", "skirt", "boots"], ["blouse", "shorts", "trainers"], ["jacket", "t-shirt", "jeans", "boots"], ["coat", "jumper", "trousers", "boots"]];
const EXTRAS = ["hat", "cap", "scarf", "sunglasses", "earrings", "necklace", "watch", "backpack", "handbag", "belt", "gloves"];
export function randomChar() {
  const g = pick(["f", "m"]);
  let c = { g, skin: Math.floor(Math.random() * SKINS.length), ht: pick(OPT.ht), bd: pick(OPT.bd), face: pick(OPT.face), hl: pick(OPT.hl), hs: pick(OPT.hs), hc: pick(OPT.hc), eye: pick(OPT.eye), gl: Math.random() < 0.3 ? 1 : 0, fr: Math.random() < 0.3 ? 1 : 0, br: g === "m" && Math.random() < 0.3 ? 1 : 0, wear: {} };
  const o = pick(OUTFITS.filter((x) => g === "f" || !x.some((k) => ["dress", "skirt", "blouse"].includes(k))));
  o.forEach((k) => (c = setWear(c, k, pick(Object.keys(COLORS)))));
  [...EXTRAS].sort(() => Math.random() - 0.5).slice(0, 1 + Math.floor(Math.random() * 2)).filter((k) => g === "f" || !["earrings", "handbag", "necklace"].includes(k)).forEach((k) => (c = setWear(c, k, pick(Object.keys(COLORS)))));
  return c;
}

// ---------- Ekran
export function openAtelier(root, ctx) {
  // ctx: { practice, albumHas(en), save(p), onPlayed({mode,score,total,ms,learned}), onExit(), roster: async () => [] , meUid }
  let tab = "home", cur = { ...(ctx.practice?.chars?.[0] || blank()) }, edTab = "look", selSlotItem = null, game = null;
  const P = () => ctx.practice || {};
  const unlocked = (it) => it.free || ctx.albumHas(it.en);
  const say = (t) => speak(t, { rate: 0.85 });

  function editor(c, freeMode) {
    const row = (lab, key, opts, show = (x) => x) => `<div class="dz-row"><span>${lab}</span><div>${opts.map((o) => `<button class="dz-chip ${c[key] === o ? "on" : ""}" data-set="${key}" data-v="${o}">${show(o)}</button>`).join("")}</div></div>`;
    const tabs = [["look", "🙂 Görünüş"], ["hair", "💇 Saç"], ["clothes", "👕 Kıyafet"], ["acc", "💍 Aksesuar"]];
    let body = "";
    if (edTab === "look") body = row("", "g", ["f", "m"], (x) => (x === "f" ? "👧 girl" : "👦 boy")) + `<div class="dz-row"><span>skin</span><div>${SKINS.map((s, i) => `<button class="dz-sw ${c.skin === i ? "on" : ""}" data-set="skin" data-v="${i}" style="background:${s}"></button>`).join("")}</div></div>`
      + row("height", "ht", OPT.ht) + row("build", "bd", OPT.bd) + row("face", "face", OPT.face) + row("eyes", "eye", OPT.eye, (x) => `<i class="dz-dot" style="background:${EYES[x]}"></i>${x}`)
      + `<div class="dz-row"><span>extra</span><div><button class="dz-chip ${c.gl ? "on" : ""}" data-tog="gl">👓 glasses</button><button class="dz-chip ${c.fr ? "on" : ""}" data-tog="fr">✨ freckles</button>${c.g === "m" ? `<button class="dz-chip ${c.br ? "on" : ""}" data-tog="br">🧔 beard</button>` : ""}</div></div>`;
    if (edTab === "hair") body = row("length", "hl", OPT.hl) + row("type", "hs", OPT.hs) + row("colour", "hc", OPT.hc, (x) => `<i class="dz-dot" style="background:${HAIR[x]}"></i>${x}`);
    if (edTab === "clothes" || edTab === "acc") {
      const set = ITEMS.filter((i) => (edTab === "clothes") === ["top", "outer", "full", "bottom", "feet"].includes(i.slot));
      body = `<div class="dz-items">${set.map((i) => { const lk = freeMode && !unlocked(i); return `<button class="dz-item ${c.wear?.[i.en] ? "on" : ""} ${lk ? "lk" : ""}" data-it="${i.en}"><span>${lk ? "🔒" : i.e}</span><b>${i.en}</b><small>${i.tr}</small></button>`; }).join("")}</div>`
        + (selSlotItem && c.wear?.[selSlotItem] ? `<div class="dz-row"><span>${selSlotItem}</span><div>${Object.entries(COLORS).map(([n, h]) => `<button class="dz-sw ${c.wear[selSlotItem] === n ? "on" : ""}" title="${n}" data-col="${n}" style="background:${h}"></button>`).join("")}</div></div><p class="small muted" style="margin:2px 0 0">Renk: <b>${c.wear[selSlotItem]}</b></p>` : `<p class="small muted" style="margin:6px 0 0">Bir parçaya dokun, sonra rengini seç. Aynı parçaya tekrar dokunursan çıkarırsın.</p>`)
        + (freeMode ? `<p class="small muted" style="margin:6px 0 0">🔒 Kilitli parçalar, kelimesi <b>Albüm</b>üne girince açılır (kelime oyunlarında doğru bil!).</p>` : "");
    }
    return `<div class="dz-tabs">${tabs.map(([k, t]) => `<button class="ftab ${edTab === k ? "on" : ""}" data-ed="${k}">${t}</button>`).join("")}</div><div class="dz-ed">${body}</div>`;
  }
  function bindEditor(get, put, freeMode, rerender) {
    root.querySelectorAll("[data-ed]").forEach((b) => b.onclick = () => { edTab = b.dataset.ed; rerender(); });
    root.querySelectorAll("[data-set]").forEach((b) => b.onclick = () => { const k = b.dataset.set, v = k === "skin" ? Number(b.dataset.v) : b.dataset.v; put({ ...get(), [k]: v }); if (k !== "skin" && k !== "g") say(v); rerender(); });
    root.querySelectorAll("[data-tog]").forEach((b) => b.onclick = () => { const k = b.dataset.tog; put({ ...get(), [k]: get()[k] ? 0 : 1 }); say({ gl: "glasses", fr: "freckles", br: "beard" }[k]); rerender(); });
    root.querySelectorAll("[data-it]").forEach((b) => b.onclick = () => {
      const it = IT[b.dataset.it];
      if (freeMode && !unlocked(it)) return toast(`🔒 "${it.en}" (${it.tr}) kelimesini albümüne ekle: kelime oyunlarında doğru bil!`);
      const was = !!get().wear?.[it.en]; put(setWear(get(), it.en)); selSlotItem = was ? null : it.en; if (!was) say(it.en); rerender();
    });
    root.querySelectorAll("[data-col]").forEach((b) => b.onclick = () => { put(setWear(get(), selSlotItem, b.dataset.col)); say(`${b.dataset.col} ${selSlotItem}`); rerender(); });
  }

  // --- Ana menü
  function home() {
    const chars = P().chars || [];
    root.innerHTML = `<div class="dz"><div class="row between"><button class="btn ghost sm" id="dzX">← Kelimeler</button><b>🎨 Karakter Atölyesi</b></div>
      <div class="card dz-hero"><div class="dz-hero-row">${(chars.length ? chars : [blank("f"), blank("m")]).slice(0, 3).map((c) => `<div>${charSVG(c, 70)}</div>`).join("")}</div>
      <p style="margin:6px 0 0">Karakterini tasarla, giydir, İngilizce tarif et! <b>3. Ünite:</b> görünüş · kıyafetler · günlük rutin.</p></div>
      <div class="dz-menu">
        <button class="dz-m" data-go="studio"><span>✏️</span><b>Atölye</b><small>Kendi karakterini yap, kaydet (en fazla 3)</small></button>
        <button class="dz-m dz-hm" data-go="hero"><span>🦸</span><b>Süper Kahraman</b><small>Kahramanını seç, kostüm rengi + süper güç · YENİ!</small></button>
        <button class="dz-m" data-go="dress"><span>🎯</span><b>Tarife göre giydir</b><small>Oku/dinle, karakteri kur · 5 tur</small></button>
        <button class="dz-m" data-go="who"><span>🔍</span><b>Kim bu?</b><small>Tarife uyan karakteri bul · 6 tur</small></button>
        <button class="dz-m" data-go="routine"><span>⏰</span><b>Günlük rutin</b><small>Saat + rutin + doğru kıyafet · 6 tur</small></button>
        <button class="dz-m" data-go="show"><span>🌟</span><b>Sınıf podyumu</b><small>Arkadaşlarının karakterleri, ⭐ ver</small></button>
      </div><p class="small muted center">Her oyunda %60 ve üstü yaparsan +2 XP (günlük oyun sınırı içinde) · 👗 Moda Tasarımcısı rozeti seni bekliyor!</p></div>`;
    root.querySelector("#dzX").onclick = ctx.onExit;
    root.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => { tab = b.dataset.go; ({ studio, hero: heroStudio, dress: () => startGame("dress"), who: () => startGame("who"), routine: () => startGame("routine"), show })[tab](); });
  }

  // --- Atölye
  let slotIdx = 0;
  function studio() {
    const chars = P().chars || [];
    const r = () => {
      root.innerHTML = `<div class="dz"><div class="row between"><button class="btn ghost sm" id="dzB">← Geri</button><b>✏️ Atölye</b><span></span></div>
        <div class="dz-stage">${charSVG(cur, 150)}<div class="dz-desc"><p>${esc(describe(cur))}</p><button class="btn ghost sm" id="dzSay">🔊 Dinle</button></div></div>
        ${editor(cur, true)}
        <div class="card" style="margin-top:10px"><b>💾 Kaydet</b> <span class="small muted">(sınıf podyumunda görünür)</span>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><select id="dzRole">${ROLES.map((x) => `<option ${cur.role === x ? "selected" : ""}>${x}</option>`).join("")}</select><select id="dzName">${NAMES.map((x) => `<option ${cur.name === x ? "selected" : ""}>${x}</option>`).join("")}</select>
          <select id="dzSlot">${[0, 1, 2].map((i) => `<option value="${i}" ${slotIdx === i ? "selected" : ""}>${i + 1}. karakter${chars[i] ? ` (${esc(chars[i].role || "")} ${esc(chars[i].name || "")})` : " (boş)"}</option>`).join("")}</select>
          <button class="btn gold sm" id="dzSave">Kaydet</button></div></div></div>`;
      root.querySelector("#dzB").onclick = home;
      root.querySelector("#dzSay").onclick = () => say(describe(cur));
      root.querySelector("#dzSave").onclick = async () => {
        const p = { ...P() }; const list = [...(p.chars || [])]; slotIdx = Number(root.querySelector("#dzSlot").value);
        list[slotIdx] = { ...cur, role: root.querySelector("#dzRole").value, name: root.querySelector("#dzName").value };
        p.chars = list.filter(Boolean).slice(0, 3); await ctx.save(p); toast("💾 Karakterin kaydedildi! Sınıf podyumunda görünecek.", "ok");
      };
      bindEditor(() => cur, (v) => (cur = v), true, r);
    };
    r();
  }

  // --- Süper kahraman stüdyosu
  let hc = (P().chars || []).find((x) => x.hero) || { hero: 1, g: "f", suit: "pink", power: "flying", name: "Star Girl" };
  function heroStudio() {
    const chars = P().chars || [];
    const r = () => {
      root.innerHTML = `<div class="dz"><div class="row between"><button class="btn ghost sm" id="dzB">← Geri</button><b>🦸 Süper Kahraman</b><span></span></div>
        <div class="dz-stage dz-hstage">${heroSVG(hc, 170)}<div class="dz-desc"><p>${esc(heroDescribe(hc))}</p><button class="btn ghost sm" id="dzSay">🔊 Dinle</button></div></div>
        <div class="dz-ed">
          <div class="dz-row"><span>hero</span><div><button class="dz-chip ${hc.g === "f" ? "on" : ""}" data-hg="f">👧 girl</button><button class="dz-chip ${hc.g === "m" ? "on" : ""}" data-hg="m">👦 boy</button></div></div>
          <div class="dz-row"><span>suit colour</span><div>${Object.keys(HCOL).map((n) => `<button class="dz-sw ${hc.suit === n ? "on" : ""}" title="${n}" data-hs="${n}" style="background:${n === "silver" ? "#c9ced6" : COLORS[n] || "#ccc"}"></button>`).join("")}</div></div>
          <p class="small muted" style="margin:0 0 6px">Renk: <b>${hc.suit}</b> suit · mask · cape</p>
          <div class="dz-row"><span>superpower</span><div>${POWERS.map(([p]) => `<button class="dz-chip ${hc.power === p ? "on" : ""}" data-hp="${p}">${p}</button>`).join("")}</div></div>
        </div>
        <div class="card" style="margin-top:10px"><b>💾 Kaydet</b> <span class="small muted">(sınıf podyumunda görünür)</span>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><select id="dzName">${HNAMES.map((x) => `<option ${hc.name === x ? "selected" : ""}>${x}</option>`).join("")}</select>
          <select id="dzSlot">${[0, 1, 2].map((i) => `<option value="${i}" ${slotIdx === i ? "selected" : ""}>${i + 1}. karakter${chars[i] ? ` (${esc(chars[i].role || "")} ${esc(chars[i].name || "")})` : " (boş)"}</option>`).join("")}</select>
          <button class="btn gold sm" id="dzSave">Kaydet</button></div></div></div>`;
      root.querySelector("#dzB").onclick = home;
      root.querySelector("#dzSay").onclick = () => say(heroDescribe(hc));
      root.querySelector("#dzName").onchange = (e) => { hc = { ...hc, name: e.target.value }; r(); };
      root.querySelectorAll("[data-hg]").forEach((b) => b.onclick = () => { const g = b.dataset.hg; hc = { ...hc, g, suit: hc.suit || (g === "f" ? "pink" : "blue") }; r(); });
      root.querySelectorAll("[data-hs]").forEach((b) => b.onclick = () => { hc = { ...hc, suit: b.dataset.hs }; say(`${b.dataset.hs} suit`); r(); });
      root.querySelectorAll("[data-hp]").forEach((b) => b.onclick = () => { hc = { ...hc, power: b.dataset.hp }; say(b.dataset.hp); r(); });
      root.querySelector("#dzSave").onclick = async () => {
        const p = { ...P() }; const list = [...(p.chars || [])]; slotIdx = Number(root.querySelector("#dzSlot").value);
        list[slotIdx] = { hero: 1, g: hc.g, suit: hc.suit, power: hc.power, name: root.querySelector("#dzName").value, role: "Superhero" };
        p.chars = list.filter(Boolean).slice(0, 3); await ctx.save(p); toast("🦸 Kahramanın kaydedildi! Sınıf podyumunda görünecek.", "ok");
      };
    };
    r();
  }

  // --- Oyunlar
  const TIMES = [["seven o'clock", 7, 0], ["half past seven", 7, 30], ["quarter past eight", 8, 15], ["quarter to nine", 8, 45], ["half past twelve", 12, 30], ["three o'clock", 15, 0], ["quarter past five", 17, 15], ["half past eight", 20, 30], ["nine o'clock", 21, 0]];
  const ACTS = [["gets up", "🛏️"], ["has breakfast", "🥞"], ["goes to school", "🏫"], ["has lunch", "🍽️"], ["does homework", "📝"], ["plays football", "⚽"], ["watches TV", "📺"], ["reads a book", "📖"], ["goes to bed", "😴"]];
  const SCENES = [
    { t: "It's rainy. Get ready for school!", e: "🌧️🏫", ok: (w) => (w.raincoat || w.umbrella) && w.boots, need: "raincoat or umbrella + boots" },
    { t: "It's bedtime. Good night!", e: "🌙🛏️", ok: (w) => w.pyjamas, need: "pyjamas" },
    { t: "It's cold and snowy.", e: "❄️⛄", ok: (w) => w.coat && (w.gloves || w.scarf), need: "coat + gloves or scarf" },
    { t: "It's sunny and hot. Let's go to the park!", e: "☀️🌳", ok: (w) => (w.shorts || w.skirt || w.dress) && (w.sunglasses || w.cap || w.hat), need: "shorts/skirt/dress + sunglasses/cap/hat" },
    { t: "It's a school day.", e: "🏫🔔", ok: (w) => w.uniform && w.backpack, need: "uniform + backpack" }
  ];
  function clock(h, m) {
    const a = ((h % 12) + m / 60) * 30, b = m * 6, r = (d, L) => [50 + L * Math.sin((d * Math.PI) / 180), 50 - L * Math.cos((d * Math.PI) / 180)];
    const [hx, hy] = r(a, 24), [mx, my] = r(b, 36);
    return `<svg viewBox="0 0 100 100" width="90" height="90"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#2b2b2b" stroke-width="3"/>${[...Array(12)].map((_, i) => { const [x, y] = r(i * 30, 40); return `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.5 : 3}" fill="#2b2b2b"/>`; }).join("")}<line x1="50" y1="50" x2="${hx}" y2="${hy}" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="50" x2="${mx}" y2="${my}" stroke="#0a84ff" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3" fill="#2b2b2b"/></svg>`;
  }
  function makeRound(mode, i) {
    if (mode === "dress") {
      const t = randomChar(), keys = ["ht", "bd", "hair", "eye", ...(t.gl ? ["gl"] : []), ...(t.fr ? ["fr"] : []), ...(t.br ? ["br"] : []), ...itemsIn(t).map((k) => "w:" + k)];
      return { t, keys, text: describe(t, keys), mine: { ...blank(t.g), wear: {} } };
    }
    if (mode === "who") {
      const cs = [randomChar(), randomChar(), randomChar()], k = Math.floor(Math.random() * 3);
      return { cs, k, text: describe(cs[k]) };
    }
    if (i % 2 === 0) { // saat + rutin
      const [tw, h, m] = pick(TIMES), [act, e] = pick(ACTS), wrong = [...TIMES].filter((x) => x[0] !== tw).sort(() => Math.random() - 0.5).slice(0, 2);
      const opts = [`She ${act} at ${tw}.`, ...wrong.map((x) => `She ${act} at ${x[0]}.`)].sort(() => Math.random() - 0.5);
      return { kind: "time", h, m, e, act, opts, ans: `She ${act} at ${tw}.` };
    }
    const s = pick(SCENES);
    return { kind: "scene", s, mine: { ...(P().chars?.[0] || blank("f")), wear: {} } };
  }
  function startGame(mode) {
    const n = mode === "dress" ? 5 : 6;
    edTab = "clothes"; selSlotItem = null;
    game = { mode, n, i: 0, score: 0, t0: Date.now(), used: new Set(), round: makeRound(mode, 0), checked: null };
    playRound();
  }
  function playRound() {
    const g = game, R = g.round, head = `<div class="row between"><button class="btn ghost sm" id="dzB">✕ Çık</button><b>${{ dress: "🎯 Tarife göre giydir", who: "🔍 Kim bu?", routine: "⏰ Günlük rutin" }[g.mode]}</b><span class="badge">${g.i + 1}/${g.n} · ✅ ${g.score}</span></div>`;
    const next = () => { g.i++; if (g.i >= g.n) return finish(); g.round = makeRound(g.mode, g.i); g.checked = null; playRound(); };
    if (g.mode === "who") {
      root.innerHTML = `<div class="dz">${head}<div class="card dz-target"><p>${esc(R.text)}</p><button class="btn ghost sm" id="dzSay">🔊 Dinle</button></div>
        <div class="dz-pick">${R.cs.map((c, j) => `<button class="dz-pc ${g.checked != null ? (j === R.k ? "ok" : j === g.checked ? "bad" : "") : ""}" data-pk="${j}">${charSVG(c, 92)}</button>`).join("")}</div>
        ${g.checked != null ? `<div class="center"><button class="btn gold" id="dzN">${g.i + 1 < g.n ? "Sonraki →" : "Bitir"}</button></div>` : ""}</div>`;
      root.querySelector("#dzSay").onclick = () => say(R.text);
      if (g.checked == null) root.querySelectorAll("[data-pk]").forEach((b) => b.onclick = () => { g.checked = Number(b.dataset.pk); if (g.checked === R.k) { g.score++; wordsOf(R.cs[R.k]).forEach((w) => g.used.add(w)); toast("✅ Doğru!", "ok"); } else toast("❌ Olmadı, yeşil olana bak.", "bad"); playRound(); });
      else root.querySelector("#dzN").onclick = next;
    } else if (g.mode === "dress" || R.kind === "scene") {
      const isScene = R.kind === "scene";
      let res = "";
      if (g.checked) res = `<div class="card dz-res">${g.checked.map(([lab, ok]) => `<span class="${ok ? "ok" : "bad"}">${ok ? "✅" : "❌"} ${esc(lab)}</span>`).join("")}</div>`;
      const r = () => {
        root.innerHTML = `<div class="dz">${head}<div class="card dz-target">${isScene ? `<div style="font-size:34px">${R.s.e}</div><p><b>${esc(R.s.t)}</b><br><span class="small muted">Karakterini bu duruma uygun giydir!</span></p>` : `<p>${esc(R.text)}</p>`}<button class="btn ghost sm" id="dzSay">🔊 Dinle</button></div>
          <div class="dz-stage">${charSVG(R.mine, 130)}${g.checked ? (isScene ? "" : `<div>${charSVG(R.t, 70)}<p class="small muted center">doğrusu</p></div>`) : ""}</div>
          ${res}${g.checked ? `<div class="center"><button class="btn gold" id="dzN">${g.i + 1 < g.n ? "Sonraki →" : "Bitir"}</button></div>` : `${editor(R.mine, false)}<div class="center" style="margin-top:10px"><button class="btn gold" id="dzC">✔ Kontrol et</button></div>`}</div>`;
        root.querySelector("#dzSay").onclick = () => say(isScene ? R.s.t : R.text);
        if (g.checked) return (root.querySelector("#dzN").onclick = next);
        bindEditor(() => R.mine, (v) => (R.mine = v), false, r);
        root.querySelector("#dzC").onclick = () => {
          let checks;
          if (isScene) checks = [[`${R.s.need}`, !!R.s.ok(R.mine.wear || {})]];
          else {
            const t = R.t, m = R.mine;
            checks = [[t.ht, m.ht === t.ht], [t.bd, m.bd === t.bd], [`${t.hl} ${t.hs} ${t.hc} hair`, m.hl === t.hl && m.hs === t.hs && m.hc === t.hc], [`${t.eye} eyes`, m.eye === t.eye]];
            if (t.gl) checks.push(["glasses", !!m.gl]); if (t.fr) checks.push(["freckles", !!m.fr]); if (t.br) checks.push(["beard", !!m.br]);
            itemsIn(t).forEach((k) => checks.push([`${t.wear[k]} ${k}`, m.wear?.[k] === t.wear[k]]));
          }
          const okN = checks.filter((x) => x[1]).length, pass = okN / checks.length >= 0.8;
          if (pass) { g.score++; (isScene ? itemsIn(R.mine) : wordsOf(R.t)).forEach((w) => g.used.add(w)); }
          g.checked = checks; toast(pass ? "✅ Harika!" : `Neredeyse: ${okN}/${checks.length}`, pass ? "ok" : "bad"); playRound();
        };
      };
      r();
    } else {
      root.innerHTML = `<div class="dz">${head}<div class="card dz-target"><div class="dz-time">${clock(R.h, R.m)}<span style="font-size:40px">${R.e}</span></div><p><b>What does she do?</b> Saate ve resme bak, doğru cümleyi seç.</p></div>
        <div class="dz-opts">${R.opts.map((o) => `<button class="btn ${g.checked ? (o === R.ans ? "gold" : o === g.checked ? "bad" : "ghost") : "ghost"}" data-op="${esc(o)}">${esc(o)}</button>`).join("")}</div>
        ${g.checked ? `<div class="center"><button class="btn gold" id="dzN">${g.i + 1 < g.n ? "Sonraki →" : "Bitir"}</button></div>` : ""}</div>`;
      if (!g.checked) root.querySelectorAll("[data-op]").forEach((b) => b.onclick = () => { g.checked = b.dataset.op; if (g.checked === R.ans) { g.score++; toast("✅ Doğru!", "ok"); } else toast("❌ Saate dikkat!", "bad"); say(R.ans); playRound(); });
      else root.querySelector("#dzN").onclick = next;
    }
    root.querySelector("#dzB").onclick = () => { game = null; home(); };
  }
  async function finish() {
    const g = game; game = null;
    const res = await ctx.onPlayed({ mode: g.mode, score: g.score, total: g.n, ms: Date.now() - g.t0, learned: [...g.used] });
    root.innerHTML = `<div class="dz"><div class="card result"><div class="big">${g.score / g.n >= 0.6 ? "🏆" : "💪"}</div><h2>${g.score}/${g.n}</h2><p>${esc(res?.msg || "")}</p>
      <div class="row" style="justify-content:center;gap:8px"><button class="btn ghost" id="dzH">🎨 Atölye</button><button class="btn gold" id="dzA">🔁 Tekrar</button></div></div></div>`;
    root.querySelector("#dzH").onclick = home; root.querySelector("#dzA").onclick = () => startGame(g.mode);
  }

  // --- Sınıf podyumu
  async function show() {
    root.innerHTML = `<div class="dz"><div class="row between"><button class="btn ghost sm" id="dzB">← Geri</button><b>🌟 Sınıf podyumu</b><span></span></div><p class="muted center">Yükleniyor…</p></div>`;
    root.querySelector("#dzB").onclick = home;
    const list = await ctx.roster().catch(() => []);
    const wk = ctx.week, given = P().dzGiven?.wk === wk ? P().dzGiven.ids || [] : [];
    const stars = {}; list.forEach((e) => (e.dzGiven?.wk === wk ? e.dzGiven.ids || [] : []).forEach((id) => (stars[id] = (stars[id] || 0) + 1)));
    const cards = list.flatMap((e) => (e.chars || []).slice(0, 3).map((c, i) => ({ id: `${e.uid}:${i}`, uid: e.uid, owner: e.name || "", c })));
    cards.sort((a, b) => (stars[b.id] || 0) - (stars[a.id] || 0));
    const left = 3 - given.length;
    root.innerHTML = `<div class="dz"><div class="row between"><button class="btn ghost sm" id="dzB">← Geri</button><b>🌟 Sınıf podyumu</b><span class="badge">⭐ ${left} hakkın</span></div>
      <p class="small muted center" style="margin:4px 0 10px">Her hafta 3 ⭐ verebilirsin (kendine veremezsin). En çok ⭐ alan haftanın stil ikonu!</p>
      ${cards.length ? `<div class="dz-gal">${cards.map((x, i) => `<div class="dz-gc ${i < 3 && stars[x.id] ? "top" : ""}">${i < 3 && stars[x.id] ? `<i class="dz-rk">${["🥇", "🥈", "🥉"][i]}</i>` : ""}${charSVG(x.c, 80)}<b>${esc(x.c.role || "")} ${esc(x.c.name || "")}</b><small>${esc(x.owner)}</small>
        <button class="btn sm ${given.includes(x.id) ? "gold" : "ghost"}" data-st="${x.id}" ${x.uid === ctx.meUid || given.includes(x.id) || left <= 0 ? "disabled" : ""}>⭐ ${stars[x.id] || 0}</button>
        <button class="btn ghost sm" data-ds="${i}">🔊</button></div>`).join("")}</div>` : `<div class="card empty"><p>Henüz kimse karakter kaydetmedi. Atölye'de ilk sen yap! ✏️</p></div>`}</div>`;
    root.querySelector("#dzB").onclick = home;
    root.querySelectorAll("[data-ds]").forEach((b) => b.onclick = () => say(describe(cards[Number(b.dataset.ds)].c)));
    root.querySelectorAll("[data-st]").forEach((b) => b.onclick = async () => {
      const p = { ...P() }; const g2 = p.dzGiven?.wk === wk ? [...(p.dzGiven.ids || [])] : [];
      if (g2.length >= 3 || g2.includes(b.dataset.st)) return; g2.push(b.dataset.st); p.dzGiven = { wk, ids: g2 };
      await ctx.save(p); toast("⭐ Yıldız verildi!", "ok"); show();
    });
  }
  home();
}
