// 🗺️ Akademi Yolu: Deneme Akademisi adımları harita üzerinde (öğrenci + öğretmen paneli)
import { avatarHtml } from "./game.js?v=93";
import { esc } from "./ui.js?v=93";

const IMG = "img/akademi-yolu.webp?v=93";
// Haritadaki 16 altın paranın merkezi (1080×1920 görselde), alttan yukarı yol sırasıyla
const COINS = [[760, 1760], [670, 1580], [345, 1450], [520, 1310], [890, 1185], [705, 1065], [400, 985], [410, 836], [722, 822], [805, 695], [595, 605], [380, 550], [410, 445], [710, 440], [680, 325], [545, 230]]
  .map(([x, y]) => [x / 10.8, y / 19.2]);
const GIFTS = [4, 8, 12];               // 13 adımda arta kalan paralar: 🎁 ara durak
const CASTLE = [50.5, 5.6];
// 🎯 Takviye "yan görev" adaları: yolun dışındaki boş yerler (tekne, yel değirmeni, kristal mağara, karlı ev)
const SIDE = [[15, 84], [16, 58], [88, 47], [12, 16], [86, 74], [86, 22]];

export const stepLabel = (L, a) => {   // T0..T6 / M1..M6
  const ex = a.mode === "exam";
  const same = L.filter((x) => (x.mode === "exam") === ex);
  const i = same.indexOf(a);
  return ex ? "M" + (i + 1) : "T" + i;
};
const slotsFor = (n) => (n <= COINS.length - GIFTS.length ? COINS.map((c, i) => i).filter((i) => !GIFTS.includes(i)) : COINS.map((c, i) => i)).slice(0, n);
const dm = (d) => (d ? `${d.slice(8)}.${d.slice(5, 7)}` : "");

/**
 * L: adımlar (sıralı) · state(a) → "ok" | "cur" | "lk" | "date" | "open"
 * people: [{uid, av, k (geçtiği adım sayısı), name?}] · meUid: vurgulanacak öğrenci
 * hot: bugün açılan adımın id'si (2× XP) · teacher: isim/liste modu
 */
export function akMapHtml({ L, state, people = [], meUid = null, hot = null, teacher = false, gifts = true, finalText = "🏁 FİNAL", side = [] }) {
  L = L.slice(0, COINS.length);
  const S = slotsFor(L.length), at = (k) => (k >= L.length ? CASTLE : COINS[S[k]] || CASTLE);
  const groups = {};
  people.forEach((p) => { const k = Math.min(p.k || 0, L.length); (groups[k] = groups[k] || []).push(p); });
  const crowd = (k) => {
    const g = (groups[k] || []).slice().sort((x, y) => (y.uid === meUid) - (x.uid === meUid));
    if (!g.length) return "";
    const max = teacher ? 5 : 3, mine = g.find((p) => p.uid === meUid), rest = g.filter((p) => p !== mine);
    const shown = rest.slice(0, mine ? max - 1 : max);
    const [x, y] = at(k);
    return `<div class="am-crowd ${k >= L.length ? "castle" : ""}" style="left:${x}%;top:${y}%">${mine ? `<span class="am-me">${avatarHtml(mine.av, 40)}<b>SEN</b></span>` : ""}${shown.map((p) => `<span class="am-av" ${teacher && p.name ? `title="${esc(p.name)}"` : ""}>${avatarHtml(p.av, 26)}</span>`).join("")}${rest.length > shown.length ? `<span class="am-more">+${rest.length - shown.length}</span>` : ""}</div>`;
  };
  const stops = L.map((a, i) => {
    const [x, y] = COINS[S[i]], st = state(a), lab = stepLabel(L, a);
    const tag = st === "date" ? `<i class="am-date">📅 ${dm(a.openDate)}</i>` : a.id === hot && st !== "ok" ? `<i class="am-hot">2× XP</i>` : / half/.test(st) ? `<i class="am-hot" style="background:#f6a04d;box-shadow:0 0 8px #f6a04d">½ · 1 set daha!</i>` : "";
    return `<button class="am-stop ${st}" data-akstop="${a.id}" style="left:${x}%;top:${y}%" aria-label="${esc(a.title)}"><span>${st === "ok" ? "✓" : st === "lk" || st === "date" ? "🔒" : lab}</span><em>${lab}</em>${tag}</button>`;
  }).join("");
  const gift = gifts && L.length <= COINS.length - GIFTS.length ? GIFTS.map((i) => `<button class="am-gift" data-akgift style="left:${COINS[i][0]}%;top:${COINS[i][1]}%">🎁</button>`).join("") : "";
  // side: [{id, icon, label, st: "ok"|"cur", note}] → yan görev rozetleri
  const sideHtml = side.slice(0, SIDE.length).map((q, i) => `<button class="am-side ${q.st}" data-akside="${q.id}" style="left:${SIDE[i][0]}%;top:${SIDE[i][1]}%"><span>${q.st === "ok" ? "✅" : q.icon}</span><em>${esc(q.label)}</em>${q.note ? `<i>${esc(q.note)}</i>` : ""}</button>`).join("");
  return `<div class="akmap"><img src="${IMG}" alt="" loading="lazy"><div class="am-title">🗺️ Akademi Yolu</div>${sideHtml}
    ${gift}${stops}<div class="am-final" style="right:3%;top:3.6%">${finalText}</div>
    ${Array.from({ length: L.length + 1 }, (_, k) => crowd(k)).join("")}</div>`;
}

// Taktik kartı: başlıktan emoji + ad, açıklamadan taktik özeti
export function tacticCard(a, i, on) {
  const em = (a.title.match(/(\p{Extended_Pictographic}[\u{FE0F}\u{200D}\p{Extended_Pictographic}]*)\s*$/u) || [])[1] || "💡";
  const name = a.title.replace(/^Taktik\s*\d+\s*·\s*/i, "").replace(/\s*(\p{Extended_Pictographic}[\u{FE0F}\u{200D}\p{Extended_Pictographic}]*)\s*$/u, "");
  const tip = (a.description || "").split(" · Geçmek")[0];
  return { em, name, tip, html: `<button class="tcard ${on ? "on" : ""}" data-tcard="${i}"><span class="tc-n">#${i}</span><span class="tc-e">${on ? em : "❔"}</span><b>${on ? esc(name) : "Kilitli kart"}</b><small>${on ? "Dokun, oku" : `Taktik ${i}'i geç`}</small></button>` };
}

export const sideIcon = (t) => (t.match(/(\p{Extended_Pictographic}[\u{FE0F}\u{200D}\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]*|[\u{1F1E6}-\u{1F1FF}]{2})\s*$/u) || [])[1] || "🎯";
