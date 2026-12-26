// Oyun dünyası: altın, günlük seri, haftalık görevler, evcil hayvan, kelime albümü
import { dayKey, weekStart, weekKey } from "./game.js?v=90";
import { chestGold, duelGold, homeInfo } from "./solo.js?v=90";

const DAY = 86400000;
const keyToDate = (k) => new Date(k + "T12:00:00");
const sumSince = (log, from) => Object.entries(log || {}).reduce((x, [k, n]) => x + (keyToDate(k) >= from ? n : 0), 0);

// ---- Günlük giriş serisi
export function streakInfo(practice) {
  const days = [...new Set(practice?.days || [])].sort();
  let run = 0, prev = null, gold = 0;
  for (const k of days) {
    const d = keyToDate(k);
    run = prev && Math.round((d - prev) / DAY) === 1 ? run + 1 : 1;
    gold += 2 + Math.min(run - 1, 5);           // 1. gün 2, 2. gün 3 … en fazla 7 altın
    prev = d;
  }
  const t = dayKey(), y = dayKey(new Date(Date.now() - DAY));
  const last = days[days.length - 1];
  const current = last === t || last === y ? run : 0;
  return { current, gold, todayDone: last === t, nextGold: 2 + Math.min(current, 5) };
}

// ---- Kelime albümü
export const albumSet = (practice) => new Set(practice?.album || []);
export const wordKey = (en) => String(en || "").trim().toLowerCase();
// ✨ Parlak kart: albümdeki kelime, sonradan FARKLI günlerde 3 kez daha doğru bilinirse
export const SHINE_DAYS = 3;
export function shineMark(p, words, day) {
  const have = new Set(p.album || []), s = { ...(p.shine || {}) };
  words.map(wordKey).forEach((k) => { if (!k || !have.has(k)) return; const d = s[k] || []; if (d.length < SHINE_DAYS && !d.includes(day)) s[k] = [...d, day]; });
  p.shine = s;
}
export const shineN = (practice, k) => Math.min(practice?.shine?.[k]?.length || 0, SHINE_DAYS);
export const isShiny = (practice, k) => shineN(practice, k) >= SHINE_DAYS;
// 🌟 Nadir çıkartmalar: haftanın 3 görevini de bitiren her hafta 1 tane (öğrenciye özel sırayla)
export const RARE = [
  { id: "unicorn", e: "🦄", en: "unicorn", tr: "tek boynuzlu at" }, { id: "dragon", e: "🐉", en: "dragon", tr: "ejderha" },
  { id: "rocket", e: "🚀", en: "rocket", tr: "roket" }, { id: "rainbow", e: "🌈", en: "rainbow", tr: "gökkuşağı" },
  { id: "crown", e: "👑", en: "crown", tr: "taç" }, { id: "diamond", e: "💎", en: "diamond", tr: "elmas" },
  { id: "phoenix", e: "🔥", en: "phoenix", tr: "anka kuşu" }, { id: "comet", e: "☄️", en: "comet", tr: "kuyruklu yıldız" },
  { id: "treasure", e: "🪙", en: "treasure", tr: "hazine" }, { id: "wizard", e: "🧙", en: "wizard", tr: "büyücü" },
  { id: "volcano", e: "🌋", en: "volcano", tr: "yanardağ" }, { id: "galaxy", e: "🌌", en: "galaxy", tr: "galaksi" }
];
export function rareOwned(practice, uid) {
  const weeks = Object.values(practice?.quests || {}).filter((w) => w.bonus).length;
  let h = 0; for (const c of String(uid || "x")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const order = RARE.slice().sort((a, b) => ((h ^ a.id.length * 2654435761) % 97 + a.id.charCodeAt(0)) - ((h ^ b.id.length * 2654435761) % 97 + b.id.charCodeAt(0)));
  return order.slice(0, Math.min(weeks, RARE.length));
}
export function albumGold(practice, wordsets) {
  const have = albumSet(practice);
  const sets = wordsets.filter((w) => w.words?.length);
  const full = sets.filter((w) => w.words.every((x) => have.has(wordKey(x.en)))).length;
  const shiny = [...have].filter((k) => isShiny(practice, k)).length;
  const fullShiny = sets.filter((w) => w.words.every((x) => isShiny(practice, wordKey(x.en)))).length;
  return have.size + full * 10 + shiny * 2 + fullShiny * 10 + rareOwned(practice, practice?.uid).length * 5;  // kelime 1 · set +10 · parlak +2 · parlak set +10 · nadir +5
}

// ---- Haftalık görevler
const POOL = [
  { id: "hw1", e: "📝", t: "Bu hafta 1 ödev yap", target: 1, prog: (c) => Object.values(c.subs).filter((s) => s.submittedAt >= c.fromMs).length },
  { id: "game3", e: "🃏", t: "3 kelime oyununu başarıyla bitir", target: 3, prog: (c) => sumSince(c.practice?.xpLog, c.from) },
  { id: "fix5", e: "🔁", t: "Tekrar kutusundan 5 soru düzelt", target: 5, prog: (c) => sumSince(c.practice?.fixedLog, c.from) + (c.boxLeft === 0 ? 5 : 0) },
  { id: "day3", e: "📅", t: "3 farklı gün siteye gir", target: 3, prog: (c) => (c.practice?.days || []).filter((k) => keyToDate(k) >= c.from).length },
  { id: "hi90", e: "🎯", t: "Bir ödevden 90 ve üstü al", target: 1, prog: (c) => Object.values(c.subs).filter((s) => s.submittedAt >= c.fromMs && (s.best ?? s.percent) >= 90).length },
  { id: "word10", e: "📒", t: "Albümüne 10 yeni kelime ekle", target: 10, prog: (c) => sumSince(c.practice?.albumLog, c.from) },
  { id: "dz2", e: "🎨", t: "Karakter Atölyesi'nde 2 oyun bitir", target: 2, prog: (c) => sumSince(c.practice?.dzLog, c.from) }
];
export const QUEST_GOLD = 5, QUEST_BONUS = 15;
export function weeklyQuests(ctx) {
  const wk = weekKey(); let h = 0; for (const ch of wk) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const rest = POOL.slice(1), a = h % rest.length, b = (a + 1 + (h >> 4) % (rest.length - 1)) % rest.length;
  const from = weekStart(), c = { ...ctx, from, fromMs: from.getTime() };
  return [POOL[0], rest[a], rest[b]].map((q) => { const p = q.prog(c); return { ...q, p: Math.min(p, q.target), done: p >= q.target }; });
}
export function questGold(practice) {
  return Object.values(practice?.quests || {}).reduce((x, w) => x + (w.done?.length || 0) * QUEST_GOLD + (w.bonus ? QUEST_BONUS : 0), 0);
}

// ---- Altın
export function goldInfo(ctx) {
  const { subs, practice, wordsets = [] } = ctx;
  const parts = {
    hw: Object.keys(subs).length * 10,
    fix: (practice?.fixed || []).length,
    games: (practice?.xpGames || 0) * 2,
    days: streakInfo(practice).gold,
    quests: questGold(practice),
    album: albumGold(practice, wordsets),
    srs: Object.keys(practice?.srsLog || {}).length * SRS_GOLD,
    elite: Math.max(0, (ctx.level || 0) - 10) * 30,
    academy: Object.values(subs).reduce((x, s) => x + Math.min(s?.passes || 0, 2) * 5 + Math.min(s?.dbl || 0, 2) * 5 - Math.min(s?.late || 0, 2) * 3 + (s?.goldCarry || 0), 0) + (practice?.grad ? 100 : 0),
    chest: chestGold(practice), duel: duelGold(practice)
  };
  const earned = Object.values(parts).reduce((x, y) => x + y, 0);
  const spent = practice?.spent || 0;
  return { parts, earned, spent, balance: Math.max(0, earned - spent) };
}

// ---- Evcil hayvan
export const PET_SPECIES = ["🐶", "🐱", "🐰", "🦊", "🐼", "🐲", "🦄", "🐧", "🐢", "🦖", "🐨", "🐯", "🐻", "🐻‍❄️", "🐷", "🐸", "🐵", "🦁", "🐮", "🐹", "🐭", "🦉", "🐥", "🐙", "🐳", "🐝", "🐞", "🦋", "🐺", "🦝", "🦔", "🐿️", "🦌", "🦒", "🐘", "🦦", "🐑", "🦜"];
export const PET_STAGES = [
  { n: "Yumurta", min: 0, size: 56 }, { n: "Bebek", min: 2, size: 48 }, { n: "Minik", min: 10, size: 60 },
  { n: "Genç", min: 25, size: 74 }, { n: "Yetişkin", min: 50, size: 88 }, { n: "Efsane", min: 90, size: 100 }
];
export const PET_FOOD = 3;
export const PET_FOODS = [{ id: "apple", e: "🍎", n: "Elma", price: 3, grow: 1 }, { id: "carrot", e: "🥕", n: "Havuç", price: 3, grow: 1 }, { id: "cookie", e: "🍪", n: "Kurabiye", price: 6, grow: 2 }, { id: "cake", e: "🍰", n: "Pasta", price: 10, grow: 3 }];
export function moodOf(fedKey) {
  const fed = fedKey ? Math.round((keyToDate(dayKey()) - keyToDate(fedKey)) / DAY) : 99;
  return fed <= 1 ? { k: "happy", e: "😊", t: "Mutlu" } : fed <= 3 ? { k: "hungry", e: "😐", t: "Acıktı" } : { k: "sad", e: "😢", t: "Çok aç, onu besle!" };
}
export const petPublic = (ctx) => { const P = petInfo(ctx); return P.pet ? { sp: P.pet.sp, name: P.pet.name || "", stage: P.stage, fed: P.pet.fed || "", gear: P.pet.gear || {} } : null; };
export function petInfo(ctx) {
  const { subs, practice } = ctx;
  const pet = practice?.pet || null;
  const gp = Object.keys(subs).length * 2 + Math.floor((practice?.fixed || []).length / 5) + Math.floor((practice?.xpGames || 0) / 3) + (practice?.pet?.feeds || 0) + (practice?.home || []).length;
  let st = 0; PET_STAGES.forEach((s, i) => { if (gp >= s.min) st = i; });
  const next = PET_STAGES[st + 1];
  const fed = pet?.fed ? Math.round((keyToDate(dayKey()) - keyToDate(pet.fed)) / DAY) : 99;
  const tol = homeInfo(practice).comfort >= 12 ? 1 : 0;   // rahat bir evde hayvan bir gün daha mutlu kalır
  const mood = fed <= 1 + tol ? { k: "happy", e: "😊", t: "Mutlu" } : fed <= 3 ? { k: "hungry", e: "😐", t: "Acıktı" } : { k: "sad", e: "😢", t: "Çok aç, onu besle!" };
  return { pet, gp, curMin: PET_STAGES[st].min, stage: st, stageName: PET_STAGES[st].n, size: PET_STAGES[st].size, next, toNext: next ? next.min - gp : 0, mood, fedToday: pet?.fed === dayKey() };
}

// ---- Akıllı tekrar (Leitner kutuları): 1 → 5. Doğru: bir üst kutu, yanlış: 1. kutu
export const SRS_INT = [0, 1, 2, 4, 7, 14];   // kutuya göre kaç gün sonra tekrar
export const SRS_GOLD = 5, SRS_SIZE = 10, SRS_NEW = 5;
const addDays = (k, n) => { const d = keyToDate(k); d.setDate(d.getDate() + n); return dayKey(d); };
export function srsPick(practice, words) {
  const t = dayKey(), srs = practice?.srs || {}, seen = new Set();
  const uniq = words.filter((w) => { const k = wordKey(w.en); if (!k || seen.has(k)) return false; seen.add(k); return true; });
  const due = uniq.filter((w) => srs[wordKey(w.en)] && srs[wordKey(w.en)].due <= t).sort((a, b) => srs[wordKey(a.en)].b - srs[wordKey(b.en)].b || (srs[wordKey(a.en)].due < srs[wordKey(b.en)].due ? -1 : 1));
  const fresh = uniq.filter((w) => !srs[wordKey(w.en)]);
  const pick = due.slice(0, SRS_SIZE);
  for (const w of fresh) { if (pick.length >= SRS_SIZE || pick.filter((x) => !srs[wordKey(x.en)]).length >= SRS_NEW) break; pick.push(w); }
  return { pick, due: due.length, fresh: fresh.length, total: uniq.length,
    learned: uniq.filter((w) => (srs[wordKey(w.en)]?.b || 0) >= 4).length, doneToday: !!(practice?.srsLog || {})[t] };
}
export function srsApply(p, en, ok) {
  const k = wordKey(en), t = dayKey(), cur = (p.srs || {})[k] || { b: 0, ok: 0, no: 0 };
  const b = ok ? Math.min(5, (cur.b || 0) + 1) : 1;
  p.srs = { ...(p.srs || {}), [k]: { b, due: addDays(t, ok ? SRS_INT[b] : 1), ok: (cur.ok || 0) + (ok ? 1 : 0), no: (cur.no || 0) + (ok ? 0 : 1), last: t } };
  if (ok) wordWeekAdd(p, [k]);
}
// Haftanın kelime ustası: bu hafta doğru bildiği farklı kelimeler
export function wordWeekAdd(p, keys) {
  const wk = weekKey(); const cur = p.wordWeek?.wk === wk ? p.wordWeek.keys : [];
  p.wordWeek = { wk, keys: [...new Set([...cur, ...keys.map(wordKey).filter(Boolean)])] };
}
export const wordsThisWeek = (practice) => (practice?.wordWeek?.wk === weekKey() ? practice.wordWeek.keys.length : 0);
