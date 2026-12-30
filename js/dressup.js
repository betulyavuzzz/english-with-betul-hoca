// 🎨 Karakter Atölyesi — 3. Ünite (Physical appearance · Clothes · Routines)
// Kağıt bebek: karakter kur, İngilizce tarif oku/dinle, sınıf podyumu.
import { esc, toast, speak, canSpeak } from "./ui.js?v=97";

import { SKINS, COLORS, HAIR, EYES, dollHTML, repaint, thumb, boxOf, hairN, hasV2, transform, hold, SUITS, suitOf, FRAME, toArt, loadArt } from "./doll.js?v=97";
import { PACKS, WORDS, W, PARTS, GLOSS, rich, ACTS, FREQ, week } from "./unit3.js?v=97";
// ---------- Veri
const BASIC = ["red", "blue", "green", "yellow", "black", "white", "pink", "purple", "orange", "brown", "grey"];
export const OPT = {
  ht: ["tall", "medium height", "short"], bd: ["slim", "medium weight"], face: ["round", "oval", "square"], es: ["big", "small"],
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
  ["back", "backpack", "sırt çantası", "🎒", 0], ["socks", "socks", "çorap", "🧦", 0, 1], ["neck", "bow", "papyon", "🎀", 0], ["finger", "ring", "yüzük", "💍", 0], ["bag", "bag", "çanta", "👜", 0],
  ["full", "costume", "kostüm", "🦸", 1, 0, 1], ["back", "cape", "pelerin", "🦸", 1, 0, 1], ["eyes", "mask", "maske", "🎭", 1, 0, 1], ["head", "crown", "taç", "👑", 1, 0, 1],
  ["outer", "armour", "zırh", "🛡️", 1, 1, 1], ["feet", "super boots", "süper botlar", "🥾", 1, 1, 1], ["hands", "super gloves", "süper eldivenler", "🧤", 1, 1, 1]
].map(([slot, en, tr, e, free, pl, hero]) => ({ slot, en, tr, e, free: !!free, pl: !!pl, hero: !!hero }));
// askıdaki ilk renkler
const DEF = { hat: "yellow", cap: "blue", headscarf: "pink", sunglasses: "black", earrings: "purple", necklace: "red", scarf: "red", "t-shirt": "orange", shirt: "white", blouse: "pink", jumper: "green", cardigan: "purple", jacket: "red", coat: "blue", raincoat: "yellow", dress: "purple", uniform: "blue", pyjamas: "blue", jeans: "blue", trousers: "black", shorts: "green", skirt: "red", belt: "brown", shoes: "black", boots: "brown", trainers: "white", gloves: "white", watch: "black", handbag: "pink", umbrella: "blue", backpack: "orange", costume: "blue", socks: "white", bow: "red", ring: "gold", bag: "green", cape: "blue", mask: "blue", crown: "gold", armour: "blue", "super boots": "blue", "super gloves": "blue" };
const IT = Object.fromEntries(ITEMS.map((i) => [i.en, i]));
const SLOTS = ["head", "eyes", "ears", "neck", "top", "outer", "full", "bottom", "waist", "feet", "hands", "wrist", "hand", "back"];
export const ROLES = ["Singer", "Footballer", "YouTuber", "Astronaut", "Detective", "Superhero", "Princess", "Prince", "Doctor", "Chef", "Pilot", "Artist", "Dancer", "Scientist", "Explorer"];
export const NAMES = ["Ada", "Ela", "Zeynep", "Elif", "Defne", "Mira", "Nil", "Duru", "Lina", "Asya", "Can", "Emir", "Aras", "Kerem", "Mert", "Ali", "Deniz", "Efe", "Arda", "Kaan", "Ruby", "Max", "Leo", "Mia", "Sam", "Zoe"];

export const blank = (g = "f") => ({ g, skin: 1, ht: "medium height", bd: "slim", face: "oval", es: "big", hl: g === "f" ? "long" : "short", hs: "straight", hc: "dark", eye: "brown", gl: 0, fr: 0, br: 0, wear: { "t-shirt": "blue", jeans: "blue", trainers: "white" } });
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const itemsIn = (c) => Object.keys(c.wear || {}).filter((k) => IT[k]);
const defOf = (en, va) => (en === "costume" && va > 2 ? suitOf(va)[2] : va === 2 ? (en === "belt" ? "silver" : "pink") : DEF[en]);
// birlikte takılamayanlar (üst üste biner ya da görünmez olur)
const CLASHW = [["headscarf", "necklace"], ["headscarf", "bow"], ["headscarf", "earrings"], ["gloves", "ring"], ["super gloves", "ring"], ["super gloves", "watch"], ["bag", "umbrella"]];
const EYEWEAR = ["sunglasses", "mask"];
// giyilen parça başka bir şeyin altında mı kalıyor
const hiddenBy = (w, en) => (["t-shirt", "shirt", "blouse", "jumper", "shorts", "skirt"].includes(en) ? ["coat", "raincoat"].find((k) => w[k]) : en === "socks" ? ["boots", "super boots", "costume"].find((k) => w[k]) || ((w.jeans || w.trousers || w.uniform || w.pyjamas) && (w.shoes || w.trainers) ? "trousers" : undefined) : undefined);
// kostümün başlığı ya da kanadı başka bir parça yüzünden görünmüyorsa çocuğa söyle
function suitNote(c, en) {
  const w = c.wear || {}, S = w.costume && suitOf(c.va?.costume); if (!S) return "";
  const hd = ["hat", "cap", "headscarf", "crown", "bow"].find((k) => w[k]), bk = ["cape", "backpack"].find((k) => w[k]), what = { cape: "pelerini", wing: "kanatları", tail: "kuyruğu", pack: "sırt çantası" }[S[5]];
  if (hd && (en === "costume" || en === hd)) return `👀 ${hd} takılı, bu yüzden ${S[0]} costume başlığı görünmüyor. ${hd} çıkarsan geri gelir.`;
  if (bk && what && (en === "costume" || en === bk)) return `👀 ${bk} takılı, bu yüzden ${S[0]} costume ${what} görünmüyor. ${bk} çıkarsan geri gelir.`;
  if (w.earrings && !hd && S[4] === "hood" && (en === "costume" || en === "earrings")) return "👀 earrings, kostümün kapüşonu altında kaldı.";
  return "";
}
function setWear(c, en, col, va) {
  const it = IT[en]; const w = { ...(c.wear || {}) };
  if (w[en] && !col) { delete w[en]; return { ...c, wear: w }; }
  // aynı yuvadaki öteki parçayı çıkar; elbise/forma/pijama üst-alt ile çakışır
  Object.keys(w).forEach((k) => { const s = IT[k]?.slot; if (s === it.slot || (it.slot === "full" && (s === "top" || s === "bottom")) || ((it.slot === "top" || it.slot === "bottom") && s === "full")) delete w[k]; });
  CLASHW.forEach(([a, b]) => { if (en === a) delete w[b]; if (en === b) delete w[a]; });
  w[en] = col || w[en] || DEF[en]; const v = { ...(c.va || {}) }; if (va) v[en] = va;
  return { ...c, wear: w, va: v, ...(EYEWEAR.includes(en) ? { gl: 0 } : {}) };
}

// ---------- Çizim: js/doll.js · eski kayıtlı kahramanları yeni düzene çevir
const norm = (c) => (c?.hero && !c.wear ? { ...blank(c.g), ...c, hs: c.g === "m" ? "straight" : "wavy", hc: "brown", eye: c.g === "m" ? "blue" : "brown", wear: { costume: COLORS[c.suit] ? c.suit : "blue", cape: COLORS[c.suit] ? c.suit : "blue", mask: COLORS[c.suit] ? c.suit : "blue", "super boots": COLORS[c.suit] ? c.suit : "blue", ...(c.g === "m" ? { armour: COLORS[c.suit] ? c.suit : "blue" } : { crown: "gold" }) }, va: c.g === "m" ? {} : { costume: 2, cape: 2, mask: 2, "super boots": 2 } } : c);
export const charSVG = (c, size = 180) => dollHTML(norm(c), size);

// ---------- İngilizce tarif
const art = (w) => (/^[aeiou]/i.test(w) ? "an " : "a ");

// ---------- 🦸 Süper güçler
export const POWERS = [["flying", "fly", "☁️"], ["super speed", "run very fast", "💨"], ["super strength", "lift a car", "💥"], ["invisibility", "become invisible", "✨"], ["ice power", "make ice", "❄️"], ["fire power", "make fire", "🔥"], ["talking to animals", "talk to animals", "🐾"]];
export const HNAMES = ["Star Girl", "Moon Girl", "Pink Flash", "Ice Queen", "Thunder Boy", "Iron Kid", "Blue Hawk", "Captain Speed", "Super Ada", "Super Can", "Night Star", "Fire Fox"];
const EMS = { star: "⭐", bolt: "⚡", heart: "💗", moon: "🌙" };
// kostüm modelinin adı: "a blue star costume" · rengi değişmeyenler: "a rainbow costume"
const phraseOf = (c, k) => { const m = k === "costume" && suitOf(c.va?.costume); return m ? art(m[3] ? m[0] : c.wear[k]) + (m[3] ? "" : c.wear[k] + " ") + m[0] + " costume" : phrase(k, c.wear[k]); };
const phrase = (en, col) => (IT[en].pl ? "" : art(col)) + `${col} ${en}`;
function heroDescribe(c) {
  const m = c.g === "m", pw = POWERS.find((x) => x[0] === c.power) || POWERS[0];
  return `${c.name ? `This is ${c.name}. ` : ""}${m ? "He" : "She"} is a superhero. ${describe({ ...c, hero: 0 }, ["hair", "eye", "face", ...itemsIn(c).map((k) => "w:" + k)])} ${m ? "His" : "Her"} superpower is ${pw[0]}. ${m ? "He" : "She"} can ${pw[1]}!`;
}
export function describe(c, keys = null) {
  c = norm(c); if (c.hero) return heroDescribe(c);
  const P = c.g === "m" ? "He" : "She", S = [];
  const want = (k) => !keys || keys.includes(k);
  if (want("ht") || want("bd")) S.push(`${P} is ${[want("ht") ? c.ht : null, want("bd") ? c.bd : null].filter(Boolean).join(" and ")}.`);
  if (want("hair") || want("eye")) {
    const hair = !c.wear?.headscarf && want("hair") ? `${c.hl} ${c.hs} ${c.hc} hair` : null;
    const parts = [hair, want("eye") ? `${c.es ? c.es + " " : ""}${c.eye} eyes` : null].filter(Boolean);
    if (parts.length) S.push(`${P} has got ${parts.join(" and ")}.`);
  }
  if (want("face") && c.face) S.push(`${P} has got ${art(c.face)}${c.face} face.`);
  if (want("fr") && c.fr) S.push(`${P} has got freckles.`);
  if (want("br") && c.br && c.g === "m") S.push(`He has got a beard.`);
  if (want("gl") && c.gl) S.push(`${P} wears glasses.`);
  const its = itemsIn(c).filter((k) => want("w:" + k));
  if (its.length) {
    const ph = its.map((k) => phraseOf(c, k));
    S.push(`${P} is wearing ${ph.length > 1 ? ph.slice(0, -1).join(", ") + " and " + ph[ph.length - 1] : ph[0]}.`);
  }
  return S.join(" ");
}
export const wordsOf = (c) => [c.ht, c.bd, c.hs, c.hc, ...itemsIn(c), c.gl ? "glasses" : null, c.fr ? "freckles" : null, c.br ? "beard" : null].filter(Boolean);

// ---------- Rastgele hedef karakter
const OUTFITS = [["t-shirt", "jeans", "trainers"], ["dress", "shoes"], ["shirt", "trousers", "shoes"], ["jumper", "skirt", "boots"], ["blouse", "shorts", "trainers"], ["jacket", "t-shirt", "jeans", "boots"], ["coat", "jumper", "trousers", "boots"], ["costume", "cape", "super boots"], ["costume", "mask", "super boots", "super gloves"], ["raincoat", "jeans", "boots"]];
const EXTRAS = ["hat", "cap", "scarf", "sunglasses", "earrings", "necklace", "watch", "backpack", "handbag", "belt", "gloves", "bow", "ring", "bag", "socks", "umbrella"];
export function randomChar() {
  const g = pick(["f", "m"]);
  let c = { g, hv: Math.floor(Math.random() * 4), skin: Math.floor(Math.random() * SKINS.length), ht: pick(OPT.ht), bd: pick(OPT.bd), face: pick(OPT.face), es: pick(OPT.es), hl: pick(OPT.hl), hs: pick(OPT.hs), hc: pick(OPT.hc), eye: pick(OPT.eye), gl: Math.random() < 0.3 ? 1 : 0, fr: Math.random() < 0.3 ? 1 : 0, br: g === "m" && Math.random() < 0.3 ? 1 : 0, wear: {} };
  if (g === "m") { c.hv = 0; if (Math.random() < 0.85) c.hl = "short"; }
  const o = pick(OUTFITS.filter((x) => g === "f" || !x.some((k) => ["dress", "skirt", "blouse"].includes(k))));
  o.forEach((k) => (c = setWear(c, k, pick(BASIC))));
  [...EXTRAS].sort(() => Math.random() - 0.5).slice(0, 1 + Math.floor(Math.random() * 2)).filter((k) => g === "f" || !["earrings", "handbag", "necklace"].includes(k)).forEach((k) => (c = setWear(c, k, pick(BASIC))));
  // oyunlarda yalnız görünen parçalar sorulsun
  Object.keys(c.wear).forEach((k) => { if (hiddenBy(c.wear, k)) delete c.wear[k]; });
  if (c.wear.sunglasses || c.wear.mask) c.gl = 0;
  return c;
}

// ---------- Kelimeye dokun: Türkçesi + sesi
if (typeof document !== "undefined") document.addEventListener("click", (e) => {
  document.querySelector(".dz-tip")?.remove(); const b = e.target.closest?.(".dz-gl"); if (!b) return;
  const t = document.createElement("div"), r = b.getBoundingClientRect(); t.className = "dz-tip"; t.innerHTML = `🔊 <b>${esc(b.textContent)}</b> = ${esc(GLOSS[b.dataset.gl] || "")}`; document.body.append(t);
  t.style.left = Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, r.left + r.width / 2 - t.offsetWidth / 2)) + "px"; t.style.top = Math.max(8, r.top - t.offsetHeight - 8) + "px"; speak(b.textContent, { rate: 0.8 }); setTimeout(() => t.remove(), 3500);
});
const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const other = (a, x) => pick(a.filter((y) => y !== x));

// ---------- Ekran
export function openAtelier(root, ctx) {
  // ctx: { practice, albumHas(en), save(p), onPlayed({mode,score,total,ms,learned}), onExit(), roster: async () => [] , meUid }
  let tab = "home", cur = { ...((ctx.practice?.chars || []).find((x) => !x.hero) || blank()) }, edTab = "look", selSlotItem = null, game = null;
  const P = () => ctx.practice || {}; loadArt();
  const unlocked = (it) => it.free || ctx.albumHas(it.en);
  const say = (t) => { if (canSpeak()) speak(t, { rate: 0.85 }); };

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TABS = [["look", "🙂 Görünüş"], ["hair", "💇 Saç"], ["clothes", "👕 Kıyafet"], ["acc", "💍 Aksesuar"], ["suits", "🦸 Kostüm"], ["hero", "🎭 Pelerin, maske"]];
  const stageHTML = (c, size) => `<div class="dz-ch" id="dzCh">${charSVG(c, size)}<div class="dz-say" id="dzWord"></div></div>`;
  // Karakter + askılı gardırop. get/put: karakter durumu · changed: tarif vb. güncelle
  function wardrobe(host, { get, put, free, hero, changed = () => {} }) {
    const tabs = hero ? [["power", "⚡ Güç"], ...TABS].sort((a, b) => ({ suits: 0, hero: 1, power: 2 }[a[0]] ?? 3) - ({ suits: 0, hero: 1, power: 2 }[b[0]] ?? 3)) : TABS;
    const word = (t) => { const w = root.querySelector("#dzWord"); if (!w) return; w.textContent = t; w.classList.remove("on"); void w.offsetWidth; w.classList.add("on"); };
    const show = (pop) => { const cv = root.querySelector("#dzCh .dz-cv"); if (!cv) return; cv.dataset.dz = encodeURIComponent(JSON.stringify(norm(get()))); repaint(cv); if (pop && !still) cv.animate([{ transform: "scale(1)" }, { transform: "scale(1.07,.94)" }, { transform: "scale(.96,1.05)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" }); changed(); };
    // her girişte askı başka yerden başlar: herkes ilk gördüğü modeli seçmesin
    const SUIT_ORDER = SUITS.map((_, i) => [Math.random(), i + 3]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const inTab = (i) => (edTab === "suits" ? i.en === "costume" : edTab === "hero" ? (i.hero && i.en !== "costume") || i.en === "belt" : !i.hero && (edTab === "clothes") === ["top", "outer", "full", "bottom", "feet", "socks"].includes(i.slot));
    const row = (lab, key, opts, f = (x) => x) => `<div class="dz-row"><span>${lab}</span><div>${opts.map((o) => `<button class="dz-chip ${get()[key] === o ? "on" : ""}" data-set="${key}" data-v="${o}">${f(o)}</button>`).join("")}</div></div>`;
    function chips() {
      const c = get(); let h = "";
      if (edTab === "look") h = row("who", "g", ["f", "m"], (x) => (x === "f" ? "👧 girl" : "👦 boy")) + `<div class="dz-row"><span>skin</span><div>${SKINS.map((k, i) => `<button class="dz-sw ${c.skin === i ? "on" : ""}" aria-label="skin ${i + 1}" data-set="skin" data-v="${i}" style="background:${k}"></button>`).join("")}</div></div>`
        + row("height", "ht", OPT.ht) + row("build", "bd", OPT.bd) + row("face", "face", OPT.face) + row("eye size", "es", OPT.es) + row("eyes", "eye", OPT.eye, (x) => `<i class="dz-dot" style="background:${EYES[x]}"></i>${x}`)
        + `<div class="dz-row"><span>extra</span><div>${[["gl", "👓 glasses"], ["fr", "✨ freckles"], ...(c.g === "m" ? [["br", "🧔 beard"]] : [])].map(([k, t]) => `<button class="dz-chip ${c[k] ? "on" : ""}" data-tog="${k}">${t}</button>`).join("")}</div></div>`;
      if (edTab === "hair") h = row("length", "hl", OPT.hl) + row("type", "hs", OPT.hs) + row("colour", "hc", OPT.hc, (x) => `<i class="dz-dot" style="background:${HAIR[x]}"></i>${x}`)
        + `<div class="dz-row"><span>style</span><div>${[...Array(hairN(c))].map((_, i) => `<button class="dz-hv ${(c.hv ?? -1) === i ? "on" : ""}" aria-label="style ${i + 1}" data-set="hv" data-v="${i}">${charSVG({ ...c, hv: i, wear: {}, hero: 0, ht: "tall" }, 74)}</button>`).join("")}</div></div>`;
      if (edTab === "power") h = `<div class="dz-row"><span>power</span><div>${POWERS.map(([p, , e]) => `<button class="dz-chip ${c.power === p ? "on" : ""}" data-set="power" data-v="${p}">${e} ${p}</button>`).join("")}</div></div>` + row("sign", "em", Object.keys(EMS), (x) => `${EMS[x]} ${x}`) + `<p class="small muted" style="margin:4px 0 0">İşaret, <b>costume</b> giyince göğsünde görünür.</p>`;
      body.innerHTML = `<div class="dz-ed">${h}</div>`;
      body.querySelectorAll("[data-set]").forEach((b) => b.onclick = () => { const k = b.dataset.set, v = ["skin", "hv"].includes(k) ? Number(b.dataset.v) : b.dataset.v; put({ ...get(), [k]: v, ...(["hl", "hs", "g"].includes(k) ? { hv: undefined } : {}), ...(k === "g" ? (v === "f" ? { hl: "long", hs: "wavy", ...(hero ? { name: "Star Girl", eye: "brown" } : {}) } : { hl: "short", hs: "straight", ...(hero ? { name: "Captain Speed", eye: "blue" } : {}) }) : {}) }); const n = get(); if (n.hv === undefined) { const { hv, ...rest } = n; put(rest); }
        const t = { hl: `${v} hair`, hs: `${v} hair`, hc: `${v} hair`, eye: `${v} eyes`, es: `${v} eyes`, face: `${art(v)}${v} face`, g: v === "f" ? "a girl" : "a boy" }[k] || (k === "skin" || k === "hv" ? "" : v); if (t) { say(t); word(t); } show(true); chips(); });
      body.querySelectorAll("[data-tog]").forEach((b) => b.onclick = () => { const k = b.dataset.tog; const n1 = { ...get(), [k]: get()[k] ? 0 : 1 }; if (k === "gl" && n1.gl) { n1.wear = { ...n1.wear }; EYEWEAR.forEach((x) => delete n1.wear[x]); } put(n1); const t = { gl: "glasses", fr: "freckles", br: "a beard" }[k]; say(t); if (get()[k]) word(t); show(true); chips(); });
    }
    function rack() {
      const set = ITEMS.filter(inTab).flatMap((i) => (hasV2(i.en) && (edTab === "hero" || edTab === "suits") ? (i.en === "belt" ? [[i, 2]] : i.en === "costume" ? SUIT_ORDER.map((v) => [i, v]) : [[i, 1], [i, 2]]) : [[i, 1]])); const isOn = (en, va) => !!get().wear?.[en] && (!hasV2(en) || (get().va?.[en] || 1) === Number(va)); const free2 = edTab === "hero" || edTab === "suits";
      body.innerHTML = `<div class="dz-rack"><div class="dz-bar"></div><div class="dz-rail" id="dzRail">${set.map(([i, va]) => { const lk = free && !free2 && !unlocked(i), on = isOn(i.en, va) && get().wear[i.en]; return `<button class="dz-hg ${on ? "worn" : ""} ${lk ? "lk" : ""}" data-it="${i.en}" data-va="${va}" aria-label="${i.en}"><span class="dz-sw3"><svg class="dz-hook" viewBox="0 0 60 34" aria-hidden="true"><path d="M30 20V12c0-3 6-3 6-8a6 6 0 0 0-12 0" fill="none" stroke="#5b4636" stroke-width="3" stroke-linecap="round"/><path d="M30 19 54 31H6z" fill="none" stroke="#b98a5a" stroke-width="4" stroke-linejoin="round"/></svg><span class="dz-cl">${thumb(i.en, on || defOf(i.en, va), 88, va)}</span></span></button>`; }).join("")}</div>
        <div class="dz-tag"><div><b id="dzTn"></b><small id="dzTt"></small></div><button class="btn sm gold" id="dzTb"></button></div></div><div class="dz-cols" id="dzCols"></div>`;
      const rail = body.querySelector("#dzRail"), hs = [...rail.querySelectorAll(".dz-hg")]; let mid = null;
      const cols = () => { const c = get(), k = selSlotItem && c.wear?.[selSlotItem] ? selSlotItem : null; body.querySelector("#dzCols").innerHTML = k ? k === "costume" && suitOf(c.va?.costume)?.[3] ? `<span class="muted small">🎨 Bu modelin renkleri hazır. Rengini değiştirebildiğin modeller de var!</span>` : `<span>colour: <b>${c.wear[k]}</b></span><div>${[...BASIC, ...(IT[k].hero ? ["gold", "silver"] : [])].map((n) => `<button class="dz-sw ${c.wear[k] === n ? "on" : ""}" aria-label="${n}" data-col="${n}" style="background:${COLORS[n]}"></button>`).join("")}</div>` : `<span class="muted small">👆 Askıyı kaydır, beğendiğine dokun: karakterin giysin! Sonra rengini seç.${free && hs.some((h) => h.classList.contains("lk")) ? " 🔒 Kilitliler, kelimesini 📚 Öğren'de doğru bilince açılır." : ""}</span>`;
        body.querySelectorAll("[data-col]").forEach((b) => b.onclick = () => { put(setWear(get(), k, b.dataset.col)); const t = phraseOf(get(), k); say(t); word(t); const h = hs.find((x) => x.dataset.it === k && isOn(k, x.dataset.va))?.querySelector(".dz-th"); if (h) { h.dataset.c = b.dataset.col; repaint(h); } show(true); cols(); }); };
      const tag = () => { const it = mid && IT[mid.dataset.it]; if (!it) return; const on = isOn(it.en, mid.dataset.va), lk = mid.classList.contains("lk"); const sm = it.en === "costume" && suitOf(Number(mid.dataset.va)); body.querySelector("#dzTn").textContent = sm ? `${sm[0]} costume` : it.en; body.querySelector("#dzTt").textContent = sm ? `${sm[1]} kostümü` : it.tr; const b = body.querySelector("#dzTb"); b.textContent = lk ? "🔒 Kilitli" : on ? "Çıkar" : "Giydir"; b.onclick = () => tap(mid); };
      const sync = () => { hs.forEach((h) => h.classList.toggle("worn", isOn(h.dataset.it, h.dataset.va))); tag(); cols(); };
      function tap(h) {
        const it = IT[h.dataset.it], st = S.get(h), va = Number(h.dataset.va);
        if (Math.abs(rail.scrollLeft + rail.clientWidth / 2 - (h.offsetLeft + h.offsetWidth / 2)) > 24) rail.scrollTo({ left: h.offsetLeft + h.offsetWidth / 2 - rail.clientWidth / 2, behavior: still ? "auto" : "smooth" });
        if (h.classList.contains("lk")) { st.v += 9; kick(); return toast(`🔒 "${it.en}" (${it.tr}) kelimesini önce öğren: 📚 Öğren bölümünde doğru bilince açılır!`); }
        if (isOn(it.en, va)) { put(setWear(get(), it.en)); selSlotItem = null; st.v += 8; kick(); show(true); return sync(); }
        const cv = h.querySelector(".dz-th"), ch = root.querySelector("#dzCh .dz-cv"), col = cv.dataset.c, a = cv.getBoundingClientRect(), n1 = setWear(get(), it.en, col, va), t = phraseOf(n1, it.en);
        put(n1); selSlotItem = it.en; say(t); sync(); st.v += 6; kick();
        const land = () => { word(t); if (it.en === "costume" && !still) { transform(root.querySelector("#dzCh .dz-cv")); show(false); } else show(true); const h2 = hiddenBy(get().wear || {}, it.en); if (h2) return toast(`👀 ${it.en}, ${h2} altında kaldı. Görmek için onu çıkar.`);
          const n = suitNote(get(), it.en); if (n) toast(n); };
        if (still || !ch || !a.width) return land();
        const r = ch.getBoundingClientRect(), q = r.height / FRAME.vh, c = get(), sy = c.ht === "tall" ? 1 : c.ht === "short" ? 0.82 : 0.91, b = boxOf(it.en, va);
        const w = b.w * q * sy, x = r.left + r.width / 2 + (b.x - FRAME.cx) * q * sy, y = r.bottom - FRAME.pad * q + (b.y - FRAME.fy) * q * sy;
        const f = document.createElement("canvas"); f.width = cv.width; f.height = cv.height; f.getContext("2d").drawImage(cv, 0, 0); f.className = "dz-fly"; f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; document.body.append(f);
        const k = w / a.width, dx = x - a.left, dy = y - a.top;
        f.animate([{ transform: "perspective(600px) translate(0,0) rotateY(0) scale(1)" }, { transform: `perspective(600px) translate(${dx * 0.2}px,${-26}px) rotateY(150deg) scale(1.25)`, offset: 0.4 }, { transform: `perspective(600px) translate(${dx}px,${dy}px) rotateY(360deg) scale(${k})` }], { duration: 760, easing: "cubic-bezier(.4,.1,.3,1)" }).onfinish = () => { f.remove(); if (root.contains(ch)) land(); };
      }
      hs.forEach((h) => h.onclick = () => tap(h));
      // sarkaç: kaydırma hızıyla sallanır, ortadaki öne döner
      const S = new Map(hs.map((h) => [h, { a: 0, v: 0, t: 0 }])); let last = rail.scrollLeft, run = 0;
      const step = () => {
        if (!rail.isConnected) return (run = 0);
        const sl = rail.scrollLeft, vel = Math.max(-40, Math.min(40, sl - last)), cx = sl + rail.clientWidth / 2; last = sl; if (Math.abs(vel) > 0.5) hold(); let busy = Math.abs(vel) > 0.1, best = 1e9;
        hs.forEach((h) => {
          const s = S.get(h), d = h.offsetLeft + h.offsetWidth / 2 - cx; if (Math.abs(d) < best) { best = Math.abs(d); if (mid !== h) s.n = 1; } 
          if (Math.abs(d) > rail.clientWidth / 2 + 90) { if (!h._off) { h._off = 1; h.firstChild.style.visibility = "hidden"; } return; } if (h._off) { h._off = 0; h.firstChild.style.visibility = ""; }
          const e = Math.max(-1, Math.min(1, d / 78)), goal = Math.sign(e) * Math.pow(Math.abs(e), 1.4) * 58; s.t += (goal - s.t) * 0.18;
          s.v += -s.a * 0.045 - s.v * 0.045 + vel * 0.045; s.a = Math.max(-24, Math.min(24, s.a + s.v));
          if (Math.abs(s.v) > 0.02 || Math.abs(s.a) > 0.05 || Math.abs(goal - s.t) > 0.2) busy = true;
          const near = 1 - Math.abs(e); h.firstChild.style.transform = `perspective(520px) rotateZ(${(still ? 0 : s.a).toFixed(2)}deg) rotateY(${s.t.toFixed(1)}deg) scale(${(0.86 + near * 0.26).toFixed(3)})`; h.style.zIndex = Math.round(near * 10);
        });
        const m = hs.reduce((p, h) => (Math.abs(h.offsetLeft + h.offsetWidth / 2 - cx) < Math.abs(p.offsetLeft + p.offsetWidth / 2 - cx) ? h : p), hs[0]); if (m !== mid) { mid = m; tag(); }
        run = busy ? requestAnimationFrame(step) : 0;
      };
      const kick = () => { if (!run) run = requestAnimationFrame(step); };
      rail.addEventListener("scroll", kick, { passive: true });
      let px = null; rail.onpointerdown = (e) => { if (e.pointerType === "mouse") px = [e.clientX, rail.scrollLeft, 0]; }; rail.onpointermove = (e) => { if (px && e.buttons) { px[2] = Math.max(px[2], Math.abs(e.clientX - px[0])); if (px[2] > 6) rail.scrollLeft = px[1] - (e.clientX - px[0]); } }; rail.addEventListener("click", (e) => { if (px && px[2] > 6) { e.stopPropagation(); e.preventDefault(); } px = null; }, true);
      const first = hs.findIndex((h) => h.classList.contains("worn")), h0 = hs[first > 0 ? first : Math.min(2, hs.length - 1)]; rail.scrollLeft = h0.offsetLeft + h0.offsetWidth / 2 - rail.clientWidth / 2; last = rail.scrollLeft; hs.forEach((h, i) => (S.get(h).v = (i % 2 ? 1 : -1) * 1.6)); kick(); sync();
    }
    host.innerHTML = `<div class="dz-tabs">${tabs.map(([k, t]) => `<button class="ftab" data-ed="${k}">${t}</button>`).join("")}</div><div class="dz-wb"></div>`;
    const body = host.querySelector(".dz-wb");
    const open = (k) => { edTab = k; host.querySelectorAll("[data-ed]").forEach((b) => b.classList.toggle("on", b.dataset.ed === k)); ["look", "hair", "power"].includes(k) ? chips() : rack(); };
    host.querySelectorAll("[data-ed]").forEach((b) => b.onclick = () => open(b.dataset.ed));
    open(tabs.some(([k]) => k === edTab) ? edTab : "clothes");
  }

  // --- Ana menü: öğrenme yolu
  const lvl = (en) => P().dzW?.[en]?.[0] || 0;
  const known = (pack) => WORDS.filter((w) => (!pack || w.pack === pack) && lvl(w.en) >= 2).length;
  function home() {
    const chars = P().chars || [], K = known(), T = WORDS.length, weak = WORDS.filter((w) => P().dzW?.[w.en] && lvl(w.en) === 0).length;
    const step = (go, n, e, t, sub) => `<button class="dz-m" data-go="${go}"><i class="dz-n">${n}</i><span>${e}</span><b>${t}</b><small>${sub}</small></button>`;
    root.innerHTML = `<div class="dz"><div class="row between"><button class="btn ghost sm" id="dzX">← Kelimeler</button><b>🎨 Karakter Atölyesi</b></div>
      <div class="card dz-hero"><div class="dz-hero-row">${(chars.length ? chars : [{ ...blank("f"), hs: "wavy", hc: "brown", eye: "blue", wear: { dress: "purple", shoes: "white" } }, { ...heroNew(), wear: { costume: "blue", cape: "blue", mask: "blue", "super boots": "blue", "super gloves": "blue", armour: "blue", belt: "silver" }, va: { belt: 2 } }, { ...blank("m"), hs: "curly", hc: "red", eye: "green", wear: { jumper: "green", jeans: "blue", boots: "brown" } }]).slice(0, 3).map((c) => `<div>${charSVG(c, 92)}</div>`).join("")}</div>
        <div class="dz-prog"><div><b>3. Ünite: ${K}/${T} kelime öğrendin</b>${weak ? `<span class="small muted"> · ${weak} kelime tekrar bekliyor</span>` : ""}</div><div class="dz-pb"><i style="width:${(K / T) * 100}%"></i></div></div></div>
      <div class="dz-menu">
        ${step("learn", 1, "📚", "Öğren", "Kelimeyi gör, dinle, hatırla. Önce buradan başla!")}
        ${step("touch", 2, "👆", "Dokun", "“Touch your nose!” Vücudun doğru yerine dokun")}
        ${step("dress", 3, "🎯", "Tarife göre giydir", "Oku ya da dinle, karakteri kur · 3 seviye")}
        ${step("who", 4, "🔍", "Kim bu?", "Tarifi oku, doğru kişiyi bul")}
        ${step("routine", 5, "⏰", "Günlük rutin", "Saat, sıklık (always, never) ve duruma göre giyinme")}
        ${step("build", 6, "✍️", "Cümle kur", "Kelimeleri sıraya koy, soruyu cevapla")}
        <button class="dz-m dz-hm" data-go="hero"><span>🦸</span><b>Süper Kahraman</b><small>Kahramanını parça parça giydir, süper gücünü seç</small></button>
        <button class="dz-m" data-go="studio"><span>✏️</span><b>Atölye</b><small>Kendi karakterini yap, kaydet</small></button>
        <button class="dz-m" data-go="show"><span>🌟</span><b>Sınıf podyumu</b><small>Arkadaşlarının karakterleri, ⭐ ver</small></button>
      </div><p class="small muted center">💡 Cümlelerde altı noktalı kelimelere dokun: Türkçesini görür, sesini duyarsın.<br>Oyunlarda %60 ve üstü yaparsan +2 XP (günlük oyun sınırı içinde).</p></div>`;
    root.querySelector("#dzX").onclick = ctx.onExit;
    root.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => { tab = b.dataset.go; ({ studio, hero: heroStudio, learn: learnMenu, touch: () => startGame("touch"), dress: levelMenu, who: () => startGame("who"), routine: () => startGame("routine"), build: () => startGame("build"), show })[tab](); window.scrollTo(0, 0); });
  }

  // --- Atölye + Süper kahraman (aynı ekran)
  let slotIdx = 0;
  const heroNew = () => ({ ...blank("m"), hero: 1, hs: "straight", hc: "brown", eye: "blue", ht: "tall", wear: {}, power: "flying", em: "star", name: "Captain Speed" });
  let hc = norm((P().chars || []).find((x) => x.hero)) || heroNew();
  const studio = () => atelier(false), heroStudio = () => atelier(true);
  function atelier(hero) {
    const get = () => (hero ? hc : cur), put = (v) => (hero ? (hc = v) : (cur = v)), chars = P().chars || [];
    edTab = hero ? "suits" : "clothes"; selSlotItem = null; const own = chars.findIndex((x) => !!x.hero === hero); slotIdx = own >= 0 ? own : Math.min(chars.length, 2);
    const strip = (hero ? "BE A SUPERHERO / CHOOSE YOUR POWER ★ " : "LOOK / LISTEN / DRESS UP ● MY STYLE ● ").repeat(6);
    const descBox = `<div class="dz-desc"><p id="dzTxt"></p><button class="btn sm" id="dzSay">🔊 Dinle</button></div>`;
    root.innerHTML = `<div class="dz"><div class="row between"><button class="btn ghost sm" id="dzB">← Geri</button><b>${hero ? "🦸 Süper Kahraman" : "✏️ Atölye"}</b><button class="btn ghost sm" id="dzR">↺ Sıfırla</button></div>
      <div class="dz-shop ${hero ? "sup" : ""}"><div class="dz-strip" aria-hidden="true"><span>${strip}</span><span>${strip}</span></div>
        <div class="dz-stage2">${stageHTML(get(), hero ? 224 : 176)}${hero ? "" : descBox}</div>
        <div id="dzW"></div>${hero ? `<div class="dz-stage2 dz-under">${descBox}</div>` : ""}</div>
      <div class="card"><b>💾 Kaydet</b> <span class="small muted">(sınıf podyumunda görünür)</span>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${hero ? "" : `<select id="dzRole" aria-label="Meslek">${ROLES.map((x) => `<option ${cur.role === x ? "selected" : ""}>${x}</option>`).join("")}</select>`}<select id="dzName" aria-label="İsim">${(hero ? HNAMES : NAMES).map((x) => `<option ${get().name === x ? "selected" : ""}>${x}</option>`).join("")}</select>
        <select id="dzSlot" aria-label="Kayıt yeri">${[0, 1, 2].map((i) => `<option value="${i}" ${slotIdx === i ? "selected" : ""}>${i + 1}. karakter${chars[i] ? ` (${esc(chars[i].role || "")} ${esc(chars[i].name || "")})` : " (boş)"}</option>`).join("")}</select>
        <button class="btn gold sm" id="dzSave">Kaydet</button></div></div></div>`;
    const txt = () => { const n = root.querySelector("#dzName"); if (hero && n) n.value = hc.name; const e = root.querySelector("#dzTxt"); if (e) e.innerHTML = rich(esc(describe(get()))); };
    wardrobe(root.querySelector("#dzW"), { get, put, free: true, hero, changed: txt }); txt();
    root.querySelector("#dzB").onclick = home;
    root.querySelector("#dzR").onclick = () => { put(hero ? { ...heroNew(), g: hc.g, name: hc.name, ...(hc.g === "f" ? { hl: "long", hs: "wavy", eye: "brown" } : {}) } : { ...cur, wear: {} }); atelier(hero); };
    root.querySelector("#dzSay").onclick = () => say(describe(get()));
    if (hero) root.querySelector("#dzName").onchange = (e) => { hc = { ...hc, name: e.target.value }; txt(); };
    root.querySelector("#dzSave").onclick = async () => {
      const p = { ...P() }, list = [...(p.chars || [])]; slotIdx = Number(root.querySelector("#dzSlot").value);
      const c = { ...get(), role: hero ? "Superhero" : root.querySelector("#dzRole").value, name: root.querySelector("#dzName").value }; if (!hero) { delete c.hero; delete c.power; }
      list[slotIdx] = c; p.chars = list.filter(Boolean).slice(0, 3); await ctx.save(p); toast(hero ? "🦸 Kahramanın kaydedildi! Sınıf podyumunda görünecek." : "💾 Karakterin kaydedildi! Sınıf podyumunda görünecek.", "ok");
    };
  }

  // --- 📚 Öğren
  const ref = (k) => ({ ...blank(k === "face" ? "m" : "f"), ht: "tall", hs: "straight", hc: "brown", eye: "blue", hl: k === "face" || k === "es" ? "short" : "long", wear: { "t-shirt": "white", jeans: "blue", shoes: "black" } });
  function picture(w, s = 150) {
    if (w.k === "e") return `<div class="dz-em">${w.v}</div>`;
    if (w.k === "f") return week(Number(w.v));
    if (w.k === "i") return `<div class="dz-pic">${thumb(w.en, DEF[w.en] || "blue", s)}</div>`;
    if (w.k === "b") return `<div class="dz-pic">${charSVG({ ...ref("face"), hl: "short", mark: PARTS[w.en].slice(0, w.en === "head" ? 1 : 2) }, s)}</div>`;
    const [k, v] = w.v.split("="), c = { ...ref(k), [k]: v }; if (k === "hs") delete c.hv;
    const two = { ht: v === "tall" ? "short" : "tall", bd: v === "slim" ? "medium weight" : "slim", es: v === "big" ? "small" : "big" }[k];
    if (["hs", "hc", "face", "es"].includes(k)) { const f = (x, o) => `<div class="dz-face${o ? " dz-dim" : ""}" style="width:${two ? 120 : 170}px;height:${two ? 116 : 164}px">${charSVG({ ...x, hl: "short", hv: k === "hs" && v === "straight" ? 2 : undefined }, two ? 172 : 244)}</div>`; return `<div class="dz-pic">${f(c)}${two ? f({ ...ref(k), [k]: two }, 1) : ""}</div>`; }
    return `<div class="dz-pic">${charSVG(c, two ? s * 0.8 : s)}${two ? `<div class="dz-dim">${charSVG({ ...ref(k), [k]: two }, s * 0.8)}</div>` : ""}</div>`;
  }
  function learnMenu() {
    root.innerHTML = `<div class="dz"><div class="row between"><button class="btn ghost sm" id="dzB">← Geri</button><b>📚 Öğren</b><span></span></div>
      <p class="small muted center" style="margin:0">Her turda 5 kelime: önce kartlara bak ve dinle, sonra soruları cevapla. Bilemediğin kelime doğru yapana kadar geri gelir.</p>
      <div class="dz-menu">${Object.entries(PACKS).map(([k, p]) => { const n = p.w.length, a = known(k); return `<button class="dz-m" data-pk="${k}"><span>${p.e}</span><b>${p.t}</b><small>${p.en} · ${a}/${n} öğrenildi</small><div class="dz-pb"><i style="width:${(a / n) * 100}%"></i></div></button>`; }).join("")}</div></div>`;
    root.querySelector("#dzB").onclick = home;
    root.querySelectorAll("[data-pk]").forEach((b) => b.onclick = () => learn(b.dataset.pk));
  }
  const CUE = { ht: "Soldaki kişinin boyu nasıl?", bd: "Soldaki kişinin kilosu nasıl?", hl: "Saçının uzunluğu nasıl?", hs: "Saçının tipi nasıl?", hc: "Saçının rengi nasıl?", face: "Yüzünün şekli nasıl?", es: "Soldaki kişinin gözleri nasıl?" };
  const CLASH = [["blonde", "fair"], ["short", "small"], ["medium weight", "average", "medium height"], ["average", "slim"], ["head", "hair"], ["hand", "finger"], ["foot", "toe"], ["glasses", "sunglasses"], ["jacket", "cardigan", "coat"], ["shoes", "boots"], ["face", "head"], ["leg", "knee"], ["watch videos", "watch TV"], ["bag", "handbag"], ["always", "usually"], ["hat", "cap"], ["body", "slim"], ["go out", "go for a walk"], ["big", "average"]];
  const wrongs = (w, n = 2) => shuf(WORDS.filter((x) => x.pack === w.pack && x.en !== w.en && (x.k === "f") === (w.k === "f") && !CLASH.some((g) => g.includes(x.en) && g.includes(w.en)))).slice(0, n);
  function learn(pack) {
    // önce yanlış yapılanlar, sonra yeniler, sonra az bilinenler
    const day = Math.floor(Date.now() / 864e5), rank = (w) => { const r = P().dzW?.[w.en]; return !r ? 1 : r[0] === 0 ? 0 : r[0] === 1 ? 2 : r[0] === 2 && day - (r[1] || 0) > 3 ? 3 : 4; };
    const all = PACKS[pack].w.map((x) => W[x[0]]), set = shuf(all).sort((a, b) => rank(a) - rank(b)).slice(0, 5), t0 = Date.now(), first = {}; let i = 0;
    const head = (t) => `<div class="row between"><button class="btn ghost sm" id="dzB">✕ Çık</button><b>${PACKS[pack].e} ${PACKS[pack].t}</b><span class="badge">${t}</span></div>`;
    const card = () => {
      const w = set[i];
      root.innerHTML = `<div class="dz">${head(`Kart ${i + 1}/5`)}<div class="card dz-card">${picture(w)}<h2>${esc(w.en)}</h2><p class="dz-tr">${esc(w.tr)}</p><p class="dz-ex">${rich(esc(w.ex))}</p>
        <div class="row" style="justify-content:center;gap:8px"><button class="btn ghost" id="dzS1">🔊 Kelime</button><button class="btn ghost" id="dzS2">🔊 Cümle</button></div></div>
        <div class="center"><button class="btn gold" id="dzN">${i < 4 ? "Sonraki kelime →" : "Hazırım, sorulara geç →"}</button></div></div>`;
      say(w.en); root.querySelector("#dzB").onclick = learnMenu; root.querySelector("#dzS1").onclick = () => say(w.en); root.querySelector("#dzS2").onclick = () => say(w.ex);
      root.querySelector("#dzN").onclick = () => { if (++i < 5) card(); else ask(); };
    };
    let q = null;
    const ask = () => {
      if (!q) q = [...shuf(set).map((w) => [w, "pic"]), ...shuf(set).map((w, n) => [w, n % 2 ? "ear" : "gap"])];
      if (!q.length) return done();
      let [w, kind] = q[0]; const gap = new RegExp(`\\b${w.en}\\b`, "i"); if (kind === "gap" && !gap.test(w.ex)) kind = "ear"; if (kind === "ear" && !canSpeak()) kind = "pic";
      const opts = shuf([w, ...wrongs(w)]), tr = kind === "ear";
      root.innerHTML = `<div class="dz">${head(`${q.length} soru kaldı`)}<div class="card dz-card">${kind === "pic" ? `${picture(w, 130)}<p><b>${w.k === "c" ? CUE[w.v.split("=")[0]] : "Bunun İngilizcesi hangisi?"}</b></p>` : kind === "ear" ? `<button class="dz-ear" id="dzE" aria-label="Dinle">🔊</button><p><b>Dinle. Türkçesi hangisi?</b></p><p id="dzW2"><button class="btn ghost sm" id="dzShow">🔇 Duyamıyorum, kelimeyi göster</button></p>` : `<p class="dz-ex" style="font-size:19px">${esc(w.ex).replace(gap, "<u>&nbsp;&nbsp;?&nbsp;&nbsp;</u>")}</p><p class="small muted">Boşluğa gelecek kelime: <b>${esc(w.tr)}</b></p>`}</div>
        <div class="dz-opts">${opts.map((o) => `<button class="btn ghost" data-o="${esc(o.en)}">${esc(tr ? o.tr : o.en)}</button>`).join("")}</div><div class="center" id="dzF"></div></div>`;
      if (tr) say(w.en); root.querySelector("#dzB").onclick = learnMenu; const e = root.querySelector("#dzE"); if (e) { e.onclick = () => say(w.en); root.querySelector("#dzShow").onclick = () => { root.querySelector("#dzW2").innerHTML = `<b style="font-size:24px">${esc(w.en)}</b>`; }; }
      root.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => {
        const ok = b.dataset.o === w.en; first[w.en] = (first[w.en] ?? true) && ok; q.shift(); if (!ok) q.splice(Math.min(2, q.length), 0, [w, kind]);
        root.querySelectorAll("[data-o]").forEach((x) => { x.disabled = true; if (x.dataset.o === w.en) x.className = "btn gold"; else if (x === b) x.className = "btn bad"; });
        say(w.en); root.querySelector("#dzF").innerHTML = `<p style="margin:8px 0">${ok ? "✅ Doğru!" : "❌ Olsun, birazdan yine soracağım."} <b>${esc(w.en)}</b> = ${esc(w.tr)}</p><button class="btn gold" id="dzN">Devam →</button>`; root.querySelector("#dzN").onclick = ask;
      });
    };
    let over = 0; const done = () => { if (over++) return; game = { mode: "learn", n: 5, score: set.filter((w) => first[w.en]).length, t0, used: new Set(set.filter((w) => first[w.en]).map((w) => w.en)), miss: new Set(set.filter((w) => !first[w.en]).map((w) => w.en)), again: () => learn(pack) }; finish(); };
    card();
  }

  // --- Oyunlar
  const TIMES = [["seven o'clock", 7, 0], ["half past seven", 7, 30], ["quarter past eight", 8, 15], ["quarter to nine", 8, 45], ["half past twelve", 12, 30], ["three o'clock", 15, 0], ["quarter past five", 17, 15], ["half past eight", 20, 30], ["nine o'clock", 21, 0]];
  const SCENES = [
    { t: "It's rainy. Get ready for school!", e: "🌧️🏫", ok: (w) => (w.raincoat || w.umbrella) && w.boots, need: "a raincoat or an umbrella + boots" },
    { t: "It's bedtime. Good night!", e: "🌙🛏️", ok: (w) => w.pyjamas, need: "pyjamas" },
    { t: "It's cold and snowy.", e: "❄️⛄", ok: (w) => w.coat && (w.gloves || w.scarf), need: "a coat + gloves or a scarf" },
    { t: "It's sunny and hot. Let's go to the park!", e: "☀️🌳", ok: (w) => (w.shorts || w.skirt || w.dress) && (w.sunglasses || w.cap || w.hat), need: "shorts, a skirt or a dress + sunglasses, a cap or a hat" },
    { t: "It's a school day.", e: "🏫🔔", ok: (w) => w.uniform && (w.backpack || w.bag), need: "a uniform + a backpack or a bag" }
  ];
  function clock(h, m) {
    const a = ((h % 12) + m / 60) * 30, b = m * 6, r = (d, L) => [50 + L * Math.sin((d * Math.PI) / 180), 50 - L * Math.cos((d * Math.PI) / 180)];
    const [hx, hy] = r(a, 24), [mx, my] = r(b, 36);
    return `<svg viewBox="0 0 100 100" width="90" height="90"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#2b2b2b" stroke-width="3"/>${[...Array(12)].map((_, i) => { const [x, y] = r(i * 30, 40); return `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.5 : 3}" fill="#2b2b2b"/>`; }).join("")}<line x1="50" y1="50" x2="${hx}" y2="${hy}" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="50" x2="${mx}" y2="${my}" stroke="#0a84ff" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3" fill="#2b2b2b"/></svg>`;
  }
  // tarifteki her özellik: kelimeler · eşit mi · İngilizcesi
  const wordsAt = (k, t) => (k === "hair" ? [t.hl, t.hs, t.hc] : k === "eye" ? [t.es, "eye"] : k.startsWith("w:") ? [k.slice(2)] : k === "gl" ? ["glasses"] : [t[k]]);
  const sameAt = (k, t, m) => (k === "hair" ? t.hl === m.hl && t.hs === m.hs && t.hc === m.hc : k === "eye" ? t.eye === m.eye && (t.es || "big") === (m.es || "big") : k.startsWith("w:") ? m.wear?.[k.slice(2)] === t.wear[k.slice(2)] : t[k] === m[k]);
  const textAt = (k, c) => { if (k === "hair") return `${c.hl} ${c.hs} ${c.hc} hair`; if (k === "eye") return `${c.es || "big"} ${c.eye} eyes`; if (k === "face") return `${art(c.face)}${c.face} face`; if (k === "gl") return c.gl ? "glasses" : "no glasses"; if (!k.startsWith("w:")) return c[k]; const it = k.slice(2); if (c.wear?.[it]) return phrase(it, c.wear[it]); const alt = itemsIn(c).find((x) => IT[x].slot === IT[it].slot); return alt ? phrase(alt, c.wear[alt]) : `no ${it}`; };
  const LEVELS = { easy: { t: "Kolay", d: "Oku, 3 özelliği değiştir", e: "🌱", n: 3 }, mid: { t: "Orta", d: "Oku, 5 özelliği değiştir", e: "🌿", n: 5 }, hard: { t: "Zor: sadece dinle", d: "Yazı gizli, 4 özelliği duyarak bul", e: "🎧", n: 4, ear: 1 } };
  function levelMenu() {
    root.innerHTML = `<div class="dz"><div class="row between"><button class="btn ghost sm" id="dzB">← Geri</button><b>🎯 Tarife göre giydir</b><span></span></div><div class="dz-opts">${Object.entries(LEVELS).map(([k, l]) => `<button class="dz-m" data-lv="${k}"><span>${l.e}</span><b>${l.t}</b><small>${l.d}</small></button>`).join("")}</div></div>`;
    root.querySelector("#dzB").onclick = home; root.querySelectorAll("[data-lv]").forEach((b) => b.onclick = () => startGame("dress", b.dataset.lv));
  }
  function dressRound(lv) {
    const L = LEVELS[lv], t = randomChar(), its = shuf(itemsIn(t).map((k) => "w:" + k)), looks = shuf(["hair", "ht", "bd", "eye", "face", ...(t.gl ? ["gl"] : [])]), nI = Math.min(its.length, Math.ceil(L.n / 2));
    const keys = [...its.slice(0, nI), ...looks.slice(0, L.n - nI)], mine = { ...t, wear: { ...t.wear } };
    keys.forEach((k) => { if (k === "hair") { mine.hl = other(OPT.hl, t.hl); mine.hs = other(OPT.hs, t.hs); mine.hc = other(OPT.hc, t.hc); delete mine.hv; } else if (k === "eye") { mine.eye = other(OPT.eye, t.eye); mine.es = other(OPT.es, t.es); } else if (k === "gl") mine.gl = 0; else if (k.startsWith("w:")) delete mine.wear[k.slice(2)]; else mine[k] = other(OPT[k], t[k]); });
    return { t, keys, text: describe(t, keys), mine, ear: L.ear, heard: 0 };
  }
  // ✍️ cümle kurma ve kısa cevap
  function buildRound(i) {
    const c = randomChar(), P1 = c.g === "m" ? "He" : "She", its = itemsIn(c);
    if (i % 2) {
      if (Math.random() < 0.6) {
        const yes = Math.random() < 0.5, k = pick(its), col = yes ? c.wear[k] : other(BASIC, c.wear[k]), q = `Is ${P1.toLowerCase()} wearing ${phrase(k, col)}?`, p = P1.toLowerCase();
        return { kind: "ask", c, q, ans: yes ? `Yes, ${p} is.` : `No, ${p} isn't.`, opts: [`Yes, ${p} is.`, `No, ${p} isn't.`, yes ? `Yes, ${p} has.` : `No, ${p} hasn't.`], tip: "“Is … wearing?” sorusuna is / isn't ile cevap verilir.", words: [k] };
      }
      const yes = Math.random() < 0.5, hs = yes ? c.hs : other(OPT.hs, c.hs), p = P1.toLowerCase();
      return { kind: "ask", c, q: `Has ${p} got ${hs} hair?`, ans: yes ? `Yes, ${p} has.` : `No, ${p} hasn't.`, opts: [`Yes, ${p} has.`, `No, ${p} hasn't.`, yes ? `Yes, ${p} is.` : `No, ${p} isn't.`], tip: "“Has … got?” sorusuna has / hasn't ile cevap verilir.", words: [c.hs] };
    }
    const T = [
      () => ({ a: [[P1, "has got", c.hl, c.hs, c.hc, "hair"]], x: "is", tip: "Sıra: uzunluk → tip → renk → hair. “Saçı var” derken has got kullanılır.", words: [c.hl, c.hs, c.hc] }),
      () => ({ a: [[P1, "has got", c.es, c.eye, "eyes"]], x: "is", tip: "Önce büyüklük (big / small), sonra renk söylenir.", words: [c.es, "eye"] }),
      () => ({ a: [[P1, "is", c.ht, "and", c.bd], [P1, "is", c.bd, "and", c.ht]], x: "has got", tip: "Boy ve kilo söylerken is kullanılır: He is tall.", words: [c.ht, c.bd] }),
      () => ({ a: [[P1, "has got", art(c.face).trim(), c.face, "face"]], x: c.face === "oval" ? "a" : "an", tip: "Sesli harfle başlayan kelimeden önce an gelir: an oval face, a round face.", words: [c.face, "face"] }),
      () => { const [k, m] = shuf(its), A = phrase(k, c.wear[k]), B = m && phrase(m, c.wear[m]); return { a: B ? [[P1, "is wearing", A, "and", B], [P1, "is wearing", B, "and", A]] : [[P1, "is wearing", A]], x: "are wearing", tip: "He / She ile is wearing denir. Renk, kıyafetten önce gelir: a red hat.", words: [k, m].filter(Boolean) }; },
      () => { const [v, s3, e] = pick(ACTS), [f, n] = pick(FREQ); return { a: [[P1, f, s3]], x: v, tip: `Sıklık zarfı fiilden önce gelir. He / She ile fiil -s alır: ${s3}.`, words: [v, f], pic: `<div class="dz-em">${e}</div>${week(n)}` }; }
    ];
    const r = [T[0], T[4], T[5], T[pick([1, 2, 3])]][(i / 2) % 4](); return { kind: "order", c, ...r, chips: shuf([...r.a[0], r.x]), got: [], tries: 0 };
  }
  function makeRound(mode, i, g) {
    if (mode === "dress") return dressRound(g.lv);
    if (mode === "touch") return { part: g.parts[i], c: { ...randomChar(), ht: "tall", bd: "slim", hl: "short", hs: "straight", hv: 0, gl: 0, br: 0, wear: { "t-shirt": pick(BASIC), shorts: pick(BASIC) } }, tries: 0 };
    if (mode === "build") return buildRound(i);
    if (mode === "who") { const cs = [randomChar(), randomChar(), randomChar()], k = Math.floor(Math.random() * 3); return { cs, k, text: describe(cs[k]) }; }
    const P1 = pick(["He", "She"]);
    if (i % 3 === 0) { const [tw, h, m] = pick(TIMES), [v, act, e] = pick(ACTS), wrong = shuf(TIMES.filter((x) => x[0] !== tw)).slice(0, 2); return { kind: "mc", top: `<div class="dz-time">${clock(h, m)}<span style="font-size:40px">${e}</span></div>`, q: `What time does ${P1.toLowerCase()} ${v}?`, opts: shuf([tw, ...wrong.map((x) => x[0])]).map((x) => `${P1} ${act} at ${x}.`), ans: `${P1} ${act} at ${tw}.`, words: [v] }; }
    if (i % 3 === 1) { const [v, act, e] = pick(ACTS), [f, n] = pick(FREQ), wrong = shuf(FREQ.filter((x) => Math.abs(x[1] - n) > 1)).slice(0, 2); return { kind: "mc", top: `<div class="dz-em">${e}</div>${week(n)}`, q: `How often does ${P1.toLowerCase()} ${v}?`, opts: shuf([f, ...wrong.map((x) => x[0])]).map((x) => `${P1} ${x} ${act}.`), ans: `${P1} ${f} ${act}.`, words: [f, v] }; }
    return { kind: "scene", s: pick(SCENES), mine: { ...((P().chars || []).find((x) => !x.hero) || blank("f")), wear: {} } };
  }
  function startGame(mode, lv) {
    const n = { dress: 5, touch: 8, build: 8 }[mode] || 6;
    edTab = "clothes"; selSlotItem = null;
    game = { mode, lv, n, i: 0, score: 0, t0: Date.now(), used: new Set(), miss: new Set(), checked: null, again: () => startGame(mode, lv) };
    if (mode === "touch") game.parts = shuf(Object.keys(PARTS)).sort((a, b) => Math.min(lvl(a), 2) - Math.min(lvl(b), 2)).slice(0, n);
    game.round = makeRound(mode, 0, game); playRound();
  }
  function playRound() {
    const g = game, R = g.round, T = { dress: "🎯 Tarife göre giydir", who: "🔍 Kim bu?", routine: "⏰ Günlük rutin", touch: "👆 Dokun", build: "✍️ Cümle kur" }[g.mode];
    const head = `<div class="row between"><button class="btn ghost sm" id="dzB">✕ Çık</button><b>${T}</b><span class="badge">${g.i + 1}/${g.n} · ✅ ${g.score}</span></div>`;
    const next = () => { if (game !== g) return; g.i++; if (g.i >= g.n) return finish(); g.round = makeRound(g.mode, g.i, g); g.checked = null; playRound(); window.scrollTo(0, 0); };
    const nb = `<div class="center"><button class="btn gold" id="dzN">${g.i + 1 < g.n ? "Sonraki →" : "Bitir"}</button></div>`;
    const good = (ws) => { g.score++; ws.forEach((w) => g.used.add(w)); }, bad = (ws) => ws.forEach((w) => g.miss.add(w));
    if (g.mode === "touch") {
      const w = W[R.part], done = g.checked != null;
      root.innerHTML = `<div class="dz">${head}<div class="card dz-target center"><p style="font-size:20px"><b>Touch your ${esc(R.part)}!</b></p><button class="btn ghost sm" id="dzSay">🔊 Dinle</button><p id="dzF" class="small" style="margin:6px 0 0;min-height:20px">${done ? `${g.checked ? "✅ Doğru!" : "Doğru yer işaretli."} <b>${esc(w.en)}</b> = ${esc(w.tr)}` : "Karakterin üstünde doğru yere dokun."}</p></div>
        <div class="dz-stage dz-touch" id="dzT">${charSVG(done ? { ...R.c, mark: PARTS[R.part] } : R.c, 250)}</div>${done ? nb : ""}</div>`;
      root.querySelector("#dzSay").onclick = () => say(`Touch your ${R.part}.`); if (!done && !R.tries) say(`Touch your ${R.part}.`);
      if (done) root.querySelector("#dzN").onclick = next;
      else root.querySelector("#dzT .dz-cv").onclick = (e) => {
        const r = root.querySelector("#dzT .dz-cv").getBoundingClientRect(), [x, y] = toArt(e.clientX - r.left, e.clientY - r.top, r.width, r.height), dist = (p) => Math.min(...PARTS[p].map(([cx, cy, a, b]) => Math.hypot((x - cx) / (a + 18), (y - cy) / (b + 18))));
        if (dist(R.part) <= 1) { if (!R.tries) good([R.part]); g.checked = true; toast("✅ Doğru!", "ok"); say(R.part); return playRound(); }
        const hit = Object.keys(PARTS).map((p) => [p, dist(p)]).filter((q) => q[1] <= 1.1).sort((a, b) => a[1] - b[1])[0]; R.tries++; bad([R.part]);
        if (R.tries > 1) { g.checked = false; say(R.part); return playRound(); }
        root.querySelector("#dzF").innerHTML = hit ? `❌ Orası <b>${esc(hit[0])}</b> (${esc(W[hit[0]].tr)}). Bir daha dene!` : "❌ Orada değil. Bir daha dene!"; if (hit) say(`That's the ${hit[0]}. Touch your ${R.part}.`);
      };
    } else if (g.mode === "build") {
      const done = g.checked != null, ans = R.kind === "ask" ? R.ans : R.a[0].join(" ") + ".", full = R.kind === "order" && !R.pic;
      root.innerHTML = `<div class="dz">${head}<div class="dz-stage">${R.pic ? `<div class="center" style="width:100%">${R.pic}</div>` : charSVG(R.c, 170)}</div>
        ${R.kind === "ask" ? `<div class="card dz-target center"><p style="font-size:18px"><b>${rich(esc(R.q))}</b></p><button class="btn ghost sm" id="dzSay">🔊 Dinle</button></div><div class="dz-opts">${(R.o ||= shuf(R.opts)).map((o) => `<button class="btn ${done ? (o === R.ans ? "gold" : o === R.sel ? "bad" : "ghost") : "ghost"}" data-op="${esc(o)}">${esc(o)}</button>`).join("")}</div>`
          : `<p class="small muted center" style="margin:0">${full ? "Karaktere bak, kelimelere sırayla dokunup cümleyi kur. Bir kelime fazla!" : "Resme ve haftaya bak, cümleyi kur. Bir kelime fazla!"}</p><div class="dz-line ${done ? (g.checked ? "ok" : "bad") : ""}">${R.got.map((j, n) => `<button class="dz-chip on" data-un="${n}">${esc(R.chips[j])}</button>`).join("") || `<span class="muted small">Cümlen burada oluşacak</span>`}</div>
             ${done ? "" : `<div class="dz-bank">${R.chips.map((c, j) => (R.got.includes(j) ? "" : `<button class="dz-chip" data-ch="${j}">${esc(c)}</button>`)).join("")}</div><div class="center"><button class="btn gold" id="dzC" ${R.got.length < 3 ? "disabled" : ""}>✔ Kontrol et</button></div>`}`}
        ${done || R.tries ? `<div class="card dz-res"><div>${done ? `${g.checked ? "✅ Harika!" : "Doğrusu:"} <b>${rich(esc(ans))}</b><br>` : "❌ Neredeyse! Bir hakkın daha var.<br>"}<span class="small">💡 ${esc(R.tip)}</span></div></div>` : ""}${done ? nb : ""}</div>`;
      const sy = root.querySelector("#dzSay"); if (sy) sy.onclick = () => say(R.q);
      if (done) root.querySelector("#dzN").onclick = next;
      else if (R.kind === "ask") root.querySelectorAll("[data-op]").forEach((b) => b.onclick = () => { R.sel = b.dataset.op; g.checked = R.sel === R.ans; g.checked ? good(R.words) : bad(R.words); say(R.ans); playRound(); });
      else {
        root.querySelectorAll("[data-ch]").forEach((b) => b.onclick = () => { R.got.push(Number(b.dataset.ch)); say(R.chips[Number(b.dataset.ch)]); playRound(); });
        root.querySelectorAll("[data-un]").forEach((b) => b.onclick = () => { R.got.splice(Number(b.dataset.un), 1); playRound(); });
        root.querySelector("#dzC").onclick = () => { const s = R.got.map((j) => R.chips[j]).join(" "); if (R.a.some((a) => a.join(" ") === s)) { good(R.words); g.checked = true; say(s); } else if (R.tries++) { bad(R.words); g.checked = false; say(ans); } playRound(); };
      }
    } else if (g.mode === "who") {
      root.innerHTML = `<div class="dz">${head}<div class="card dz-target"><p>${rich(esc(R.text))}</p><button class="btn ghost sm" id="dzSay">🔊 Dinle</button></div>
        <div class="dz-pick">${R.cs.map((c, j) => `<button class="dz-pc ${g.checked != null ? (j === R.k ? "ok" : j === g.checked ? "bad" : "") : ""}" data-pk="${j}">${charSVG(c, 100)}</button>`).join("")}</div>
        ${g.checked != null ? (g.checked === R.k ? "" : `<div class="card dz-res"><div class="small">Seçtiğin kişi: ${rich(esc(describe(R.cs[g.checked])))}</div></div>`) + nb : ""}</div>`;
      root.querySelector("#dzSay").onclick = () => say(R.text);
      if (g.checked == null) root.querySelectorAll("[data-pk]").forEach((b) => b.onclick = () => { g.checked = Number(b.dataset.pk); const ws = wordsOf(R.cs[R.k]); if (g.checked === R.k) { good(ws); toast("✅ Doğru!", "ok"); } else toast("❌ Olmadı, yeşil olana bak.", "bad"); playRound(); });
      else root.querySelector("#dzN").onclick = next;
    } else if (g.mode === "dress" || R.kind === "scene") {
      const isScene = R.kind === "scene", done = !!g.checked, hide = R.ear && !done && canSpeak() && !R.show;
      const res = done ? `<div class="card dz-res dz-rl">${g.checked.map(([lab, ok, mine]) => `<div class="${ok ? "ok" : "bad"}">${ok ? "✅" : "❌"} <b>${rich(esc(lab))}</b>${!ok && mine ? ` <span class="small muted">(seninki: ${esc(mine)})</span>` : ""}</div>`).join("")}</div>` : "";
      const txt = isScene ? R.s.t : R.text, target = `${isScene ? `<div style="font-size:30px">${R.s.e}</div><p><b>${rich(esc(txt))}</b><br><span class="small muted">Karakterini bu duruma uygun giydir!</span></p>` : hide ? `<p style="font-size:34px;margin:0">🎧</p><p class="small muted">Yazı gizli. Dinle ve duyduğun özellikleri uygula. İstediğin kadar dinleyebilirsin.</p><button class="btn ghost sm" id="dzShow">🔇 Duyamıyorum, yazıyı göster</button> ` : `<p>${rich(esc(txt))}</p>`}<button class="btn ghost sm" id="dzSay">🔊 Dinle</button>`;
      root.innerHTML = `<div class="dz">${head}${done
        ? `<div class="card dz-target">${target}</div><div class="dz-stage">${charSVG(R.mine, 130)}${isScene ? "" : `<div>${charSVG(R.t, 130)}<p class="small muted center">doğrusu</p></div>`}</div>${res}${nb}`
        : `<div class="dz-shop"><div class="dz-stage2">${stageHTML(R.mine, 150)}<div class="dz-desc dz-target">${target}</div></div><div id="dzW"></div></div><div class="center"><button class="btn gold" id="dzC">✔ Kontrol et</button></div>`}</div>`;
      root.querySelector("#dzSay").onclick = () => say(txt); if (hide) { if (!R.said) { R.said = 1; say(txt); } root.querySelector("#dzShow").onclick = () => { R.show = 1; playRound(); }; }
      if (done) root.querySelector("#dzN").onclick = next;
      else {
        wardrobe(root.querySelector("#dzW"), { get: () => R.mine, put: (v) => (R.mine = v), free: false });
        root.querySelector("#dzC").onclick = () => {
          if (isScene) { const ok = !!R.s.ok(R.mine.wear || {}); ok ? good(itemsIn(R.mine)) : 0; g.checked = [[R.s.need, ok, itemsIn(R.mine).join(", ") || "nothing"]]; toast(ok ? "✅ Harika!" : "❌ Bu havaya uymadı.", ok ? "ok" : "bad"); }
          else {
            const ch = R.keys.map((k) => [k, sameAt(k, R.t, R.mine)]), n = ch.filter((x) => x[1]).length, pass = n / ch.length >= 0.75;
            if (pass) g.score++; ch.forEach(([k, ok]) => wordsAt(k, R.t).forEach((w) => (ok ? g.used : g.miss).add(w)));
            g.checked = ch.map(([k, ok]) => [textAt(k, R.t), ok, textAt(k, R.mine)]); toast(pass ? "✅ Harika!" : `Neredeyse: ${n}/${ch.length}`, pass ? "ok" : "bad");
          }
          playRound(); window.scrollTo(0, 0);
        };
      }
    } else {
      root.innerHTML = `<div class="dz">${head}<div class="card dz-target center">${R.top}<p style="margin-top:8px"><b>${rich(esc(R.q))}</b></p><button class="btn ghost sm" id="dzSay">🔊 Dinle</button></div>
        <div class="dz-opts">${R.opts.map((o) => `<button class="btn ${g.checked ? (o === R.ans ? "gold" : o === g.checked ? "bad" : "ghost") : "ghost"}" data-op="${esc(o)}">${esc(o)}</button>`).join("")}</div>
        ${g.checked ? `<div class="card dz-res"><div>${rich(esc(R.ans))}</div></div>${nb}` : ""}</div>`;
      root.querySelector("#dzSay").onclick = () => say(R.q);
      if (!g.checked) root.querySelectorAll("[data-op]").forEach((b) => b.onclick = () => { g.checked = b.dataset.op; if (g.checked === R.ans) { good(R.words); toast("✅ Doğru!", "ok"); } else { bad(R.words); toast("❌ Resme dikkat!", "bad"); } say(R.ans); playRound(); });
      else root.querySelector("#dzN").onclick = next;
    }
    root.querySelector("#dzB").onclick = () => { game = null; home(); };
  }
  async function finish() {
    const g = game; if (!g) return; game = null; root.querySelectorAll("#dzN").forEach((b) => (b.disabled = true)); g.miss.forEach((w) => g.used.delete(w));
    const res = await ctx.onPlayed({ mode: g.mode, score: g.score, total: g.n, ms: Date.now() - g.t0, learned: [...g.used] });
    // kelime düzeyi: doğru +1 (günde en çok bir kez), yanlış 0 → Öğren'de öne gelir
    const day = Math.floor(Date.now() / 864e5), p = { ...P() }, D = { ...(p.dzW || {}) }; let up = 0;
    g.used.forEach((w) => { if (!W[w]) return; const [l, d] = D[w] || [0, 0]; const n = g.mode === "learn" && l < 1 ? 1 : d === day && l > 0 && g.mode === "learn" ? l : Math.min(3, l + 1); if (n >= 2 && l < 2) up++; D[w] = [n, day]; });
    g.miss.forEach((w) => { if (W[w]) D[w] = [0, day]; }); p.dzW = D; await ctx.save(p);
    const ms = [...g.miss].filter((w) => W[w]);
    root.innerHTML = `<div class="dz"><div class="card result"><div class="big">${g.score / g.n >= 0.6 ? "🏆" : "💪"}</div><h2>${g.score}/${g.n}</h2><p>${esc(res?.msg || "")}</p>${up ? `<p>🎓 <b>${up}</b> kelime “öğrenildi” oldu!</p>` : ""}
      <div class="dz-prog"><b>3. Ünite: ${known()}/${WORDS.length} kelime</b><div class="dz-pb"><i style="width:${(known() / WORDS.length) * 100}%"></i></div></div></div>
      ${ms.length ? `<div class="card"><b>🔁 Bir daha bakalım</b><div class="dz-miss">${ms.map((w) => `<button data-sy="${esc(w)}">🔊 <b>${esc(w)}</b> <span>${esc(W[w].tr)}</span></button>`).join("")}</div><p class="small muted" style="margin:6px 0 0">Bu kelimeler 📚 Öğren bölümünde en önce karşına çıkacak.</p></div>` : ""}
      <div class="row" style="justify-content:center;gap:8px"><button class="btn ghost" id="dzH">🎨 Menü</button><button class="btn gold" id="dzA">${g.mode === "learn" ? "Sonraki 5 kelime →" : "🔁 Tekrar"}</button></div></div>`;
    root.querySelectorAll("[data-sy]").forEach((b) => b.onclick = () => say(b.dataset.sy));
    root.querySelector("#dzH").onclick = home; root.querySelector("#dzA").onclick = g.again; window.scrollTo(0, 0);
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
      ${cards.length ? `<div class="dz-gal">${cards.map((x, i) => `<div class="dz-gc ${i < 3 && stars[x.id] ? "top" : ""}">${i < 3 && stars[x.id] ? `<i class="dz-rk">${["🥇", "🥈", "🥉"][i]}</i>` : ""}${charSVG(x.c, 104)}<b>${esc(x.c.role || "")} ${esc(x.c.name || "")}</b><small>${esc(x.owner)}</small>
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
