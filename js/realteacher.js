// 📝 Gerçek deneme · öğretmen: işaretlenenler, soru analizi, gerçek sonuçla karşılaştırma
import { esc, toast } from "./ui.js?v=97";
import { EXAM, QS, BLANK, UNSURE, grade as score, label, KEY, netOf, fmtNet } from "./realexam.js?v=97";
// 2. deneme İngilizce sınıf net ortalaması (sonuç PDF'inden). Diğer şubeleri öğretmen yazar → settings.realPrev
const PREV = { "İ": 2.99 };
const prevOf = (settings, sec) => settings.realPrev?.[EXAM.id]?.[sec] ?? PREV[sec] ?? null;
// gerçek sonuç yazıldıysa o, yoksa öğrencinin işaretledikleri
const netRow = (r, of) => (of?.d != null && of?.y != null ? netOf(of.d, of.y) : r ? ((g) => netOf(g.d, g.y))(score(r.a, KEY)) : null);
function netSummary(rows, settings) {
  const S = [...new Set(rows.map((x) => x.s.section))].sort((a, b) => a.localeCompare(b, "tr"));
  return `<div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><tr><th>Sınıf</th><th class="c">Bu deneme ort. net</th><th class="c">Önceki deneme ort. net</th><th class="c">Fark</th><th class="c">Giren</th></tr>${S.map((sec) => { const R = rows.filter((x) => x.s.section === sec), N = R.map((x) => netRow(x.r, x.of)).filter((v) => v != null), a = N.length ? N.reduce((t, v) => t + v, 0) / N.length : null, p = prevOf(settings, sec), f = a != null && p != null ? Math.round(a * 100) / 100 - p : null;
    return `<tr><td><b>${EXAM.grade}-${esc(sec)}</b></td><td class="c"><b style="font-size:1.5rem">${a == null ? "–" : fmtNet(a)}</b></td><td class="c"><input type="text" inputmode="decimal" data-prev="${esc(sec)}" value="${p == null ? "" : fmtNet(p)}" placeholder="yaz" aria-label="${esc(sec)} şubesi önceki deneme net ortalaması" style="width:76px;padding:6px;text-align:center"></td><td class="c"><b style="font-size:1.2rem;color:${f == null ? "inherit" : f >= 0 ? "#1f9d63" : "#d64545"}">${f == null ? "–" : `${f > 0 ? "▲ +" : f < 0 ? "▼ " : ""}${fmtNet(f)}`}</b></td><td class="c">${N.length}/${R.length}</td></tr>`; }).join("")}</table></div>
    <p class="small muted" style="margin:6px 0 0">Net: 3 yanlış 1 doğruyu götürür. Ortalama yalnız cevaplarını girenlerle hesaplanır, herkes girmeden fark kesin değildir. Gerçek sonucu yazılan öğrencide o kullanılır.</p>`;
}
export function realCard({ studs, practices, settings, lastD }) {
  const P = (u) => { const r = practices.find((p) => p.uid === u)?.realEx; return r?.id === EXAM.id ? r : null; };
  const rows = studs.map((s) => ({ s, r: P(s.uid), of: s.realOf?.id === EXAM.id ? s.realOf : null })), done = rows.filter((x) => x.r), miss = rows.filter((x) => !x.r), col = (p) => (p >= 80 ? "#1f9d63" : p >= 60 ? "#f6a04d" : "#d64545");
  const avg = done.length ? Math.round(done.reduce((t, x) => t + score(x.r.a, KEY).d, 0) / done.length * 10) / 10 : null;
  const an = QS.map((q, i) => { const v = done.map((x) => x.r.a[i]).filter((k) => k !== UNSURE), c = v.filter((k) => k === KEY[i]).length, w = {}; v.filter((k) => k !== KEY[i] && k !== BLANK).forEach((k) => (w[k] = (w[k] || 0) + 1)); const t = Object.entries(w).sort((a, b) => b[1] - a[1])[0]; return { i, p: v.length ? Math.round(100 * c / v.length) : null, t }; });
  return `<div class="card" style="margin-top:12px" id="rxCard"><div class="row between" style="gap:10px;flex-wrap:wrap"><h3 style="margin:0">📝 Gerçek deneme <span class="small muted">${esc(EXAM.title)}</span></h3><span class="badge ok">${done.length}/${rows.length} işaretledi</span></div>
    <p class="small muted" style="margin:4px 0 10px">Öğrenci sınavda ne işaretlediğini seçiyor, puanı sistem hesaplıyor. 10 soruyu bitirip kaydedince cevapları kilitlenir, sonucunu ve doğruları o zaman görür. Cevap anahtarı (A kitapçığı sırası): <b>${KEY.map((k, i) => `${i + 1}${"ABCD"[k]}`).join(" · ")}</b></p>
    <div class="row" style="gap:8px;flex-wrap:wrap">${miss.length ? `<button class="btn ghost sm" id="rxCp">📋 İşaretlemeyenleri kopyala (${miss.length})</button>` : ""}</div>${netSummary(rows, settings)}
    ${done.length ? `<h4 style="margin:16px 0 6px">Soru analizi ${avg != null ? `<span class="small muted">· sınıf ortalaması ${avg}/${EXAM.n} doğru</span>` : ""}</h4>${an.map((q) => `<div class="ak-tag" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(70px,22%) 46px;gap:10px;align-items:center;margin:6px 0"><span class="small"><b>${q.i + 1}.</b> ${QS[q.i][0]} ${QS[q.i][1]}</span><div class="ak-bar"><i style="width:${q.p || 0}%;background:${col(q.p)}"></i></div><b>${q.p == null ? "–" : "%" + q.p}</b></div>${q.t && q.p < 80 ? `<p class="small muted" style="margin:0 0 6px">En çok düşülen yanlış: ${esc(label(q.i, Number(q.t[0])))} ×${q.t[1]}</p>` : ""}`).join("")}` : ""}
    <h4 style="margin:16px 0 6px">Öğrenciler <span class="small muted">· gerçek sonuç gelince doğru ve yanlış sayısını yazın, fark varsa kırmızı görünür</span></h4>
    <div class="tbl-wrap"><table class="tbl"><tr><th>No</th><th>Ad Soyad</th><th class="c">Net</th><th class="c">Söylediği D/Y/B</th><th class="c">Son mini deneme D</th><th class="c">Gerçek D</th><th class="c">Gerçek Y</th>${QS.map((_, i) => `<th class="c">${i + 1}</th>`).join("")}</tr>
    ${rows.map(({ s, r, of }) => { const g = r && score(r.a, KEY), bad = g && of && of.d != null && (Math.abs(of.d - g.d) > g.u || (of.y != null && Math.abs(of.y - g.y) > g.u)); return `<tr><td>${esc(s.no)}</td><td style="white-space:nowrap">${esc(s.name)}${r?.ch ? ` <span class="badge" title="Kaydettikten sonra değiştirdi. İlk hali: ${esc(r.first.map((v, i) => `${i + 1}. ${label(i, v)}`).join(" · "))}">✏️ ${r.ch}</span>` : ""}</td><td class="c"><b>${netRow(r, of) == null ? "–" : fmtNet(netRow(r, of))}</b></td><td class="c"><b style="${bad ? "color:#d64545" : ""}">${g ? `${g.d}/${g.y}/${g.b}${g.u ? ` (${g.u} 🤔)` : ""}${bad ? " ⚠️" : ""}` : "–"}</b></td><td class="c">${lastD(s.uid) ?? "–"}</td>${["d", "y"].map((k) => `<td class="c"><input type="number" inputmode="numeric" min="0" max="${EXAM.n}" data-of="${s.uid}|${k}" value="${of?.[k] ?? ""}" aria-label="${esc(s.name)} gerçek ${k === "d" ? "doğru" : "yanlış"}" style="width:58px;padding:6px;text-align:center"></td>`).join("")}${QS.map((_, i) => { const v = r?.a[i]; return `<td class="c" ${r ? `title="${esc(label(i, v))}"` : ""}>${!r ? "·" : v === KEY[i] ? "✅" : v === BLANK ? "⬜" : v === UNSURE ? "🤔" : "❌"}</td>`; }).join("")}</tr>`; }).join("")}</table></div></div>`;
}
export function bindReal({ studs, practices, settings, api, redraw, err }) {
  const $ = (s) => document.querySelector(s);
  const cp = $("#rxCp"); if (cp) cp.onclick = () => { navigator.clipboard?.writeText("📝 Denemede ne işaretlediğini siteye henüz girmeyenler:\n" + studs.filter((s) => practices.find((p) => p.uid === s.uid)?.realEx?.id !== EXAM.id).map((s) => `• ${s.no} ${s.name}`).join("\n")); toast("Kopyalandı", "ok"); };
  document.querySelectorAll("[data-prev]").forEach((i) => i.onchange = async () => {
    const t = i.value.trim().replace(",", "."), v = t === "" ? null : Number(t); if (v != null && !(v >= 0 && v <= EXAM.n)) { toast("0 ile 10 arasında bir net yazın", "bad"); return redraw(); }
    const old = settings.realPrev; settings.realPrev = { ...(old || {}), [EXAM.id]: { ...(old?.[EXAM.id] || {}), [i.dataset.prev]: v } };
    try { await api.saveSettings(settings); toast("Kaydedildi", "ok"); } catch (e) { settings.realPrev = old; toast(err(e), "bad"); } redraw();
  });
  document.querySelectorAll("[data-of]").forEach((i) => i.onchange = async () => {
    const [u, k] = i.dataset.of.split("|"), s = studs.find((x) => x.uid === u), old = s.realOf, v = i.value === "" ? null : Math.max(0, Math.min(EXAM.n, Number(i.value)));
    const nx = { id: EXAM.id, d: old?.id === EXAM.id ? old.d ?? null : null, y: old?.id === EXAM.id ? old.y ?? null : null, [k]: v };
    if ((nx.d || 0) + (nx.y || 0) > EXAM.n) { toast(`Doğru ve yanlış toplamı ${EXAM.n}'u geçemez`, "bad"); i.value = old?.[k] ?? ""; return; }
    s.realOf = nx; try { await api.updateStudent(u, { realOf: nx }); toast("Kaydedildi", "ok"); if (nx.d != null && nx.y != null) redraw(); } catch (e) { s.realOf = old; i.value = old?.[k] ?? ""; toast(err(e), "bad"); }
  });
}
