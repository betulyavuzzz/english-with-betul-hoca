// ---------------------------------------------------------------
//  Solo mod: sınıfta tek olan öğrenci (özel ders) için
//  Podyum yerine: kendinle yarış, haftalık lig, rekorlar, hedef sandığı
//  Sınıf bahçesi yerine: hayvanımın evi · Ek: Betül Hoca'ya meydan okuma
// ---------------------------------------------------------------
import { weekStart, dayKey, ACADEMY_XP, BOX_XP, GAME_DAILY_XP_LIMIT, SHOP } from "./game.js?v=58";

const DAY = 864e5;
// [from, to) aralığındaki XP (weeklyXP ile aynı kurallar)
export function xpRange({ subs = [], points = [], practice = null }, from, to) {
  const a = from.getTime(), b = to.getTime(); let xp = 0;
  const inR = (t) => t >= a && t < b;
  const dk = (k) => new Date(k + "T12:00:00").getTime();
  subs.forEach((s) => { if (inR(s.submittedAt || 0)) xp += 10 + Math.round((s.best ?? s.percent ?? 0) / 5) + Math.min(s.passes || 0, 2) * ACADEMY_XP; });
  points.forEach((p) => { if (inR(p.at || 0)) xp += (p.delta || 0) * 5; });
  Object.entries(practice?.fixedLog || {}).forEach(([k, n]) => { if (inR(dk(k))) xp += n * BOX_XP; });
  Object.entries(practice?.xpLog || {}).forEach(([k, n]) => { if (inR(dk(k))) xp += Math.min(n, GAME_DAILY_XP_LIMIT) * 2; });
  return Math.max(0, xp);
}

// ---- Haftalık lig
export const LEAGUES = [
  { min: 0, e: "🥉", n: "Bronz Lig", c: "#cd7f32" },
  { min: 80, e: "🥈", n: "Gümüş Lig", c: "#9aa5b8" },
  { min: 160, e: "🥇", n: "Altın Lig", c: "#e2b007" },
  { min: 260, e: "💎", n: "Elmas Lig", c: "#38d9f5" },
  { min: 400, e: "👑", n: "Şampiyonlar Ligi", c: "#7b2ff7" }
];
export const leagueOf = (xp) => { let L = LEAGUES[0]; LEAGUES.forEach((x) => { if (xp >= x.min) L = x; }); return L; };
export const nextLeague = (xp) => LEAGUES.find((x) => x.min > xp) || null;

// ---- Kendinle yarış + rekorlar
export function soloStats(data, now = new Date()) {
  const ws = weekStart(now), prev = new Date(ws.getTime() - 7 * DAY);
  const thisWeek = xpRange(data, ws, new Date(ws.getTime() + 7 * DAY));
  const lastWeek = xpRange(data, prev, ws);
  const ghost = xpRange(data, prev, new Date(now.getTime() - 7 * DAY));   // geçen hafta aynı ana kadar
  const weeks = [];
  for (let i = 1; i <= 12; i++) { const f = new Date(ws.getTime() - i * 7 * DAY); weeks.push({ k: dayKey(f), xp: xpRange(data, f, new Date(f.getTime() + 7 * DAY)) }); }
  const bestPrev = Math.max(0, ...weeks.map((w) => w.xp));
  const history = weeks.slice(0, 4).reverse().map((w) => ({ ...w, L: leagueOf(w.xp) }));
  // en uzun seri
  const days = [...new Set(data.practice?.days || [])].sort(); let run = 0, best = 0, p = null;
  days.forEach((k) => { const d = new Date(k + "T12:00:00"); run = p && Math.round((d - p) / DAY) === 1 ? run + 1 : 1; best = Math.max(best, run); p = d; });
  const subsArr = data.subs || [];
  return {
    thisWeek, lastWeek, ghost, bestPrev, newRecord: thisWeek > bestPrev && thisWeek > 0, history,
    league: leagueOf(thisWeek), next: nextLeague(thisWeek),
    longest: best, words: (data.practice?.album || []).length,
    perfect: subsArr.filter((s) => (s.best ?? s.percent) >= 100).length,
    duelWins: data.practice?.duelWins || 0
  };
}

// ---- Haftalık hedef sandığı (hedef: öğretmen ayarı, varsayılan 150 XP)
export const chestKey = () => dayKey(weekStart());
export function chestState(practice, thisWeek, goal) {
  const c = practice?.chests?.[chestKey()] || {};
  return { goal, gold2: goal * 2, n: c.n || null, s: c.s || null, canN: thisWeek >= goal && !c.n, canS: thisWeek >= goal * 2 && !c.s };
}
// Ödül: normal sandık → %65 altın (20–40), %35 avatar eşyası · altın sandık → eşya + 30 altın
export function rollChest(practice, kind) {
  const owned = new Set(practice?.owned || []);
  const pool = SHOP.filter((x) => !owned.has(x.id));
  const item = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  if (kind === "s") return { g: 30, item: item?.id || null };
  return Math.random() < 0.35 && item ? { g: 0, item: item.id } : { g: 20 + Math.floor(Math.random() * 21), item: null };
}
export const chestGold = (practice) => Object.values(practice?.chests || {}).reduce((x, c) => x + (c.n?.g || 0) + (c.s?.g || 0), 0);

// ---- Hayvanımın evi (altınla eşya, her eşya hayvana +1 büyüme ve konfor)
export const HOME_ITEMS = [
  { id: "bowl", e: "🥣", n: "Mama kabı", price: 15, c: 1, x: 70, y: 6, s: 30 },
  { id: "ball", e: "⚽", n: "Top", price: 15, c: 1, x: 84, y: 6, s: 28 },
  { id: "plant", e: "🪴", n: "Saksı çiçeği", price: 20, c: 1, x: 91, y: 22, s: 44 },
  { id: "bed", e: "🛏️", n: "Yatak", price: 40, c: 3, x: 13, y: 6, s: 58 },
  { id: "teddy", e: "🧸", n: "Oyuncak ayı", price: 25, c: 2, x: 9, y: 30, s: 32 },
  { id: "lamp", e: "🏮", n: "Fener", price: 25, c: 2, x: 32, y: 74, s: 34 },
  { id: "frame", e: "🖼️", n: "Tablo", price: 30, c: 2, x: 50, y: 70, s: 42 },
  { id: "window", e: "🪟", n: "Pencere", price: 30, c: 2, x: 74, y: 58, s: 54 },
  { id: "books", e: "📚", n: "Kitaplık", price: 35, c: 2, x: 6, y: 58, s: 44 },
  { id: "tent", e: "⛺", n: "Çadır", price: 45, c: 3, x: 88, y: 46, s: 46 },
  { id: "tank", e: "🐠", n: "Akvaryum", price: 50, c: 3, x: 26, y: 40, s: 38 },
  { id: "tv", e: "📺", n: "Televizyon", price: 55, c: 3, x: 64, y: 34, s: 42 },
  { id: "game", e: "🎮", n: "Oyun köşesi", price: 60, c: 3, x: 33, y: 6, s: 34 },
  { id: "trophy", e: "🏆", n: "Kupa rafı", price: 70, c: 3, x: 20, y: 66, s: 34 },
  { id: "rainbow", e: "🌈", n: "Gökkuşağı", price: 80, c: 4, x: 50, y: 86, s: 60 },
  { id: "castle", e: "🏰", n: "Mini şato", price: 120, c: 5, x: 88, y: 76, s: 50 }
];
export const HOME_LEVELS = [
  { min: 0, n: "Boş oda", e: "📦" }, { min: 4, n: "Sıcak yuva", e: "🏠" }, { min: 12, n: "Rahat ev", e: "🏡" },
  { min: 22, n: "Villa", e: "🏘️" }, { min: 34, n: "Saray", e: "🏰" }
];
export function homeInfo(practice) {
  const have = new Set(practice?.home || []);
  const items = HOME_ITEMS.filter((x) => have.has(x.id));
  const comfort = items.reduce((x, i) => x + i.c, 0);
  let L = HOME_LEVELS[0], li = 0; HOME_LEVELS.forEach((x, i) => { if (comfort >= x.min) { L = x; li = i; } });
  return { have, items, comfort, level: L, li, next: HOME_LEVELS[li + 1] || null, max: HOME_ITEMS.reduce((x, i) => x + i.c, 0) };
}

// ---- Betül Hoca'ya meydan okuma (her hafta yenilenir; her oyunda ilk geçiş +15 altın)
export const DUEL_GOLD = 15;
export const DUELS = [
  { mode: "quiz", e: "🎧", n: "Dinle-Seç", t: "10 soruda en az 9 doğru, 60 saniyenin altında", ok: (r) => r.total >= 10 && r.score / r.total >= 0.9 && r.ms <= 60000 },
  { mode: "spell", e: "🐝", n: "Yazım", t: "10 kelimede en az 9 doğru", ok: (r) => r.total >= 10 && r.score / r.total >= 0.9 },
  { mode: "memory", e: "🧠", n: "Hafıza", t: "3 yıldızla bitir", ok: (r) => r.score >= 3 }
];
export function duelState(practice) {
  const wk = dayKey(weekStart()), d = practice?.duel?.wk === wk ? practice.duel : { wk };
  return DUELS.map((x) => ({ ...x, won: !!d[x.mode] }));
}
// onPlayed içinden: geçtiyse practice'i günceller, mesaj döner
export function duelCheck(p, r) {
  const D = DUELS.find((x) => x.mode === r.mode); if (!D || !D.ok(r)) return null;
  const wk = dayKey(weekStart());
  if (p.duel?.wk !== wk) p.duel = { wk };
  if (p.duel[r.mode]) return null;
  p.duel = { ...p.duel, [r.mode]: true };
  p.duelWins = (p.duelWins || 0) + 1;
  const all = DUELS.every((x) => p.duel[x.mode]);
  return `🥊 Betül Hoca'yı ${D.n} oyununda geçtin! +${DUEL_GOLD} 🪙${all ? " · Bu hafta üç oyunda da geçtin, efsanesin! 👑" : ""}`;
}
export const duelGold = (practice) => (practice?.duelWins || 0) * DUEL_GOLD;
