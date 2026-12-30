import { api, isDemo, friendlyError, studentKey as keyFn } from "./api.js?v=97";
import { SITE } from "./config.js?v=97";
import { ITEM_TYPES, SKILLS, COMMENT_TEMPLATES } from "./defaults.js?v=97";
import { SEED_ASSIGNMENTS } from "./seed.js?v=97";
import { $, $$, esc, toast, fmtDate, pctClass, modal, download } from "./ui.js?v=97";
import { realCard, bindReal } from "./realteacher.js?v=97";
import { EXAM } from "./realexam.js?v=97";
import { play, computeResult, itemSummary, answerText, correctText, itemPoints, autoWritePoints, TAGS, fmtAway } from "./player.js?v=97";
import { avatarHtml, defaultAvatar, POINT_REASONS, computeXP, weeklyXP, weekStart, weeklyEntry, podiumHtml, GAME_DAILY_XP_LIMIT } from "./game.js?v=97";
import { SEED_WORDSETS } from "./seed.js?v=97";
import { reportHtml, TERMS, currentTerm } from "./report.js?v=97";
import { computeBadges, computeStats } from "./badges.js?v=97";
import { goldInfo, streakInfo, petInfo, albumSet, petPublic, wordsThisWeek, wordKey } from "./fun.js?v=97";
import { petSVG } from "./petart.js?v=97";
import { mergeSeriesDupes } from "./dupes.js?v=97";
import { dzView } from "./dzteacher.js?v=97";
import { akMapHtml, stepLabel, sideIcon } from "./akmap.js?v=97";
import { personalLetter, LETTER_WEEK, LETTER_TITLE } from "./letters.js?v=97";
import { AV_BASES, AV_BGS, AV_ACCS, AV_SIDES, AV_FRAMES, LOCKED_BASES, LOCKED_BGS, isUnlocked, reqLong, reqShort, SHOP } from "./game.js?v=97";

const app = $("#app");
let settings, grade, view = "home";
let students = [], assignments = [], submissions = [], feedback = [], profiles = {}, points = [], wordsets = [], practices = [];
let secFilter = "";
let me = { admin: true, sections: [] };   // giriş yapan öğretmen
let teachers = [];
let profFull = {};
let pool = [];   // başka öğretmenlerin / diğer şubelerin ödevleri (havuz)

if (isDemo) $("#demoBand").classList.remove("hidden");
$("#logout").onclick = () => api.logout();

settings = await api.getSettings();
grade = settings.activeGrades[0] || 5;
if (location.hash === "#sinif") view = "cls";

api.onAuth(async (s) => {
  if (s.role === "teacher") {
    me = s.teacher || { admin: true, sections: [] }; me.email = s.email; if (location.hash !== "#sinif") view = location.hash === "#takip" ? "trk" : "home";
    if (!me.admin) { const gs = myGrades(); if (gs.length && !gs.includes(grade)) grade = gs[0]; }
    $("#logout").classList.remove("hidden"); await reload(); shell();
  }
  else if (s.role === "student") location.href = "./";
  else { $("#logout").classList.add("hidden"); login(s.notTeacher); }
});

async function reload() {
  let pr;
  [students, assignments, submissions, feedback, pr, points] = await Promise.all([
    api.listStudents(grade), api.listAssignments(grade), api.listSubmissions(grade), api.listFeedback(grade),
    api.listProfiles(grade).catch(() => []), api.listPoints(grade).catch(() => [])
  ]);
  [wordsets, practices] = await Promise.all([api.listWordsets(grade).catch(() => []), api.listPractice(grade).catch(() => [])]);
  ({ assignments, subs: submissions } = mergeSeriesDupes(assignments, submissions));
  profiles = Object.fromEntries(pr.map((p) => [p.uid, p.avatar])); profFull = Object.fromEntries(pr.map((p) => [p.uid, p]));
  if (!me.admin) {
    const al = new Set(sections());
    students = students.filter((s) => al.has(s.section));
    const uids = new Set(students.map((s) => s.uid));
    pool = assignments.filter((a) => !a.sections?.some((x) => al.has(x)));
    assignments = assignments.filter((a) => a.sections?.some((x) => al.has(x)));
    submissions = submissions.filter((x) => uids.has(x.uid)); feedback = feedback.filter((x) => uids.has(x.uid));
    points = points.filter((x) => uids.has(x.uid)); practices = practices.filter((x) => uids.has(x.uid));
  } else { teachers = await api.listTeachers().catch(() => []); pool = []; }
  publishStars().catch((e) => console.warn("Haftanın yıldızları yazılamadı", e));
  students.sort((a, b) => a.section.localeCompare(b.section, "tr") || Number(a.no) - Number(b.no));
}

// ---------------------------------------------------------------- Giriş
function login(notTeacher) {
  let signup = false;
  app.innerHTML = `<div class="wrap narrow"><div class="hero"><h1>Öğretmen <span>girişi</span></h1><p>${SITE.name}</p></div>
    <form class="card" id="tf">
      <div class="field"><label>E-posta</label><input id="em" type="email" required autocomplete="username"></div>
      <div class="field"><label>Şifre</label><input id="pw" type="password" required minlength="6" autocomplete="current-password"></div>
      <div class="err" id="terr">${notTeacher ? "Bu e-posta öğretmen olarak tanımlı değil. Yöneticiden (Betül Hoca) eklenmesini isteyin." : ""}</div>
      <button class="btn gold block lg" id="tb">Giriş yap</button>
      <p class="small center" style="margin:14px 0 0"><a href="#" id="sw">İlk kez mi giriyorsunuz? Hesap oluşturun</a></p>
      <p class="small center" style="margin:8px 0 0"><a href="#" id="fg">🔑 Şifremi unuttum</a></p>
    </form></div>`;
  $("#sw").onclick = (e) => { e.preventDefault(); signup = !signup; $("#tb").textContent = signup ? "Hesap oluştur" : "Giriş yap"; $("#sw").textContent = signup ? "Hesabım var, giriş yap" : "İlk kez mi giriyorsunuz? Hesap oluşturun"; };
  $("#fg").onclick = async (e) => {
    e.preventDefault(); const em = $("#em").value.trim();
    if (!em) { $("#terr").textContent = "Önce e-posta adresinizi yazın, sonra “Şifremi unuttum”a basın."; $("#em").focus(); return; }
    try { await api.resetPassword(em); $("#terr").innerHTML = `<span style="color:#1f9d63">✅ Şifre yenileme bağlantısı <b>${esc(em)}</b> adresine gönderildi. Gelen kutunuza (ve gereksiz/spam klasörüne) bakın.</span>`; }
    catch (err) { $("#terr").textContent = friendlyError(err); }
  };
  $("#tf").onsubmit = async (e) => {
    e.preventDefault(); $("#terr").textContent = "";
    try { signup ? await api.teacherSignup($("#em").value.trim(), $("#pw").value) : await api.teacherLogin($("#em").value.trim(), $("#pw").value); }
    catch (err) { $("#terr").textContent = err.code === "auth/email-already-in-use" ? "Bu hesap zaten var, giriş yapın." : friendlyError(err); }
  };
}

// ---------------------------------------------------------------- İskelet
const NAV = [["home", "🏠", "Genel bakış"], ["last", "🎯", "Son ödev"], ["trk", "📋", "Ödev takibi"], ["dn", "🏁", "Deneme Akademisi"], ["cls", "📱", "Sınıf modu"], ["wd", "🃏", "Kelimeler"], ["dz", "🎨", "Karakter Atölyesi"], ["hw", "📝", "Ödevler"], ["res", "📊", "Sonuçlar"], ["fb", "💬", "Geri bildirim"], ["gb", "📒", "Not defteri"], ["kr", "📄", "Karneler"], ["bd", "🏅", "Rozetler"], ["zoo", "🏞️", "Sınıf bahçesi"], ["st", "👥", "Öğrenciler"], ["set", "⚙️", "Ayarlar"]];
function shell() {
  app.innerHTML = `<div class="tlayout"><nav class="side">
      <div class="gsel"><select id="gs">${(me.admin ? [5, 6, 7, 8] : myGrades()).map((g) => `<option value="${g}" ${g === grade ? "selected" : ""}>${g}. sınıflar${settings.activeGrades.includes(g) ? "" : g === 6 ? " (özel ders)" : " (kapalı)"}</option>`).join("")}</select></div>
      ${NAV.filter(([k]) => me.admin || k !== "set").map(([k, i, t]) => `<button data-v="${k}">${i} ${t}</button>`).join("")}
    </nav><main class="main" id="main"></main></div>`;
  $("#gs").onchange = async (e) => { grade = Number(e.target.value); secFilter = ""; await reload(); draw(); };
  $$(".side [data-v]").forEach((b) => b.onclick = () => { view = b.dataset.v; draw(); });
  draw();
}
// Eski sürüm açık kaldıysa kendini yenilesin
const APP_V = (import.meta.url.match(/v=(\d+)/) || [])[1];
async function checkFresh() {
  try {
    const t = await (await fetch("ogretmen.html?_=" + Date.now(), { cache: "no-store" })).text();
    const v = (t.match(/teacher\.js\?v=(\d+)/) || [])[1];
    if (v && APP_V && v !== APP_V) location.reload();
  } catch {}
}
// ---- 👀 Sayfadan çıkma ve 💡 ipucu kayıtları (28 Aralık 2026'dan sonraki çözümlerde var)
const hintN = (s) => (s?.hints || []).reduce((n, h) => n + (h.n || 0), 0);
const awayCell = (s) => !s.focus ? `<span class="muted" title="Bu özellikten önce çözülmüş">·</span>` : s.focus.n ? `<b style="color:${s.focus.n >= 3 ? "#d64545" : "#b26a00"}">${s.focus.n} kez</b><br><span class="small muted">${fmtAway(s.focus.sec || 0)}</span>` : "✅";
const topQ = (s) => [...(s.focus?.q || [])].sort((x, y) => y.n - x.n).slice(0, 4);
const awayLine = (a, s) => !s.focus ? "" : `<div class="remind" style="display:block;margin:8px 0;font-size:.92rem"><b>👀 Sayfadan çıkma:</b> ${s.focus.n ? `son denemede <b>${s.focus.n} kez</b>, toplam <b>${fmtAway(s.focus.sec || 0)}</b>${topQ(s).length ? ` · ${topQ(s).map((q) => `${q.i + 1}. soru${q.n > 1 ? ` (${q.n} kez)` : ""}`).join(", ")}` : ""}` : "son denemede hiç çıkmadı ✅"}${s.focus.tot > s.focus.n ? ` · bütün denemelerde ${s.focus.tot} kez` : ""}<br><b>💡 İpucu:</b> ${hintN(s) ? `${hintN(s)} tane${s.hints.some((h) => h.w?.length) ? ` · baktığı kelimeler: ${esc([...new Set(s.hints.flatMap((h) => h.w || []))].join(", "))}` : ""}` : "kullanmadı"}</div>`;
function awayCard(a, done) {
  const has = done.filter((r) => r.sub.focus), L = has.filter((r) => r.sub.focus.n).sort((x, y) => y.sub.focus.n - x.sub.focus.n || y.sub.focus.sec - x.sub.focus.sec); if (!has.length) return "";
  const W = {}; has.forEach((r) => (r.sub.hints || []).forEach((h) => (h.w || []).forEach((w) => (W[w] = (W[w] || 0) + 1)))); const top = Object.entries(W).sort((x, y) => y[1] - x[1]).slice(0, 10);
  return `<div class="card"><h3>👀 Sayfadan çıkanlar <span class="small muted">(son denemeleri · ${has.length} öğrencinin kaydı var)</span></h3>
    ${L.length ? L.map((r) => `<div style="padding:6px 0;border-top:1px solid #eee"><b>${esc(r.st.name)}</b> · <b>${r.sub.focus.n} kez</b>, ${fmtAway(r.sub.focus.sec || 0)}${topQ(r.sub).length ? ` <span class="small muted">· ${topQ(r.sub).map((q) => `${q.i + 1}. soru${q.n > 1 ? ` ×${q.n}` : ""}`).join(", ")}</span>` : ""}</div>`).join("") : `<p class="muted">Kimse sayfadan çıkmamış 🎉</p>`}
    ${top.length ? `<p class="small" style="margin:10px 0 0"><b>💡 İpucunda en çok bakılan kelimeler:</b> ${top.map(([w, n]) => `<span class="badge" style="margin:2px">${esc(w)} ×${n}</span>`).join("")}</p>` : ""}
    <p class="small muted" style="margin:8px 0 0">Telefon çalması, mesaj ya da ekranın kapanması da sayılabilir. Tek başına kopya kanıtı değildir.</p></div>`;
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkFresh(); });
setInterval(checkFresh, 10 * 60000); checkFresh();
function draw() {
  $$(".side [data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === view));
  const m = $("#main");
  try { ({ trk: vTrack, dn: vDeneme, zoo: vZoo, bd: vBadges, home: vHome, last: vLast, cls: vClass, wd: vWords, dz: vDz, kr: vReports, hw: vHw, res: vRes, fb: vFb, gb: vGb, st: vSt, set: vSet })[view](m); }
  catch (e) { console.error(e); m.innerHTML = `<div class="card"><h3>⚠️ Bu sayfa açılırken hata oldu</h3><p class="small">Bu ekranın görüntüsünü Claude'a gönderin:</p><pre style="white-space:pre-wrap;font-size:12px">${esc(view + " · " + (e?.message || e) + "\n" + (e?.stack || "").split("\n").slice(0, 4).join("\n"))}</pre></div>`; }
  window.scrollTo(0, 0);
}
const myKeys = () => (me.sections || []).map((k) => ({ g: Number(String(k).match(/^\d+/)?.[0]), s: String(k).replace(/^\d+-?/, "") }));
const myGrades = () => [...new Set(myKeys().map((x) => x.g))].sort();
const mySecs = (g = grade) => myKeys().filter((x) => x.g === g).map((x) => x.s);
const defaultSecs = () => (!me.admin || teachers.some((t) => !t.admin) ? mySecs() : []);
const sections = () => (me.admin ? settings.sections[grade] || [] : mySecs());
const secSelect = (id = "sf", allLabel = "Tüm şubeler") => `<select id="${id}" style="width:auto">${[["", allLabel], ...sections().map((s) => [s, `${grade}-${s}`])].map(([v, t]) => `<option value="${v}" ${v === secFilter ? "selected" : ""}>${t}</option>`).join("")}</select>`;
const bindSec = (cb) => { const s = $("#sf"); if (s) s.onchange = (e) => { secFilter = e.target.value; cb(); }; };
const subOf = (aid, uid) => submissions.find((s) => s.assignmentId === aid && s.uid === uid);
const best = (s) => (s ? s.best ?? s.percent : null);
const forSec = (a, sec) => !a.sections?.length || a.sections.includes(sec);
const unitName = (u) => (settings.units[grade] || [])[u - 1] || "";
const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
const visStudents = () => students.filter((s) => !secFilter || s.section === secFilter);

// ---------------------------------------------------------------- Deneme Akademisi takibi
function vDeneme(m) {
  const draft = assignments.filter((a) => a.series && !a.published);
  const L = assignments.filter((a) => a.series && a.published && !a.bonus).sort((x, y) => (x.step || 0) - (y.step || 0));
  const BN = assignments.filter((a) => a.series && a.published && a.bonus).sort((x, y) => (x.step || 0) - (y.step || 0));
  const pubBtn = draft.length ? `<div class="remind" style="margin-bottom:12px">📝 <div><b>${draft.length}</b> akademi adımı taslakta. <button class="btn gold sm" id="dnPub">Hepsini yayınla</button></div></div>` : "";
  const bindPub = () => { const b = $("#dnPub"); if (b) b.onclick = async () => { b.disabled = true; for (const a of draft) { a.published = true; await api.saveAssignment(a); } toast("Deneme Akademisi yayında 🎯", "ok"); vDeneme(m); }; };
  if (!L.length) { m.innerHTML = `<h2>🏁 Deneme Akademisi</h2>${pubBtn}<div class="card empty"><p>Henüz akademi adımı yayında değil. <b>Ödevler → ⬇ JSON ile ekle</b> ile <i>deneme-akademisi.json</i> dosyasını yükleyin, sonra burada yayınlayın.</p></div>`; bindPub(); return; }
  // Akademi durumu (öğrenci sayfasındaki akMode ile aynı kural)
  const tdy = new Date().toISOString().slice(0, 10), autoM = L.every((a) => (a.dueDate || "9") <= tdy) ? "done" : "live", mode = settings.akMode?.[grade] || autoM;
  const realOn = grade === EXAM.grade && mode !== "live";
  const modeCard = `<div class="card" style="margin-top:12px"><div class="row between" style="gap:10px;flex-wrap:wrap"><div><b>Öğrenciler bu sekmeyi nasıl görsün?</b><br><span class="small muted">${{ live: "Yarış sürüyor: kilitler, sıra ve günlük hatırlatmalar açık.", done: "Deneme bitti: harita ve taktik kartları duruyor, sorular kilitsiz serbest tekrar.", off: "Sekme öğrencilerde hiç görünmüyor. Kayıtlar silinmez." }[mode]}</span></div>
    <select id="akM" style="width:auto"><option value="live">🏁 Yarış sürüyor</option><option value="done">🏆 Bitti, serbest tekrar</option><option value="off">🙈 Gizli</option></select></div></div>`;
  const studs = visStudents().filter((st) => forSec(L[0], st.section)).sort((x, y) => Number(x.no) - Number(y.no));
  const passed = (a, s) => (s?.passes || 0) >= (a.passNeed || 1);
  const tagOf = (s) => { const t = {}; (s?.tagLog || []).forEach((g) => Object.entries(g).forEach(([k, [d, n]]) => { t[k] = t[k] || [0, 0]; t[k][0] += d; t[k][1] += n; })); return t; };
  const exams = L.filter((a) => a.mode === "exam");
  const rows = studs.map((st) => {
    const ss = L.map((a) => subOf(a.id, st.uid));
    const T = {}; ss.forEach((s) => Object.entries(tagOf(s)).forEach(([k, [d, n]]) => { T[k] = T[k] || [0, 0]; T[k][0] += d; T[k][1] += n; }));
    const lastEx = exams.map((a) => subOf(a.id, st.uid)).filter(Boolean).pop();
    const lastD = lastEx?.dyb ? lastEx.dyb[0] : null;
    return { st, ss, T, step: L.filter((a, i) => passed(a, ss[i])).length, lastD };
  });
  const cls = {}; rows.forEach((r) => Object.entries(r.T).forEach(([k, [d, n]]) => { cls[k] = cls[k] || [0, 0]; cls[k][0] += d; cls[k][1] += n; }));
  const GOAL = grade === 6 ? 10 : 8, hit = rows.filter((r) => r.lastD != null && r.lastD >= GOAL).length, tried = rows.filter((r) => r.lastD != null).length;
  const cell = (a, s, i, ss) => !s ? `<td class="dn-c none">·</td>` : false ? `<td class="dn-c skip" title="Önceki adım geçilmeden çözülmüş (eski sürümle). Sayılmaz; öğrenci sırayla geçmeli.">⚠️<small>${s.best ?? s.percent}</small></td>` : `<td class="dn-c ${passed(a, s) ? "ok" : (s.best ?? s.percent) >= (a.minScore || 80) ? "half" : "no"}" title="${s.attempts || 1} deneme · son ${s.percent} · ${s.passes || 0} geçiş${s.dyb ? ` · D${s.dyb[0]} Y${s.dyb[1]} B${s.dyb[2]}` : ""}${s.focus?.tot ? ` · 👀 toplam ${s.focus.tot} kez sayfadan çıktı` : ""}">${s.best ?? s.percent}<small>${s.attempts || 1}×${s.focus?.tot ? ` 👀${s.focus.tot}` : ""}</small></td>`;
  const pc = (x) => x ? Math.round(100 * x[0] / x[1]) : null;
  const col = (p) => p == null ? "" : p >= 80 ? "#1f9d63" : p >= 60 ? "#f6a04d" : "#d64545";
  // 🗺️ Sınıf haritası: öğrenci geçtiği adım sayısı kadar ilerler
  const td = new Date().toISOString().slice(0, 10), hot = L.find((a) => a.openDate === td);
  const people = rows.map((r) => ({ uid: r.st.uid, av: profiles[r.st.uid] || defaultAvatar(r.st.uid), k: r.step, name: r.st.name }));
  const grp = (k) => people.filter((p) => p.k === k);
  const where = (k) => k >= L.length ? "🎓 Mezun (13 adımın hepsi)" : k === 0 ? `${stepLabel(L, L[0])} · henüz hiç adım geçmedi` : `${stepLabel(L, L[k])} adımında · ${esc(L[k].title)}`;
  const winners = hot ? rows.filter((r) => (subOf(hot.id, r.st.uid)?.dbl || 0) > 0).map((r) => esc(String(r.st.name || "").split(" ")[0])) : [];
  let mapCard = "";
  try { mapCard = `<div class="card" style="margin-top:12px"><div class="row between"><h3 style="margin:0">🗺️ Akademi Yolu · sınıf haritası</h3><a class="btn ghost sm" href="index.html?demo=1" target="_blank">👀 Öğrenci gözüyle (demo)</a></div>
    <p class="small muted" style="margin:4px 0 10px">Öğrenciler kendi sayfalarında bu haritayı <b>isimsiz, sadece avatarlarla</b> görür (kendisi "SEN" etiketiyle). Durağa dokununca o adımdakiler aşağıda vurgulanır. ${hot ? `Bugün açılan: <b>${esc(hot.title)}</b> <span class="x2">2× XP</span> · bugün geçen: <b>${winners.length ? winners.join(", ") : "henüz kimse"}</b>` : ""}</p>
    <div class="am-tgrid"><div>${akMapHtml({ L, state: (a) => a.openDate && a.openDate > td ? "date" : a.id === hot?.id ? "open" : "past", people, teacher: true, hot: hot?.id, gifts: false, side: BN.map((a, i) => ({ id: a.id, icon: sideIcon(a.title), label: `Takviye ${i + 1}`, st: "cur", note: `✓ ${studs.filter((st) => (subOf(a.id, st.uid)?.passes || 0) >= (a.passNeed || 1)).length}` })), finalText: mode === "live" ? "🏁 FİNAL · 30 Aralık" : "🏁 DENEME BİTTİ" })}</div>
    <div class="am-names">${Array.from({ length: L.length + 1 }, (_, k) => L.length - k).map((k) => { const g = grp(k); return g.length ? `<div id="amg-${k}" style="padding:6px 0;border-bottom:1px solid #e7e2d3"><b>${where(k)}</b> <span class="badge">${g.length}</span><br>${g.map((p) => `<span style="white-space:nowrap">${avatarHtml(p.av, 20)} ${esc(p.name)}</span>`).join(" · ")}</div>` : ""; }).join("")}</div></div></div>`; }
  catch (e) { console.error(e); mapCard = `<div class="card" style="margin-top:12px"><p class="small">⚠️ Harita çizilemedi: ${esc(e?.message || e)}</p></div>`; }
  const bnCard = BN.length ? `<div class="card" style="margin-top:12px"><h3 style="margin:0 0 6px">🎯 Takviye adımları <span class="small muted">(zorunlu · her biri bir mini denemenin kapısı · haritada turuncu rozetler)</span></h3>${BN.map((a) => { const ok = studs.filter((st) => (subOf(a.id, st.uid)?.passes || 0) >= (a.passNeed || 1)), tried = studs.filter((st) => subOf(a.id, st.uid)).length;
      const ex = L.filter((x) => x.mode === "exam"), g = a.gate ? L.find((x) => x.step === a.gate) : ex[BN.indexOf(a) + 2] || ex[ex.length - 1];
      return `<div style="padding:6px 0;border-top:1px solid #eee"><b>${esc(a.title)}</b>${g ? ` <span class="badge">${stepLabel(L, g)} öncesi</span>` : ""} · ✅ ${ok.length}/${studs.length} geçti · ${tried} kişi denedi${ok.length ? `<br><span class="small muted">${ok.map((st) => esc(String(st.name || "").split(" ")[0])).join(", ")}</span>` : ""}</div>`; }).join("")}</div>` : "";
  m.innerHTML = `<div class="row between"><h2 style="margin:0">🏁 Deneme Akademisi</h2>${secSelect()}</div>${pubBtn}${modeCard}${realOn ? realCard({ studs, practices, settings, lastD: (u) => rows.find((r) => r.st.uid === u)?.lastD }) : ""}${mapCard}${bnCard}
    <div class="grid" style="margin-top:12px">
      <div class="card"><h3>🎯 ${GOAL}/10 hedefi</h3><div class="pct" style="color:${col(tried ? 100 * hit / tried : null)}">${hit}<small>/${tried || 0}</small></div><p class="small muted">Son mini denemesinde ${GOAL} ve üstü doğru yapan öğrenci (deneme çözenler içinde).</p></div>
      <div class="card"><h3>📊 Sınıfın soru tipleri</h3>${Object.keys(TAGS).map((k) => { const p = pc(cls[k]); return `<div class="ak-tag"><span>${TAGS[k][0]} ${TAGS[k][1]}</span><div class="ak-bar"><i style="width:${p || 0}%;background:${col(p)}"></i></div><b>${p == null ? "—" : p + "%"}</b></div>`; }).join("")}</div>
    </div>
    <div class="card" style="overflow:auto"><h3>Öğrenci × adım</h3><p class="small muted" style="margin-top:-6px">Hücre: en iyi puan · küçük sayı deneme sayısı. 🟩 adım geçildi · 🟨 80+ aldı ama tekrar gerekiyor · 🟥 henüz 80 altı. Adımlar sırayla açılır (önceki geçilince sonraki); tarihi gelmiş adımlar aynı gün art arda yapılabilir. Açılışından 2 günden sonra geçilen adım yarım XP verir. Üzerine gelince ayrıntı.</p>
    <table class="tbl dn-t"><thead><tr><th>No</th><th>Öğrenci</th>${L.map((a) => `<th title="${esc(a.title)}${a.openDate ? " · açılış " + fmtDate(a.openDate) : ""}">${a.mode === "exam" ? "M" + (a.step - 7) : "T" + (a.step - 1)}${a.openDate ? `<br><small style="font-weight:400">${a.openDate.slice(8)}.${a.openDate.slice(5, 7)}</small>` : ""}</th>`).join("")}<th>Adım</th><th>Son D</th>${Object.keys(TAGS).map((k) => `<th title="${TAGS[k][1]}">${TAGS[k][0]}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((r) => `<tr><td>${esc(r.st.no)}</td><td style="white-space:nowrap">${esc(r.st.name)}</td>${L.map((a, i) => cell(a, r.ss[i], i, r.ss)).join("")}<td><b>${r.step}</b>/${L.length}</td><td><b style="color:${col(r.lastD == null ? null : r.lastD * 10)}">${r.lastD ?? "—"}</b></td>${Object.keys(TAGS).map((k) => { const p = pc(r.T[k]); return `<td style="color:${col(p)};font-weight:700">${p ?? "·"}</td>`; }).join("")}</tr>`).join("")}</tbody></table>
    <p class="small muted">T = taktik dersi (geçmek için ${L.find((a) => a.mode !== "exam")?.minScore || 80} puan, ${L.find((a) => a.mode !== "exam")?.passNeed || 1} farklı sette) · M = süreli mini deneme. Öğrenciler doğru cevapları göremez; her girişte havuzdan yeni sorular gelir.</p></div>`;
  bindSec(() => vDeneme(m)); bindPub();
  if (realOn) bindReal({ studs, practices, settings, api, redraw: () => { const y = scrollY; vDeneme(m); scrollTo(0, y); }, err: friendlyError });
  $("#akM").value = mode; $("#akM").onchange = async (e) => { const old = settings.akMode; settings.akMode = { ...(old || {}), [grade]: e.target.value }; try { await api.saveSettings(settings); toast("Kaydedildi", "ok"); } catch (er) { settings.akMode = old; toast(friendlyError(er), "bad"); } vDeneme(m); };
  $$("[data-akside]").forEach((b) => b.onclick = () => { const a = BN.find((x) => x.id === b.dataset.akside); if (!a) return; const ok = studs.filter((st) => (subOf(a.id, st.uid)?.passes || 0) >= (a.passNeed || 1)); toast(`${a.title}: ${ok.length} kişi geçti${ok.length ? " · " + ok.map((st) => String(st.name || "").split(" ")[0]).join(", ") : ""}`); });
  $$("[data-akstop]").forEach((b) => b.onclick = () => {
    const k = L.findIndex((a) => a.id === b.dataset.akstop), el = $("#amg-" + k);
    if (!el) return toast(`${stepLabel(L, L[k])} adımında şu an kimse yok.`);
    el.scrollIntoView({ behavior: "smooth", block: "center" }); el.style.background = "#fff3c4"; setTimeout(() => (el.style.background = ""), 1600);
  });
}

// ---------------------------------------------------------------- Tek ödev detayı
let lastAid = null;
function vLast(m) {
  const pub = assignments.filter((a) => a.published);
  if (!pub.length) { m.innerHTML = `<h2>Son ödev</h2><div class="card empty"><p>Yayında ödev yok.</p></div>`; return; }
  if (!secFilter) { let sv = ""; try { sv = localStorage.getItem("ewbh-last-sec") || ""; } catch {} secFilter = sections().includes(sv) ? sv : (mySecs()[0] && sections().includes(mySecs()[0]) ? mySecs()[0] : ""); }
  const a = pub.find((x) => x.id === lastAid) || pub[0];
  const studs = visStudents().filter((s) => forSec(a, s.section)).sort((x, y) => String(x.section).localeCompare(y.section) || Number(x.no) - Number(y.no));
  const rows = studs.map((st) => ({ st, sub: subOf(a.id, st.uid) }));
  const done = rows.filter((r) => r.sub), miss = rows.filter((r) => !r.sub);
  const ps = done.map((r) => best(r.sub));
  const full = ps.filter((p) => p >= 100).length;
  const tries = avg(done.map((r) => r.sub.attempts || 1));
  const late = (r) => a.dueDate && new Date(r.sub.submittedAt).toISOString().slice(0, 10) > a.dueDate;
  const fixedOf = (uid) => new Set(practices.find((p) => p.uid === uid)?.fixed || []);
  const bands = [["85–100", (p) => p >= 85, "#1f9d63"], ["70–84", (p) => p >= 70 && p < 85, "#4cc9f0"], ["50–69", (p) => p >= 50 && p < 70, "#f6a04d"], ["0–49", (p) => p < 50, "#d64545"]];
  const qs = a.items.map((it, i) => {
    const rs = done.filter((r) => r.sub.correct?.[i] != null);
    const ok = rs.filter((r) => r.sub.correct[i] === 1).length;
    const wrong = rs.filter((r) => r.sub.correct[i] != null && r.sub.correct[i] < 1);
    const cnt = {}; wrong.forEach((r) => { const t = answerText(it, r.sub.answers?.[i]) || "(boş)"; cnt[t] = (cnt[t] || 0) + 1; });
    const top = Object.entries(cnt).sort((x, y) => y[1] - x[1])[0];
    return { i, it, n: rs.length, pct: rs.length ? Math.round((ok / rs.length) * 100) : null, wrong, top };
  });
  const hard = qs.filter((q) => q.pct != null).sort((x, y) => x.pct - y.pct);
  const msg = `📝 "${a.title}" ödevini henüz yapmayanlar:\n` + miss.map((r) => `• ${grade}-${r.st.section} ${r.st.no} ${r.st.name}`).join("\n") + (a.dueDate ? `\n\n⏰ Son gün: ${fmtDate(a.dueDate)}` : "") + `\n🔗 ${siteUrl()}`;
  m.innerHTML = `<div class="row between"><h2>🎯 Ödev detayı</h2><div class="row">${secSelect()}<select id="aSel" style="width:auto;max-width:320px">${pub.map((x, k) => `<option value="${x.id}" ${x.id === a.id ? "selected" : ""}>${k === 0 ? "🆕 " : ""}${esc(x.title)}</option>`).join("")}</select></div></div>
    <div class="card" style="margin-top:6px"><h3 style="margin:0">${esc(a.title)}</h3><p class="small muted" style="margin:4px 0 0">${a.items.length} soru${a.week ? ` · ${a.week}. hafta` : ""}${a.dueDate ? ` · Son gün ${fmtDate(a.dueDate)}` : ""}</p></div>
    <div class="kpis">
      <div class="kpi"><b>${done.length}/${rows.length}</b><span>yapan (%${rows.length ? Math.round(done.length / rows.length * 100) : 0})</span></div>
      <div class="kpi"><b>${avg(ps) ?? "–"}</b><span>ortalama</span></div>
      <div class="kpi"><b>${ps.length ? Math.max(...ps) : "–"} / ${ps.length ? Math.min(...ps) : "–"}</b><span>en yüksek / en düşük</span></div>
      <div class="kpi"><b>${full}</b><span>100 alan</span></div>
      <div class="kpi"><b>${tries ?? "–"}</b><span>ort. deneme</span></div>
    </div>
    <div class="grid">
      <div class="card"><h3>📊 Puan dağılımı</h3>${bands.map(([t, f, c]) => { const n = ps.filter(f).length; return `<div class="row" style="gap:10px;margin:6px 0"><span style="width:62px" class="small"><b>${t}</b></span><div class="meter" style="flex:1"><span style="width:${ps.length ? n / ps.length * 100 : 0}%;background:${c}"></span></div><b style="width:28px;text-align:right">${n}</b></div>`; }).join("")}</div>
      <div class="card"><div class="row between"><h3 style="margin:0">⏳ Yapmayanlar (${miss.length})</h3>${miss.length ? `<span class="row"><button class="btn ghost sm" id="cp">📋 Kopyala</button><button class="btn ghost sm" id="wa">📲 WhatsApp</button></span>` : ""}</div>
        <div style="margin-top:10px">${miss.length ? miss.map((r) => `<span class="badge" style="margin:3px">${r.st.section}·${r.st.no} ${esc(r.st.name)}</span>`).join("") : "Herkes yaptı 🎉"}</div></div>
    </div>
    <div class="card"><h3>🧩 Soru analizi <span class="small muted">(en zor sorudan başlayarak)</span></h3>
      ${hard.length ? `<div class="tbl-wrap"><table class="tbl"><tr><th>#</th><th>Soru</th><th style="width:22%">Doğru oranı</th><th>En sık yanlış cevap</th><th>Yanlış yapanlar</th></tr>
      ${hard.map((q) => `<tr ${q.pct < 50 ? 'style="background:#fff1f1"' : ""}><td><b>${q.i + 1}</b></td><td class="small">${esc(itemSummary(q.it)).slice(0, 90)}${q.pct < 50 ? `<br><span class="badge late">Derste tekrar et</span>` : ""}</td>
        <td><div class="row" style="gap:6px"><div class="meter" style="flex:1"><span style="width:${q.pct}%;background:${q.pct >= 80 ? "#1f9d63" : q.pct >= 50 ? "#f6a04d" : "#d64545"}"></span></div><b>%${q.pct}</b></div></td>
        <td class="small">${q.top ? `“${esc(q.top[0]).slice(0, 50)}” <span class="muted">×${q.top[1]}</span>` : "–"}</td>
        <td class="small">${q.wrong.length ? q.wrong.map((r) => esc(r.st.name.split(" ")[0])).join(", ") : "–"}</td></tr>`).join("")}</table></div>` : `<p class="muted">Henüz yapan yok.</p>`}</div>
    ${awayCard(a, done)}
    <div class="card"><h3>👥 Öğrenciler <span class="small muted">(puana tıklayınca cevapları açılır)</span></h3><div class="tbl-wrap"><table class="tbl"><tr><th>Şube</th><th>No</th><th>Ad Soyad</th><th class="c">Puan</th><th class="c">Son deneme</th><th class="c">Deneme</th><th class="c">✅ / ❌</th><th class="c">🔁 Kutuda</th><th class="c">👀 Sayfadan çıkma</th><th class="c">💡 İpucu</th><th>Teslim</th></tr>
      ${rows.sort((x, y) => (best(y.sub) ?? -1) - (best(x.sub) ?? -1)).map((r) => { const x = r.sub; if (!x) return `<tr style="opacity:.55"><td>${r.st.section}</td><td>${r.st.no}</td><td>${esc(r.st.name)}</td><td class="c" colspan="8"><span class="badge late">Yapmadı</span></td></tr>`;
        const c = (x.correct || []).filter((v) => v != null); const ok = c.filter((v) => v === 1).length; const fx = fixedOf(r.st.uid);
        const box = a.series ? 0 : a.items.filter((it, i) => it.type !== "write" && x.correct?.[i] != null && x.correct[i] < 1 && !fx.has(`${a.id}:${i}`)).length;
        return `<tr><td>${r.st.section}</td><td>${r.st.no}</td><td>${esc(r.st.name)}</td><td class="c"><span class="cell-score score ${pctClass(best(x))}" data-sub="${a.id}|${r.st.uid}">${best(x)}</span></td><td class="c">${x.percent}</td><td class="c">${x.attempts || 1}</td><td class="c">${ok} / ${c.length - ok}</td><td class="c">${box ? `<b style="color:#d64545">${box}</b>` : "✅"}</td><td class="c">${awayCell(x)}</td><td class="c">${x.hints ? hintN(x) || "–" : `<span class="muted">·</span>`}</td><td class="small">${new Date(x.submittedAt).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}${late(r) ? ` <span class="badge late">geç</span>` : ""}</td></tr>`; }).join("")}</table></div></div>`;
  bindSec(() => { try { localStorage.setItem("ewbh-last-sec", secFilter); } catch {} vLast(m); });
  $("#aSel").onchange = (e) => { lastAid = e.target.value; vLast(m); };
  const cp = $("#cp"); if (cp) cp.onclick = () => { navigator.clipboard?.writeText(msg); toast("Kopyalandı", "ok"); };
  const wa = $("#wa"); if (wa) wa.onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
  $$("[data-sub]").forEach((c) => c.onclick = () => { const [aid, uid] = c.dataset.sub.split("|"); subModal(aid, uid, () => vLast(m)); });
}

// ---------------------------------------------------------------- Rozetler ve avatar ödülleri
function stuCtx(st) {
  const as = assignments.filter((a) => a.published && forSec(a, st.section));
  const subs = Object.fromEntries(submissions.filter((x) => x.uid === st.uid && as.some((a) => a.id === x.assignmentId)).map((x) => [x.assignmentId, x]));
  return { assignments: as, subs, points: points.filter((p) => p.uid === st.uid), feedback: feedback.filter((f) => f.uid === st.uid), practice: practices.find((p) => p.uid === st.uid) || null, profile: profFull[st.uid] || null, isStar: false };
}
// Rozet ilerleme hedefleri (öğrenci detayında çubuk göstermek için)
const BADGE_GOAL = { "İlk Adım": ["hw", 1], "Çalışkan Arı": ["hw", 5], "Şampiyon": ["hw", 10], "Kitap Kurdu": ["hw", 20], "Kusursuz": ["perfect", 1], "Mükemmeliyetçi": ["perfect", 3],
  "Kelime Avcısı": ["games", 10], "Hafıza Ustası": ["games", 25], "Hero": ["lv", 6], "Efsane": ["lv", 8], "Hata Avcısı": ["fix", 10], "Seri Ustası": ["streak", 5], "Holiday Hero": ["holiday", 4], "Kelime Kampı": ["camp", 6], "Soru Kökü Dedektifi": ["academy", 1], "8/10 Kulübü": ["exam80", 1], "Akademi Mezunu": ["academy", 13], "Hoca Avcısı": ["duel", 1], "Ev Sahibi": ["home", 5] };
const ITEM_CATS = () => [["base", "🐾 Karakterler", LOCKED_BASES.map((x) => ({ ...x, show: x.e }))],
  ["bg", "🎨 Arka planlar", LOCKED_BGS.map((x) => ({ ...x, show: `<span style="display:inline-block;width:24px;height:24px;border-radius:50%;vertical-align:middle;background:linear-gradient(135deg,${x.c[0]},${x.c[1]})"></span>` }))],
  ["acc", "🎩 Şapka / takı", AV_ACCS.filter((x) => Object.keys(x.req || {}).length).map((x) => ({ ...x, show: x.e }))],
  ["side", "🎒 Yan eşyalar", AV_SIDES.filter((x) => Object.keys(x.req || {}).length).map((x) => ({ ...x, show: x.e }))],
  ["frame", "✨ Çerçeveler", AV_FRAMES.filter((x) => Object.keys(x.req || {}).length).map((x) => ({ ...x, show: `<span style="display:inline-block;padding:6px 8px">${avatarHtml({ base: "🦊", bg: 3, frame: x.id }, 30)}</span>` }))]];
let bdTab = "st", bdSort = "badges", bdQ = "", bdCat = "all";
function bdRows() {
  return visStudents().map((st) => {
    const ctx = stuCtx(st), pr = ctx.practice;
    const b = computeBadges(ctx), stat = computeStats(ctx);
    return { st, ctx, b, stat, G: goldInfo({ subs: ctx.subs, practice: pr, wordsets, level: stat.lv }), S: streakInfo(pr), P: petInfo({ subs: ctx.subs, practice: pr }), album: albumSet(pr).size, today: (pr?.days || []).includes(dayKeyT()) };
  });
}
const dayKeyT = () => { const x = new Date(); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
const petTxt = (P) => P.pet ? `${P.stage ? P.pet.sp : "🥚"} ${esc(P.pet.name || "")} ${P.mood.e}` : `<span class="muted small">—</span>`;
const bar = (v, t, c = "#c9a227") => `<div class="meter" style="flex:1;min-width:60px"><span style="width:${Math.min(100, (v / t) * 100)}%;background:${c}"></span></div>`;

function vZoo(m) {
  const rows = bdRows();
  const pets = rows.filter((r) => r.P.pet), none = rows.filter((r) => !r.P.pet);
  const cnt = (k) => pets.filter((r) => r.P.mood.k === k).length;
  const n = pets.length, cols = Math.max(3, Math.ceil(Math.sqrt(n * 1.8))), rws = Math.max(1, Math.ceil(n / cols));
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const order = [...pets].sort((a, b) => a.P.stage - b.P.stage);
  m.innerHTML = `<div class="row between"><h2>🏞️ Sınıf bahçesi</h2><div class="row">${secSelect()}<button class="btn gold sm" id="zFull">⛶ Tahtada aç</button></div></div>
    <div class="zoo" id="zoo">
      <div class="zoo-top"><b>🏞️ ${grade}${secFilter ? "-" + esc(secFilter) : ""} Sınıf Bahçesi</b><span>😊 ${cnt("happy")} mutlu · 😐 ${cnt("hungry")} aç · 😢 ${cnt("sad")} üzgün</span></div>
      <div class="zoo-sun">☀️</div><div class="zoo-cloud c1"></div><div class="zoo-cloud c2"></div>
      <div class="zoo-deco">${Array.from({ length: 14 }, (_, i) => `<span style="left:${(i * 7.3 + rnd() * 4) % 98}%;bottom:${rnd() * 60}%;font-size:${18 + rnd() * 16}px">${["🌷", "🌼", "🌳", "🍄", "🌻", "🌿", "🪨"][i % 7]}</span>`).join("")}</div>
      ${order.map((r, i) => { const c = i % cols, rw = Math.floor(i / cols);
        const x = ((c + 0.5) / cols) * 100 + (rnd() - 0.5) * (60 / cols), y = 52 + ((rw + 0.5) / rws) * 44 + (rnd() - 0.5) * 4;
        const dur = 6 + rnd() * 6, dist = 20 + rnd() * 40;
        return `<div class="zpet" data-z="${r.st.uid}" style="left:${x}%;top:${y}%;z-index:${Math.round(y)};--d:${dur}s;--dx:${dist}px;animation-delay:-${rnd() * dur}s">
          <div class="pet-stage pet-${r.P.mood.k}">${petSVG(r.P.pet.sp, r.P.stage, r.P.mood.k, Math.round((84 + r.P.stage * 12) * (n > 24 ? 0.75 : n > 14 ? 0.88 : 1)), r.P.pet.gear)}</div>
          <div class="zname">${esc(r.st.name.split(" ")[0])}<small>${esc(r.P.pet.name || "")}</small></div></div>`; }).join("")}
      ${!pets.length ? `<div class="zoo-empty">Henüz kimse hayvanını seçmedi 🥚<br><small>Öğrenciler 🌍 Dünyam → 🐣 Hayvanım bölümünden seçebilir.</small></div>` : ""}
    </div>
    ${none.length ? `<div class="card"><h3 style="margin:0">🥚 Hayvanı henüz olmayanlar (${none.length})</h3><div style="margin-top:8px">${none.map((r) => `<span class="badge" style="margin:3px">${esc(r.st.name)}</span>`).join("")}</div></div>` : ""}`;
  bindSec(() => vZoo(m));
  $("#zFull").onclick = () => { const z = $("#zoo"); (z.requestFullscreen || z.webkitRequestFullscreen || (() => {})).call(z)?.catch?.(() => {}); };
  $$("[data-z]").forEach((el) => el.onclick = () => {
    const r = rows.find((x) => x.st.uid === el.dataset.z); if (!r) return;
    $$(".zbubble").forEach((b) => b.remove());
    const b = document.createElement("div"); b.className = "zbubble";
    b.innerHTML = `<b>${esc(r.st.name)}</b><br>${esc(r.P.pet.name)} · ${esc(r.P.stageName)} · ${r.P.mood.e} ${esc(r.P.mood.t)}<br><span class="small">Lv ${r.stat.lv} · 🏅 ${r.stat.badges} · 🔥 ${r.S.current} gün</span>`;
    el.appendChild(b); const st = el.querySelector(".pet-stage"); st.classList.remove("tap"); void st.offsetWidth; st.classList.add("tap");
    setTimeout(() => b.remove(), 3500);
  });
}
function vBadges(m) {
  const rows = bdRows(), n = rows.length || 1;
  const B = computeBadges({ assignments: [], subs: {}, points: [], feedback: [], practice: null });
  const cats = ITEM_CATS(), totalLocked = cats.reduce((x, c) => x + c[2].length, 0);
  const unl = (stat) => cats.reduce((x, c) => x + c[2].filter((it) => isUnlocked(it.req, stat)).length, 0);
  const sumB = rows.reduce((x, r) => x + r.stat.badges, 0);
  const tabs = [["st", "👥 Öğrenciler"], ["bd", "🏅 Rozetler"], ["it", "🎒 Eşyalar"], ["fl", "📣 Takip"]];
  m.innerHTML = `<div class="row between"><h2>🏅 Rozetler ve ödüller</h2>${secSelect()}</div>
    <div class="kpis">
      <div class="kpi"><b>${avgN(rows.map((r) => r.stat.lv)) ?? "–"}</b><span>ort. seviye</span></div>
      <div class="kpi"><b>${(sumB / n).toFixed(1)}</b><span>öğrenci başı rozet (/${B.length})</span></div>
      <div class="kpi"><b>${rows.filter((r) => r.today).length}</b><span>bugün siteye giren</span></div>
      <div class="kpi"><b>${rows.filter((r) => r.P.pet).length}</b><span>hayvanı olan</span></div>
      <div class="kpi"><b>${rows.reduce((x, r) => x + r.G.spent, 0)}</b><span>harcanan 🪙</span></div>
    </div>
    <div class="fun-tabs">${tabs.map(([k, t]) => `<button class="ftab ${bdTab === k ? "on" : ""}" data-bt="${k}">${t}</button>`).join("")}</div>
    <div id="bdBody"></div>`;
  const body = $("#bdBody");
  const draw = () => {
    if (bdTab === "st") {
      const sorters = { badges: (a, b) => b.stat.badges - a.stat.badges, lv: (a, b) => b.stat.lv - a.stat.lv, gold: (a, b) => b.G.balance - a.G.balance, streak: (a, b) => b.S.current - a.S.current, album: (a, b) => b.album - a.album, no: (a, b) => String(a.st.section).localeCompare(b.st.section) || Number(a.st.no) - Number(b.st.no), name: (a, b) => a.st.name.localeCompare(b.st.name, "tr") };
      const list = rows.filter((r) => !bdQ || r.st.name.toLocaleLowerCase("tr").includes(bdQ.toLocaleLowerCase("tr")) || String(r.st.no) === bdQ).sort(sorters[bdSort]);
      body.innerHTML = `<div class="card"><div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:10px"><input id="bdQ" placeholder="🔎 İsim ya da numara ara" value="${esc(bdQ)}" style="flex:1;min-width:180px">
        <select id="bdS" style="width:auto">${[["badges", "Rozete göre"], ["lv", "Seviyeye göre"], ["gold", "Altına göre"], ["streak", "Seriye göre"], ["album", "Albüme göre"], ["no", "Numaraya göre"], ["name", "İsme göre"]].map(([v, t]) => `<option value="${v}" ${bdSort === v ? "selected" : ""}>${t}</option>`).join("")}</select></div>
        <p class="small muted" style="margin:0 0 8px">Satıra dokununca öğrencinin ayrıntılı kartı açılır.</p>
        <div class="tbl-wrap"><table class="tbl"><tr><th>No</th><th>Öğrenci</th><th class="c">Lv</th><th class="c">🏅</th><th class="c">🪙</th><th class="c">🔥</th><th>🐣</th><th class="c">📒</th><th>Kazandığı rozetler</th></tr>
        ${list.map((r) => `<tr class="clk" data-stu="${r.st.uid}"><td>${r.st.section}·${r.st.no}</td><td style="white-space:nowrap">${avatarHtml(profiles[r.st.uid] || defaultAvatar(r.st.uid), 28)} <b>${esc(r.st.name)}</b>${r.today ? ' <span title="Bugün girdi">🟢</span>' : ""}</td><td class="c">${r.stat.lv}</td><td class="c"><b>${r.stat.badges}</b></td><td class="c">${r.G.balance}</td><td class="c">${r.S.current || "–"}</td><td style="white-space:nowrap">${petTxt(r.P)}</td><td class="c">${r.album}</td>
          <td style="font-size:18px;letter-spacing:2px">${r.b.filter((x) => x.on).map((x) => `<span title="${esc(x.n)}">${x.e}</span>`).join("") || '<span class="muted small">henüz yok</span>'}</td></tr>`).join("")}</table></div></div>`;
      const q = $("#bdQ"); q.oninput = () => { bdQ = q.value; const pos = q.selectionStart; draw(); const q2 = $("#bdQ"); q2.focus(); q2.setSelectionRange(pos, pos); };
      $("#bdS").onchange = (e) => { bdSort = e.target.value; draw(); };
      $$("[data-stu]").forEach((tr) => tr.onclick = () => stuCard(rows.find((r) => r.st.uid === tr.dataset.stu), cats));
    }
    if (bdTab === "bd") {
      body.innerHTML = `<div class="grid">${B.map((b, i) => { const who = rows.filter((r) => r.b[i].on); const g = BADGE_GOAL[b.n];
        const near = g && g[1] > 1 ? rows.filter((r) => !r.b[i].on && r.stat[g[0]] >= g[1] - Math.max(1, Math.ceil(g[1] / 5))) : [];
        return `<div class="card" style="border-left:6px solid ${b.c}"><div class="row" style="gap:12px;flex-wrap:nowrap"><span style="font-size:36px">${b.e}</span><div style="flex:1"><b>${esc(b.n)}</b><div class="small muted">${esc(b.d)}</div></div><b>${who.length}/${rows.length}</b></div>
          <div style="margin:8px 0">${bar(who.length, n, b.c)}</div>
          ${who.length ? `<div class="small">✅ ${who.map((r) => esc(r.st.name.split(" ")[0])).join(", ")}</div>` : `<div class="small muted">Henüz kazanan yok</div>`}
          ${near.length ? `<div class="small" style="margin-top:4px">⏳ Az kaldı: ${near.map((r) => `${esc(r.st.name.split(" ")[0])} (${r.stat[g[0]]}/${g[1]})`).join(", ")}</div>` : ""}</div>`; }).join("")}</div>`;
    }
    if (bdTab === "it") {
      const list = cats.filter((c) => bdCat === "all" || c[0] === bdCat);
      body.innerHTML = `<div class="card"><div class="row between"><p class="small" style="margin:0">Kilitli <b>${totalLocked}</b> eşya. Serbest: ${AV_BASES.length} karakter, ${AV_BGS.length} arka plan. 🛒 işaretliler sadece mağazadan altınla alınır.</p>
        <select id="bdC" style="width:auto"><option value="all">Hepsi</option>${cats.map((c) => `<option value="${c[0]}" ${bdCat === c[0] ? "selected" : ""}>${c[1]}</option>`).join("")}</select></div></div>
        ${list.map(([k, t, items]) => `<div class="card"><h3>${t} <span class="small muted">(${items.length})</span></h3><div class="shop-grid">${items.map((it) => { const c = rows.filter((r) => isUnlocked(it.req, r.stat)).length; const shop = !!it.req?.shop;
          return `<div class="shop-item ${c ? "own" : ""}" title="${esc(reqLong(it.req))}"><span style="font-size:34px">${it.show}</span><b class="small">${esc(it.n)}</b><span class="small muted">${shop ? "🛒 " : ""}${esc(reqShort(it.req))}</span><span class="small"><b>${c}</b>/${rows.length} açtı</span></div>`; }).join("")}</div></div>`).join("")}`;
      $("#bdC").onchange = (e) => { bdCat = e.target.value; draw(); };
    }
    if (bdTab === "fl") {
      const ws = (() => { const x = new Date(); const d = (x.getDay() + 6) % 7; x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - d); return x; })();
      const ywk = (r) => (r.ctx.practice?.days || []).some((k) => new Date(k + "T12:00:00") >= ws) || Object.values(r.ctx.subs).some((s) => s.submittedAt >= ws.getTime());
      const away = rows.filter((r) => !ywk(r)), hungry = rows.filter((r) => r.P.pet && r.P.mood.e === "😢"), noPet = rows.filter((r) => !r.P.pet);
      const close = rows.map((r) => ({ r, list: B.map((b, i) => ({ b, i, g: BADGE_GOAL[b.n] })).filter((x) => x.g && x.g[1] > 1 && !r.b[x.i].on && r.stat[x.g[0]] >= x.g[1] - 1) })).filter((x) => x.list.length);
      const block = (id, title, desc, arr, fmt, msg) => `<div class="card"><div class="row between"><h3 style="margin:0">${title} (${arr.length})</h3>${arr.length ? `<span class="row"><button class="btn ghost sm" data-cp="${id}">📋 Kopyala</button><button class="btn ghost sm" data-wa="${id}">📲 WhatsApp</button></span>` : ""}</div>
        <p class="small muted" style="margin:4px 0 8px">${desc}</p><div>${arr.length ? arr.map(fmt).join("") : "Kimse yok 🎉"}</div></div>`;
      const msgs = {
        away: `👋 Seni bu hafta sitede göremedik! Ödevlerin ve evcil hayvanın seni bekliyor 🐣\n` + away.map((r) => `• ${r.st.name}`).join("\n") + `\n🔗 ${siteUrl()}`,
        hungry: `😢 Evcil hayvanları acıkmış olanlar, onları beslemeyi unutmayın! 🍎\n` + hungry.map((r) => `• ${r.st.name} (${r.P.pet.name})`).join("\n") + `\n🔗 ${siteUrl()}`,
        close: `🏅 Rozete çok az kalanlar! Bir adım daha 💪\n` + close.map((x) => `• ${x.r.st.name}: ${x.list.map((y) => y.b.e + " " + y.b.n).join(", ")}`).join("\n") + `\n🔗 ${siteUrl()}`
      };
      body.innerHTML = block("away", "💤 Bu hafta hiç girmeyenler", "Bu hafta siteye girmemiş ve ödev göndermemiş öğrenciler.", away, (r) => `<span class="badge" style="margin:3px">${r.st.section}·${r.st.no} ${esc(r.st.name)}</span>`, msgs.away)
        + block("close", "🏅 Rozete 1 adım kalanlar", "Bir ödev, bir oyun ya da bir düzeltmeyle rozet kazanacak öğrenciler. Derste hatırlatın!", close, (x) => `<div class="small" style="margin:4px 0"><b>${esc(x.r.st.name)}</b>: ${x.list.map((y) => `${y.b.e} ${esc(y.b.n)} <span class="muted">(${x.r.stat[y.g[0]]}/${y.g[1]})</span>`).join(" · ")}</div>`, msgs.close)
        + block("hungry", "😢 Hayvanı aç olanlar", "3 günden fazla beslenmemiş hayvanlar.", hungry, (r) => `<span class="badge" style="margin:3px">${petTxt(r.P)} · ${esc(r.st.name)}</span>`, msgs.hungry)
        + `<div class="card"><h3 style="margin:0">🥚 Hayvanını henüz seçmeyenler (${noPet.length})</h3><div style="margin-top:8px">${noPet.map((r) => `<span class="badge" style="margin:3px">${esc(r.st.name)}</span>`).join("") || "Herkes seçti 🎉"}</div></div>`;
      $$("[data-cp]").forEach((b) => b.onclick = () => { navigator.clipboard?.writeText(msgs[b.dataset.cp]); toast("Kopyalandı", "ok"); });
      $$("[data-wa]").forEach((b) => b.onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(msgs[b.dataset.wa]), "_blank"));
    }
  };
  $$("[data-bt]").forEach((b) => b.onclick = () => { bdTab = b.dataset.bt; $$("[data-bt]").forEach((x) => x.classList.toggle("on", x === b)); draw(); });
  bindSec(() => vBadges(m));
  draw();
}
const avgN = (a) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null);
function stuCard(r, cats) {
  const st = r.stat, G = r.G, P = r.P;
  const goals = r.b.filter((b) => !b.on && BADGE_GOAL[b.n]).map((b) => { const [k, t] = BADGE_GOAL[b.n]; return { b, v: st[k] || 0, t }; }).sort((x, y) => y.v / y.t - x.v / x.t);
  const items = cats.flatMap((c) => c[2]).filter((it) => !isUnlocked(it.req, st) && !it.req?.shop).map((it) => { const [k, t] = Object.entries(it.req)[0] || []; return { it, v: st[k] || 0, t, k }; }).filter((x) => typeof x.t === "number").sort((x, y) => y.v / y.t - x.v / x.t).slice(0, 4);
  const lbl = { hw: "ödev", fix: "düzeltme", games: "oyun", days: "giriş", quests: "görev", album: "albüm" };
  modal(`<div class="row" style="gap:16px;flex-wrap:nowrap">${avatarHtml(profiles[r.st.uid] || defaultAvatar(r.st.uid), 84, st.lv)}<div><h2 style="margin:0">${esc(r.st.name)}</h2><p class="muted" style="margin:2px 0 0">${grade}-${esc(r.st.section)} · No ${esc(r.st.no)} · Lv ${st.lv} · ${st.badges}/${r.b.length} rozet</p></div></div>
    <div class="kpis" style="margin-top:12px">
      <div class="kpi"><b>🪙 ${G.balance}</b><span>altın (harcadı ${G.spent})</span></div>
      <div class="kpi"><b>🔥 ${r.S.current}</b><span>gün seri</span></div>
      <div class="kpi"><b>📒 ${r.album}</b><span>albüm kelimesi</span></div>
      <div class="kpi"><b>${P.pet ? petSVG(P.pet.sp, P.stage, P.mood.k, 64, P.pet.gear) : "—"}</b><span>${P.pet ? `${esc(P.pet.name)} · ${esc(P.stageName)} ${P.mood.e}` : "hayvan yok"}</span></div>
    </div>
    <p class="small muted">Altın kaynakları: ${Object.entries(G.parts).map(([k, v]) => `${lbl[k] || k} ${v}`).join(" · ")}</p>
    <h3>🏅 Kazandığı rozetler</h3><div style="font-size:15px">${r.b.filter((b) => b.on).map((b) => `<span class="badge" style="margin:3px;background:${b.c}22">${b.e} ${esc(b.n)}</span>`).join("") || '<span class="muted">Henüz yok</span>'}</div>
    <h3>⏳ Sıradaki rozetler</h3>${goals.slice(0, 5).map((g) => `<div class="row" style="gap:10px;margin:6px 0;flex-wrap:nowrap"><span style="width:26px">${g.b.e}</span><span class="small" style="width:150px">${esc(g.b.n)}</span>${bar(g.v, g.t, g.b.c)}<b class="small">${g.v}/${g.t}</b></div>`).join("") || '<p class="muted small">Hepsini kazandı!</p>'}
    <h3>🎁 Açmaya en yakın eşyalar</h3>${items.map((x) => `<div class="row" style="gap:10px;margin:6px 0;flex-wrap:nowrap"><span style="width:40px;font-size:22px">${x.it.show}</span><span class="small" style="width:140px">${esc(x.it.n)}</span>${bar(x.v, x.t)}<span class="small">${esc(reqShort(x.it.req))}</span></div>`).join("") || '<p class="muted small">—</p>'}
    ${(r.ctx.practice?.owned || []).length ? `<h3>🛒 Mağazadan aldıkları</h3><p>${(r.ctx.practice.owned).map((id) => { const x = SHOP.find((y) => y.id === id); return x ? `<span class="badge" style="margin:3px">${x.e || "🎨"} ${esc(x.n)}</span>` : ""; }).join("")}</p>` : ""}`, { wide: true });
}

// ---------------------------------------------------------------- Genel bakış
function vHome(m) {
  const pub = assignments.filter((a) => a.published);
  const last = pub[0];
  const studs = visStudents();
  let lastRow = "";
  if (last) {
    const target = studs.filter((s) => forSec(last, s.section));
    const done = target.filter((s) => subOf(last.id, s.uid));
    const missing = target.filter((s) => !subOf(last.id, s.uid));
    const bySec = sections().map((sec) => {
      const t = students.filter((s) => s.section === sec && forSec(last, sec));
      if (!t.length) return "";
      const d = t.filter((s) => subOf(last.id, s.uid));
      const p = Math.round((d.length / t.length) * 100);
      const av = avg(d.map((s) => best(subOf(last.id, s.uid))));
      return `<tr><td><b>${grade}-${sec}</b></td><td style="width:40%"><div class="meter"><span style="width:${p}%"></span></div></td><td class="c">${d.length}/${t.length}</td><td class="c">${av != null ? `<span class="cell-score score ${pctClass(av)}">${av}</span>` : "–"}</td></tr>`;
    }).join("");
    lastRow = `<div class="card"><div class="row between"><h3 style="margin:0">Son ödev: ${esc(last.title)}</h3><span class="muted small">${last.dueDate ? "Son gün " + fmtDate(last.dueDate) : ""}</span></div>
      <div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><tr><th>Şube</th><th>Tamamlama</th><th class="c">Yapan</th><th class="c">Ortalama</th></tr>${bySec}</table></div></div>
      <div class="card"><div class="row between"><h3 style="margin:0">Yapmayanlar (${missing.length})</h3><span class="row"><button class="btn ghost sm" id="cp">📋 Kopyala</button><button class="btn ghost sm" id="wa">📲 WhatsApp</button></span></div>
      <p class="muted small">Kopyalayıp sınıf WhatsApp grubuna atabilirsiniz.</p>
      <div>${missing.length ? missing.map((s) => `<span class="badge" style="margin:3px">${s.section}·${s.no} ${esc(s.name)}</span>`).join("") : "Herkes yaptı 🎉"}</div></div>`;
    const missTxt = `📝 "${last.title}" ödevini henüz yapmayanlar:\n` + missing.map((s) => `• ${grade}-${s.section} ${s.no} ${s.name}`).join("\n") + (last.dueDate ? `\n\n⏰ Son gün: ${fmtDate(last.dueDate)}` : "") + `\n🔗 ${siteUrl()}`;
    setTimeout(() => { const b = $("#cp"); if (b) b.onclick = () => { navigator.clipboard?.writeText(missTxt); toast("Kopyalandı", "ok"); }; const w = $("#wa"); if (w) w.onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(missTxt), "_blank"); });
    void done;
  }
  const allP = submissions.filter((s) => studs.some((x) => x.uid === s.uid)).map(best);
  const writePending = submissions.filter((s) => s.writeTotal && !s.writingGraded).length;
  m.innerHTML = `<div class="row between"><h2>${grade}. sınıflar · Genel bakış</h2>${secSelect()}</div>
    <div class="kpis">
      <div class="kpi"><b>${studs.length}</b><span>öğrenci</span></div>
      <div class="kpi"><b>${pub.length}</b><span>yayındaki ödev</span></div>
      <div class="kpi"><b>${avg(allP) ?? "–"}</b><span>genel ortalama</span></div>
      <div class="kpi" ${writePending ? `id="autoWBox" style="cursor:pointer;outline:3px solid var(--gold)"` : ""}><b>${writePending}</b><span>puanlanacak yazma</span>${writePending ? `<button class="btn gold sm" id="autoW" style="margin-top:6px">🤖 Otomatik puanla</button>` : ""}</div>
    </div>
    ${!students.length ? `<div class="card empty"><div class="big">👥</div><p>Önce öğrencileri ekleyin.</p><button class="btn gold" onclick="document.querySelector('[data-v=st]').click()">Öğrenci ekle</button></div>` : ""}
    ${!assignments.length ? `<div class="card empty"><div class="big">📝</div><p>Henüz ödev yok.</p><button class="btn gold" onclick="document.querySelector('[data-v=hw]').click()">Ödev ekle</button></div>` : ""}
    <div class="grid">${starsPreview()}${lastRow}${skillCard(studs)}</div>`;
  const aw = $("#autoW");
  if (aw) $("#autoWBox").onclick = async () => { if (aw.disabled) return;
    if (!confirm(`${writePending} yazma cevabı otomatik puanlansın mı? (Yeterli uzunlukta İngilizce yazana tam puan; kısa, Türkçe ya da tekrar eden cevaba düşük puan. Sonra Sonuçlar'dan değiştirebilirsiniz.)`)) return;
    aw.disabled = true; let n = 0;
    for (const sub of submissions.filter((s) => s.writeTotal && !s.writingGraded)) {
      const a = assignments.find((x) => x.id === sub.assignmentId); if (!a) continue;
      const wp = autoWritePoints(a, sub.answers || {}, sub.writingPoints);
      const r = computeResult(a, sub.answers || {}, wp, sub.hints);
      const patch = { writingPoints: wp, writingGraded: r.writingGraded, percent: r.percent, best: r.percent };
      try { await api.saveSubmission({ ...sub, ...patch }); Object.assign(sub, patch); n++; aw.textContent = `⏳ ${n}`; } catch (e) { toast(friendlyError(e), "bad"); break; }
    }
    toast(`${n} yazma cevabı puanlandı`, "ok"); vHome(m);
  };
  bindSec(() => vHome(m));
}
function skillCard(studs) {
  const tally = {};
  submissions.filter((s) => studs.some((x) => x.uid === s.uid)).forEach((s) => {
    const a = assignments.find((x) => x.id === s.assignmentId); if (!a) return;
    a.items.forEach((it, i) => { if (it.type === "write" || s.correct?.[i] == null) return; const k = it.skill || "V"; tally[k] = tally[k] || [0, 0]; tally[k][0] += s.correct[i]; tally[k][1]++; });
  });
  const ks = Object.keys(tally); if (!ks.length) return "";
  return `<div class="card"><h3>Beceri bazında başarı</h3><p class="muted small">Tüm ödevlerdeki doğru cevap oranı</p>${ks.map((k) => { const p = Math.round((tally[k][0] / tally[k][1]) * 100); return `<div style="margin:10px 0"><div class="row between small"><b>${SKILLS[k] || k}</b><span>%${p}</span></div><div class="meter"><span style="width:${p}%;background:${p < 50 ? "var(--red)" : p < 70 ? "var(--orange)" : "var(--green)"}"></span></div></div>`; }).join("")}</div>`;
}

// ---------------------------------------------------------------- Ödevler
function vHw(m) {
  m.innerHTML = `<div class="row between"><h2>${grade}. sınıf ödevleri</h2><div class="row">
      <button class="btn ghost sm" id="closeOld">🔒 Eski ödevleri kapat</button>
      <button class="btn ghost sm" id="imp">⬇ JSON ile ekle</button>
      ${grade === 5 ? `<button class="btn ghost sm" id="seed">⭐ Hazır ödevleri yükle</button>` : ""}
      <button class="btn gold" id="nw">+ Yeni ödev</button></div></div>
    ${assignments.length ? `<div class="tbl-wrap"><table class="tbl"><tr><th>Hafta</th><th>Ödev</th><th>Ünite</th><th>Şubeler</th><th>Son gün</th><th class="c">Yapan</th><th class="c">Durum</th><th></th></tr>
      ${assignments.map((a) => { const n = submissions.filter((s) => s.assignmentId === a.id).length; const t = students.filter((s) => forSec(a, s.section)).length; return `<tr>
        <td class="c">${a.week || "–"}</td><td><b>${esc(a.title)}</b><br><span class="small muted">${a.items.length} soru${a.createdByName && a.createdBy !== me.email ? ` · ${esc(a.createdByName)}` : ""}</span></td><td class="small">${a.unit}. ${esc(unitName(a.unit))}</td>
        <td class="small">${a.sections?.length ? a.sections.join(", ") : "Hepsi"}</td><td class="small">${a.dueDate ? fmtDate(a.dueDate) : "–"}</td><td class="c">${n}/${t}</td>
        <td class="c"><button class="btn sm ${a.published ? "" : "ghost"}" data-pub="${a.id}">${a.published ? "Yayında" : "Taslak"}</button>${a.series && a.openDate && a.openDate > new Date().toISOString().slice(0, 10) ? `<br><span class="badge" title="Öğrenci bu tarihe kadar kilitli görür">📅 ${a.openDate.slice(8)}.${a.openDate.slice(5, 7)}'de açılır</span>` : ""}${a.published ? `<br><button class="btn sm ${a.closed ? "" : "ghost"}" data-close="${a.id}" style="margin-top:4px" title="Kapalı ödev öğrencinin listesinden kalkar, yapılamaz; sonuçlar kalır">${a.closed ? "🔒 Kapalı" : "🔓 Açık"}</button>` : ""}</td>
        <td><button class="btn ghost sm" data-msg="${a.id}" title="Duyuru / hatırlatma mesajı">📣</button> <button class="btn ghost sm" data-pv="${a.id}">👁</button> <button class="btn ghost sm" data-ed="${a.id}">✏️</button> <button class="btn ghost sm" data-cp="${a.id}">⧉</button> <button class="btn ghost sm" data-del="${a.id}">🗑</button></td></tr>`; }).join("")}
    </table></div>` : `<div class="card empty"><div class="big">📝</div><p>Henüz ödev yok. "Yeni ödev" ile başlayın${grade === 5 ? " ya da hazır ödevi yükleyin" : ""}.</p></div>`}
    <p class="small muted">"Taslak" ödevleri öğrenciler görmez. Yayına almak için düğmeye basın.</p>
    ${!me.admin ? `<div class="card" style="margin-top:18px"><h3>📚 Ödev havuzu</h3><p class="small muted" style="margin-top:-6px">Diğer öğretmenlerin hazırladığı ödevler. Önizleyin, beğendiğinizi "Sınıfıma ata" ile kendi şubelerinize kopyalayın; son günü ve yayın durumunu siz belirlersiniz.</p>
      ${pool.length ? `<div class="tbl-wrap"><table class="tbl"><tr><th>Ödev</th><th>Ünite</th><th>Hazırlayan</th><th></th></tr>${pool.map((a) => { const taken = assignments.some((x) => x.sourceId === a.id); return `<tr><td><b>${esc(a.title)}</b><br><span class="small muted">${a.items.length} soru</span></td><td class="small">${a.unit}. ${esc(unitName(a.unit))}</td><td class="small">${esc(a.createdByName || "Betül Hoca")}</td><td><button class="btn ghost sm" data-ppv="${a.id}">👁 Önizle</button> ${taken ? `<span class="badge great">✓ Atandı</span>` : `<button class="btn gold sm" data-take="${a.id}">➕ Sınıfıma ata</button>`}</td></tr>`; }).join("")}</table></div>` : `<p class="muted small">Havuzda henüz ödev yok.</p>`}</div>` : ""}
    ${me.admin && teachers.some((t) => !t.admin) && assignments.some((a) => !a.sections?.length) ? `<div class="remind" style="margin-top:12px">⚠️ <div><b>${assignments.filter((a) => !a.sections?.length).length} ödev tüm şubelere açık.</b> Diğer öğretmenin şubelerindeki öğrenciler de bu ödevleri görüyor. Kendi şubenize atasanız da diğer öğretmen bu ödevleri <b>Ödev havuzu</b>'ndan görüp kendi sınıfına atayabilir. ${mySecs().length ? `<button class="btn gold sm" id="fixSecs" style="margin-top:6px">Sadece benim şubelerime (${mySecs().map((x) => grade + "-" + x).join(", ")}) ata</button>` : "Ayarlar → Öğretmenler'den kendi şubelerinizi yazın."}</div></div>` : ""}`;
  if ($("#fixSecs")) $("#fixSecs").onclick = async () => { for (const a of assignments.filter((a) => !a.sections?.length)) { a.sections = mySecs(); await api.saveAssignment(a); } await reload(); vHw(m); toast("Ödevler sizin şubelerinize atandı", "ok"); };
  $("#nw").onclick = () => editor({ grade, unit: settings.currentUnit[grade] || 1, week: (Math.max(0, ...assignments.map((a) => a.week || 0)) + 1), title: "", description: "", sections: defaultSecs(), dueDate: "", attempts: settings.defaultAttempts, items: [], published: false });
  if ($("#seed")) $("#seed").onclick = async () => {
    for (const a of SEED_ASSIGNMENTS) if (!assignments.some((x) => x.title === a.title)) await api.saveAssignment({ ...structuredClone(a), sections: defaultSecs(), published: false });
    await reload(); vHw(m); toast("Hazır ödev taslak olarak eklendi", "ok");
  };
  $("#imp").onclick = importJson;
  $$("[data-close]").forEach((b) => b.onclick = async () => { const a = assignments.find((x) => x.id === b.dataset.close); a.closed = !a.closed; await api.saveAssignment(a); vHw(m); toast(a.closed ? "Ödev kapatıldı: öğrenciler artık göremez ve yapamaz" : "Ödev yeniden açıldı", "ok"); });
  $("#closeOld").onclick = () => {
    const list = assignments.filter((a) => a.published && !a.closed);
    if (!list.length) return toast("Açık ödev yok.");
    const { el, close } = modal(`<h3>🔒 Eski ödevleri kapat</h3><p class="small muted">İşaretli ödevler öğrencinin listesinden kalkar ve yapılamaz. Sonuçları sizde ve öğrencinin Gelişimim sekmesinde kalır. İstediğiniz zaman 🔓 ile tekrar açabilirsiniz.</p>
      <div style="max-height:50vh;overflow:auto">${list.map((a) => `<label class="row" style="gap:8px;padding:6px 0;border-bottom:1px solid #f0ece0;cursor:pointer;flex-wrap:nowrap"><input type="checkbox" data-cc="${a.id}" ${/kelime kamp/i.test(a.title) ? "" : "checked"} style="width:auto"><span><b>${esc(a.title)}</b><br><span class="small muted">${a.dueDate ? "Son gün " + fmtDate(a.dueDate) : "Son gün yok"}</span></span></label>`).join("")}</div>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn gold" id="ccGo">Seçilenleri kapat</button></div>`);
    el.querySelector("#ccGo").onclick = async () => {
      const ids = [...el.querySelectorAll("[data-cc]:checked")].map((c) => c.dataset.cc);
      for (const id of ids) { const a = assignments.find((x) => x.id === id); a.closed = true; await api.saveAssignment(a); }
      close(); vHw(m); toast(`${ids.length} ödev kapatıldı`, "ok");
    };
  };
  $$("[data-pub]").forEach((b) => b.onclick = async () => { const a = assignments.find((x) => x.id === b.dataset.pub); a.published = !a.published; await api.saveAssignment(a); vHw(m); toast(a.published ? "Ödev yayında" : "Taslağa alındı", "ok"); });
  $$("[data-ed]").forEach((b) => b.onclick = () => editor(structuredClone(assignments.find((x) => x.id === b.dataset.ed))));
  $$("[data-cp]").forEach((b) => b.onclick = () => { const a = structuredClone(assignments.find((x) => x.id === b.dataset.cp)); delete a.id; delete a.createdAt; a.title += " (kopya)"; a.published = false; editor(a); });
  $$("[data-pv]").forEach((b) => b.onclick = () => preview(assignments.find((x) => x.id === b.dataset.pv)));
  $$("[data-ppv]").forEach((b) => b.onclick = () => preview(pool.find((x) => x.id === b.dataset.ppv)));
  $$("[data-take]").forEach((b) => b.onclick = () => {
    const src = pool.find((x) => x.id === b.dataset.take); const a = structuredClone(src);
    delete a.id; delete a.createdAt; Object.assign(a, { sourceId: src.id, sections: mySecs(), published: false, dueDate: "", createdBy: me.email, createdByName: me.name || "" });
    editor(a); toast("Kopyalandı. Son günü seçip kaydedin, sonra yayına alın.");
  });
  $$("[data-msg]").forEach((b) => b.onclick = () => messages(assignments.find((x) => x.id === b.dataset.msg)));
  $$("[data-del]").forEach((b) => b.onclick = async () => { if (!confirm("Bu ödev silinsin mi? Öğrenci cevapları kalır ama ödev listeden kalkar.")) return; await api.deleteAssignment(b.dataset.del); await reload(); vHw(m); });
}

function importJson() {
  const { el, close } = modal(`<h3>JSON ile ödev ekle</h3><p class="small muted">Claude'un hazırladığı ödev kodunu buraya yapıştırın. Birden fazla ödev de olabilir.</p><p class="small" style="margin:0 0 6px"><b>Dosya seç:</b> <input type="file" id="jf" accept=".json,application/json" style="width:auto"></p><p class="small muted" style="margin:0 0 6px">ya da kodu yapıştırın:</p><textarea id="js" rows="12" style="font-family:monospace;font-size:.8rem"></textarea><div class="err" id="je"></div><button class="btn gold" id="jo">Ekle</button>`);
  el.querySelector("#jf").onchange = async (e) => { el.querySelector("#js").value = await e.target.files[0].text(); };
  el.querySelector("#jo").onclick = async () => {
    try {
      let d = JSON.parse(el.querySelector("#js").value);
      if (!Array.isArray(d)) d = [d];
      let skip = 0;
      // Firestore iç içe dizi kabul etmez: tablo satırlarını "a | b | c" metnine çevir
      d.forEach((a) => (a.items || []).forEach((it) => { if (Array.isArray(it.table)) it.table = it.table.map((r) => (Array.isArray(r) ? r.join(" | ") : r)); }));
      // aynı akademi adımı zaten varsa tekrar ekleme
      d = d.filter((a) => { const dup = a.series && assignments.some((x) => x.series === a.series && x.step === a.step); if (dup) skip++; return !dup; });
      for (const a of d) { if (!a.items?.length) throw new Error("Ödevde soru yok"); a.grade = a.grade || grade; a.published = !!(a.series && a.openDate); /* akademi adımları tarihle kendiliğinden açılır */ if (!a.sections?.length) a.sections = defaultSecs(); delete a.id; await api.saveAssignment(a); }
      close(); await reload(); draw(); toast(`${d.length} ödev eklendi${skip ? ` (${skip} tanesi zaten vardı, atlandı)` : ""}`, "ok");
    } catch (e) { el.querySelector("#je").textContent = "Kod okunamadı: " + e.message; }
  };
}

function preview(a) {
  const { el, close } = modal(`<div id="pvbox"></div>`, { wide: true });
  play(el.querySelector("#pvbox"), a, { onExit: close, onFinish: (ans) => { const r = computeResult(a, Object.fromEntries(ans.map((v, i) => [i, v]))); el.querySelector("#pvbox").innerHTML = `<div class="result"><div class="big">👀</div><h2>Önizleme bitti</h2><p>Puan: <b>${r.percent}</b> (kaydedilmedi)</p><button class="btn gold">Kapat</button></div>`; el.querySelector(".result .btn").onclick = close; } });
}

// Ödev düzenleyici
function editor(a) {
  const m = $("#main");
  const units = settings.units[grade] || [];
  const blank = {
    mcq: { type: "mcq", skill: "V", prompt: "", emoji: "", options: ["", "", "", ""], answer: 0 },
    listen: { type: "listen", skill: "L", audio: "", prompt: "Listen and choose.", options: ["", "", "", ""], answer: 0 },
    tf: { type: "tf", skill: "R", prompt: "", emoji: "", answer: true },
    fill: { type: "fill", skill: "G", prompt: "Choose the correct word.", text: "", options: ["", "", ""], answer: 0 },
    match: { type: "match", skill: "V", prompt: "Match.", pairs: [{ l: "", r: "" }, { l: "", r: "" }, { l: "", r: "" }, { l: "", r: "" }] },
    order: { type: "order", skill: "G", prompt: "Put the words in order.", words: [] },
    type: { type: "type", skill: "W", prompt: "", text: "", accept: [] },
    write: { type: "write", skill: "W", prompt: "", minWords: 5, points: 3 }
  };
  const itemHtml = (it, i) => {
    const skillSel = `<select data-f="skill">${Object.entries(SKILLS).map(([k, v]) => `<option value="${k}" ${it.skill === k ? "selected" : ""}>${v}</option>`).join("")}</select>`;
    let body = "";
    const opts = () => `<div class="small muted" style="margin:8px 0 4px">Seçenekler (doğru olanı işaretleyin)</div>${it.options.map((o, k) => `<div class="row" style="margin-bottom:6px"><input type="radio" name="ans${i}" data-ans="${k}" ${it.answer === k ? "checked" : ""} style="width:auto;flex:none"><input type="text" data-opt="${k}" value="${esc(o)}"></div>`).join("")}<button class="btn ghost sm" data-addopt>+ seçenek</button>`;
    if (it.type === "mcq") body = `<div class="row"><input type="text" data-f="prompt" placeholder="Soru" value="${esc(it.prompt)}"><input type="text" data-f="emoji" placeholder="Emoji (isteğe bağlı) 📏" value="${esc(it.emoji || "")}" style="max-width:150px"></div>${opts()}`;
    if (it.type === "listen") body = `<input type="text" data-f="audio" placeholder="Seslendirilecek İngilizce cümle" value="${esc(it.audio)}"><input type="text" data-f="prompt" placeholder="Yönerge" value="${esc(it.prompt)}" style="margin-top:6px">${opts()}`;
    if (it.type === "fill") body = `<input type="text" data-f="text" placeholder="Cümle — boşluk için ___ yazın. Örn: Can I ___ out?" value="${esc(it.text)}">${opts()}`;
    if (it.type === "tf") body = `<div class="row"><input type="text" data-f="prompt" placeholder="İfade" value="${esc(it.prompt)}"><input type="text" data-f="emoji" placeholder="Emoji" value="${esc(it.emoji || "")}" style="max-width:120px"><select data-f="answer" style="max-width:140px"><option value="true" ${it.answer ? "selected" : ""}>Doğru (True)</option><option value="false" ${!it.answer ? "selected" : ""}>Yanlış (False)</option></select></div>`;
    if (it.type === "match") body = `<input type="text" data-f="prompt" value="${esc(it.prompt)}">${it.pairs.map((p, k) => `<div class="row" style="margin-top:6px"><input type="text" data-pl="${k}" placeholder="Sol (kelime)" value="${esc(p.l)}"><span>↔</span><input type="text" data-pr="${k}" placeholder="Sağ (resim/anlam)" value="${esc(p.r)}"></div>`).join("")}<button class="btn ghost sm" data-addpair style="margin-top:6px">+ çift</button>`;
    if (it.type === "order") body = `<input type="text" data-f="prompt" value="${esc(it.prompt)}"><input type="text" data-words placeholder="Doğru cümle (kelimeler karışık gösterilir)" value="${esc((it.words || []).join(" "))}" style="margin-top:6px">`;
    if (it.type === "type") body = `<input type="text" data-f="prompt" placeholder="Yönerge / soru" value="${esc(it.prompt)}"><input type="text" data-f="text" placeholder="Cümle (boşluk için ___) — isteğe bağlı" value="${esc(it.text || "")}" style="margin-top:6px"><input type="text" data-acc placeholder="Kabul edilen cevaplar, | ile ayırın: play football | play basketball" value="${esc((it.accept || []).join(" | "))}" style="margin-top:6px">`;
    if (it.type === "write") body = `<input type="text" data-f="prompt" placeholder="Yazma görevi" value="${esc(it.prompt)}"><div class="row" style="margin-top:6px"><label class="small" style="margin:0">En az kelime</label><input type="number" data-f="minWords" value="${it.minWords || 1}" style="max-width:90px"><label class="small" style="margin:0">Puan</label><input type="number" data-f="points" value="${it.points || 3}" style="max-width:90px"></div>`;
    return `<div class="item-ed" data-i="${i}"><div class="row between" style="margin-bottom:8px"><span><span class="tag">${i + 1}</span> <b>${ITEM_TYPES[it.type]}</b></span>
      <span class="row" style="gap:6px">${skillSel}<button class="btn ghost sm" data-up>↑</button><button class="btn ghost sm" data-dn>↓</button><button class="btn ghost sm" data-rm>🗑</button></span></div>${body}</div>`;
  };
  const render = () => {
    m.innerHTML = `<div class="row between"><h2>${a.id ? "Ödevi düzenle" : "Yeni ödev"}</h2><div class="row"><button class="btn ghost" id="cn">Vazgeç</button><button class="btn ghost" id="pv">👁 Önizle</button><button class="btn gold" id="sv">Kaydet</button></div></div>
    <div class="card stack">
      <div class="row"><div style="flex:3;min-width:220px"><label>Başlık</label><input type="text" id="t" value="${esc(a.title)}" placeholder="Örn. Classroom Life — Word Practice"></div>
      <div style="flex:1;min-width:100px"><label>Hafta</label><input type="number" id="w" value="${a.week || ""}"></div></div>
      <div class="row"><div style="flex:2;min-width:200px"><label>Ünite</label><select id="u">${units.map((n, k) => `<option value="${k + 1}" ${a.unit === k + 1 ? "selected" : ""}>${k + 1}. ${esc(n)}</option>`).join("")}</select></div>
      <div style="flex:1;min-width:150px"><label>Son gün</label><input type="date" id="d" value="${a.dueDate || ""}"></div>
      <div style="flex:1;min-width:110px"><label>Çözme hakkı</label><input type="number" id="at" min="1" max="9" value="${a.attempts || 1}"></div></div>
      <div><label>Şubeler <span class="muted small">(hiçbiri seçili değilse hepsi)</span></label><div class="row">${sections().map((s) => `<label class="badge" style="margin:0;cursor:pointer"><input type="checkbox" data-sec="${s}" ${a.sections?.includes(s) ? "checked" : ""} style="width:auto"> ${grade}-${s}</label>`).join("")}</div></div>
      <div><label>Açıklama</label><input type="text" id="ds" value="${esc(a.description || "")}"></div>
    </div>
    <h3 style="margin-top:22px">Sorular (${a.items.length})</h3>
    <div id="items">${a.items.map(itemHtml).join("")}</div>
    <div class="card" style="margin-top:14px"><b>Soru ekle:</b><div class="row" style="margin-top:8px">${Object.entries(ITEM_TYPES).map(([k, v]) => `<button class="btn ghost sm" data-add="${k}">+ ${v}</button>`).join("")}</div></div>`;
    $("#cn").onclick = () => draw();
    $("#pv").onclick = () => { collect(); preview(a); };
    $("#sv").onclick = save;
    $$("[data-add]").forEach((b) => b.onclick = () => { collect(); a.items.push(structuredClone(blank[b.dataset.add])); render(); $("#items").lastElementChild?.scrollIntoView({ behavior: "smooth" }); });
    $$(".item-ed").forEach((box) => {
      const i = Number(box.dataset.i);
      box.querySelector("[data-up]").onclick = () => { collect(); if (i > 0) [a.items[i - 1], a.items[i]] = [a.items[i], a.items[i - 1]]; render(); };
      box.querySelector("[data-dn]").onclick = () => { collect(); if (i < a.items.length - 1) [a.items[i + 1], a.items[i]] = [a.items[i], a.items[i + 1]]; render(); };
      box.querySelector("[data-rm]").onclick = () => { collect(); a.items.splice(i, 1); render(); };
      const ao = box.querySelector("[data-addopt]"); if (ao) ao.onclick = () => { collect(); a.items[i].options.push(""); render(); };
      const ap = box.querySelector("[data-addpair]"); if (ap) ap.onclick = () => { collect(); a.items[i].pairs.push({ l: "", r: "" }); render(); };
    });
  };
  const collect = () => {
    a.title = $("#t").value.trim(); a.week = Number($("#w").value) || 0; a.unit = Number($("#u").value); a.dueDate = $("#d").value;
    a.attempts = Math.max(1, Number($("#at").value) || 1); a.description = $("#ds").value.trim();
    a.sections = $$("[data-sec]").filter((c) => c.checked).map((c) => c.dataset.sec);
    $$(".item-ed").forEach((box) => {
      const it = a.items[Number(box.dataset.i)];
      box.querySelectorAll("[data-f]").forEach((f) => { const k = f.dataset.f; let v = f.value; if (k === "answer") v = v === "true"; if (k === "minWords" || k === "points") v = Number(v) || 1; it[k] = v; });
      if (it.options) { it.options = [...box.querySelectorAll("[data-opt]")].map((x) => x.value); const r = box.querySelector("[data-ans]:checked"); it.answer = r ? Number(r.dataset.ans) : 0; }
      if (it.pairs) it.pairs = [...box.querySelectorAll("[data-pl]")].map((x, k) => ({ l: x.value, r: box.querySelector(`[data-pr="${k}"]`).value }));
      const w = box.querySelector("[data-words]"); if (w) it.words = w.value.trim().split(/\s+/).filter(Boolean);
      const ac = box.querySelector("[data-acc]"); if (ac) it.accept = ac.value.split("|").map((x) => x.trim()).filter(Boolean);
      if (!it.emoji) delete it.emoji;
    });
  };
  const save = async () => {
    collect();
    if (!a.title) return toast("Başlık yazın", "bad");
    if (!a.items.length) return toast("En az bir soru ekleyin", "bad");
    if (!me.admin && !a.sections.length) a.sections = mySecs();
    if (!a.createdBy) { a.createdBy = me.email || ""; a.createdByName = me.name || (me.admin ? SITE.teacher : ""); }
    a.items.forEach((it) => { if (it.options) it.options = it.options.filter((o, k) => o.trim() || k === it.answer); if (it.pairs) it.pairs = it.pairs.filter((p) => p.l.trim() && p.r.trim()); });
    $("#sv").disabled = true;
    try { await api.saveAssignment(a); await reload(); view = "hw"; draw(); toast("Ödev kaydedildi", "ok"); }
    catch (e) { toast(friendlyError(e), "bad"); $("#sv").disabled = false; }
  };
  render();
}

// ---------------------------------------------------------------- Sonuçlar
function boxCell(st) {
  const fixed = new Set(practices.find((p) => p.uid === st.uid)?.fixed || []);
  let left = 0;
  assignments.forEach((a) => { const x = subOf(a.id, st.uid); if (!x?.correct || a.series) return; a.items.forEach((it, i) => { const c = x.correct[i]; if (it.type !== "write" && c != null && c < 1 && !fixed.has(`${a.id}:${i}`)) left++; }); });
  if (!left && !fixed.size) return `<span class="muted">–</span>`;
  return `${left ? `<b style="color:#d64545">${left}</b>` : `<span title="Kutu boş">✅</span>`}${fixed.size ? `<br><span class="small muted">✓${fixed.size}</span>` : ""}`;
}
// Ödev takibi: öğrenci × ödev tablosu + kopyalanabilir "yapmayanlar" listesi
let trkGroup = "kamp";
function vTrack(m) {
  const today = new Date().toISOString().slice(0, 10);
  const pub = assignments.filter((a) => a.published).sort((x, y) => (x.week || 0) - (y.week || 0) || (x.createdAt || 0) - (y.createdAt || 0));
  const G = {
    kamp: ["⛺ Kelime Kampı", pub.filter((a) => /Kelime Kampı/i.test(a.title))],
    open: ["📝 Açık ödevler", pub.filter((a) => !a.series && !a.closed && !(a.dueDate && a.dueDate < today))],
    dn: ["🏁 Deneme Akademisi (açılmış adımlar)", pub.filter((a) => a.series && !a.bonus && !(a.openDate && a.openDate > today))],
    tk: ["🎯 Akademi takviye adımları", pub.filter((a) => a.series && a.bonus)],
    all: ["📚 Tüm ödevler", pub.filter((a) => !a.series)]
  };
  if (!G[trkGroup]) trkGroup = "kamp";
  const [gName, as] = G[trkGroup];
  const studs = visStudents().sort((x, y) => String(x.section).localeCompare(y.section) || Number(x.no) - Number(y.no));
  const done = (a, s) => { const x = subOf(a.id, s.uid); return a.series ? x && (x.passes || 0) >= (a.passNeed || 1) : !!x; };
  const rows = studs.map((s) => { const mine = as.filter((a) => forSec(a, s.section)); const miss = mine.filter((a) => !done(a, s)); return { s, mine, miss }; });
  const lab = (a, i) => (/Kelime Kampı\s*(\d+)/i.exec(a.title) || [])[1] || String(i + 1);
  const missRows = rows.filter((r) => r.miss.length), full = rows.filter((r) => r.mine.length && !r.miss.length);
  const txt = () => {
    const hide = $("#trkNo")?.checked;
    const nm = (s) => hide ? `${s.no}` : `${s.no} ${s.name}`;
    return `${gName} — eksik ödevi olanlar (${missRows.length}):\n` + missRows.map((r) => `• ${nm(r.s)}: ${r.miss.length === r.mine.length ? "hiçbirini yapmadı ❗" : r.miss.length + " eksik (" + r.miss.map((a) => lab(a, as.indexOf(a))).join(", ") + ")"}`).join("\n")
      + (full.length ? `\n\n✅ Hepsini tamamlayanlar (${full.length}): ` + full.map((r) => hide ? r.s.no : r.s.name.split(" ")[0]).join(", ") + " 👏" : "")
      + (as.some((a) => a.dueDate) ? `\n\n⏰ Son gün: ${fmtDate(as.map((a) => a.dueDate).filter(Boolean).sort().pop())}` : "") + `\n🔗 ${siteUrl()}`;
  };
  m.innerHTML = `<div class="row between"><h2 style="margin:0">📋 Ödev takibi</h2>${secSelect()}</div>
    <div class="row" style="gap:6px;margin:12px 0;flex-wrap:wrap">${Object.entries(G).map(([k, [n, l]]) => `<button class="btn sm ${k === trkGroup ? "gold" : "ghost"}" data-trk="${k}">${n} (${l.length})</button>`).join("")}</div>
    ${!as.length ? `<div class="card empty"><p>Bu grupta ödev yok.</p></div>` : `
    <div class="card"><div class="row between"><h3 style="margin:0">Eksik ödevi olanlar: ${missRows.length} · Hepsini yapan: ${full.length}</h3>
      <span class="row" style="gap:6px"><label class="small" style="margin:0"><input type="checkbox" id="trkNo" style="width:auto"> İsimleri gizle (sadece numara)</label><button class="btn gold sm" id="trkCp">📋 Listeyi kopyala</button><button class="btn ghost sm" id="trkWa">📲 WhatsApp</button><button class="btn gold sm" id="trkImg">🖼️ Görsel indir (veliler için)</button></span></div>
      <textarea id="trkTxt" rows="8" style="margin-top:10px;font-size:.88rem" readonly></textarea></div>
    <div class="card"><div style="overflow:auto"><table class="tbl"><tr><th>No</th><th>Ad Soyad</th>${as.map((a, i) => `<th class="c" title="${esc(a.title)}">${lab(a, i)}</th>`).join("")}<th class="c">Eksik</th></tr>
      ${rows.map((r) => `<tr><td>${r.s.no}</td><td style="white-space:nowrap">${esc(r.s.name)}</td>${as.map((a) => !forSec(a, r.s.section) ? `<td class="c muted">·</td>` : done(a, r.s) ? `<td class="c" style="background:#e6f6ee">✅<small style="display:block;font-size:.65rem">${best(subOf(a.id, r.s.uid)) ?? ""}</small></td>` : `<td class="c" style="background:#fde2e2">❌</td>`).join("")}<td class="c"><b style="color:${r.miss.length ? "var(--red)" : "var(--green)"}">${r.miss.length}</b></td></tr>`).join("")}</table></div>
      <p class="small muted" style="margin-top:8px">${as.map((a, i) => `<b>${lab(a, i)}</b> = ${esc(a.title)}`).join(" · ")}</p></div>`}`;
  bindSec(() => vTrack(m));
  $$("[data-trk]").forEach((b) => b.onclick = () => { trkGroup = b.dataset.trk; vTrack(m); });
  const box = $("#trkTxt"); if (!box) return;
  const upd = () => { box.value = txt(); }; upd(); $("#trkNo").onchange = upd;
  $("#trkCp").onclick = () => { navigator.clipboard?.writeText(box.value); toast("Liste kopyalandı", "ok"); };
  $("#trkWa").onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(box.value), "_blank");
  $("#trkImg").onclick = () => {
    const R = rows.filter((r) => r.mine.length), hide = $("#trkNo").checked;
    let url = null, cv = null;
    try { cv = trackImage(gName, as, R, lab, done, hide); url = cv.toDataURL("image/png"); } catch (e) { console.error(e); }
    trackModal(gName, as, R, lab, done, hide, cv, url);
  };
}
// Görsel penceresi: PNG (paylaş/indir) + her ihtimale karşı HTML kart (ekran görüntüsü alınabilir)
function trackModal(title, as, rows, lab, done, hide, cv, url) {
  const fname = `${title.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")}-durum.png`;
  const due = as.map((a) => a.dueDate).filter(Boolean).sort().pop(), full = rows.filter((r) => !r.miss.length).length;
  const card = `<div class="trk-card"><div class="trk-h"><b>${esc(title.replace(/^\S+\s/, ""))} · Kim nerede?</b><small>${grade}. sınıf · ${new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} · ✅ ${full}/${rows.length} tamamladı</small></div>
    <table><tr><th>${hide ? "No" : "Öğrenci"}</th>${as.map((a, i) => `<th>${lab(a, i)}</th>`).join("")}<th></th></tr>
    ${rows.map((r) => { const d = r.mine.length - r.miss.length; return `<tr><td>${hide ? r.s.no : esc(r.s.no + " " + r.s.name)}</td>${as.map((a) => `<td><i class="${done(a, r.s) ? "ok" : ""}">${done(a, r.s) ? "✓" : "–"}</i></td>`).join("")}<td><b>${d === r.mine.length ? "🏆" : d + "/" + r.mine.length}</b></td></tr>`; }).join("")}</table>
    <p>${due ? `⏰ Son gün: ${fmtDate(due)} · ` : ""}Eksiği olan öğrencilerimizi destekleyelim! 💛</p><small class="trk-f">Hazırlayan: Betül Dönmez · English with Betül Hoca</small></div>`;
  const { el } = modal(`<h3>🖼️ Veli görseli</h3>
    ${url ? `<img src="${url}" alt="" style="width:100%;border-radius:12px;border:1px solid var(--line)" id="imPng">
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn gold" id="imShare">📲 Paylaş / Fotoğraflara kaydet</button><button class="btn ghost" id="imDl">⬇ İndir</button></div>
    <p class="small muted" style="margin:8px 0 14px">Düğme çalışmazsa görselin üzerine <b>basılı tut → Fotoğraflara Ekle</b>.</p>` : ""}
    <p class="small muted" style="margin:0 0 6px">${url ? "Ya da aşağıdaki kartın" : "Aşağıdaki kartın"} <b>ekran görüntüsünü</b> alıp gönderebilirsin:</p>${card}`, { wide: true });
  if (!url) return;
  el.querySelector("#imDl").onclick = () => { const a = document.createElement("a"); a.download = fname; a.href = url; document.body.appendChild(a); a.click(); a.remove(); };
  el.querySelector("#imShare").onclick = async () => {
    try {
      const b = await (await fetch(url)).blob(), f = new File([b], fname, { type: "image/png" });
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title });
      else el.querySelector("#imDl").click();
    } catch (e) { if (e?.name !== "AbortError") toast("Paylaşılamadı; görsele basılı tutup kaydedin", "bad"); }
  };
}
// Veliler için PNG: lacivert + altın, her öğrenci bir satır
function trackImage(title, as, rows, lab, done, hide) {
  const W = 1080, rowH = 54, top = 230, n = as.length, nameW = 330, cell = Math.min(90, Math.floor((W - nameW - 48 - 250) / n));
  const F = (w, sz) => `${w} ${sz}px "Nunito", "Segoe UI", system-ui, sans-serif`;
  // adım açıklamaları: satırlara böl (kesilmesin)
  const mg = document.createElement("canvas").getContext("2d"); mg.font = F(700, 20);
  const legend = []; let ln = "";
  as.map((a, i) => `${lab(a, i)}: ${a.title.replace(/^.*?—\s*/, "").replace(/\p{Extended_Pictographic}|\uFE0F/gu, "").replace(/\s+/g, " ").trim()}`).forEach((t) => {
    const nx = ln ? ln + "  ·  " + t : t;
    if (mg.measureText(nx).width > W - 96 && ln) { legend.push(ln); ln = t; } else ln = nx;
  }); if (ln) legend.push(ln);
  const H = top + rows.length * rowH + 130 + legend.length * 30, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  const rr = (x, y, w, h, r, fill) => { r = Math.min(r, h / 2, w / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = fill; g.fill(); };
  g.fillStyle = "#f7f5ef"; g.fillRect(0, 0, W, H);
  const hg = g.createLinearGradient(0, 0, W, 0); hg.addColorStop(0, "#142850"); hg.addColorStop(1, "#27497a");
  g.fillStyle = hg; g.fillRect(0, 0, W, 170);
  g.fillStyle = "#e2c25a"; g.fillRect(0, 170, W, 6);
  const ttl = title.replace(/^\S+\s/, "") + " · Kim nerede?"; let ts = 46; g.font = F(900, ts);
  while (g.measureText(ttl).width > W - 96 && ts > 26) { ts -= 2; g.font = F(900, ts); }
  g.fillStyle = "#fff"; g.fillText(ttl, 48, 78);
  g.font = F(700, 24); g.fillStyle = "#e2c25a"; g.fillText(`${grade}. sınıf · ${new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} itibarıyla`, 48, 122);
  const fullN = rows.filter((r) => !r.miss.length).length;
  g.fillStyle = "#fff"; g.font = F(800, 24); g.textAlign = "right"; g.fillText(`✅ Tamamlayan: ${fullN} / ${rows.length}`, W - 48, 122); g.textAlign = "left";
  g.fillStyle = "#142850"; g.font = F(900, 22);
  g.fillText(hide ? "No" : "Öğrenci", 48, top - 22);
  as.forEach((a, i) => { g.textAlign = "center"; g.fillText(lab(a, i), nameW + i * cell + cell / 2, top - 22); });
  g.fillText("Durum", nameW + n * cell + 95, top - 22); g.textAlign = "left";
  rows.forEach((r, k) => {
    const y = top + k * rowH;
    if (k % 2 === 0) rr(32, y - 4, W - 64, rowH - 4, 12, "#fff");
    g.fillStyle = "#142850"; g.font = F(800, 22);
    const nm = hide ? `${r.s.no}` : `${r.s.no}  ${r.s.name}`;
    g.fillText(nm.length > 26 ? nm.slice(0, 25) + "…" : nm, 48, y + 30);
    as.forEach((a, i) => {
      const x = nameW + i * cell + (cell - 40) / 2, ok = done(a, r.s);
      rr(x, y + 5, 40, 36, 10, ok ? "#1f9d63" : "#e5e7ec");
      g.fillStyle = ok ? "#fff" : "#9aa5b8"; g.font = F(900, 22); g.textAlign = "center"; g.fillText(ok ? "✓" : "–", x + 20, y + 31); g.textAlign = "left";
    });
    const d = r.mine.length - r.miss.length, bx = nameW + n * cell + 20, bw = 150;
    rr(bx, y + 14, bw, 18, 9, "#e5e7ec");
    if (d) rr(bx, y + 14, Math.max(18, bw * d / r.mine.length), 18, 9, d === r.mine.length ? "#1f9d63" : "#e2c25a");
    g.fillStyle = "#142850"; g.font = F(900, 20); g.fillText(d === r.mine.length ? "🏆" : `${d}/${r.mine.length}`, bx + bw + 10, y + 30);
  });
  const fy = top + rows.length * rowH + 40;
  g.fillStyle = "#5b6475"; g.font = F(700, 20);
  legend.forEach((t, i) => g.fillText(t, 48, fy + i * 30));
  const fy2 = fy + (legend.length - 1) * 30;
  const due = as.map((a) => a.dueDate).filter(Boolean).sort().pop();
  g.fillStyle = "#142850"; g.font = F(900, 24); g.fillText(due ? `⏰ Son gün: ${fmtDate(due)}  ·  Eksiği olan öğrencilerimizi destekleyelim! 💛` : "Eksiği olan öğrencilerimizi destekleyelim! 💛", 48, fy2 + 44);
  g.fillStyle = "#c9a227"; g.font = F(800, 18); g.textAlign = "right"; g.fillText("Hazırlayan: Betül Dönmez · English with Betül Hoca", W - 48, fy2 + 84); g.textAlign = "left";
  return c;
}

function vRes(m) {
  const as = assignments.filter((a) => a.published).slice().reverse();
  const studs = visStudents();
  m.innerHTML = `<div class="row between"><h2>Sonuçlar</h2><div class="row">${secSelect()}<button class="btn ghost sm" id="csv">⬇ Excel (CSV)</button></div></div>
    <p class="small muted">Hücreye tıklayarak öğrencinin cevaplarını görebilir, yazma sorularını puanlayabilirsiniz. ✍️ = puanlanmayı bekleyen yazma.</p>
    ${!as.length || !studs.length ? `<div class="card empty"><p>Gösterilecek sonuç yok.</p></div>` : `<div class="tbl-wrap"><table class="tbl"><tr><th>Şube</th><th>No</th><th>Ad Soyad</th>${as.map((a) => `<th class="c" title="${esc(a.title)}">${a.week ? a.week + ". hf" : ""}<br><span class="small">${esc(a.title.slice(0, 18))}</span></th>`).join("")}<th class="c" title="Tekrar kutusunda kalan yanlış soru · düzelttiği soru">🔁 Kutu</th><th class="c">Ort.</th></tr>
    ${studs.map((s) => { const ps = []; return `<tr><td>${s.section}</td><td>${s.no}</td><td>${esc(s.name)}</td>${as.map((a) => { if (!forSec(a, s.section)) return `<td class="c muted">·</td>`; const x = subOf(a.id, s.uid); if (!x) return `<td class="c"><span class="muted">–</span></td>`; ps.push(best(x)); return `<td class="c"><span class="cell-score score ${pctClass(best(x))}" data-sub="${a.id}|${s.uid}">${best(x)}${x.writeTotal && !x.writingGraded ? " ✍️" : ""}</span></td>`; }).join("")}<td class="c">${boxCell(s)}</td><td class="c"><b>${avg(ps) ?? "–"}</b></td></tr>`; }).join("")}
    <tr><td colspan="3"><b>Ortalama</b></td>${as.map((a) => { const v = avg(studs.map((s) => subOf(a.id, s.uid)).filter(Boolean).map(best)); return `<td class="c"><b>${v ?? "–"}</b></td>`; }).join("")}<td></td><td></td></tr></table></div>`}`;
  bindSec(() => vRes(m));
  $$("[data-sub]").forEach((c) => c.onclick = () => { const [aid, uid] = c.dataset.sub.split("|"); subModal(aid, uid); });
  $("#csv").onclick = () => {
    const rows = [["Şube", "No", "Ad Soyad", ...as.map((a) => a.title), "Ortalama"]];
    studs.forEach((s) => { const ps = as.map((a) => best(subOf(a.id, s.uid))); rows.push([`${grade}-${s.section}`, s.no, s.name, ...ps.map((p) => p ?? ""), avg(ps.filter((p) => p != null)) ?? ""]); });
    download(`sonuclar-${grade}${secFilter}.csv`, rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n"));
  };
}

function subModal(aid, uid, after) {
  const a = assignments.find((x) => x.id === aid), s = students.find((x) => x.uid === uid), sub = subOf(aid, uid);
  const wp = { ...(sub.autoWP || {}), ...(sub.writingPoints || {}) };
  const { el, close } = modal(`<h3>${esc(s.name)} · ${esc(a.title)}</h3>
    <p class="small muted">${sub.attempts} deneme · en iyi ${best(sub)} · son ${sub.percent} · ${new Date(sub.submittedAt).toLocaleString("tr-TR")}</p>${awayLine(a, sub)}
    ${a.items.map((it, i) => { const c = sub.correct?.[i]; return `<div class="item-ed"><div class="row between"><b class="small">${i + 1}. ${esc(itemSummary(it))}</b><span>${it.type === "write" ? "✍️" : c === 1 ? "✅" : c > 0 ? "🟡" : "❌"}</span></div>
      <p class="small" style="margin:4px 0 0">Cevap: <b>${esc(answerText(it, sub.answers?.[i]))}</b></p>
      ${it.type === "write" ? `<div class="row" style="margin-top:6px"><label class="small" style="margin:0">Puan (0–${itemPoints(it)})</label><input type="number" min="0" max="${itemPoints(it)}" data-wp="${i}" value="${wp[i] ?? ""}" style="max-width:90px"></div>` : c !== 1 ? `<p class="small" style="margin:2px 0 0;color:var(--green)">Doğrusu: ${esc(correctText(it))}</p>` : ""}</div>`; }).join("")}
    ${a.items.some((it) => it.type === "write") ? `<button class="btn gold" id="swp" style="margin-top:12px">Yazma puanını kaydet</button>` : ""}`, { wide: true });
  const b = el.querySelector("#swp");
  if (b) b.onclick = async () => {
    el.querySelectorAll("[data-wp]").forEach((x) => { if (x.value !== "") wp[x.dataset.wp] = Math.min(Number(x.max), Math.max(0, Number(x.value))); });
    const r = computeResult(a, sub.answers || {}, wp, sub.hints);
    const patch = { writingPoints: wp, writingGraded: r.writingGraded, percent: r.percent, best: r.percent };
    try { await api.saveSubmission({ ...sub, ...patch }); Object.assign(sub, patch); close(); (after || (() => vRes($("#main"))))(); toast("Puan kaydedildi", "ok"); }
    catch (e) { toast(friendlyError(e), "bad"); }
  };
}

// ---------------------------------------------------------------- Geri bildirim
// Her öğrenciye bugüne kadarki ödevlerinden kişisel mesaj (taslak → düzenle → gönder)
function lettersModal(after) {
  const studs = visStudents().sort((x, y) => String(x.section).localeCompare(y.section) || Number(x.no) - Number(y.no));
  const { el, close } = modal(`<h3>💌 Kişisel mesajlar</h3>
    <p class="small muted">Her öğrencinin bugüne kadarki ödevlerine, puanlarına, becerilerine ve serisine göre yazıldı. İstediğini düzelt, istemediğinin işaretini kaldır. Öğrenci mesajı <b>💬 Geri bildirim</b> sekmesinde en üstte, kendi adıyla görür. Tekrar gönderirsen eskisinin yerine geçer.</p>
    <div class="row" style="gap:8px;margin-bottom:10px"><button class="btn gold" id="lSend">📨 Seçilenleri gönder</button><button class="btn ghost sm" id="lAll">Tümünü seç / kaldır</button><span class="small muted" id="lCnt"></span></div>
    <div class="stack" style="max-height:62vh;overflow:auto">${studs.map((st) => {
      const old = feedback.find((f) => f.uid === st.uid && f.week === LETTER_WEEK);
      return `<div class="card" data-lu="${st.uid}" style="padding:12px"><label class="row" style="gap:8px;cursor:pointer"><input type="checkbox" data-lc checked style="width:auto"><b>${st.section}·${st.no} ${esc(st.name)}</b>${old ? `<span class="badge ok">daha önce gönderildi</span>` : ""}</label>
        <textarea data-lt rows="9" style="margin-top:8px;font-size:.9rem;line-height:1.45">${esc(personalLetter(st, stuCtx(st)))}</textarea></div>`;
    }).join("") || `<p>Öğrenci yok.</p>`}</div>`, { wide: true });
  const cnt = () => { el.querySelector("#lCnt").textContent = `${el.querySelectorAll("[data-lc]:checked").length}/${studs.length} seçili`; };
  el.querySelectorAll("[data-lc]").forEach((c) => c.onchange = cnt); cnt();
  el.querySelector("#lAll").onclick = () => { const all = [...el.querySelectorAll("[data-lc]")], on = !all.every((c) => c.checked); all.forEach((c) => (c.checked = on)); cnt(); };
  el.querySelector("#lSend").onclick = async () => {
    const b = el.querySelector("#lSend"); b.disabled = true; let n = 0;
    try {
      for (const box of el.querySelectorAll("[data-lu]")) {
        if (!box.querySelector("[data-lc]").checked) continue;
        const st = students.find((x) => x.uid === box.dataset.lu), note = box.querySelector("[data-lt]").value.trim(); if (!note) continue;
        await api.saveFeedback({ uid: st.uid, grade, section: st.section, week: LETTER_WEEK, stars: 0, note, strength: "", work: "", title: LETTER_TITLE, letter: true });
        n++; b.textContent = `Gönderiliyor… ${n}`;
      }
      feedback = await api.listFeedback(grade); toast(`💌 ${n} öğrenciye kişisel mesaj gönderildi`, "ok"); close(); after?.();
    } catch (e) { toast(friendlyError(e), "bad"); b.disabled = false; b.textContent = "📨 Seçilenleri gönder"; }
  };
}

function vFb(m) {
  const weeks = [...new Set(assignments.map((a) => a.week).filter(Boolean))].sort((x, y) => y - x);
  let week = Number(m.dataset.week) || weeks[0] || 1;
  const studs = visStudents();
  const wAs = assignments.filter((a) => a.week === week && a.published);
  m.innerHTML = `<div class="row between"><h2>Haftalık geri bildirim</h2><div class="row">${secSelect()}
      <select id="wk" style="width:auto">${[...new Set([...weeks, week])].sort((x, y) => y - x).map((w) => `<option value="${w}" ${w === week ? "selected" : ""}>${w}. hafta</option>`).join("")}<option value="new">+ başka hafta</option></select>
      <button class="btn gold sm" id="letters">💌 Kişisel mesajlar</button><button class="btn ghost sm" id="auto">✨ Boşları otomatik doldur</button><button class="btn ghost sm" id="prt">🖨 Kartları yazdır</button><button class="btn gold" id="sall">Hepsini kaydet</button></div></div>
    <p class="small muted">Öğrenciler yazdıklarınızı kendi sayfalarındaki "Geri bildirimler" bölümünde görür. Hızlı yorum için çiplere dokunun.</p>
    <div class="stack">${studs.map((s) => {
      const f = feedback.find((x) => x.uid === s.uid && x.week === week) || {};
      const sc = wAs.filter((a) => forSec(a, s.section)).map((a) => { const x = subOf(a.id, s.uid); return x ? `<span class="badge ${pctClass(best(x))}">${best(x)}</span>` : `<span class="badge late">yapmadı</span>`; }).join(" ");
      return `<div class="card" data-fu="${s.uid}" style="padding:16px"><div class="row between"><b>${s.section}·${s.no} ${esc(s.name)}</b><span>${sc || '<span class="muted small">bu hafta ödev yok</span>'}</span></div>
        <div class="row" style="margin-top:8px"><span class="stars" style="font-size:1.5rem;cursor:pointer" data-stars="${f.stars || 0}">${[1, 2, 3, 4, 5].map((k) => `<span data-k="${k}">${k <= (f.stars || 0) ? "★" : "☆"}</span>`).join("")}</span>
        <input type="text" data-n placeholder="Öğretmen notu" value="${esc(f.note || "")}" style="flex:3;min-width:220px"></div>
        <div class="row" style="margin-top:6px"><input type="text" data-s placeholder="💪 Güçlü yanı" value="${esc(f.strength || "")}" style="flex:1;min-width:160px"><input type="text" data-w placeholder="🎯 Çalışması gereken" value="${esc(f.work || "")}" style="flex:1;min-width:160px"></div>
        <div class="row" style="margin-top:6px;gap:4px">${COMMENT_TEMPLATES.map((t, k) => `<button class="btn ghost sm" data-tpl="${k}" style="font-size:.75rem;padding:3px 8px">${esc(t.slice(0, 28))}…</button>`).join("")}</div></div>`;
    }).join("") || `<div class="card empty"><p>Öğrenci yok.</p></div>`}</div>`;
  bindSec(() => vFb(m));
  $("#letters").onclick = () => lettersModal(() => vFb(m));
  $("#wk").onchange = (e) => { let v = e.target.value; if (v === "new") v = prompt("Hafta numarası?", String(week + 1)); if (v) { m.dataset.week = v; vFb(m); } };
  $$("[data-stars]").forEach((st) => st.querySelectorAll("[data-k]").forEach((x) => x.onclick = () => { const k = Number(x.dataset.k); st.dataset.stars = st.dataset.stars == k ? 0 : k; st.querySelectorAll("[data-k]").forEach((y) => (y.textContent = Number(y.dataset.k) <= Number(st.dataset.stars) ? "★" : "☆")); }));
  $$("[data-tpl]").forEach((b) => b.onclick = () => { const inp = b.closest("[data-fu]").querySelector("[data-n]"); const t = COMMENT_TEMPLATES[b.dataset.tpl]; inp.value = inp.value ? inp.value + " " + t : t; });
  $("#auto").onclick = () => {
    $$("[data-fu]").forEach((box) => {
      const s = students.find((x) => x.uid === box.dataset.fu);
      const ps = wAs.filter((a) => forSec(a, s.section)).map((a) => best(subOf(a.id, s.uid)));
      const done = ps.filter((p) => p != null); const p = avg(done);
      const stars = box.querySelector("[data-stars]");
      if (!box.querySelector("[data-n]").value) box.querySelector("[data-n]").value = !ps.length ? "" : !done.length ? COMMENT_TEMPLATES[5] : p >= 85 ? COMMENT_TEMPLATES[0] : p >= 60 ? "Güzel bir hafta! Yanlış yaptığın soruları bir kez daha incele." : COMMENT_TEMPLATES[2];
      if (Number(stars.dataset.stars) === 0 && ps.length) { const k = !done.length ? 1 : p >= 90 ? 5 : p >= 75 ? 4 : p >= 60 ? 3 : 2; stars.dataset.stars = k; stars.querySelectorAll("[data-k]").forEach((y) => (y.textContent = Number(y.dataset.k) <= k ? "★" : "☆")); }
    });
    toast("Boş olanlar dolduruldu, kontrol edip kaydedin");
  };
  $("#sall").onclick = async () => {
    $("#sall").disabled = true; let n = 0;
    try {
      for (const box of $$("[data-fu]")) {
        const s = students.find((x) => x.uid === box.dataset.fu);
        const f = { uid: s.uid, grade, section: s.section, week, stars: Number(box.querySelector("[data-stars]").dataset.stars) || 0, note: box.querySelector("[data-n]").value.trim(), strength: box.querySelector("[data-s]").value.trim(), work: box.querySelector("[data-w]").value.trim() };
        const old = feedback.find((x) => x.uid === s.uid && x.week === week);
        if (!f.stars && !f.note && !f.strength && !f.work && !old) continue;
        if (old && old.stars === f.stars && old.note === f.note && old.strength === f.strength && old.work === f.work) continue;
        await api.saveFeedback(f); n++;
      }
      feedback = await api.listFeedback(grade); toast(`${n} geri bildirim kaydedildi`, "ok");
    } catch (e) { toast(friendlyError(e), "bad"); }
    $("#sall").disabled = false;
  };
  $("#prt").onclick = () => printCards(week, studs, wAs);
}
function printCards(week, studs, wAs) {
  const html = studs.map((s) => {
    const f = feedback.find((x) => x.uid === s.uid && x.week === week) || {};
    const ps = wAs.filter((a) => forSec(a, s.section)).map((a) => `${esc(a.title)}: <b>${best(subOf(a.id, s.uid)) ?? "yapılmadı"}</b>`).join("<br>");
    return `<div class="pincard" style="border-style:solid;border-color:var(--gold)"><b>${esc(s.name)}</b> · ${grade}-${s.section} · ${week}. hafta<br><span class="stars">${"★".repeat(f.stars || 0)}${"☆".repeat(5 - (f.stars || 0))}</span><br><span class="small">${ps}</span>${f.note ? `<p style="margin:6px 0 0">${esc(f.note)}</p>` : ""}${f.work ? `<p class="small" style="margin:4px 0 0">🎯 ${esc(f.work)}</p>` : ""}<p class="small muted" style="margin:6px 0 0">— ${SITE.teacher}</p></div>`;
  }).join("");
  const { close } = modal(`<div class="noprint row between"><h3>Geri bildirim kartları</h3><button class="btn gold" id="pp">Yazdır</button></div><div class="pincards" style="grid-template-columns:repeat(2,1fr)">${html}</div>`, { wide: true });
  $("#pp").onclick = () => { close(); printHtml(`<h2 class="pr-title">Geri bildirim kartları · ${week}. hafta</h2><div class="pincards">${html}</div>`); };
}

// ---------------------------------------------------------------- Not defteri
// Claude'un hazırladığı not dosyası: { columns: [...], students: [{ no, name, scores: {sütun: not} }] }
function importGrades(after) {
  const { el, close } = modal(`<h3>⬆ Notları dosyadan yükle</h3><p class="small muted">Claude'un hazırladığı not dosyasını (.json) seçin. Öğrenciler okul numarasıyla eşleşir; her öğrenci sadece kendi notunu görür.</p>
    <input type="file" id="gf" accept=".json,application/json"><div id="gbox" style="margin-top:10px"></div>`);
  el.querySelector("#gf").onchange = async (e) => {
    let d; try { d = JSON.parse(await e.target.files[0].text()); } catch { el.querySelector("#gbox").innerHTML = `<p class="err">Dosya okunamadı.</p>`; return; }
    const cols = d.columns || [], rows = (d.students || []).map((r) => ({ r, st: students.find((s) => String(s.no) === String(r.no)) }));
    const ok = rows.filter((x) => x.st), miss = rows.filter((x) => !x.st);
    el.querySelector("#gbox").innerHTML = `<p><b>${ok.length}</b> öğrenci eşleşti${miss.length ? `, <b style="color:var(--red)">${miss.length}</b> eşleşmedi: ${miss.map((x) => `${esc(x.r.no)} ${esc(x.r.name || "")}`).join(", ")}` : ""}.</p>
      <p class="small">Sütunlar: ${cols.map(esc).join(" · ")}</p><button class="btn gold" id="gsave">Kaydet</button>`;
    el.querySelector("#gsave").onclick = async () => {
      const b = el.querySelector("#gsave"); b.disabled = true;
      try {
        const nc = cols.filter((c) => !(settings.gradeColumns || []).includes(c));
        if (nc.length) { if (!me.admin) throw new Error("Yeni sütun eklemek için yönetici hesabı gerekli"); settings.gradeColumns = [...nc, ...(settings.gradeColumns || [])]; await api.saveSettings(settings); }
        let n = 0;
        for (const { r, st } of ok) { for (const c of cols) if (r.scores?.[c] !== undefined) { await api.saveScore(st.uid, c, r.scores[c]); st.scores = { ...(st.scores || {}), [c]: r.scores[c] }; } n++; b.textContent = `Kaydediliyor… ${n}/${ok.length}`; }
        toast(`📒 ${n} öğrencinin notu yüklendi`, "ok"); close(); after?.();
      } catch (err) { toast(friendlyError(err), "bad"); b.disabled = false; b.textContent = "Kaydet"; }
    };
  };
}
function vGb(m) {
  const studs = visStudents();
  const cols = settings.gradeColumns || [];
  const pub = assignments.filter((a) => a.published);
  m.innerHTML = `<div class="row between"><h2>Not defteri</h2><div class="row">${secSelect()}<button class="btn gold sm" id="gimp">⬆ Notları dosyadan yükle</button><button class="btn ghost sm" id="csv">⬇ Excel (CSV)</button></div></div>
    <p class="small muted">Notları yazıp başka kutuya geçtiğinizde otomatik kaydedilir. Öğrenci kendi notlarını görür. Sütun adlarını Ayarlar'dan değiştirebilirsiniz.</p>
    <div class="tbl-wrap"><table class="tbl"><tr><th>Şube</th><th>No</th><th>Ad Soyad</th><th class="c">Yapılan ödev</th><th class="c">Ödev ort.</th>${cols.map((c) => `<th class="c">${esc(c)}</th>`).join("")}</tr>
    ${studs.map((s) => { const mine = pub.filter((a) => forSec(a, s.section)); const ps = mine.map((a) => best(subOf(a.id, s.uid))).filter((p) => p != null); return `<tr><td>${s.section}</td><td>${s.no}</td><td>${esc(s.name)}</td><td class="c">${ps.length}/${mine.length}</td><td class="c"><b>${avg(ps) ?? "–"}</b></td>${cols.map((c) => `<td class="c"><input type="text" inputmode="decimal" style="max-width:70px;text-align:center" title="Girmedi için G yazın" data-sc="${s.uid}" data-col="${esc(c)}" value="${s.scores?.[c] ?? ""}"></td>`).join("")}</tr>`; }).join("")}</table></div>`;
  bindSec(() => vGb(m));
  $("#gimp").onclick = () => importGrades(() => vGb(m));
  $$("[data-sc]").forEach((inp) => inp.onchange = async () => {
    const s = students.find((x) => x.uid === inp.dataset.sc); const raw = inp.value.trim().replace(",", "."); const v = raw === "" ? null : /^g$/i.test(raw) ? "G" : Number(raw); if (v !== null && v !== "G" && !Number.isFinite(v)) { inp.style.background = "var(--red-soft)"; return toast("Sayı ya da G (girmedi) yazın", "bad"); }
    try { await api.saveScore(s.uid, inp.dataset.col, v); s.scores = { ...(s.scores || {}), [inp.dataset.col]: v }; inp.style.background = "var(--green-soft)"; }
    catch (e) { toast(friendlyError(e), "bad"); inp.style.background = "var(--red-soft)"; }
  });
  $("#csv").onclick = () => {
    const rows = [["Şube", "No", "Ad Soyad", "Ödev ortalaması", ...cols]];
    studs.forEach((s) => { const ps = pub.filter((a) => forSec(a, s.section)).map((a) => best(subOf(a.id, s.uid))).filter((p) => p != null); rows.push([`${grade}-${s.section}`, s.no, s.name, avg(ps) ?? "", ...cols.map((c) => s.scores?.[c] ?? "")]); });
    download(`not-defteri-${grade}${secFilter}.csv`, rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n"));
  };
}

// ---------------------------------------------------------------- Öğrenciler
function vSt(m) {
  const studs = visStudents();
  m.innerHTML = `<div class="row between"><h2>${grade}. sınıf öğrencileri (${studs.length})</h2><div class="row">${secSelect()}<button class="btn ghost sm" id="cards">🖨 Şifre kartları</button><button class="btn ghost sm" id="fileAdd">📂 Dosyadan yükle</button><button class="btn gold" id="add">+ Toplu öğrenci ekle</button></div></div>
    ${studs.length ? `<div class="tbl-wrap"><table class="tbl"><tr><th>Şube</th><th>No</th><th>Ad Soyad</th><th class="c">Şifre</th><th></th></tr>
    ${studs.map((s) => `<tr><td>${s.section}</td><td>${s.no}</td><td>${esc(s.name)}</td><td class="c"><code>${s.pin}</code></td><td><button class="btn ghost sm" data-rp="${s.uid}">Şifre yenile</button> <button class="btn ghost sm" data-rn="${s.uid}">✏️</button> <button class="btn ghost sm" data-rm="${s.uid}">🗑</button></td></tr>`).join("")}</table></div>` : `<div class="card empty"><div class="big">👥</div><p>Bu sınıf düzeyinde öğrenci yok. "Toplu öğrenci ekle" ile e-Okul listesinden yapıştırabilirsiniz.</p></div>`}`;
  bindSec(() => vSt(m));
  $("#add").onclick = addStudents;
  $("#fileAdd").onclick = fileImport;
  $("#cards").onclick = () => {
    const { el } = modal(`<div class="noprint row between"><h3>Şifre kartları ${secFilter ? grade + "-" + secFilter : ""}</h3><button class="btn gold" id="pp">Yazdır</button></div>
      <p class="noprint small muted">Keserek öğrencilere dağıtın.</p><div class="pincards">${studs.map((s) => `<div class="pincard"><b>${SITE.name}</b><br>${esc(s.name)}<br>Sınıf: <b>${grade}-${s.section}</b> · No: <b>${s.no}</b><br>Şifre: <span class="pin">${s.pin}</span><br><span class="url">🔗 ${esc(shortUrl())}</span><span class="url">👪 Veli: ${esc(shortUrl())}veli.html</span></div>`).join("")}</div>`, { wide: true });
    el.querySelector("#pp").onclick = () => { const h = el.querySelector(".pincards").outerHTML; printHtml(h); };
  };
  $$("[data-rp]").forEach((b) => b.onclick = async () => {
    const s = students.find((x) => x.uid === b.dataset.rp); if (!confirm(`${s.name} için yeni şifre oluşturulsun mu?`)) return;
    try { s.pin = await api.resetPin(s); vSt(m); toast(`Yeni şifre: ${s.pin}`, "ok"); } catch (e) { toast(friendlyError(e), "bad"); }
  });
  $$("[data-rn]").forEach((b) => b.onclick = async () => {
    const s = students.find((x) => x.uid === b.dataset.rn); const n = prompt("Ad soyad", s.name); if (!n) return;
    await api.updateStudent(s.uid, { name: n.trim() }); s.name = n.trim(); vSt(m);
  });
  $$("[data-rm]").forEach((b) => b.onclick = async () => {
    const s = students.find((x) => x.uid === b.dataset.rm); if (!confirm(`${s.name} silinsin mi? Öğrenci artık giriş yapamaz.`)) return;
    try { await api.removeStudent(s); await reload(); vSt(m); } catch (e) { toast(friendlyError(e), "bad"); }
  });
}
function addStudents() {
  const { el, close } = modal(`<h3>Toplu öğrenci ekle</h3>
    <div class="field"><label>Şube</label><select id="as">${sections().map((s) => `<option ${s === secFilter ? "selected" : ""}>${s}</option>`).join("")}</select></div>
    <div class="field"><label>Liste</label><textarea id="al" rows="10" placeholder="Her satıra: numara ad soyad&#10;245 Ali Yılmaz&#10;312 Ayşe Demir&#10;&#10;e-Okul Excel'inden numara ve ad sütunlarını kopyalayıp yapıştırabilirsiniz."></textarea></div>
    <p class="small muted">Her öğrenciye otomatik 4 haneli şifre verilir. Firebase bir saatte en fazla ~100 hesap açmaya izin verir; liste uzunsa kalanları 1 saat sonra aynı listeyle tekrar ekleyin (eklenmiş olanlar atlanır).</p>
    <div class="err" id="ae"></div><div id="ap" class="small"></div><button class="btn gold" id="ao">Ekle</button>`);
  el.querySelector("#ao").onclick = async () => {
    const section = el.querySelector("#as").value;
    const list = el.querySelector("#al").value.split(/\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
      const parts = l.split(/\t|\s{2,}|;|,/).map((x) => x.trim()).filter(Boolean);
      let no = null, name = [];
      (parts.length > 1 ? parts : l.split(/\s+/)).forEach((p) => { if (no == null && /^\d{1,6}$/.test(p)) no = p; else if (!/^\d+$/.test(p) && !/^\d+\s*[\/-]?\s*[A-ZÇĞİÖŞÜ]$/i.test(p)) name.push(p); });
      return no && name.length ? { grade, section, no, name: name.join(" ").replace(/\s+/g, " ") } : null;
    });
    const bad = list.filter((x) => !x).length; const ok = list.filter(Boolean);
    if (!ok.length) { el.querySelector("#ae").textContent = "Satırlar okunamadı. Her satırda numara ve ad olmalı."; return; }
    el.querySelector("#ao").disabled = true;
    const r = await api.addStudents(ok, (i, n) => (el.querySelector("#ap").textContent = `Ekleniyor… ${i}/${n}`));
    el.querySelector("#ap").innerHTML = `✅ ${r.added.length} eklendi · ${r.skipped.length} zaten vardı${bad ? ` · ${bad} satır okunamadı` : ""}${r.failed.length ? `<br>⚠️ ${r.failed.length} eklenemedi${r.stoppedForLimit ? " (saatlik limit doldu; 1 saat sonra aynı listeyle tekrar deneyin)" : ""}: ${r.failed.slice(0, 5).map((f) => esc(f.no + " " + f.name + " – " + f.reason)).join("; ")}` : ""}`;
    await reload(); secFilter = section; vSt($("#main"));
    el.querySelector("#ao").textContent = "Kapat"; el.querySelector("#ao").disabled = false; el.querySelector("#ao").onclick = close;
  };
}

// ---------------------------------------------------------------- Ayarlar
function vSet(m) {
  m.innerHTML = `<h2>Ayarlar</h2><div class="grid g2">
    <div class="card stack"><h3>Açık sınıf düzeyleri</h3><p class="small muted">Öğrenciler sadece açık düzeylerle giriş yapabilir.</p>
      <div class="row">${[5, 6, 7, 8].map((g) => `<label class="badge" style="margin:0;cursor:pointer;font-size:.95rem"><input type="checkbox" data-ag="${g}" ${settings.activeGrades.includes(g) ? "checked" : ""} style="width:auto"> ${g}. sınıf</label>`).join("")}</div>
      <h3>Şubeler</h3>${[5, 6, 7, 8].map((g) => `<div class="row"><b style="width:70px">${g}. sınıf</b><input type="text" data-secs="${g}" value="${(settings.sections[g] || []).join(", ")}" style="flex:1"></div>`).join("")}
      <h3>Not defteri sütunları</h3><input type="text" id="gc" value="${esc((settings.gradeColumns || []).join(", "))}">
      <div class="row"><label style="margin:0">Varsayılan çözme hakkı</label><input type="number" id="da" min="1" max="9" value="${settings.defaultAttempts}" style="max-width:90px"></div>
      <div class="row"><label style="margin:0">Tek kişilik (özel ders) haftalık XP hedefi 🎁</label><input type="number" id="sgoal" min="30" max="1000" step="10" value="${settings.soloGoal || 150}" style="max-width:100px"></div></div>
    <div class="card stack"><h3>${grade}. sınıf üniteleri</h3><p class="small muted">Her satır bir ünite. Şu anki ünite yeni ödevlerde varsayılan olarak seçilir.</p>
      <textarea id="un" rows="9">${esc((settings.units[grade] || []).join("\n"))}</textarea>
      <div class="row"><label style="margin:0">Şu anki ünite</label><input type="number" id="cu" min="1" value="${settings.currentUnit[grade] || 1}" style="max-width:90px"></div></div>
  </div>
  <div class="card stack" style="margin-top:16px"><h3>👩‍🏫 Öğretmenler</h3>
    <p class="small muted">Başka öğretmen ekleyince o öğretmen sadece kendi şubelerini görür: öğrenciler, ödevler, sonuçlar, geri bildirim ve sınıf modu. Ayarları değiştiremez. Kelime setleri ortaktır. Şubeleri <b>5C, 5H</b> gibi yazın.</p>
    <div class="row"><b style="min-width:140px">Sizin şubeleriniz</b><input type="text" id="mySecs" placeholder="Örn. 5İ" value="${esc((me.sections || []).join(", "))}" style="flex:1"><button class="btn ghost sm" id="mySave">Kaydet</button></div>
    <div class="tbl-wrap"><table class="tbl"><tr><th>E-posta</th><th>Ad</th><th>Şubeler</th><th></th></tr>
      ${teachers.filter((t) => !t.admin).map((t) => `<tr><td>${esc(t.email)}</td><td>${esc(t.name || "")}</td><td>${esc((t.sections || []).join(", "))}</td><td><button class="btn ghost sm" data-tdel="${esc(t.email)}">🗑</button></td></tr>`).join("") || `<tr><td colspan="4" class="muted">Henüz başka öğretmen yok.</td></tr>`}
    </table></div>
    <div class="row"><input type="email" id="tEm" placeholder="ogretmen@ornek.com" style="flex:2;min-width:180px"><input type="text" id="tNm" placeholder="Ad Soyad" style="flex:1.5;min-width:120px"><input type="text" id="tSc" placeholder="5C, 5H" style="flex:1;min-width:90px"><button class="btn gold sm" id="tAdd">+ Ekle</button></div>
    <p class="small muted">Eklediğiniz öğretmen <b>${esc(location.origin + location.pathname)}</b> adresinde "İlk kez mi giriyorsunuz? Hesap oluşturun" ile aynı e-postayla kendi şifresini belirler.</p>
  </div>
  <div class="row" style="margin-top:16px"><button class="btn gold" id="ss">Ayarları kaydet</button>${isDemo ? `<button class="btn danger" id="rd">Deneme verilerini sıfırla</button>` : ""}</div>`;
  $("#ss").onclick = async () => {
    const s = structuredClone(settings);
    s.activeGrades = $$("[data-ag]").filter((c) => c.checked).map((c) => Number(c.dataset.ag));
    if (!s.activeGrades.length) return toast("En az bir sınıf düzeyi açık olmalı", "bad");
    $$("[data-secs]").forEach((i) => (s.sections[i.dataset.secs] = i.value.split(",").map((x) => x.trim().toUpperCase()).filter(Boolean)));
    s.gradeColumns = $("#gc").value.split(",").map((x) => x.trim().replace(/\./g, "")).filter(Boolean);
    s.defaultAttempts = Math.max(1, Number($("#da").value) || 1);
    s.soloGoal = Math.max(30, Number($("#sgoal").value) || 150);
    s.units[grade] = $("#un").value.split("\n").map((x) => x.trim()).filter(Boolean);
    s.currentUnit[grade] = Number($("#cu").value) || 1;
    try { await api.saveSettings(s); settings = s; shell(); view = "set"; draw(); toast("Ayarlar kaydedildi", "ok"); } catch (e) { toast(friendlyError(e), "bad"); }
  };
  const parseSecs = (v) => v.split(/[,;\s]+/).map((x) => x.trim().toUpperCase().replace("-", "").replace(/^(\d+)I$/, "$1İ")).filter((x) => /^\d+\S+$/.test(x));
  $("#mySave").onclick = async () => {
    const secs = parseSecs($("#mySecs").value);
    try { await api.saveTeacher({ email: me.email.toLowerCase(), name: "Yönetici", sections: secs, admin: true }); me.sections = secs; teachers = await api.listTeachers(); toast("Kaydedildi", "ok"); } catch (e) { toast(friendlyError(e), "bad"); }
  };
  $("#tAdd").onclick = async () => {
    const email = $("#tEm").value.trim().toLowerCase(), secs = parseSecs($("#tSc").value);
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast("Geçerli e-posta yazın", "bad");
    if (!secs.length) return toast("Şube yazın (örn. 5C, 5H)", "bad");
    try { await api.saveTeacher({ email, name: $("#tNm").value.trim(), sections: secs, admin: false, addedAt: Date.now() }); teachers = await api.listTeachers(); vSet(m); toast("Öğretmen eklendi", "ok"); } catch (e) { toast(friendlyError(e), "bad"); }
  };
  $$("[data-tdel]").forEach((b) => b.onclick = async () => { if (!confirm(b.dataset.tdel + " silinsin mi? Bu öğretmen artık panele giremez.")) return; await api.deleteTeacher(b.dataset.tdel); teachers = await api.listTeachers(); vSet(m); });
  if ($("#rd")) $("#rd").onclick = async () => { if (confirm("Tüm deneme verileri silinsin mi?")) { await api.resetDemo(); location.reload(); } };
}

// ---------------------------------------------------------------- Sınıf modu (telefondan artı/eksi)
const avOf = (s) => profiles[s.uid] || defaultAvatar(s.uid);
const netOf = (uid) => points.filter((p) => p.uid === uid).reduce((x, p) => x + p.delta, 0);
let cmSelect = false, cmSel = new Set(), cmLog = [];
function vClass(m) {
  if (!secFilter && sections().length) secFilter = sections()[0];
  const studs = visStudents();
  const secTotals = sections().map((sec) => ({ sec, t: points.filter((p) => p.section === sec).reduce((x, p) => x + p.delta, 0) }));
  m.innerHTML = `<div class="cm-top"><h2 style="margin:0;flex:1">📱 Sınıf modu</h2>${secSelect("sf", "Tüm şubeler")}</div>
    <div class="cm-top">
      <button class="btn ${cmSelect ? "gold" : "ghost"} sm" id="cmSelBtn">${cmSelect ? `✓ ${cmSel.size} seçili` : "☑️ Çoklu seç"}</button>
      ${cmSelect ? `<button class="btn ghost sm" id="cmAll">Hepsini seç</button><button class="btn sm" id="cmGo" ${cmSel.size ? "" : "disabled"}>Puan ver →</button>` : `<button class="btn ghost sm" id="cmWhole">🎉 Tüm sınıfa +1</button><button class="btn ghost sm" id="cmPick">🎲 Rastgele öğrenci</button>`}
    </div>
    <p class="small muted" style="margin:0 0 10px">Öğrenciye dokunun, sebebi seçin. Öğrenci puanı ve XP'si anında kendi sayfasına yansır.</p>
    ${studs.length ? `<div class="cm-grid">${studs.map((s) => { const n = netOf(s.uid); return `<button class="cm-st ${cmSel.has(s.uid) ? "sel" : ""}" data-cm="${s.uid}"><span class="tot ${n > 0 ? "p" : n < 0 ? "m" : ""}">${n > 0 ? "+" : ""}${n}</span>${avatarHtml(avOf(s), 54)}<span class="nm">${esc(s.name.split(" ")[0])}<br><small class="muted">${s.no}</small></span></button>`; }).join("")}</div>` : `<div class="card empty"><p>Bu şubede öğrenci yok.</p></div>`}
    <div style="margin-top:16px">${starsPreview()}</div>
    <div class="card" style="margin-top:16px"><h3>🏁 Şube yarışı</h3>${secTotals.map((x) => `<div class="race ${x.sec === secFilter ? "mine" : ""}"><b>${grade}-${x.sec}</b><div class="race-bar"><span style="width:${(Math.max(0, x.t) / Math.max(1, ...secTotals.map((y) => Math.abs(y.t)))) * 100}%"></span></div><b>${x.t}</b></div>`).join("")}</div>
    ${cmLog.length ? `<div class="card cm-log"><h3>Son işlemler</h3>${cmLog.slice(0, 8).map((p, i) => `<div class="pitem ${p.delta > 0 ? "plus" : "minus"}"><span class="pe">${esc(p.emoji)}</span><span style="flex:1">${esc(p.name)} · ${esc(p.reason)}</span><b>${p.delta > 0 ? "+" : ""}${p.delta}</b><button class="btn ghost sm" data-undo="${i}">Geri al</button></div>`).join("")}</div>` : ""}`;
  bindSec(() => { cmSel.clear(); vClass(m); });
  $("#cmSelBtn").onclick = () => { cmSelect = !cmSelect; cmSel.clear(); vClass(m); };
  if ($("#cmAll")) $("#cmAll").onclick = () => { studs.forEach((s) => cmSel.add(s.uid)); vClass(m); };
  if ($("#cmGo")) $("#cmGo").onclick = () => reasonSheet(studs.filter((s) => cmSel.has(s.uid)), m);
  if ($("#cmWhole")) $("#cmWhole").onclick = async () => { if (!confirm(`${studs.length} öğrenciye +1 verilsin mi?`)) return; await give(studs, 1, "🎉", "Sınıfça harika ders", m); };
  if ($("#cmPick")) $("#cmPick").onclick = () => randomPick(studs);
  $$("[data-cm]").forEach((b) => b.onclick = () => {
    const s = students.find((x) => x.uid === b.dataset.cm);
    if (cmSelect) { cmSel.has(s.uid) ? cmSel.delete(s.uid) : cmSel.add(s.uid); vClass(m); return; }
    reasonSheet([s], m);
  });
  $$("[data-undo]").forEach((b) => b.onclick = async () => {
    const p = cmLog[Number(b.dataset.undo)];
    try { await api.deletePoint(p); points = points.filter((x) => x.id !== p.id); cmLog.splice(Number(b.dataset.undo), 1); vClass(m); toast("Geri alındı"); } catch (e) { toast(friendlyError(e), "bad"); }
  });
}
function reasonSheet(list, m) {
  const title = list.length === 1 ? `${avatarHtml(avOf(list[0]), 48)} <span>${esc(list[0].name)}</span>` : `<span>${list.length} öğrenci</span>`;
  const { el, close } = modal(`<h3 class="row" style="gap:10px">${title}</h3>
    <p class="small muted" style="margin:0 0 6px">Artı puan</p>
    <div class="reasons">${POINT_REASONS.plus.map(([e, r]) => `<button class="reason p" data-r="1|${e}|${r}"><span>${e}</span>${r}</button>`).join("")}</div>
    <p class="small muted" style="margin:14px 0 6px">Eksi puan</p>
    <div class="reasons">${POINT_REASONS.minus.map(([e, r]) => `<button class="reason m" data-r="-1|${e}|${r}"><span>${e}</span>${r}</button>`).join("")}</div>
    <div class="row" style="margin-top:12px"><input type="text" id="cr" placeholder="Başka sebep (isteğe bağlı)" style="flex:1"><button class="btn sm" data-c="1">+1</button><button class="btn danger sm" data-c="-1">−1</button></div>`);
  el.querySelectorAll("[data-r]").forEach((b) => b.onclick = async () => { const [d, e, r] = b.dataset.r.split("|"); close(); await give(list, Number(d), e, r, m); });
  el.querySelectorAll("[data-c]").forEach((b) => b.onclick = async () => { const d = Number(b.dataset.c); const r = el.querySelector("#cr").value.trim() || (d > 0 ? "Artı puan" : "Eksi puan"); close(); await give(list, d, d > 0 ? "👍" : "👎", r, m); });
}
async function give(list, delta, emoji, reason, m) {
  try {
    for (const s of list) {
      const p = await api.addPoint({ uid: s.uid, grade, section: s.section, delta, emoji, reason });
      points.push(p); cmLog.unshift({ ...p, name: s.name.split(" ")[0] });
    }
    cmSel.clear(); cmSelect = false;
    publishStars().catch((e) => console.warn(e));
    if (navigator.vibrate) navigator.vibrate(delta > 0 ? 40 : [30, 40, 30]);
    vClass(m);
    list.forEach((s) => { const t = document.querySelector(`[data-cm="${s.uid}"]`); if (t) t.classList.add(delta > 0 ? "flash-p" : "flash-m"); });
    toast(`${list.length === 1 ? list[0].name.split(" ")[0] : list.length + " öğrenci"} ${delta > 0 ? "+" : ""}${delta} · ${reason}`, delta > 0 ? "ok" : "bad");
  } catch (e) { toast(friendlyError(e), "bad"); }
}
function randomPick(studs) {
  if (!studs.length) return;
  const { el, close } = modal(`<h3 class="center">🎲 Kim cevaplayacak?</h3><div class="wheel" id="wh"></div><div class="picked" id="pk">&nbsp;</div>
    <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost" id="again">Tekrar</button><button class="btn gold" id="ok">Tamam</button></div>`);
  const spin = () => {
    let i = 0, n = 18 + Math.floor(Math.random() * 10), delay = 60;
    const step = () => {
      const s = studs[Math.floor(Math.random() * studs.length)];
      el.querySelector("#wh").innerHTML = avatarHtml(avOf(s), 110);
      el.querySelector("#pk").textContent = i === n ? `${s.name} 🎉` : s.name.split(" ")[0];
      if (i++ < n) { delay *= 1.12; setTimeout(step, delay); }
    };
    step();
  };
  el.querySelector("#again").onclick = spin; el.querySelector("#ok").onclick = close;
  spin();
}

// ---------------------------------------------------------------- Yardımcılar
function siteUrl() { return location.origin + location.pathname.replace(/ogretmen\.html.*$/, ""); }
const shortName = (n) => { const p = n.trim().split(/\s+/); return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0]; };

// ---------------------------------------------------------------- Haftanın yıldızları (otomatik)
function computeStars(sec) {
  return students.filter((s) => s.section === sec).map((s) => ({
    uid: s.uid, name: shortName(s.name), avatar: profiles[s.uid] || defaultAvatar(s.uid),
    xp: weeklyXP({ subs: submissions.filter((x) => x.uid === s.uid), points: points.filter((p) => p.uid === s.uid), practice: practices.find((p) => p.uid === s.uid) })
  })).filter((x) => x.xp > 0).sort((a, b) => b.xp - a.xp).slice(0, 3);
}
const weekLabel = () => { const a = weekStart(); const b = new Date(a); b.setDate(b.getDate() + 6); const f = (d) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }); return `${f(a)} – ${f(b)}`; };
let starsCache = {};
async function publishStars() {
  for (const st of students) {
    const pr = practices.find((p) => p.uid === st.uid);
    const e = weeklyEntry(st, profiles[st.uid], { subs: submissions.filter((x) => x.uid === st.uid), points: points.filter((p) => p.uid === st.uid), practice: pr });
    e.pet = petPublic({ subs: Object.fromEntries(submissions.filter((x) => x.uid === st.uid).map((x) => [x.assignmentId, x])), practice: pr }); e.words = wordsThisWeek(pr);
    const ck = e.xp + e.week + JSON.stringify(e.pet) + e.words;
    if ((!e.xp && !e.pet && !e.words) || starsCache[st.uid] === ck) continue;
    starsCache[st.uid] = ck;
    await api.saveWeekly(e);
  }
}
function starsPreview() {
  const secs = sections().map((sec) => ({ sec, list: computeStars(sec) })).filter((x) => x.list.length);
  if (!secs.length) return "";
  return `<div class="card"><h3>🌟 Haftanın yıldızları <span class="muted small">(${weekLabel()})</span></h3><p class="small muted" style="margin-top:-6px">Bu hafta en çok XP kazananlar. Öğrenci sayfalarında otomatik görünür.</p>
    <div class="grid g2">${secs.map((x) => `<div>${secs.length > 1 ? `<b>${grade}-${x.sec}</b>` : ""}${podiumHtml(x.list)}</div>`).join("")}</div></div>`;
}

// ---------------------------------------------------------------- Mesaj şablonları (WhatsApp)
function messages(a) {
  const target = students.filter((s) => forSec(a, s.section));
  const missing = target.filter((s) => !subOf(a.id, s.uid));
  const due = a.dueDate ? fmtDate(a.dueDate) : "";
  const T = [
    ["📢 Yeni ödev duyurusu", `Merhaba sevgili ${grade}. sınıflar! 👋\n\n📝 Yeni İngilizce ödeviniz: "${a.title}"\n📚 Ünite ${a.unit}: ${unitName(a.unit)} · ${a.items.length} soru${due ? `\n⏰ Son gün: ${due}` : ""}\n\n🔗 ${siteUrl()}\nOkul numaranız ve şifrenizle giriş yapabilirsiniz. Kolay gelsin! 🌟\n\n${SITE.teacher}`],
    ["⏰ Hatırlatma", `Hatırlatma ⏰\n\n"${a.title}" ödevinin ${due ? `son günü ${due}` : "süresi yaklaşıyor"}. Henüz yapmayan arkadaşlarımız unutmasın! 💪\n\n🔗 ${siteUrl()}`],
    ["📋 Yapmayanlar listesi", `📝 "${a.title}" ödevini henüz yapmayanlar (${missing.length}):\n${missing.map((s) => `• ${grade}-${s.section} ${s.no} ${s.name}`).join("\n") || "Herkes yaptı 🎉"}\n\n🔗 ${siteUrl()}`],
    ["👪 Veli bilgilendirme", `Sayın velilerimiz,\n\nİngilizce dersi için çocuklarımıza "${a.title}" ödevi verilmiştir.${due ? ` Son gün: ${due}.` : ""}\n\nÇocuğunuzun ödev durumunu, puanlarını ve öğretmen notlarını ${siteUrl()}veli.html adresinden, çocuğunuzun okul numarası ve şifresiyle görebilirsiniz.\n\nSaygılarımla,\n${SITE.teacher}\nİngilizce Öğretmeni`]
  ];
  const { el } = modal(`<h3>📣 Mesajlar · ${esc(a.title)}</h3><p class="small muted">Metni düzenleyip kopyalayabilir ya da doğrudan WhatsApp'ta açabilirsiniz.</p>
    ${T.map(([t, m], i) => `<div class="item-ed"><div class="row between"><b>${t}</b><span class="row"><button class="btn ghost sm" data-copy="${i}">📋 Kopyala</button><button class="btn sm" data-wa="${i}" style="background:#25d366">📲 WhatsApp</button></span></div><textarea rows="5" data-t="${i}" style="margin-top:8px;font-size:.88rem">${esc(m)}</textarea></div>`).join("")}`, { wide: true });
  el.querySelectorAll("[data-copy]").forEach((b) => b.onclick = () => { navigator.clipboard?.writeText(el.querySelector(`[data-t="${b.dataset.copy}"]`).value); toast("Kopyalandı", "ok"); });
  el.querySelectorAll("[data-wa]").forEach((b) => b.onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(el.querySelector(`[data-t="${b.dataset.wa}"]`).value), "_blank"));
}

// ---------------------------------------------------------------- Kelime setleri
// Kelime ustaları + sınıfın zor kelimeleri
function hardWords() {
  const dict = {}; wordsets.forEach((w) => (w.words || []).forEach((x) => { dict[wordKey(x.en)] = dict[wordKey(x.en)] || x; }));
  const agg = {};
  visStudents().forEach((st) => {
    const pr = practices.find((p) => p.uid === st.uid); if (!pr) return;
    Object.entries(pr.srs || {}).forEach(([k, v]) => { if (!v.no) return; const a = (agg[k] = agg[k] || { k, wrong: 0, who: new Set() }); a.wrong += v.no; if ((v.b || 0) <= 2) a.who.add(st.name.split(" ")[0]); });
    Object.entries(pr.spellMiss || {}).forEach(([k, n]) => { const a = (agg[k] = agg[k] || { k, wrong: 0, who: new Set() }); a.wrong += n; a.who.add(st.name.split(" ")[0]); });
  });
  return Object.values(agg).filter((a) => dict[a.k]).map((a) => ({ ...a, w: dict[a.k] })).sort((x, y) => y.who.size - x.who.size || y.wrong - x.wrong);
}
function wordInsights() {
  const studs = visStudents();
  const masters = studs.map((st) => ({ st, n: wordsThisWeek(practices.find((p) => p.uid === st.uid)) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  const hard = hardWords().slice(0, 15);
  return `<div class="grid" style="margin-top:16px">
    <div class="card"><h3>🏆 Haftanın kelime ustaları</h3><p class="small muted" style="margin-top:-6px">Bu hafta Günün Kelimeleri, Dinle-Seç ve Yazım'da doğru bildiği farklı kelime sayısı.</p>
      ${masters.length ? masters.slice(0, 10).map((x, i) => `<div class="row between" style="padding:4px 0;border-bottom:1px solid #f0ece0"><span>${["🥇", "🥈", "🥉"][i] || `${i + 1}.`} ${esc(x.st.name)} <span class="small muted">${x.st.section}</span></span><b>${x.n} kelime</b></div>`).join("") : `<p class="muted">Bu hafta henüz kimse kelime çalışmadı.</p>`}</div>
    <div class="card"><div class="row between"><h3 style="margin:0">📊 Sınıfın zor kelimeleri</h3>${hard.length ? `<button class="btn gold sm" id="hardHw">🔁 Bunlardan tekrar ödevi yap</button>` : ""}</div>
      <p class="small muted" style="margin:4px 0 8px">Günün Kelimeleri ve Yazım oyununda en çok yanlış yapılan kelimeler. Kişi sayısı: hâlâ zorlanan öğrenci.</p>
      ${hard.length ? `<div class="tbl-wrap"><table class="tbl"><tr><th>Kelime</th><th class="c">Zorlanan</th><th class="c">Yanlış</th><th>Kimler</th></tr>${hard.map((h) => `<tr><td><b>${esc(h.w.e || "")} ${esc(h.w.en)}</b><br><span class="small muted">${esc(h.w.tr)}</span></td><td class="c"><b>${h.who.size}</b></td><td class="c">${h.wrong}</td><td class="small">${[...h.who].slice(0, 6).map(esc).join(", ")}${h.who.size > 6 ? "…" : ""}</td></tr>`).join("")}</table></div>` : `<p class="muted">Henüz yeterli veri yok. Öğrenciler Günün Kelimeleri ve Yazım oyununu oynadıkça burası dolacak.</p>`}</div></div>`;
}
function bindWordInsights(m) {
  const b = $("#hardHw"); if (!b) return;
  b.onclick = async () => {
    const hard = hardWords().slice(0, 12).map((h) => h.w);
    const all = wordsets.flatMap((w) => w.words || []);
    const sh = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
    const opt = (w, key) => { const o = sh([w[key], ...sh(all.filter((x) => x[key] !== w[key])).slice(0, 3).map((x) => x[key])]); return { options: o, answer: o.indexOf(w[key]) }; };
    const items = [];
    hard.forEach((w, i) => {
      if (i % 3 === 0) items.push({ type: "mcq", skill: "V", prompt: `“${w.tr}” İngilizcesi hangisi?`, ...(w.e ? { emoji: w.e } : {}), ...opt(w, "en") });
      if (i % 3 === 1) items.push({ type: "listen", skill: "L", audio: w.en, prompt: "Listen. What does it mean?", ...opt(w, "tr") });
      if (i % 3 === 2) items.push({ type: "type", skill: "W", prompt: `İngilizcesini yaz: ${w.e || ""} ${w.tr}`, accept: [w.en], example: w.en });
    });
    hard.forEach((w) => items.push({ type: "type", skill: "W", prompt: `Yaz: ${w.e || ""} ${w.tr}`, accept: [w.en], example: w.en }));
    const d = new Date(); const title = `🔁 Zor Kelimeler Tekrarı — ${d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}`;
    await api.saveAssignment({ grade, unit: Math.max(1, ...wordsets.map((w) => w.unit || 1)), week: 0, attempts: 3, dueDate: "", sections: secFilter ? [secFilter] : defaultSecs(), title, description: "Sınıfın en çok zorlandığı kelimelerden otomatik hazırlandı. Her kelime iki kez geliyor: önce tanı, sonra yaz!", items, published: false });
    await reload(); toast("Taslak ödev oluşturuldu. Ödevler sayfasından kontrol edip yayınlayın.", "ok");
  };
}
function vDz(m) {
  dzView(m, { studs: visStudents(), practices, secSelect, bindSec, grade, avatar: (st) => avatarHtml(profiles[st.uid] || defaultAvatar(st.uid), 34), redraw: () => vDz(m) });
}
function vWords(m) {
  m.innerHTML = `<div class="row between"><h2>🃏 ${grade}. sınıf kelime setleri</h2><div class="row">${SEED_WORDSETS.some((w) => w.grade === grade && !wordsets.some((x) => x.title === w.title)) ? `<button class="btn gold sm" id="wseed">⭐ Hazır setleri yükle</button>` : ""}<button class="btn gold" id="wnew">+ Yeni set</button></div></div>
    <p class="small muted">Öğrenciler yayındaki setlerle kartlar, hafıza oyunu ve dinle-seç oyunu oynar. Başarıyla bitirilen her oyun +2 XP kazandırır.</p>
    ${wordsets.length ? `<div class="tbl-wrap"><table class="tbl"><tr><th>Ünite</th><th>Set</th><th class="c">Kelime</th><th class="c">Durum</th><th></th></tr>${wordsets.map((w) => `<tr><td>${w.unit}. ${esc(unitName(w.unit))}</td><td><b>${esc(w.title)}</b><br><span class="small muted">${esc(w.words.slice(0, 6).map((x) => x.en).join(", "))}…</span></td><td class="c">${w.words.length}</td>
      <td class="c"><button class="btn sm ${w.published ? "" : "ghost"}" data-wpub="${w.id}">${w.published ? "Yayında" : "Taslak"}</button></td><td><button class="btn ghost sm" data-wed="${w.id}">✏️</button> <button class="btn ghost sm" data-wdel="${w.id}">🗑</button></td></tr>`).join("")}</table></div>` : `<div class="card empty"><div class="big">🃏</div><p>Henüz kelime seti yok.</p></div>`}
    ${wordInsights()}
    <div class="card" style="margin-top:16px"><h3>👀 Öğrencilerin kelime oyunu kullanımı</h3>
      <p class="small muted" style="margin-top:-6px">XP sadece başarılı oyunlardan gelir: Dinle-Seç'te en az %75 doğru ve acele etmeden, Hafıza'da en az 2 yıldız; günde en fazla ${GAME_DAILY_XP_LIMIT} oyun. ⚠️ = çok oynayıp az başaran öğrenci.</p>
      ${practices.length ? `<div class="tbl-wrap"><table class="tbl"><tr><th>Öğrenci</th><th class="c">Oynanan</th><th class="c">Başarılı (XP)</th><th class="c">Dinle-Seç doğruluk</th><th class="c">Bu hafta</th><th></th></tr>${practices.sort((a, b) => (b.games || 0) - (a.games || 0)).map((p) => { const st = students.find((x) => x.uid === p.uid); if (!st) return ""; const wk = Object.entries(p.log || {}).filter(([k]) => new Date(k + "T12:00") >= weekStart()).reduce((x, [, n]) => x + n, 0); const acc = p.quizTotal ? Math.round((p.quizRight / p.quizTotal) * 100) : null; const warn = (p.games || 0) >= 8 && (p.xpGames || 0) / (p.games || 1) < 0.4; return `<tr><td>${warn ? "⚠️ " : ""}${st.section}·${st.no} ${esc(st.name)}</td><td class="c">${p.games || 0}</td><td class="c"><b>${p.xpGames || 0}</b></td><td class="c">${acc == null ? "–" : `<span class="cell-score score ${pctClass(acc)}">%${acc}</span>`}</td><td class="c">${wk}</td><td><button class="btn ghost sm" data-preset="${p.uid}" title="Oyun XP'sini sıfırla">↺ XP sıfırla</button></td></tr>`; }).join("")}</table></div>` : `<p class="muted small">Henüz oyun oynanmadı.</p>`}</div>`;
  bindWordInsights(m);
  if ($("#wseed")) $("#wseed").onclick = async () => { for (const w of SEED_WORDSETS) if (w.grade === grade && !wordsets.some((x) => x.title === w.title)) await api.saveWordset({ ...structuredClone(w), published: true }); await reload(); vWords(m); toast("Hazır setler eklendi", "ok"); };
  $$("[data-preset]").forEach((b) => b.onclick = async () => {
    const p = practices.find((x) => x.uid === b.dataset.preset); const st = students.find((x) => x.uid === p.uid);
    if (!confirm(`${st.name} öğrencisinin kelime oyunu XP'si sıfırlansın mı? (Oynadığı oyun sayısı kalır.)`)) return;
    Object.assign(p, { xpGames: 0, xpLog: {}, xpKeys: [], updatedAt: Date.now() });
    try { await api.savePractice(p); starsCache = {}; await publishStars(); vWords(m); toast("Sıfırlandı", "ok"); } catch (e) { toast(friendlyError(e), "bad"); }
  });
  $("#wnew").onclick = () => wordEditor({ grade, unit: settings.currentUnit[grade] || 1, title: "", words: [], published: true });
  $$("[data-wed]").forEach((b) => b.onclick = () => wordEditor(structuredClone(wordsets.find((x) => x.id === b.dataset.wed))));
  $$("[data-wpub]").forEach((b) => b.onclick = async () => { const w = wordsets.find((x) => x.id === b.dataset.wpub); w.published = !w.published; await api.saveWordset(w); vWords(m); });
  $$("[data-wdel]").forEach((b) => b.onclick = async () => { if (!confirm("Set silinsin mi?")) return; await api.deleteWordset(b.dataset.wdel); await reload(); vWords(m); });
}
function wordEditor(w) {
  const units = settings.units[grade] || [];
  const { el, close } = modal(`<h3>${w.id ? "Seti düzenle" : "Yeni kelime seti"}</h3>
    <div class="field"><label>Başlık</label><input type="text" id="wt" value="${esc(w.title)}" placeholder="Örn. Family Life — Family Members"></div>
    <div class="field"><label>Ünite</label><select id="wu">${units.map((n, k) => `<option value="${k + 1}" ${w.unit === k + 1 ? "selected" : ""}>${k + 1}. ${esc(n)}</option>`).join("")}</select></div>
    <div class="field"><label>Kelimeler <span class="muted small">(her satıra: İngilizce = Türkçe = emoji)</span></label>
      <textarea id="ww" rows="12" placeholder="mother = anne = 👩&#10;father = baba = 👨&#10;sister = kız kardeş = 👧">${esc(w.words.map((x) => `${x.en} = ${x.tr}${x.e ? " = " + x.e : ""}`).join("\n"))}</textarea></div>
    <div class="err" id="we"></div><button class="btn gold" id="wsv">Kaydet</button>`);
  el.querySelector("#wsv").onclick = async () => {
    w.title = el.querySelector("#wt").value.trim(); w.unit = Number(el.querySelector("#wu").value);
    w.words = el.querySelector("#ww").value.split("\n").map((l) => l.split("=").map((x) => x.trim())).filter((p) => p[0] && p[1]).map(([en, tr, e]) => ({ en, tr, e: e || "" }));
    if (!w.title) return (el.querySelector("#we").textContent = "Başlık yazın.");
    if (w.words.length < 4) return (el.querySelector("#we").textContent = "En az 4 kelime girin (hafıza oyunu için).");
    await api.saveWordset(w); close(); await reload(); vWords($("#main")); toast("Set kaydedildi", "ok");
  };
}

// ---------------------------------------------------------------- Karneler
let krTerm = currentTerm();
function vReports(m) {
  if (!secFilter && sections().length) secFilter = sections()[0];
  const term = TERMS().find((t) => t.key === krTerm);
  const studs = visStudents();
  m.innerHTML = `<div class="row between noprint"><h2>📄 Dönem sonu karneleri</h2><div class="row">${secSelect("sf", "Tüm şubeler")}
      <select id="kt" style="width:auto">${TERMS().map((t) => `<option value="${t.key}" ${t.key === krTerm ? "selected" : ""}>${t.label}</option>`).join("")}</select>
      <button class="btn gold" id="kp">🖨 Hepsini yazdır / PDF</button></div></div>
    <p class="small muted noprint">Her öğrenci için ödevler, beceri analizi, ders içi puanlar ve not defterinden otomatik hazırlanır. "Öğretmen görüşü" kendiliğinden yazılır; yazdırmadan önce üzerine tıklayıp düzenleyebilirsiniz. Veliler aynı karneyi veli sayfasından da görebilir.</p>
    <div id="karneler">${studs.map((s) => reportHtml({ student: s, avatar: profiles[s.uid], settings, term, assignments, subs: submissions.filter((x) => x.uid === s.uid), points: points.filter((p) => p.uid === s.uid), feedback: feedback.filter((f) => f.uid === s.uid), practice: practices.find((p) => p.uid === s.uid) })).join("") || `<div class="card empty"><p>Öğrenci yok.</p></div>`}</div>`;
  bindSec(() => vReports(m));
  $("#kt").onchange = (e) => { krTerm = e.target.value; vReports(m); };
  $$(".k-obs p").forEach((p) => (p.contentEditable = "true"));
  $("#kp").onclick = () => {
    const html = $("#karneler").innerHTML;   // öğretmen görüşünde yapılan düzenlemeler dahil
    if (!$("#karneler .karne")) return toast("Yazdırılacak karne yok.");
    printHtml(html);
  };
}

// ---------------------------------------------------------------- Dosyadan öğrenci yükleme (Claude'un hazırladığı liste)
const SEC_ORDER = "ABCDEFGHIİJKLMNOPRSTUVYZ";
function fileImport() {
  const { el, close } = modal(`<h3>📂 Dosyadan öğrenci yükle</h3>
    <p class="small muted">Claude'un hazırladığı öğrenci listesi dosyasını (.json) seçin.</p>
    <input type="file" id="ff" accept=".json,application/json"><div id="fbox"></div>`);
  let closed = false;
  const realClose = () => { closed = true; close(); };
  el.closest(".modal-back").addEventListener("click", (e) => { if (e.target.classList.contains("modal-back") || e.target.classList.contains("modal-x")) closed = true; });
  el.querySelector("#ff").onchange = async (e) => {
    let data;
    try { data = JSON.parse(await e.target.files[0].text()); } catch { el.querySelector("#fbox").innerHTML = `<p class="err">Dosya okunamadı.</p>`; return; }
    const all = (data.students || data).filter((s) => s.grade && s.section && s.no && s.name);
    const grades = [...new Set(all.map((s) => s.grade))].sort();
    const existing = new Set((await api.listStudents()).map((s) => s.key));
    const groups = {};
    all.forEach((s) => { const k = `${s.grade}|${s.section}`; (groups[k] = groups[k] || []).push(s); });
    const keys = Object.keys(groups).filter((k) => me.admin || mySecs(Number(k.split("|")[0])).includes(k.split("|")[1])).sort((a, b) => { const [g1, s1] = a.split("|"), [g2, s2] = b.split("|"); return g1 - g2 || SEC_ORDER.indexOf(s1) - SEC_ORDER.indexOf(s2); });
    el.querySelector("#fbox").innerHTML = `<p><b>${all.length}</b> öğrenci bulundu (${grades.map((g) => g + ". sınıf").join(", ")}). Yüklenecek şubeleri seçin:</p>
      <div class="row" style="gap:6px">${keys.map((k) => { const [g, sec] = k.split("|"); const n = groups[k].filter((s) => !existing.has(studentKeyOf(s))).length; return `<label class="badge" style="margin:0;cursor:pointer;font-size:.9rem"><input type="checkbox" data-k="${k}" ${n ? "checked" : "disabled"} style="width:auto"> ${g}-${sec} <span class="muted">(${n ? n + " yeni" : "hepsi var"})</span></label>`; }).join("")}</div>
      <p class="small muted" style="margin-top:10px">Firebase bir saatte yaklaşık 100 hesap açılmasına izin veriyor. Limit dolarsa bu pencere açık kaldığı sürece 15 dakikada bir kendiliğinden devam eder. Sayfayı kapatırsanız, daha sonra aynı dosyayı tekrar seçmeniz yeterli; eklenmiş olanlar atlanır.</p>
      <div id="fprog"></div><button class="btn gold" id="fgo">Yüklemeyi başlat</button>`;
    el.querySelector("#fgo").onclick = async () => {
      const chosen = [...el.querySelectorAll("[data-k]:checked")].map((c) => c.dataset.k);
      if (!chosen.length) return toast("Şube seçin", "bad");
      // ayarlara eksik şubeleri ekle
      const s2 = structuredClone(settings);
      chosen.forEach((k) => { const [g, sec] = k.split("|"); const arr = s2.sections[g] || []; if (!arr.includes(sec)) arr.push(sec); s2.sections[g] = arr.sort((a, b) => SEC_ORDER.indexOf(a) - SEC_ORDER.indexOf(b)); if (!s2.activeGrades.includes(Number(g))) s2.activeGrades.push(Number(g)); });
      if (me.admin && JSON.stringify(s2) !== JSON.stringify(settings)) { await api.saveSettings(s2); settings = s2; }
      const list = chosen.flatMap((k) => groups[k]).map((s) => ({ ...s, grade: Number(s.grade), no: String(s.no) }));
      const btn = el.querySelector("#fgo"); btn.disabled = true;
      const prog = el.querySelector("#fprog");
      let added = 0;
      while (!closed) {
        const todo = list.filter((s) => !existing.has(studentKeyOf(s)));
        if (!todo.length) break;
        const r = await api.addStudents(todo, (i, n) => (prog.innerHTML = `<p>⏳ Ekleniyor… <b>${added + i}</b> / ${added + n} <div class="meter"><span style="width:${((added + i) / (added + n)) * 100}%"></span></div></p>`));
        r.added.forEach((s) => existing.add(s.key)); r.skipped.forEach((s) => existing.add(studentKeyOf(s)));
        added += r.added.length;
        if (!r.stoppedForLimit) { if (r.failed.length) prog.innerHTML += `<p class="err">${r.failed.length} öğrenci eklenemedi: ${r.failed.slice(0, 5).map((f) => esc(f.no + " " + f.name + " – " + f.reason)).join("; ")}</p>`; break; }
        const left = list.filter((s) => !existing.has(studentKeyOf(s))).length;
        for (let m = 15; m > 0 && !closed; m--) { prog.innerHTML = `<p>✅ ${added} öğrenci eklendi. ⏸ Saatlik limit doldu; kalan <b>${left}</b> öğrenci için <b>${m} dakika</b> sonra otomatik devam edilecek. Bu pencereyi kapatmayın.</p>`; await new Promise((r) => setTimeout(r, 60000)); }
      }
      if (!closed) { prog.innerHTML = `<p>🎉 Tamamlandı: <b>${added}</b> öğrenci eklendi.</p>` + (prog.querySelector(".err")?.outerHTML || ""); btn.textContent = "Kapat"; btn.disabled = false; btn.onclick = realClose; }
      grade = Number(chosen[0].split("|")[0]); secFilter = ""; await reload(); shell(); view = "st"; draw();
    };
  };
}
const studentKeyOf = (s) => keyFn(s.grade, s.section, s.no);

// ---------------------------------------------------------------- Yazdırma (telefonda da çalışır)
const shortUrl = () => siteUrl().replace(/^https?:\/\//, "");
function printHtml(html) {
  document.querySelectorAll(".modal-back").forEach((m) => m.remove());
  let area = document.getElementById("printArea");
  if (!area) { area = document.createElement("div"); area.id = "printArea"; document.body.appendChild(area); }
  area.innerHTML = html;
  document.body.classList.add("print-only");
  const done = () => { document.body.classList.remove("print-only"); window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  setTimeout(() => { try { window.print(); } catch { toast("Yazdırma açılamadı. Tarayıcının Paylaş menüsünden Yazdır'ı seçin."); } }, 150);
  // Bazı telefonlarda afterprint gelmez: ekranda "Kapat" düğmesi göster
  area.insertAdjacentHTML("afterbegin", `<div class="noprint pr-bar"><span>Yazdırma penceresi açılmadıysa: Safari'de <b>Paylaş ⬆︎ → Yazdır</b>.</span><button class="btn gold sm" id="prClose">Kapat</button></div>`);
  area.querySelector("#prClose").onclick = done;
}
