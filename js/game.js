// Oyunlaştırma: avatar, XP, seviye, rozetler
import { esc } from "./ui.js?v=82";

export const AV_BASES = ["🦊", "🐼", "🐯", "🦁", "🐸", "🐨", "🐰", "🐻", "🐵", "🦄", "🐧", "🐙", "🐶", "🐱", "🐲", "🦉", "🐬", "🦖", "🤖", "👽", "🐹", "🐣", "🐮", "🦝", "🐭"];
export const AV_BGS = [
  ["#ff9a8b", "#ff6a88"], ["#a1c4fd", "#c2e9fb"], ["#84fab0", "#8fd3f4"], ["#fbc2eb", "#a6c1ee"],
  ["#fddb92", "#f6a04d"], ["#c3a6ff", "#7f7fd5"], ["#43e97b", "#38f9d7"], ["#142850", "#2b4c8c"],
  ["#f6d365", "#c9a227"], ["#ff758c", "#ff7eb3"]
];
// ---- Kilitli avatar eşyaları ----
// req: { lv } seviye · { hw } ödev sayısı · { perfect } 100 alınan ödev · { games } kelime oyunu
//      { plus } ders içi artı · { star } haftanın yıldızı · { streak } ödev serisi · { badges } rozet sayısı · { fix } tekrar kutusunda düzeltilen
// ---- Mağaza: sadece altınla alınan eşyalar (req: { shop: id })
export const SHOP = [
  { id: "b_polar", kind: "base", e: "🐻‍❄️", n: "Kutup ayısı", price: 80 }, { id: "b_butterfly", kind: "base", e: "🦋", n: "Kelebek", price: 60 },
  { id: "b_puffer", kind: "base", e: "🐡", n: "Balon balığı", price: 50 }, { id: "b_zebra", kind: "base", e: "🦓", n: "Zebra", price: 70 },
  { id: "b_kangaroo", kind: "base", e: "🦘", n: "Kanguru", price: 70 }, { id: "b_trex", kind: "base", e: "🦕", n: "Uzun boyunlu", price: 120 },
  { id: "a_magic", kind: "acc", e: "🎩", n: "Sihirbaz şapkası", price: 60 }, { id: "a_head", kind: "acc", e: "🎧", n: "Kulaklık", price: 40 },
  { id: "a_straw", kind: "acc", e: "👒", n: "Hasır şapka", price: 30 }, { id: "a_rainbow", kind: "acc", e: "🌈", n: "Gökkuşağı", price: 80 },
  { id: "a_diamond", kind: "acc", e: "💎", n: "Elmas", price: 150 },
  { id: "s_skate", kind: "side", e: "🛹", n: "Kaykay", price: 50 }, { id: "s_game", kind: "side", e: "🎮", n: "Oyun konsolu", price: 70 },
  { id: "s_cup", kind: "side", e: "🏆", n: "Kupa", price: 100 }, { id: "s_rocket", kind: "side", e: "🚀", n: "Roket", price: 120 },
  { id: "s_dragon", kind: "side", e: "🐉", n: "Minik ejderha", price: 200 },
  { id: "g_cloud", kind: "bg", c: ["#ffdde1", "#ee9ca7"], n: "Pembe bulut", price: 60 }, { id: "g_space", kind: "bg", c: ["#0f0c29", "#302b63"], n: "Uzay", price: 100 },
  { id: "g_gold", kind: "bg", c: ["#f7971e", "#ffd200"], n: "Altın", price: 150 }
];
export const SHOP_PRICE = Object.fromEntries(SHOP.map((x) => [x.id, x.price]));
const shopOf = (k) => SHOP.filter((x) => x.kind === k).map((x) => ({ e: x.e, c: x.c, n: x.n, req: { shop: x.id } }));

export const LOCKED_BASES = [
  { e: "🐉", n: "Ejderha", req: { lv: 3 } }, { e: "🦩", n: "Flamingo", req: { hw: 3 } }, { e: "🐳", n: "Balina", req: { games: 5 } },
  { e: "🦕", n: "Dinozor", req: { lv: 4 } }, { e: "🦜", n: "Papağan", req: { plus: 5 } }, { e: "🐝", n: "Arı", req: { hw: 5 } },
  { e: "🦈", n: "Köpekbalığı", req: { streak: 3 } }, { e: "🐺", n: "Kurt", req: { lv: 5 } }, { e: "🧚", n: "Peri", req: { perfect: 1 } },
  { e: "🥷", n: "Ninja", req: { games: 15 } }, { e: "🧙", n: "Büyücü", req: { lv: 6 } }, { e: "🧑‍🚀", n: "Astronot", req: { hw: 10 } },
  { e: "🦸", n: "Süper Kahraman", req: { star: 1 } }, { e: "👸", n: "Prenses", req: { plus: 15 } }, { e: "🤴", n: "Prens", req: { plus: 15 } },
  { e: "🦚", n: "Tavus kuşu", req: { lv: 8 } }, { e: "🦅", n: "Kartal", req: { streak: 6 } }, { e: "🐆", n: "Çita", req: { badges: 6 } },
  { e: "🦦", n: "Su samuru", req: { fix: 5 } }, { e: "🐢", n: "Kaplumbağa", req: { hw: 7 } }, { e: "🐞", n: "Uğur böceği", req: { plus: 10 } },
  { e: "🦔", n: "Kirpi", req: { fix: 15 } }, { e: "🦥", n: "Tembel hayvan", req: { games: 20 } }, { e: "🧜", n: "Deniz kızı", req: { perfect: 3 } },
  { e: "🦭", n: "Fok", req: { streak: 8 } }, { e: "🐘", n: "Fil", req: { hw: 15 } }, { e: "🧛", n: "Vampir", req: { lv: 7 } },
  { e: "🦒", n: "Zürafa", req: { badges: 10 } }, { e: "🤠", n: "Kovboy", req: { lv: 9 } }, { e: "🧞", n: "Cin", req: { lv: 10 } },
  { e: "🧝", n: "Elf 💎", req: { lv: 11 } }, { e: "🦹", n: "Gölge kahraman 🌌", req: { lv: 12 } }, { e: "🐋", n: "Mavi balina 🔥", req: { lv: 13 } },
  { e: "🐅", n: "Kral kaplan ⚡", req: { lv: 14 } }, { e: "👼", n: "Melek 🌟", req: { lv: 15 } },
  { e: "👻", n: "Hayalet", req: { lv: 10 } }, { e: "🦑", n: "Dev kalamar", req: { lv: 10 } },
  { e: "🦢", n: "Kuğu 💎", req: { lv: 11 } }, { e: "👾", n: "Piksel canavar 💎", req: { lv: 11 } },
  { e: "🧙‍♀️", n: "Büyücü kız 🌌", req: { lv: 12 } }, { e: "🦌", n: "Kristal geyik 🌌", req: { lv: 12 } },
  { e: "🐍", n: "Kobra 🔥", req: { lv: 13 } }, { e: "🤺", n: "Kılıç ustası 🔥", req: { lv: 13 } },
  { e: "🦸‍♀️", n: "Süper kahraman kız ⚡", req: { lv: 14 } }, { e: "🐎", n: "Savaş atı ⚡", req: { lv: 14 } },
  { e: "🧞‍♀️", n: "Cin kız 🌟", req: { lv: 15 } }, { e: "🧑‍🎤", n: "Rock yıldızı 🌟", req: { lv: 15 } },
  ...shopOf("base")
];
export const LOCKED_BGS = [
  { c: ["#0f0c29", "#302b63"], n: "Galaksi", fx: "stars", req: { lv: 3 } },
  { c: ["#ff9a9e", "#fad0c4"], n: "Gün batımı", req: { hw: 4 } },
  { c: ["#f093fb", "#f5576c"], n: "Şeker", req: { games: 8 } },
  { c: ["#4facfe", "#00f2fe"], n: "Okyanus", req: { plus: 8 } },
  { c: ["#ff0844", "#ffb199"], n: "Ateş", req: { streak: 4 } },
  { c: ["#e0c3fc", "#8ec5fc"], n: "Pamuk", req: { perfect: 1 } },
  { c: ["#f6d365", "#fda085"], n: "Altın", fx: "shine", req: { star: 1 } },
  { c: ["#ff0000", "#ffa500"], n: "Gökkuşağı", fx: "rainbow", req: { lv: 7 } },
  { c: ["#134e5e", "#71b280"], n: "Orman", req: { fix: 10 } },
  { c: ["#f12711", "#f5af19"], n: "Lav", req: { perfect: 3 } },
  { c: ["#00c9ff", "#92fe9d"], n: "Kuzey ışıkları", req: { lv: 9 } },
  { c: ["#141e30", "#243b55"], n: "Gece", req: { streak: 6 } },
  { c: ["#142850", "#c9a227"], n: "Kocatepe", req: { badges: 12 } },
  { c: ["#4facfe", "#f9d423"], n: "Plaj", req: { holiday: 4 } },
  { c: ["#a1ffce", "#38d9f5"], n: "Elmas buzul 💎", fx: "shine", req: { lv: 11 } },
  { c: ["#2b1055", "#7597de"], n: "Galaksi tozu 🌌", fx: "stars", req: { lv: 12 } },
  { c: ["#ff512f", "#f09819"], n: "Anka ateşi 🔥", fx: "shine", req: { lv: 13 } },
  { c: ["#bf953f", "#fcf6ba"], n: "Altın saray ⚡", fx: "shine", req: { lv: 14 } },
  { c: ["#ff4ecd", "#7b2ff7"], n: "Kozmik 🌟", fx: "cosmic", req: { lv: 15 } },
  { c: ["#004e92", "#00b4db"], n: "Okyanus gecesi", fx: "stars", req: { lv: 10 } },
  { c: ["#3a0000", "#ff4e00"], n: "Volkan 🔥", fx: "shine", req: { lv: 13 } },
  { c: ["#1a1a2e", "#c9a227"], n: "Altın galaksi 🌟", fx: "stars", req: { lv: 15 } },
  ...shopOf("bg")
];
export const AV_ACCS = [
  { e: "", n: "Yok", req: {} },
  { e: "🧢", n: "Şapka", req: {} }, { e: "🎀", n: "Fiyonk", req: {} },
  { e: "🕶️", n: "Gözlük", req: { lv: 2 } }, { e: "🌸", n: "Çiçek", req: { hw: 2 } },
  { e: "🎧", n: "Kulaklık", req: { lv: 3 } }, { e: "🪶", n: "Tüy", req: { plus: 5 } },
  { e: "🦋", n: "Kelebek", req: { games: 5 } }, { e: "🎩", n: "Silindir", req: { lv: 4 } },
  { e: "⚡", n: "Şimşek", req: { streak: 3 } }, { e: "🍀", n: "Yonca", req: { perfect: 1 } },
  { e: "🎓", n: "Kep", req: { lv: 5 } }, { e: "🌈", n: "Gökkuşağı", req: { badges: 5 } },
  { e: "🔥", n: "Alev", req: { plus: 12 } }, { e: "⭐", n: "Yıldız", req: { lv: 6 } },
  { e: "🌟", n: "Parlayan Yıldız", req: { star: 1 } }, { e: "💎", n: "Elmas", req: { hw: 12 } },
  { e: "🪐", n: "Gezegen", req: { games: 25 } }, { e: "👑", n: "Taç", req: { lv: 8 } },
  { e: "🍓", n: "Çilek", req: { fix: 3 } }, { e: "🎈", n: "Balon", req: { hw: 4 } }, { e: "🍩", n: "Donut", req: { plus: 8 } },
  { e: "🌻", n: "Ayçiçeği", req: { games: 10 } }, { e: "🐾", n: "Pati", req: { streak: 5 } }, { e: "🪄", n: "Sihirli değnek", req: { perfect: 2 } },
  { e: "🌙", n: "Ay", req: { lv: 7 } }, { e: "🪩", n: "Disko topu", req: { badges: 8 } }, { e: "❄️", n: "Kar tanesi", req: { fix: 20 } },
  { e: "🔮", n: "Kristal küre", req: { lv: 9 } },
  { e: "🌠", n: "Kayan yıldız 💎", req: { lv: 11 } }, { e: "💫", n: "Yıldız tozu 🌌", req: { lv: 12 } }, { e: "☄️", n: "Kuyruklu yıldız 🔥", req: { lv: 13 } },
  { e: "🔱", n: "Altın trident ⚡", req: { lv: 14 } }, { e: "🌞", n: "Güneş tacı 🌟", req: { lv: 15 } },
  { e: "🎐", n: "Rüzgâr çanı 💎", req: { lv: 11 } }, { e: "🌌", n: "Samanyolu 🌌", req: { lv: 12 } }, { e: "🎆", n: "Havai fişek 🔥", req: { lv: 13 } },
  { e: "💍", n: "Yüzük ⚡", req: { lv: 14 } }, { e: "🎇", n: "Maytap 🌟", req: { lv: 15 } },
  ...shopOf("acc")
];
// Yan eşya (avatarın sağ altında)
export const AV_SIDES = [
  { e: "", n: "Yok", req: {} },
  { e: "📚", n: "Kitaplar", req: {} }, { e: "✏️", n: "Kalem", req: {} },
  { e: "⚽", n: "Top", req: { hw: 1 } }, { e: "🎨", n: "Palet", req: { hw: 2 } },
  { e: "🎸", n: "Gitar", req: { lv: 2 } }, { e: "🏀", n: "Basketbol", req: { plus: 3 } },
  { e: "🎮", n: "Oyun kolu", req: { games: 3 } }, { e: "🍦", n: "Dondurma", req: { lv: 3 } },
  { e: "🛹", n: "Kaykay", req: { streak: 2 } }, { e: "🔭", n: "Teleskop", req: { lv: 4 } },
  { e: "🎯", n: "Hedef", req: { perfect: 1 } }, { e: "🚀", n: "Roket", req: { games: 12 } },
  { e: "🏆", n: "Kupa", req: { star: 1 } }, { e: "🦄", n: "Mini unicorn", req: { badges: 4 } },
  { e: "💰", n: "Hazine", req: { lv: 7 } },
  { e: "🪁", n: "Uçurtma", req: { streak: 4 } }, { e: "🏓", n: "Raket", req: { plus: 6 } }, { e: "🎹", n: "Piyano", req: { hw: 6 } },
  { e: "🥁", n: "Davul", req: { games: 6 } }, { e: "🧩", n: "Yapboz", req: { fix: 8 } }, { e: "📷", n: "Kamera", req: { lv: 5 } },
  { e: "🎻", n: "Keman", req: { perfect: 2 } }, { e: "🍕", n: "Pizza", req: { lv: 6 } }, { e: "🧪", n: "Deney tüpü", req: { badges: 7 } },
  { e: "🗝️", n: "Altın anahtar", req: { lv: 10 } },
  { e: "🏖️", n: "Tatil şemsiyesi", req: { holiday: 4 } }, { e: "⛺", n: "Kamp çadırı", req: { camp: 6 } }, { e: "🔦", n: "Fener", req: { camp: 3 } }, { e: "🎓", n: "Mezuniyet kepi", req: { academy: 13 } }, { e: "🎯", n: "Hedef tahtası", req: { academy: 4 } }, { e: "🏅", n: "8/10 madalyası", req: { exam80: 1 } }, { e: "🍦", n: "Dondurma", req: { holiday: 2 } },
  { e: "🗡️", n: "Efsane kılıç 💎", req: { lv: 11 } }, { e: "🏺", n: "Antik vazo 🌌", req: { lv: 12 } }, { e: "🦅", n: "Anka kuşu 🔥", req: { lv: 13 } },
  { e: "🛡️", n: "Altın kalkan ⚡", req: { lv: 14 } }, { e: "🌍", n: "Dünya 🌟", req: { lv: 15 } },
  { e: "🎖️", n: "Usta nişanı", req: { lv: 10 } }, { e: "🏹", n: "Elf yayı 💎", req: { lv: 11 } }, { e: "📜", n: "Antik parşömen 🌌", req: { lv: 12 } },
  { e: "🧿", n: "Nazar boncuğu 🔥", req: { lv: 13 } }, { e: "💠", n: "Elmas çiçek ⚡", req: { lv: 14 } },
  ...shopOf("side")
];
// Çerçeve efektleri
export const AV_FRAMES = [
  { id: "", n: "Normal", req: {} },
  { id: "dots", n: "Puantiye", req: { hw: 2 } },
  { id: "glow", n: "Parıltı", req: { lv: 3 } },
  { id: "spin", n: "Dönen halka", req: { games: 10 } },
  { id: "sparkle", n: "Işıltı ✨", req: { perfect: 1 } },
  { id: "fire", n: "Alev halkası", req: { streak: 5 } },
  { id: "gold", n: "Altın çerçeve", req: { star: 1 } },
  { id: "rainbow", n: "Gökkuşağı", req: { lv: 6 } },
  { id: "hearts", n: "Kalpler 💖", req: { plus: 12 } },
  { id: "ice", n: "Buz halkası", req: { fix: 12 } },
  { id: "neon", n: "Neon", req: { badges: 9 } },
  { id: "crown", n: "Kral tacı 👑", req: { lv: 9 } },
  { id: "diamond", n: "Elmas halka 💎", req: { lv: 11 } },
  { id: "galaxy", n: "Galaksi halkası 🌌", req: { lv: 12 } },
  { id: "phoenix", n: "Anka alevi 🔥", req: { lv: 13 } },
  { id: "royal", n: "Kraliyet 👑💎", req: { lv: 14 } },
  { id: "cosmic", n: "Kozmik 🌟", req: { lv: 15 } },
  { id: "storm", n: "Şimşek halkası ⚡", req: { lv: 10 } },
  { id: "aurora", n: "Kuzey ışıkları 🌌", req: { lv: 12 } },
  { id: "starfall", n: "Yıldız yağmuru 🌟", req: { lv: 14 } },
  { id: "butterfly", n: "Kelebek dansı 🦋", req: { hw: 15 } },
  { id: "bubbles", n: "Baloncuklar 🫧", req: { games: 20 } },
  { id: "sakura", n: "Çiçek yağmuru 🌸", req: { streak: 8 } },
  { id: "snow", n: "Kar yağışı ❄️", req: { fix: 25 } },
  { id: "halo", n: "Melek halesi 😇", req: { perfect: 5 } },
  { id: "disco", n: "Disko 🪩", req: { badges: 15 } },
  { id: "confetti", n: "Konfeti 🎉", req: { academy: 7 } },
  { id: "mezun", n: "Mezun 🎓", req: { academy: 13 } },
  { id: "pulse", n: "Kalp atışı 💓", req: { lv: 10 } },
  { id: "orbit", n: "Gezegen yörüngesi 🪐", req: { lv: 11 } },
  { id: "electric", n: "Elektrik ⚡⚡", req: { lv: 12 } },
  { id: "comet", n: "Kuyruklu yıldız ☄️", req: { lv: 13 } },
  { id: "plasma", n: "Plazma 🔮", req: { lv: 14 } },
  { id: "legend", n: "Efsane aura 🐉", req: { lv: 15 } }
];
const REQ_TXT = { shop: (id) => `🪙${SHOP_PRICE[id] ?? ""}`, lv: (n) => `Lv${n}`, hw: (n) => `${n} ödev`, perfect: () => "💯", games: (n) => `${n} oyun`, plus: (n) => `+${n}`, star: () => "⭐ yıldız", streak: (n) => `🔥${n} seri`, badges: (n) => `${n} rozet`, fix: (n) => `🔁${n}`, holiday: (n) => `🏖️${n}`, camp: (n) => `⛺${n}`, academy: (n) => `🏁${n}`, exam80: () => "8/10" };
const REQ_LONG = { shop: (id) => `🛒 mağazadan ${SHOP_PRICE[id] ?? ""} altına satın al`, lv: (n) => `${n}. seviyeye ulaş`, hw: (n) => `${n} ödev tamamla`, perfect: () => "bir ödevden 100 al", games: (n) => `${n} kelime oyunu oyna`, plus: (n) => `derste ${n} artı puan topla`, star: () => "haftanın yıldızları arasına gir", streak: (n) => `${n} ödevi arka arkaya yap`, badges: (n) => `${n} rozet kazan`, fix: (n) => `tekrar kutusunda ${n} soru düzelt`, holiday: (n) => `${n} tatil ödevi (Holiday Challenge) yap`, camp: (n) => `${n} Kelime Kampı ödevi yap`, academy: (n) => `Deneme Akademisi'nde ${n} adım geç`, exam80: () => "bir mini denemede 10'da 8 yap" };
export const reqShort = (r) => Object.entries(r || {}).map(([k, v]) => REQ_TXT[k](v)).join(" ");
export const reqLong = (r) => Object.entries(r || {}).map(([k, v]) => REQ_LONG[k](v)).join(" ve ");
export const isUnlocked = (r, st) => Object.entries(r || {}).every(([k, v]) => k === "shop" ? (st.owned || []).includes(v) : (st[k] || 0) >= v);
export const LEVELS = ["Starter", "Explorer", "Adventurer", "Rising Star", "Super Star", "Hero", "Super Hero", "Legend", "Champion", "Master", "💎 Diamond", "🌌 Galaxy", "🔥 Phoenix", "⚡ Legend+", "🌟 Grand Master"];
// Elit Lig: Lv 10 üstü, aralar giderek açılır
export const LV_XP = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1200, 1600, 2100, 2700, 3500];
export const ELITE = 11;
export const ELITE_GOLD = 30; // her elit seviye bir kez +30 altın
export const LEVEL_COLORS = ["#9aa5b8", "#4cc9f0", "#43aa8b", "#f9c74f", "#f8961e", "#f3722c", "#e63946", "#9d4edd", "#c9a227", "#142850", "#38d9f5", "#7b2ff7", "#ff5e1a", "#e2c25a", "#ffd700"];
const XP_PER_LEVEL = 100;

export function defaultAvatar(seed = "") {
  let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { base: AV_BASES[h % AV_BASES.length], bg: h % AV_BGS.length, acc: "" };
}

const bgOf = (i) => (i >= AV_BGS.length ? LOCKED_BGS[i - AV_BGS.length] : { c: AV_BGS[i] || AV_BGS[0] });
export const ALL_BGS_COUNT = () => AV_BGS.length + LOCKED_BGS.length;
export function avatarHtml(av, size = 64, level = null) {
  av = av || defaultAvatar();
  const bg = bgOf(av.bg ?? 0);
  const [c1, c2] = bg.c;
  const ring = level ? LEVEL_COLORS[Math.min(level, LEVEL_COLORS.length) - 1] : "#fff";
  const bgCss = bg.fx === "rainbow" ? "conic-gradient(#ff595e,#ffca3a,#8ac926,#1982c4,#6a4c93,#ff595e)" : `linear-gradient(135deg,${c1},${c2})`;
  return `<span class="av ${av.frame ? "fr-" + av.frame : ""} ${bg.fx ? "fx-" + bg.fx : ""} ${level >= ELITE ? "elite el" + level : ""}" style="--s:${size}px;--c1:${c1};--c2:${c2};background:${bgCss};box-shadow:0 0 0 ${Math.max(2, size / 22)}px ${ring}">
    <span class="av-b">${esc(av.base)}</span>${av.acc ? `<span class="av-a">${esc(av.acc)}</span>` : ""}${av.side ? `<span class="av-s">${esc(av.side)}</span>` : ""}${level ? `<span class="av-l" style="background:${ring}">${level}</span>` : ""}</span>`;
}

// XP: her ödev 10 XP + başarı (en fazla 20) · sınıf puanı ±5 XP · haftalık yıldız 3 XP
export const BOX_XP = 2;
export const ACADEMY_XP = 15; // Deneme Akademisi: 80+ ile geçilen her set (adım başına en çok 2)
export function computeXP({ subs = [], points = [], feedback = [], practice = null }) {
  let xp = 0;
  xp += Math.min(practice?.xpGames || 0, 60) * 2; // kelime oyunları: sadece başarılı oyunlar, oyun başına 2 XP (en fazla 120)
  subs.forEach((s) => { xp += 10 + Math.round((s.best ?? s.percent ?? 0) / 5) + Math.min(s.passes || 0, 2) * ACADEMY_XP + Math.min(s.dbl || 0, 2) * ACADEMY_XP - Math.min(s.late || 0, 2) * 8 + (s.xpCarry || 0); });
  xp += (practice?.fixed?.length || 0) * BOX_XP; // tekrar kutusu: düzeltilen her soru bir kez
  points.forEach((p) => { xp += (p.delta || 0) * 5; });
  feedback.forEach((f) => { xp += (f.stars || 0) * 3; });
  xp = Math.max(0, xp);
  const level = LV_XP.filter((t) => xp >= t).length;
  const max = level === LEVELS.length, need = max ? XP_PER_LEVEL : LV_XP[level] - LV_XP[level - 1];
  const into = max ? need : xp - LV_XP[level - 1];
  return { xp, level, name: LEVELS[level - 1], into, need, color: LEVEL_COLORS[level - 1], elite: level >= ELITE };
}

export const POINT_REASONS = {
  plus: [["🙋", "Derse katılım"], ["🗣️", "İngilizce konuştu"], ["🤝", "Yardımlaştı"], ["📒", "Ödevini getirdi"], ["🌟", "Harika cevap"], ["🎯", "Odaklandı"]],
  minus: [["🔊", "Gürültü"], ["📕", "Kitap/defter yok"], ["⏰", "Geç kaldı"], ["😴", "Derse ilgisiz"], ["📱", "Kurallara uymadı"]]
};

// Haftanın başlangıcı (Pazartesi 00:00)
export function weekStart(d = new Date()) {
  const x = new Date(d); const day = (x.getDay() + 6) % 7; x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - day); return x;
}
export const dayKey = (d = new Date()) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
// Bu haftaki XP (Haftanın yıldızları için)
export function weeklyXP({ subs = [], points = [], practice = null }, from = weekStart()) {
  const t = from.getTime(); let xp = 0;
  subs.forEach((s) => { if ((s.submittedAt || 0) >= t) xp += 10 + Math.round((s.best ?? s.percent ?? 0) / 5) + Math.min(s.passes || 0, 2) * ACADEMY_XP + Math.min(s.dbl || 0, 2) * ACADEMY_XP - Math.min(s.late || 0, 2) * 8; });
  points.forEach((p) => { if ((p.at || 0) >= t) xp += (p.delta || 0) * 5; });
  Object.entries(practice?.fixedLog || {}).forEach(([k, n]) => { if (new Date(k + "T12:00:00").getTime() >= t) xp += n * BOX_XP; });
  Object.entries(practice?.xpLog || {}).forEach(([k, n]) => { if (new Date(k + "T12:00:00").getTime() >= t) xp += Math.min(n, GAME_DAILY_XP_LIMIT) * 2; });
  return Math.max(0, xp);
}

export const weekKey = () => dayKey(weekStart());
export const weekLabel = () => { const a = weekStart(); const b = new Date(a); b.setDate(b.getDate() + 6); const f = (d) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }); return `${f(a)} – ${f(b)}`; };
export const shortName = (n) => { const p = String(n).trim().split(/\s+/); return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0]; };
// Haftalık sıralama kaydı (öğrenci kendi kaydını, öğretmen herkesinkini yazar)
export function weeklyEntry(student, avatar, data) {
  return { uid: student.uid, grade: student.grade, section: student.section, week: weekKey(), name: shortName(student.name), avatar: avatar || defaultAvatar(student.uid), xp: weeklyXP(data), lv: computeXP(data).level, updatedAt: Date.now() };
}

// Podyum: 3. solda (alçak), 1. ortada (en yüksek), 2. sağda
export function podiumHtml(list, meUid = null, dark = false) {
  const top = list.slice(0, 3);
  const slot = (rank) => {
    const x = top[rank - 1];
    if (!x) return `<div class="pd-col r${rank} empty"><div class="pd-block"><span class="pd-num">${rank}</span></div></div>`;
    return `<div class="pd-col r${rank} ${x.uid === meUid ? "me" : ""}">
      ${rank === 1 ? `<div class="pd-crown">👑</div>` : ""}
      <div class="pd-av">${avatarHtml(x.avatar, rank === 1 ? 72 : 58)}<span class="pd-medal">${["🥇", "🥈", "🥉"][rank - 1]}</span></div>
      <b class="pd-name ${x.lv >= ELITE ? "elite-name" : ""}">${x.lv >= ELITE ? LEVELS[x.lv - 1].split(" ")[0] + " " : ""}${esc(x.name)}</b><span class="pd-xp">${x.xp} XP</span>
      <div class="pd-block"><span class="pd-num">${rank}</span></div></div>`;
  };
  return `<div class="pd ${dark ? "dark" : ""}">${slot(3)}${slot(1)}${slot(2)}</div>`;
}

// ---- Kelime oyunu XP kuralları (bakmadan basmayı engellemek için) ----
export const GAME_DAILY_XP_LIMIT = 4;     // günde en fazla 4 oyun XP kazandırır
export const QUIZ_MIN_CORRECT = 0.75;     // Dinle-Seç: en az %75 doğru (8'de 6)
export const QUIZ_MIN_MS = 1500;          // soru başına ortalama en az 1,5 saniye
export const MEMORY_MIN_STARS = 2;        // Hafıza: en az 2 yıldız (az hamle)
