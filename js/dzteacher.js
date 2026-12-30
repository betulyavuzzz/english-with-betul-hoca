// 🎨 Öğretmen paneli: Karakter Atölyesi takibi
import { esc, modal, toast } from "./ui.js?v=97";
import { charSVG, describe } from "./dressup.js?v=97";
import { PACKS, WORDS, W } from "./unit3.js?v=97";
const MODES = [["learn", "📚", "Öğren", 5], ["touch", "👆", "Dokun", 8], ["dress", "🎯", "Giydir", 5], ["who", "🔍", "Kim bu?", 6], ["routine", "⏰", "Rutin", 6], ["build", "✍️", "Cümle", 8]];
const lv = (p, en) => p?.dzW?.[en]?.[0];
const known = (p, pack) => WORDS.filter((w) => (!pack || w.pack === pack) && (lv(p, w.en) || 0) >= 2);
const started = (p) => WORDS.filter((w) => lv(p, w.en) === 1 || lv(p, w.en) === 3 || lv(p, w.en) === 2);
const weak = (p) => WORDS.filter((w) => lv(p, w.en) === 0);
const best = (p, m) => p?.best?.[`atolye_${m}`];
const used = (p) => !!p && (Object.keys(p.dzW || {}).length > 0 || (p.dz || 0) > 0 || (p.chars || []).length > 0 || MODES.some(([m]) => best(p, m) != null));
const lastDay = (p) => { const a = [...Object.keys(p.dzLog || {}), ...Object.keys(p.dzDays || {}), ...Object.values(p.dzW || {}).map((x) => new Date((x[1] || 0) * 864e5).toISOString().slice(0, 10))].sort(); return a[a.length - 1] || ""; };
const dTR = (k) => (k ? new Date(k + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) : "–");
const bar = (a, n) => `<div class="dz-pb"><i style="width:${n ? (a / n) * 100 : 0}%"></i></div>`;

let sort = "w";
export function dzView(m, { studs, practices, secSelect, bindSec, avatar, redraw, grade }) {
  const R = studs.map((st) => { const p = practices.find((x) => x.uid === st.uid); return { st, p, on: used(p), k: known(p).length, s: started(p).length, w: weak(p) }; });
  const A = R.filter((r) => r.on), off = R.filter((r) => !r.on), T = WORDS.length;
  const by = { w: (a, b) => b.k - a.k || b.s - a.s, last: (a, b) => lastDay(b.p).localeCompare(lastDay(a.p)), no: (a, b) => Number(a.st.no) - Number(b.st.no) };
  A.sort(by[sort]);
  const miss = {}; A.forEach((r) => r.w.forEach((w) => (miss[w.en] = (miss[w.en] || 0) + 1))); const top = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const avg = A.length ? Math.round(A.reduce((x, r) => x + r.s, 0) / A.length) : 0, chars = A.reduce((x, r) => x + (r.p.chars || []).length, 0);
  m.innerHTML = `<div class="row between"><h2>🎨 Karakter Atölyesi</h2><div class="row">${secSelect()}<select id="dzSort" style="width:auto" aria-label="Sıralama">${[["w", "Kelimeye göre"], ["last", "Son girişe göre"], ["no", "Numaraya göre"]].map(([v, t]) => `<option value="${v}" ${v === sort ? "selected" : ""}>${t}</option>`).join("")}</select></div></div>
    <div class="dzt-k"><div class="card"><b>${A.length}/${R.length}</b><span>öğrenci girdi</span></div><div class="card"><b>${chars}</b><span>kayıtlı karakter</span></div><div class="card"><b>${avg}</b><span>kişi başı doğru bilinen kelime (${T} kelimeden)</span></div></div>
    ${top.length ? `<div class="card"><h3>🔁 Sınıfın en çok zorlandığı kelimeler</h3><p class="small muted" style="margin-top:-6px">Son denemede yanlış yapılan kelimeler. Derste bunların üstünden geçebilirsiniz.</p><div class="dz-miss">${top.map(([w, n]) => `<button type="button" disabled><b>${esc(w)}</b> <span>${esc(W[w].tr)} · ${n} öğrenci</span></button>`).join("")}</div></div>` : ""}
    ${A.length ? `<div class="card"><h3>👥 Öğrenciler</h3><p class="small muted" style="margin-top:-6px">Satıra tıklayınca karakterleri ve kelimeleri açılır. Oyun sütunlarında en iyi sonuç yazar.</p>
      <div class="tbl-wrap"><table class="tbl dzt"><tr><th>Öğrenci</th><th>Karakterleri</th><th>Kelime</th>${MODES.map(([, e, t]) => `<th class="c">${e}<br><span class="small">${t}</span></th>`).join("")}<th class="c">Son giriş</th></tr>
      ${A.map((r) => `<tr data-dz="${r.st.uid}" tabindex="0"><td><div class="row" style="flex-wrap:nowrap;gap:8px">${avatar(r.st)}<span><b>${esc(r.st.name)}</b><br><span class="small muted">${esc(r.st.section)} · ${esc(r.st.no)}</span></span></div></td>
        <td><div class="dzt-c">${(r.p.chars || []).slice(0, 3).map((c) => charSVG(c, 46)).join("") || `<span class="small muted">kaydetmedi</span>`}</div></td>
        <td style="min-width:120px"><b>${r.k}</b> öğrendi<br><span class="small muted">${r.s} doğru · ${r.w.length} zorlandı</span>${bar(r.k, T)}</td>
        ${MODES.map(([md, , , n]) => { const b = best(r.p, md), pl = r.p.dzM?.[md]; return `<td class="c">${b == null ? `<span class="muted">–</span>` : `<b style="color:${b / n >= 0.6 ? "#1f9d63" : "#d9534f"}">${b}/${n}</b>${pl ? `<br><span class="small muted">${pl} kez</span>` : ""}`}</td>`; }).join("")}
        <td class="c">${dTR(lastDay(r.p))}</td></tr>`).join("")}</table></div>
      <p class="small muted">“Öğrendi” = kelimeyi en az iki ayrı turda doğru bildi. “Doğru” = en az bir kez doğru bildi.</p></div>` : `<div class="card empty"><div class="big">🎨</div><p>Bu şubede atölyeye giren öğrenci henüz yok.</p></div>`}
    ${off.length ? `<div class="card"><div class="row between"><h3>💤 Henüz girmeyenler (${off.length})</h3><button class="btn ghost sm" id="dzCopy">📋 Listeyi kopyala</button></div><p>${off.map((r) => `<span class="badge" style="margin:3px">${esc(r.st.no)} ${esc(r.st.name)}</span>`).join("")}</p></div>` : ""}`;
  bindSec(redraw);
  m.querySelector("#dzSort").onchange = (e) => { sort = e.target.value; redraw(); };
  const cp = m.querySelector("#dzCopy"); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText("Karakter Atölyesi'ne henüz girmeyenler:\n" + off.map((r) => `${r.st.no} ${r.st.name}`).join("\n")); toast("Kopyalandı", "ok"); } catch { toast("Kopyalanamadı", "bad"); } };
  m.querySelectorAll("[data-dz]").forEach((tr) => { const go = () => detail(A.find((r) => r.st.uid === tr.dataset.dz)); tr.onclick = go; tr.onkeydown = (e) => { if (e.key === "Enter") go(); }; });
}
function detail(r) {
  const { st, p } = r, ch = p.chars || [], lst = (ws) => ws.map((w) => `<span class="badge" style="margin:3px">${esc(w.en)} <span class="muted">= ${esc(w.tr)}</span></span>`).join("");
  modal(`<h2>🎨 ${esc(st.name)}</h2>
    ${ch.length ? `<div class="dzt-d">${ch.map((c) => `<div>${charSVG(c, 120)}<b>${esc(c.role || "")} ${esc(c.name || "")}</b><p class="small">${esc(describe(c))}</p></div>`).join("")}</div>` : `<p class="muted">Henüz karakter kaydetmemiş.</p>`}
    <h3>📚 Kelimeler</h3>${Object.entries(PACKS).map(([k, x]) => { const n = x.w.length, a = known(p, k).length, s = started(p).filter((w) => w.pack === k).length; return `<div style="margin:8px 0"><div class="row between small"><b>${x.e} ${x.t}</b><span>${a}/${n} öğrendi · ${s} doğru</span></div>${bar(a, n)}</div>`; }).join("")}
    ${r.w.length ? `<h3>🔁 Zorlandığı kelimeler</h3><p>${lst(r.w)}</p>` : ""}
    ${known(p).length ? `<h3>🎓 Öğrendikleri</h3><p>${lst(known(p))}</p>` : ""}`);
}
