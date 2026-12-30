// 📝 Gerçek deneme · öğretmen: işaretlenenler, soru analizi, gerçek sonuçla karşılaştırma
import { esc, toast, modal } from "./ui.js?v=99";
import { EXAM, QS, BLANK, UNSURE, grade as score, label, KEY, netOf, fmtNet } from "./realexam.js?v=99";
// 2. deneme İngilizce sınıf net ortalaması (sonuç PDF'inden). Diğer şubeleri öğretmen yazar → settings.realPrev
const PREV = { "İ": 2.99 };
const prevOf = (settings, sec) => settings.realPrev?.[EXAM.id]?.[sec] ?? PREV[sec] ?? null;
// gerçek sonuç yazıldıysa o, yoksa öğrencinin işaretledikleri
const netRow = (r, of) => (of?.d != null && of?.y != null ? netOf(of.d, of.y) : r ? ((g) => netOf(g.d, g.y))(score(r.a, KEY)) : null);
// öğrencinin 2. denemedeki neti (öğrenci kaydında: realPv) · site dosyalarında öğrenci neti tutulmaz
const pvOf = (s) => (s.realPv?.d != null ? netOf(s.realPv.d, s.realPv.y || 0) : null);
const r2 = (x) => Math.round(x * 100) / 100;
const difHtml = (f, big) => (f == null ? "–" : `<b style="${big ? "font-size:1.2rem;" : ""}color:${f > 0 ? "#1f9d63" : f < 0 ? "#d64545" : "inherit"}">${f > 0 ? "▲ +" : f < 0 ? "▼ " : ""}${fmtNet(f)}</b>`);
let sortBy = "no";
// "123 Ad Soyad 6 3" satırları: okul no, ad, doğru, yanlış · hem numara hem ilk ad tutmalı
const key = (t) => String(t || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[^a-z ]/g, "").trim().split(/\s+/)[0] || "";
export function parsePrev(text, studs) {
  const ok = [], bad = [];
  text.split(/\n/).map((l) => l.trim()).filter(Boolean).forEach((l) => {
    const m = l.match(/^(\d+)\s+(.+?)\s+(\d+)\s+(\d+)$/); if (!m) return bad.push([l, "satır anlaşılmadı"]);
    const d = Number(m[3]), y = Number(m[4]); if (d + y > EXAM.n) return bad.push([l, "doğru + yanlış 10'u geçiyor"]);
    const s = studs.find((x) => String(x.no) === m[1] && key(x.name) === key(m[2])); if (!s) return bad.push([l, "sitede bu numara ve adla öğrenci yok"]);
    ok.push({ s, d, y });
  });
  return { ok, bad };
}
// en doğru karşılaştırma: aynı çocukların eski ve yeni ortalaması
function fair(rows) {
  const B = rows.map((x) => [netRow(x.r, x.of), pvOf(x.s)]).filter(([a, b]) => a != null && b != null); if (!B.length) return "";
  const a = B.reduce((t, x) => t + x[0], 0) / B.length, b = B.reduce((t, x) => t + x[1], 0) / B.length, up = B.filter((x) => r2(x[0] - x[1]) > 0).length, dn = B.filter((x) => r2(x[0] - x[1]) < 0).length;
  return `<div class="remind" style="display:block;margin:10px 0 0;font-size:.95rem">🎯 <b>Aynı çocuklarla karşılaştırma (${B.length} kişi):</b> önceki denemede <b>${fmtNet(b)}</b>, şimdi <b>${fmtNet(a)}</b> → ${difHtml(r2(a - b))}<br><span class="small">Yükselen <b>${up}</b> · düşen <b>${dn}</b> · aynı kalan <b>${B.length - up - dn}</b></span></div>`;
}
function netSummary(rows, settings) {
  const S = [...new Set(rows.map((x) => x.s.section))].sort((a, b) => a.localeCompare(b, "tr"));
  return `<div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><tr><th>Sınıf</th><th class="c">Bu deneme ort. net</th><th class="c">Önceki deneme ort. net</th><th class="c">Fark</th><th class="c">Giren</th></tr>${S.map((sec) => { const R = rows.filter((x) => x.s.section === sec), N = R.map((x) => netRow(x.r, x.of)).filter((v) => v != null), a = N.length ? N.reduce((t, v) => t + v, 0) / N.length : null, p = prevOf(settings, sec), f = a != null && p != null ? Math.round(a * 100) / 100 - p : null;
    return `<tr><td><b>${EXAM.grade}-${esc(sec)}</b></td><td class="c"><b style="font-size:1.5rem">${a == null ? "–" : fmtNet(a)}</b></td><td class="c"><input type="text" inputmode="decimal" data-prev="${esc(sec)}" value="${p == null ? "" : fmtNet(p)}" placeholder="yaz" aria-label="${esc(sec)} şubesi önceki deneme net ortalaması" style="width:76px;padding:6px;text-align:center"></td><td class="c">${difHtml(f == null ? null : r2(f), true)}</td><td class="c">${N.length}/${R.length}</td></tr>`; }).join("")}</table></div>${fair(rows)}
    <p class="small muted" style="margin:6px 0 0">Net: 3 yanlış 1 doğruyu götürür. Ortalama yalnız cevaplarını girenlerle hesaplanır, herkes girmeden fark kesin değildir. Gerçek sonucu yazılan öğrencide o kullanılır.</p>`;
}
function sorted(rows) {
  if (sortBy === "no") return rows; const v = (x) => { const n = netRow(x.r, x.of), p = pvOf(x.s); return sortBy === "net" ? n : n != null && p != null ? (sortBy === "up" ? n - p : p - n) : null; };
  return [...rows].sort((a, b) => (v(b) ?? -99) - (v(a) ?? -99));
}
export function realCard({ studs, practices, settings, lastD }) {
  const P = (u) => { const r = practices.find((p) => p.uid === u)?.realEx; return r?.id === EXAM.id ? r : null; };
  const rows = studs.map((s) => ({ s, r: P(s.uid), of: s.realOf?.id === EXAM.id ? s.realOf : null })), done = rows.filter((x) => x.r), miss = rows.filter((x) => !x.r), col = (p) => (p >= 80 ? "#1f9d63" : p >= 60 ? "#f6a04d" : "#d64545");
  const avg = done.length ? Math.round(done.reduce((t, x) => t + score(x.r.a, KEY).d, 0) / done.length * 10) / 10 : null;
  const an = QS.map((q, i) => { const v = done.map((x) => x.r.a[i]).filter((k) => k !== UNSURE), c = v.filter((k) => k === KEY[i]).length, w = {}; v.filter((k) => k !== KEY[i] && k !== BLANK).forEach((k) => (w[k] = (w[k] || 0) + 1)); const t = Object.entries(w).sort((a, b) => b[1] - a[1])[0]; return { i, p: v.length ? Math.round(100 * c / v.length) : null, t }; });
  return `<div class="card" style="margin-top:12px" id="rxCard"><div class="row between" style="gap:10px;flex-wrap:wrap"><h3 style="margin:0">📝 Gerçek deneme <span class="small muted">${esc(EXAM.title)}</span></h3><span class="badge ok">${done.length}/${rows.length} işaretledi</span></div>
    <p class="small muted" style="margin:4px 0 10px">Öğrenci sınavda ne işaretlediğini seçiyor, puanı sistem hesaplıyor. 10 soruyu bitirip kaydedince cevapları kilitlenir, sonucunu ve doğruları o zaman görür. Cevap anahtarı (A kitapçığı sırası): <b>${KEY.map((k, i) => `${i + 1}${"ABCD"[k]}`).join(" · ")}</b></p>
    <div class="row" style="gap:8px;flex-wrap:wrap">${miss.length ? `<button class="btn ghost sm" id="rxCp">📋 İşaretlemeyenleri kopyala (${miss.length})</button>` : ""}<button class="btn ghost sm" id="rxPv">📥 Önceki netleri ekle${studs.some((s) => s.realPv) ? ` (${studs.filter((s) => s.realPv).length} kayıtlı)` : ""}</button></div>${netSummary(rows, settings)}
    ${done.length ? `<h4 style="margin:16px 0 6px">Soru analizi ${avg != null ? `<span class="small muted">· sınıf ortalaması ${avg}/${EXAM.n} doğru</span>` : ""}</h4>${an.map((q) => `<div class="ak-tag" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(70px,22%) 46px;gap:10px;align-items:center;margin:6px 0"><span class="small"><b>${q.i + 1}.</b> ${QS[q.i][0]} ${QS[q.i][1]}</span><div class="ak-bar"><i style="width:${q.p || 0}%;background:${col(q.p)}"></i></div><b>${q.p == null ? "–" : "%" + q.p}</b></div>${q.t && q.p < 80 ? `<p class="small muted" style="margin:0 0 6px">En çok düşülen yanlış: ${esc(label(q.i, Number(q.t[0])))} ×${q.t[1]}</p>` : ""}`).join("")}` : ""}
    <h4 style="margin:16px 0 6px">Öğrenciler <span class="small muted">· gerçek sonuç gelince doğru ve yanlış sayısını yazın, fark varsa kırmızı görünür</span></h4>
    <label class="small" style="display:inline-flex;align-items:center;gap:8px;margin:0 0 8px">Sırala <select id="rxSort" style="width:auto">${[["no", "Okul numarası"], ["net", "En yüksek net"], ["up", "En çok yükselen"], ["dn", "En çok düşen"]].map(([v, t]) => `<option value="${v}" ${v === sortBy ? "selected" : ""}>${t}</option>`).join("")}</select></label>
    <div class="tbl-wrap"><table class="tbl"><tr><th>No</th><th>Ad Soyad</th><th class="c">Net</th><th class="c">Önceki net</th><th class="c">Fark</th><th class="c">Söylediği D/Y/B</th><th class="c">Son mini deneme D</th><th class="c">Gerçek D</th><th class="c">Gerçek Y</th>${QS.map((_, i) => `<th class="c">${i + 1}</th>`).join("")}</tr>
    ${sorted(rows).map(({ s, r, of }) => { const nw = netRow(r, of), pv = pvOf(s), g = r && score(r.a, KEY), bad = g && of && of.d != null && (Math.abs(of.d - g.d) > g.u || (of.y != null && Math.abs(of.y - g.y) > g.u)); return `<tr><td>${esc(s.no)}</td><td style="white-space:nowrap">${esc(s.name)}${r?.ch ? ` <span class="badge" title="Kaydettikten sonra değiştirdi. İlk hali: ${esc(r.first.map((v, i) => `${i + 1}. ${label(i, v)}`).join(" · "))}">✏️ ${r.ch}</span>` : ""}</td><td class="c"><b>${nw == null ? "–" : fmtNet(nw)}</b></td><td class="c">${pv == null ? "–" : fmtNet(pv)}</td><td class="c" style="white-space:nowrap">${difHtml(nw != null && pv != null ? r2(nw - pv) : null)}</td><td class="c"><b style="${bad ? "color:#d64545" : ""}">${g ? `${g.d}/${g.y}/${g.b}${g.u ? ` (${g.u} 🤔)` : ""}${bad ? " ⚠️" : ""}` : "–"}</b></td><td class="c">${lastD(s.uid) ?? "–"}</td>${["d", "y"].map((k) => `<td class="c"><input type="number" inputmode="numeric" min="0" max="${EXAM.n}" data-of="${s.uid}|${k}" value="${of?.[k] ?? ""}" aria-label="${esc(s.name)} gerçek ${k === "d" ? "doğru" : "yanlış"}" style="width:58px;padding:6px;text-align:center"></td>`).join("")}${QS.map((_, i) => { const v = r?.a[i]; return `<td class="c" ${r ? `title="${esc(label(i, v))}"` : ""}>${!r ? "·" : v === KEY[i] ? "✅" : v === BLANK ? "⬜" : v === UNSURE ? "🤔" : "❌"}</td>`; }).join("")}</tr>`; }).join("")}</table></div></div>`;
}
export function bindReal({ studs, practices, settings, api, redraw, err }) {
  const $ = (s) => document.querySelector(s);
  const cp = $("#rxCp"); if (cp) cp.onclick = () => { navigator.clipboard?.writeText("📝 Denemede ne işaretlediğini siteye henüz girmeyenler:\n" + studs.filter((s) => practices.find((p) => p.uid === s.uid)?.realEx?.id !== EXAM.id).map((s) => `• ${s.no} ${s.name}`).join("\n")); toast("Kopyalandı", "ok"); };
  $("#rxSort").onchange = (e) => { sortBy = e.target.value; redraw(); };
  $("#rxPv").onclick = () => {
    const { el, close } = modal(`<h3>📥 Önceki deneme netleri</h3><p class="small muted">Her satır: okul no, ad, doğru, yanlış. Örnek: <b>123 Ad Soyad 6 3</b>. Listeyi yapıştırın, önce kontrol edilir.</p><textarea id="pvT" rows="9" style="width:100%" placeholder="123 Ad Soyad 6 3"></textarea><div id="pvR" class="small" style="margin:8px 0"></div><button class="btn gold" id="pvS" disabled>Kaydet</button>`);
    const q = (s) => el.querySelector(s); let P = null;
    q("#pvT").oninput = () => { P = parsePrev(q("#pvT").value, studs); q("#pvR").innerHTML = `✅ <b>${P.ok.length}</b> öğrenci bulundu${P.bad.length ? `<br>⚠️ Eklenmeyecek: ${P.bad.map(([l, w]) => `${esc(l)} (${w})`).join("<br>")}` : ""}`; q("#pvS").disabled = !P.ok.length; q("#pvS").textContent = P.ok.length ? `${P.ok.length} öğrenciyi kaydet` : "Kaydet"; };
    q("#pvS").onclick = async () => { q("#pvS").disabled = true; let n = 0; try { for (const { s, d, y } of P.ok) { const v = { id: "gd2", d, y }; await api.updateStudent(s.uid, { realPv: v }); s.realPv = v; q("#pvS").textContent = `Kaydediliyor… ${++n}/${P.ok.length}`; } toast(`${n} öğrencinin önceki neti eklendi`, "ok"); close(); redraw(); } catch (e) { toast(`${n} öğrenci kaydedildi, sonra hata: ${err(e)}`, "bad"); q("#pvS").disabled = false; q("#pvS").textContent = "Tekrar dene"; } };
  };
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
