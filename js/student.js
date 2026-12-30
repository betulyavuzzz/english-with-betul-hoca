import { api, isDemo, friendlyError } from "./api.js?v=98";
import { SITE } from "./config.js?v=98";
import { SKILLS } from "./defaults.js?v=98";
import { EXAM, QS, KEY, WHY, netOf, fmtNet, examForm, grade as realScore, label as realLabel } from "./realexam.js?v=98";
import { shuffle, $, $$, esc, toast, fmtDate, pctClass, speak, modal } from "./ui.js?v=98";
import { play, computeResult, itemSummary, answerText, correctText, scoreItem, autoWritePoints, drawSet, TAGS, loadRun, pendingRuns, clearRun } from "./player.js?v=98";
import { AV_BASES, AV_BGS, AV_ACCS, AV_SIDES, AV_FRAMES, LOCKED_BASES, LOCKED_BGS, isUnlocked, reqShort, reqLong, avatarHtml, defaultAvatar, computeXP, LEVELS, dayKey, GAME_DAILY_XP_LIMIT, QUIZ_MIN_CORRECT, QUIZ_MIN_MS, MEMORY_MIN_STARS, weeklyEntry, weekKey, weekLabel, podiumHtml, BOX_XP, SHOP } from "./game.js?v=98";
import { computeBadges, computeStats } from "./badges.js?v=98";
import { streakInfo, goldInfo, weeklyQuests, QUEST_GOLD, QUEST_BONUS, petInfo, PET_SPECIES, PET_FOOD, PET_FOODS, albumSet, wordKey, petPublic, shineMark, shineN, isShiny, SHINE_DAYS, rareOwned, RARE, moodOf, srsPick, srsApply, wordWeekAdd, wordsThisWeek, SRS_GOLD } from "./fun.js?v=98";
import { petSVG, PET_TYPES, gardenHtml, PET_ITEMS, PET_ITEM, PET_SLOTS, petBg } from "./petart.js?v=98";
import { wordsHome } from "./words.js?v=98";
import { srsSession } from "./srs.js?v=98";
import { mergeSeriesDupes } from "./dupes.js?v=98";
import { openAtelier } from "./dressup.js?v=98";
import { akMapHtml, tacticCard, stepLabel, sideIcon } from "./akmap.js?v=98";
import { soloStats, chestState, rollChest, chestKey, HOME_ITEMS, homeInfo, duelState, duelCheck, DUEL_GOLD, LEAGUES } from "./solo.js?v=98";

const app = $("#app");
let settings = null;
let me = null;
let profile = null;
let assignments = [], subs = {}, feedback = [], points = [], classStats = [], wordsets = [], practice = null, stars = null, akRoster = [];
let tab = "hw";

if (isDemo) $("#demoBand").classList.remove("hidden");
$("#logout").onclick = async () => { await api.logout(); };

settings = await api.getSettings();
api.onAuth(async (s) => {
  if (s.role === "student") {
    me = s.student;
    app.innerHTML = `<p class="center muted" style="padding:60px">Yükleniyor…</p>`;
    await loadMine();
    if (!profile) avatarBuilder(true); else showHome();
  } else if (s.role === "teacher") location.href = "ogretmen.html";
  else { me = null; showLogin(s.orphan); }
});

// ---------------------------------------------------------------- Giriş
// Özel ders: ?o=1 linkiyle (ya da 6. sınıf öğrencisi girince) okul adı/sloganı gösterilmez
const O_LINK = /[?&]o=1/.test(location.search);
try { if (O_LINK) localStorage.setItem("ewbh-o", "1"); } catch {}
const solo = () => isPrivate();   // özel ders öğrencisi: sınıf yerine kendisiyle yarışır
const soloNow = () => soloStats({ subs: Object.values(subs), points, practice });
const isPrivate = () => { try { return O_LINK || localStorage.getItem("ewbh-o") === "1" || me?.grade === 6; } catch { return O_LINK || me?.grade === 6; } };
function showLogin(orphan) {
  $("#who").classList.add("hidden"); $("#logout").classList.add("hidden");
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("ewbh-last") || "{}"); } catch {}
  let grade = isPrivate() ? 6 : saved.grade && settings.activeGrades.includes(saved.grade) ? saved.grade : settings.activeGrades[0];
  app.className = "wrap narrow";
  const floaters = ["🦊", "📚", "⭐", "🐼", "✏️", "🎧", "🦄", "🏆"];
  app.innerHTML = `
    <div class="floaters" aria-hidden="true">${floaters.map((f, i) => `<span style="left:${(i * 13 + 4) % 96}%;animation-delay:${i * 0.7}s">${f}</span>`).join("")}</div>
    <div class="hero"><div class="hero-av">${saved.av ? avatarHtml(saved.av, 84) : `<span class="wave">👋</span>`}</div><h1>${saved.name ? `Welcome back, <span>${esc(saved.name)}</span>!` : `Hello, <span>friend</span>!`}</h1><p>Ödevlerine ulaşmak için giriş yap.</p></div>
    <form class="card login-card" id="lf" autocomplete="off">
      <label>Sınıfın</label>
      <div class="grade-pick">${(isPrivate() ? [6] : [5, 6, 7, 8]).map((g) => {
        const on = isPrivate() || settings.activeGrades.includes(g);
        return `<button type="button" class="grade-btn g${g}" data-g="${g}" ${on ? "" : "disabled"}>${g}<small>${on ? "sınıf" : "yakında"}</small></button>`;
      }).join("")}</div>
      <div class="row" style="gap:12px">
        <div class="field" style="flex:1"><label for="sec">Şuben</label><select id="sec"></select></div>
        <div class="field" style="flex:1.3"><label for="no">Okul numaran</label><input id="no" type="tel" inputmode="numeric" maxlength="6" placeholder="Örn. 245" value="${esc(saved.no || "")}"></div>
      </div>
      <div class="field"><label for="pin">Şifren (4 rakam)</label><input id="pin" class="pin-input" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></div>
      <div class="err" id="lerr">${orphan ? "Hesabın bulunamadı, öğretmenine haber ver." : ""}</div>
      <button class="btn gold lg block" id="lbtn">Let's go! 🚀</button>
      <p class="small muted center" style="margin:14px 0 0">Şifreni unuttuysan öğretmenine sor.</p>
    </form>
    <div class="foot">${isPrivate() ? `<b>${SITE.name}</b>` : `${SITE.school} · <b>${SITE.slogan}</b>`}<br><a href="ogretmen.html" class="small">Öğretmen girişi</a></div>`;
  const setGrade = (g) => {
    grade = g;
    $$(".grade-btn").forEach((b) => b.classList.toggle("on", Number(b.dataset.g) === g));
    $("#sec").innerHTML = (settings.sections[g] || []).map((s) => `<option ${s === saved.section ? "selected" : ""}>${s}</option>`).join("");
  };
  $$(".grade-btn").forEach((b) => b.onclick = () => setGrade(Number(b.dataset.g)));
  setGrade(grade);
  $("#pin").oninput = (e) => (e.target.value = e.target.value.replace(/\D/g, ""));
  $("#lf").onsubmit = async (e) => {
    e.preventDefault();
    const no = $("#no").value.trim(), pin = $("#pin").value.trim(), section = $("#sec").value;
    if (!no || pin.length !== 4) { $("#lerr").textContent = "Numaranı ve 4 haneli şifreni yaz."; return; }
    $("#lbtn").disabled = true; $("#lbtn").textContent = "Giriş yapılıyor…"; $("#lerr").textContent = "";
    try {
      await api.studentLogin({ grade, section, no, pin });
      try { localStorage.setItem("ewbh-last", JSON.stringify({ ...saved, grade, section, no })); } catch {}
    } catch (err) {
      $("#lerr").textContent = friendlyError(err);
      $("#lbtn").disabled = false; $("#lbtn").textContent = "Let's go! 🚀";
    }
  };
}

// ---------------------------------------------------------------- Veri
async function loadMine() {
  const [as, ss, fb, pts, prof, cs, ws, pr, st] = await Promise.all([
    api.listAssignments(me.grade, { publishedOnly: true }),
    api.mySubmissions(me.uid),
    api.myFeedback(me.uid),
    api.myPoints(me.uid).catch(() => []),
    api.getProfile(me.uid).catch(() => null),
    api.listClassStats(me.grade).catch(() => []),
    api.listWordsets(me.grade, { publishedOnly: true }).catch(() => []),
    api.getPractice(me.uid).catch(() => null),
    Promise.resolve(null)
  ]);
  wordsets = ws; practice = pr;
  // Demo: Deneme Akademisi'ni otomatik ekle (gerçek sistemde öğretmen JSON ile yükler)
  if (isDemo && !as.some((a) => a.series)) {
    try { const da = await (await fetch("data/deneme-akademisi.json?v=98")).json();
      for (const a of da) { a.published = true; a.sections = []; a.grade = me.grade; as.push({ ...a, id: await api.saveAssignment(a) }); } } catch {}
  }
  const md = mergeSeriesDupes(as.filter((a) => !a.sections?.length || a.sections.includes(me.section)), ss);
  assignments = md.assignments;
  subs = Object.fromEntries(md.subs.map((s) => [s.assignmentId, s]));
  feedback = fb.sort((a, b) => b.week - a.week);
  points = pts.sort((a, b) => b.at - a.at);
  // Demo önizleme: ?demo=1&elit=1 → öğrenci Grand Master gibi görünür (kaydedilmez)
  if (isDemo && /[?&]elit=1/.test(location.search)) points = [{ delta: 720, at: 0, reason: "Elit Lig önizleme" }, ...points];
  profile = prof;
  classStats = cs;
  rememberMe();
  await refreshStars();
  if (series().length && !solo()) akRoster = await api.listSection(me.grade, me.section).catch(() => []);
  if (stars?.list?.slice(0, 3).some((x) => x.uid === me.uid) && prof && !prof.wasStar) { prof.wasStar = true; api.saveProfile(prof).catch(() => {}); }
  markDay();
}
const pr0 = () => practice || { uid: me.uid, grade: me.grade, section: me.section, games: 0, log: {}, best: {} };
async function savePr(p) { p.updatedAt = Date.now(); practice = p; try { await api.savePractice(p); return true; } catch (e) { toast("Kaydedilemedi: " + friendlyError(e), "bad"); return false; } }
function markDay() {
  const k = dayKey(), p = pr0();
  if ((p.days || []).includes(k)) return;
  const before = streakInfo(p).current;
  p.days = [...(p.days || []), k].slice(-120);
  const si = streakInfo(p);
  savePr(p).then((ok) => { if (ok) setTimeout(() => toast(`🔥 Günlük seri: ${si.current}. gün! +${si.gold - streakInfo({ days: (p.days || []).slice(0, -1) }).gold} 🪙`, "ok"), 900); });
  void before;
}
const goldNow = () => goldInfo({ subs, practice, wordsets, level: xpNow().level });
// Kendi haftalık XP kaydını yaz, sonra şubenin ilk 3'ünü oku
async function refreshStars() {
  try {
    const e = weeklyEntry(me, profile?.avatar, { subs: Object.values(subs), points, practice });
    e.pet = petPublic({ subs, practice }); e.words = wordsThisWeek(practice);
    if (series().length) { e.ak = series().filter(passed).length; e.akN = series().length; }
    if (practice?.chars?.length) e.chars = practice.chars.slice(0, 3);
    if (practice?.dzGiven) e.dzGiven = practice.dzGiven;
    if (e.xp > 0 || e.pet || e.words || e.ak || e.chars) await api.saveWeekly(e);
    const all = (await api.listWeekly(me.grade, me.section, weekKey())).filter((x) => x.xp > 0).sort((a, b) => b.xp - a.xp);
    const myXp = e.xp, above = all.filter((x) => x.xp > myXp && x.uid !== me.uid);
    const next = above.length ? Math.min(...above.map((x) => x.xp)) : null;
    stars = { label: weekLabel(), list: all.slice(0, 3), myXp, rank: myXp > 0 ? above.length + 1 : null, gap: next != null ? next - myXp + 1 : null };
  } catch (err) { console.warn("Haftanın yıldızları alınamadı", err); stars = null; }
}
function rememberMe() {
  try {
    const s = JSON.parse(localStorage.getItem("ewbh-last") || "{}");
    localStorage.setItem("ewbh-last", JSON.stringify({ ...s, name: me.name.split(" ")[0], av: profile?.avatar }));
  } catch {}
}
const xpNow = () => computeXP({ subs: Object.values(subs), points, feedback, practice });
const today = () => new Date().toISOString().slice(0, 10);
const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0);
const scoreOf = (s) => s.best ?? s.percent;
const expired = (a) => !!(a.closed || (a.dueDate && a.dueDate < today()));
// ---- Yeni sürüm kontrolü: telefonda günlerce açık kalan eski sayfa kilitleri atlamasın
const APP_V = (import.meta.url.match(/v=(\d+)/) || [])[1];
async function checkFresh() {
  if (document.querySelector(".player")) return;          // ödev çözerken yenileme yapma
  try {
    const t = await (await fetch("index.html?_=" + Date.now(), { cache: "no-store" })).text();
    const v = (t.match(/student\.js\?v=(\d+)/) || [])[1];
    if (v && APP_V && v !== APP_V) location.reload();
  } catch {}
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkFresh(); });
setInterval(checkFresh, 10 * 60000);
// ---- Deneme Akademisi: sıralı kilit, bekleme süresi, geçme şartı
// Akademi durumu: live (yarış sürüyor) · done (deneme bitti: serbest tekrar köşesi) · off (gizli). Öğretmen seçmediyse son gün gelince "done" olur
const akMode = () => { const m = settings?.akMode?.[me.grade]; if (m) return m; const d = assignments.filter((a) => a.series && !a.bonus).map((a) => a.dueDate || "9"); return d.length && d.every((x) => x <= today()) ? "done" : "live"; };
const akDone = () => akMode() === "done";
const akIn = (a) => { const m = akMode(); return m === "off" ? false : m === "done" ? true : settings?.akMode?.[me.grade] ? !a.closed : !expired(a); };
const series = () => assignments.filter((a) => a.series && !a.bonus && akIn(a)).sort((x, y) => (x.step || 0) - (y.step || 0));
// 🎯 Takviye adımları: akademinin içinde ama sıraya/haritaya/mezuniyete dahil değil, hemen açık
const bonusSteps = () => assignments.filter((a) => a.series && a.bonus && akIn(a)).sort((x, y) => (x.step || 0) - (y.step || 0));
// Takviye kapıları: 1. takviye 3. mini denemeden önce, 2. takviye 4. mini denemeden önce… (JSON'da gate varsa o)
function gateOf(b) {
  if (b.gate) return assignments.find((x) => x.series === b.series && !x.bonus && x.step === b.gate) || null;
  const i = bonusSteps().indexOf(b), ex = series().filter((x) => x.mode === "exam");
  return ex[i + 2] || ex[ex.length - 1] || null;
}
const passed = (a) => (subs[a.id]?.passes || 0) >= (a.passNeed || 1);
const cdMin = (a) => Math.min(a.cooldown || 0, 5);
function lockOf(a) {
  if (!a.series || akDone()) return null;
  if (a.openDate && a.openDate > today() && !isDemo) return { date: a.openDate, why: `${fmtDate(a.openDate)} günü açılacak` };
  // Sıra kilidi: önceki adımların hepsi geçilmeden sonraki açılmaz (tarihi gelmiş adımlar aynı gün art arda yapılabilir)
  const prev = a.bonus ? null : assignments.filter((x) => x.series === a.series && !x.bonus && (x.step || 0) < (a.step || 0) && !passed(x)).sort((x, y) => x.step - y.step)[0];
  if (prev) return { why: `Önce "${prev.title}" adımını geç` };
  if (!a.bonus) { const g = bonusSteps().find((b) => !passed(b) && (gateOf(b)?.step || 1e9) <= (a.step || 0));
    if (g) return { why: `Önce haritadaki turuncu rozeti geç: "${g.title}"`, gate: g.id }; }
  // bekleme sadece son set 80 altındaysa ve en çok 5 dk; 80+ aldıysa ikinci set hemen açılır
  const s = subs[a.id], lastFail = s && (s.percent ?? 0) < (a.minScore || 80);
  const wait = lastFail ? cdMin(a) * 60000 - (Date.now() - (s?.submittedAt || 0)) : 0;
  if (s && wait > 0 && !passed(a) && !isDemo) return { wait: Math.ceil(wait / 60000) };
  return null;
}
function tagStats() {   // tüm akademi denemelerinde soru tipine göre doğru oranı
  const t = {};
  for (const a of assignments.filter((x) => x.series)) {
    const s = subs[a.id]; (s?.tagLog || []).forEach((g) => Object.entries(g).forEach(([k, [d, n]]) => { t[k] = t[k] || [0, 0]; t[k][0] += d; t[k][1] += n; }));
  }
  return t;
}
function academyCard() {
  const L = series(); if (!L.length) return "";
  const done = L.filter(passed).length, T = tagStats();
  const rows = L.map((a) => {
    const s = subs[a.id], lk = lockOf(a), ok = passed(a), need = a.passNeed || 1;
    const half = !ok && need > 1 && (s?.passes || 0) > 0;
    const info = s ? `En iyi: <b>${s.best ?? s.percent}</b> · ${s.attempts || 1} deneme${need > 1 ? ` · ✅ ${Math.min(s.passes || 0, need)}/${need} geçiş` : ""}${half ? `<br><b style="color:#d97706">⭐ Yarısı tamam! Yeni setle ${need - (s.passes || 0)} kez daha ${a.minScore || 80}+ al, adım biter.</b>` : !ok && s ? `<br><b style="color:#d64545">Bu adım için ${need > 1 ? `${need} farklı sette` : ""} ${a.minScore || 80}+ almalısın. Tekrar dene!</b>` : ""}` : (a.description ? esc(a.description) : "");
    const btn = lk?.date ? `<span class="ak-lock" title="${esc(lk.why)}">📅</span>` : lk?.why ? `<span class="ak-lock">🔒</span>`
      : lk?.wait ? `<span class="small muted">⏳ ${lk.wait} dk sonra · notu tekrar oku</span>`
      : `<button class="btn ${ok ? "ghost" : "gold"} sm" data-start="${a.id}">${ok ? "🔁 Yeni set" : s ? "🔁 Yeni set çöz" : "Başla →"}</button>`.replace("btn gold", akDone() ? "btn ghost" : "btn gold");
    return `<div class="ak-row ${ok ? "ok" : lk?.why ? "lk" : "cur"}"><div class="ak-n">${ok ? "✅" : a.step}</div>
      <div class="ak-m"><b>${esc(a.title)}</b><br><span class="small muted">${lk?.date ? `📅 ${esc(lk.why)}` : lk?.why ? esc(lk.why) + (lk.gate ? "" : ` (${a.minScore || 80} puan${need > 1 ? `, ${need} kez` : ""})`) + (s ? `<br><b style="color:#1f6fd1">💾 Bu adımda ${s.best ?? s.percent} aldın; önceki adımı bitirince sayılacak.</b>` : "") : info}</span></div>${btn}
      ${s && !lk?.why ? `<button class="btn ghost sm" data-review="${a.id}" title="Son denemem">👀</button>` : ""}</div>`;
  }).join("");
  const tg = Object.keys(TAGS).filter((k) => T[k]).map((k) => { const p = Math.round(100 * T[k][0] / T[k][1]); return `<div class="ak-tag"><span>${TAGS[k][0]} ${TAGS[k][1]}</span><div class="ak-bar"><i style="width:${p}%;background:${p >= 80 ? "#1f9d63" : p >= 60 ? "#f6a04d" : "#d64545"}"></i></div><b>${p}%</b></div>`; }).join("");
  return `${realCard(true)}<div class="card academy"><div class="row between"><h3 style="margin:0">${akDone() ? "🏆 Akademi" : "🏁 Deneme Akademisi"}</h3><span class="badge ok">${done}/${L.length} adım</span></div>
    ${akDone() ? `<div class="remind" style="margin:8px 0 10px">🎉 <div><b>Deneme bitti, tebrikler!</b> ${done ? `Yolda <b>${done} adım</b> tamamladın.` : "Yolu istediğin zaman keşfedebilirsin."} Artık kilit, bekleme ve geç kalma yok: istediğin adımı istediğin zaman çöz. ${done < L.length ? "Kalan adımları 80+ ile tamamlarsan <b>mezuniyet ödülleri</b> hâlâ senin!" : ""}</div></div>` : `<p class="small muted" style="margin:4px 0 10px">30 Aralık denemesi için hedef: <b>10 soruda ${me.grade === 6 ? 10 : 8} doğru</b>. Her adımı geçmeden sonraki açılmaz. Her girişte <b>yeni sorular</b> gelir, ezber işe yaramaz! 😉 Her gün yeni adım açılır. 80+ ile geçtiğin her set: <b>+15 XP</b> ve <b>+5 🪙</b>!</p>`}
    ${akMapBlock()}${prizesHtml()}
    <div class="ak-prog"><span style="width:${(done / L.length) * 100}%"></span></div>${rows}
    ${tg ? `<div class="ak-tags"><b class="small">📊 Soru tiplerinde durumun</b>${tg}</div>` : ""}</div>${bonusHtml()}${cardsHtml()}`;
}
// ---- 🗺️ Akademi Yolu · ⏰ 2× XP · 🎁 ödüller · 🃏 taktik kartları
const hotStep = () => akDone() ? undefined : series().find((a) => a.openDate === today() && !passed(a));
function akState(a) { if (passed(a)) return "ok"; if (akDone()) return "past"; const lk = lockOf(a); return lk?.date ? "date" : lk?.why ? "lk" : (subs[a.id]?.passes ? "cur half" : "cur"); }
const lateDays = (a) => a.openDate ? Math.round((new Date(today()) - new Date(a.openDate)) / 864e5) : 0;
const isLate = (a) => !akDone() && lateDays(a) > 2;
function akPeople() {
  const done = series().filter(passed).length;
  return [{ uid: me.uid, av: profile?.avatar || defaultAvatar(me.uid), k: done },
    ...akRoster.filter((e) => e.uid !== me.uid && e.ak != null).map((e) => ({ uid: e.uid, av: e.avatar, k: Math.min(e.ak, series().length) }))];
}
function akMapBlock() {
  const L = series(), P = akPeople(), mine = P[0].k, hot = hotStep();
  const others = P.slice(1), ahead = others.filter((p) => p.k > mine).length, grads = P.filter((p) => p.k >= L.length).length;
  const chips = solo() ? [`🏁 ${mine}/${L.length} adım`, akDone() ? "🏁 Deneme bitti" : `🎓 Final: 30 Aralık`]
    : [`👣 Yolda ${P.filter((p) => p.k > 0).length} kişi`, `🥇 En önde: ${Math.max(...P.map((p) => p.k))}. adım`, `🎓 Mezun: ${grads}`];
  const line = akDone() ? (mine >= L.length ? "Akademiyi bitirdin, kale senin! 🏰" : "Bu yolu hep birlikte yürüdünüz. Harita ulaştığın yeri saklıyor! 🏰") : mine >= L.length ? "Akademiyi bitirdin, kale senin! 🏰" : solo() ? "Her adım seni kaleye biraz daha yaklaştırıyor! 🏰"
    : ahead ? `Senin önünde <b>${ahead} arkadaşın</b> var. Yetişebilir misin? 🏃` : others.length ? "<b>En öndesin!</b> Yerini koru! 🏆" : "Yolu ilk açan sen ol! 🚀";
  const side = bonusSteps().map((a, i) => { const g = akDone() ? null : gateOf(a), next = !passed(a) && g && lockOf(g)?.gate === a.id;
    return { id: a.id, icon: sideIcon(a.title), label: next ? "SIRADAKİ!" : `Takviye ${i + 1}`, st: passed(a) ? "ok" : next ? "cur next" : "cur", note: passed(a) ? "" : g ? `${stepLabel(series(), g)} öncesi` : "" }; });
  return akMapHtml({ L, state: akState, people: P, meUid: me.uid, hot: hot?.id, finalText: akDone() ? "🏁 DENEME BİTTİ" : "🏁 FİNAL · 30 Aralık", side })
    + `<div class="am-foot">${hot ? `<div class="remind" style="margin:0">🔥 <div>Bugün açılan: <b>${esc(hot.title)}</b> · bugün geçene <span class="x2">2× XP + 2× 🪙</span></div></div>` : ""}<p style="margin:0">${line}</p><div class="am-chips">${chips.map((c) => `<span>${c}</span>`).join("")}</div></div>`;
}
function prizesHtml() {
  const g = !!practice?.grad, av = { ...(profile?.avatar || defaultAvatar(me.uid)), frame: "mezun", acc: "", side: "" };
  return `<div class="prizes"><b>${g ? "🎓 Mezuniyet ödüllerin senin!" : "🎁 Akademiyi bitirince seni bekliyor"}</b><div class="pz-row">
    <div class="pz ${g ? "got" : ""}"><span>${avatarHtml(av, 40)}</span>Mezun çerçevesi</div>
    <div class="pz ${g ? "got" : ""}"><span>🎓</span>Hayvanına kep</div>
    <div class="pz ${g ? "got" : ""}"><span>🪙</span>+100 altın</div>
    <div class="pz ${g ? "got" : ""}"><span>🏁</span>Mezun rozeti</div></div></div>`;
}
const tacticsL = () => series().filter((a) => a.mode !== "exam");
function bonusHtml() {
  const B = bonusSteps(); if (!B.length) return "";
  return `<div class="card"><div class="row between"><h3 style="margin:0">🎯 Takviye adımları</h3><span class="badge ok">${B.filter(passed).length}/${B.length}</span></div>
    <p class="small muted" style="margin:4px 0 8px">${akDone() ? "Ek konular. İstediğini istediğin zaman çözebilirsin.</p>" : `Denemede çıkacak ama yolda az çalıştığımız konular. Her biri bir mini denemenin <b>kapısı</b>: ${B.map((b) => `${esc(sideIcon(b.title))} → ${gateOf(b) ? stepLabel(series(), gateOf(b)) : "final"}`).join(" · ")}. İstersen şimdiden çözebilirsin!  <b>${B[0].minScore || 80}+</b> ile geçilir, +XP ve 🪙 kazandırır.</p>`}
    ${B.map((a) => { const s = subs[a.id], ok = passed(a), lk = lockOf(a);
      return `<div class="ak-row" style="display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #eee"><div style="flex:1"><b>${esc(a.title)}</b><br><span class="small muted">${s ? `En iyi: <b>${s.best ?? s.percent}</b>${ok ? " · ✅ geçtin" : ` · ${a.minScore || 80}+ almalısın`}` : esc(a.description || "")}</span></div>
      ${lk?.wait ? `<span class="small muted">⏳ ${lk.wait} dk</span>` : `<button class="btn ${ok ? "ghost" : "gold"} sm" data-start="${a.id}">${ok ? "🔁 Tekrar" : s ? "Tekrar dene" : "Başla →"}</button>`}</div>`; }).join("")}</div>`;
}
function cardsHtml() {
  const T = tacticsL(); if (!T.length) return "";
  return `<div class="card"><div class="row between"><h3 style="margin:0">🃏 Taktik kartlarım</h3><span class="badge ok">${akDone() ? T.length : T.filter(passed).length}/${T.length}</span></div>
    <p class="small muted" style="margin:4px 0 0">${akDone() ? "Bütün kartlar açık. Her sınavdan önce bir bak, hepsi kısa taktik özeti! 😉" : "Geçtiğin her taktik parlak bir kart olur. Denemeden önce kartlarına bak: hepsi kısa taktik özeti! 😉"}</p>
    <div class="tcards">${T.map((a, i) => tacticCard(a, i, akDone() || passed(a)).html).join("")}</div></div>`;
}
function bindAcademy() {
  $$("[data-akside]").forEach((b) => b.onclick = () => { const a = bonusSteps().find((x) => x.id === b.dataset.akside); if (!a) return; const lk = lockOf(a); if (lk?.wait) return toast(`⏳ ${lk.wait} dakika sonra yeni set açılır.`); start(a.id); });
  $$("[data-akstop]").forEach((b) => b.onclick = () => {
    const a = series().find((x) => x.id === b.dataset.akstop); if (!a) return;
    const lk = lockOf(a);
    if (lk?.date) return toast(`📅 ${stepLabel(series(), a)} · ${fmtDate(a.openDate)} günü açılacak.`);
    if (lk?.why) return toast(`🔒 ${lk.why}`);
    if (lk?.wait) return toast(`⏳ ${lk.wait} dakika sonra yeni set açılır. Bu arada taktik notunu tekrar oku! 📖`);
    start(a.id);
  });
  $$("[data-akgift]").forEach((b) => b.onclick = () => toast("🎁 Sürpriz durak! Yolun sonunda: Mezun çerçevesi, hayvanına kep ve +100 🪙 seni bekliyor!", "ok"));
  $$("[data-tcard]").forEach((b) => b.onclick = () => {
    const i = Number(b.dataset.tcard), a = tacticsL()[i]; if (!a) return;
    if (!akDone() && !passed(a)) return toast(`🔒 Bu kartı açmak için "${a.title}" adımını geç!`);
    const c = tacticCard(a, i, true);
    modal(`<div class="tc-big"><span class="small" style="color:#ffe08a;font-weight:800">🃏 TAKTİK KARTI #${i}</span><div class="e">${c.em}</div><h3>${esc(c.name)}</h3><p style="margin:0">${esc(c.tip)}</p></div><p class="center small muted" style="margin:10px 0 0">Ekran görüntüsünü al, sınavdan önce tekrar bak! 📸</p>`);
  });
}
// 📣 Günün ilk girişinde akademi duyurusu
let realAsked = false;   // siteye her girişte bir kez, işaretleyene kadar
function realPopup() {
  if (realAsked || !realOn() || realMine()) return false; realAsked = true;
  const m = modal(`<div class="dn-pop"><div class="big">📝</div><h2>Deneme sonucunu öğren!</h2><p><b>Kitapçığını eline al</b>, sınavda işaretlediğin 10 cevabı gir. Bitirince kaç doğrun olduğunu ve doğru cevapları hemen görürsün.</p><p class="small">🔒 Yalnız bir kez kaydedilir, dikkatli işaretle.</p><div class="row" style="justify-content:center;gap:8px;margin-top:14px"><button class="btn ghost" id="rpX">Sonra</button><button class="btn gold lg" id="rpGo">Başla →</button></div></div>`);
  $("#rpX").onclick = m.close; $("#rpGo").onclick = () => { m.close(); startReal(); }; return true;
}
function academyPopup() {
  const L = series(); if (!L.length) return;
  const k = akDone() ? `ewbh-dnend-${me.uid}` : `ewbh-dnpop-${me.uid}-${today()}`;
  try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch { return; }
  const cur = L.find((a) => !passed(a)), hot = hotStep(), lk = cur && lockOf(cur);
  let body;
  if (akDone()) body = `<div class="big">🎉</div><h2>Deneme bitti, tebrikler!</h2><p>Haritan ve taktik kartların <b>🏆 Akademi</b> sekmesinde duruyor. İstediğin adımı istediğin zaman çözebilirsin.</p>`;
  else if (!cur) body = `<div class="big">🎓</div><h2>Akademi Mezunusun!</h2><p>İstersen denemeleri yeni sorularla tekrar çöz, 30 Aralık'a hazır ol!</p>`;
  else if (hot && hot.id === cur.id && !lk) body = `<div class="big">🔥</div><h2>Bugün açıldı: ${esc(hot.title)}</h2><p>Bugün geçersen <span class="x2">2× XP + 2× 🪙</span> kazanırsın!</p>`;
  else if (hot) body = `<div class="big">🔥</div><h2>Bugün açıldı: ${esc(hot.title)}</h2><p>Bugün geçersen <span class="x2">2× XP + 2× 🪙</span>! Ama önce sıradaki adımın <b>${esc(cur.title)}</b>: adımlar geçtikçe açılır, bugün hepsine yetişebilirsin! 🚀</p>`;
  else if (lk?.date) body = `<div class="big">📅</div><h2>Sıradaki adım ${fmtDate(cur.openDate)}</h2><p>O gün açılır; aynı gün geçene <span class="x2">2× XP</span>!</p>`;
  else if (subs[cur.id]) { const cs = subs[cur.id], left = (cur.passNeed || 1) - (cs.passes || 0);
    body = cs.passes ? `<div class="big">⭐</div><h2>Yarısı tamam: ${esc(cur.title)}</h2><p>Bu adım <b>henüz bitmedi!</b> Yeni setle <b>${left} kez daha ${cur.minScore || 80}+</b> al, sonraki adım açılsın.</p>`
      : `<div class="big">🔁</div><h2>${esc(cur.title)}</h2><p>Bu adımı <b>henüz geçemedin</b>. Yeni sorularla tekrar çöz, <b>${cur.minScore || 80}+</b> al, sonraki adım açılsın!</p>`; }
  else body = `<div class="big">🏁</div><h2>Sıradaki adımın: ${esc(cur.title)}</h2><p>Arkadaşların yolda ilerliyor, haritada yerini gör!</p>`;
  const can = cur && !lk && !akDone();
  const m = modal(`<div class="dn-pop">${body}<div class="row" style="justify-content:center;gap:8px;margin-top:14px">${can ? `<button class="btn gold" id="ppGo">Hemen başla →</button>` : ""}<button class="btn ${can ? "ghost" : "gold"}" id="ppMap">🗺️ Haritayı gör</button></div></div>`);
  $("#ppMap").onclick = () => { m.close(); tab = "dn"; drawTab(); window.scrollTo(0, 0); };
  if (can) $("#ppGo").onclick = () => { m.close(); start(cur.id); };
}
function status(a) {
  const s = subs[a.id];
  if (s) return { done: true, s };
  if (a.dueDate && a.dueDate < today()) return { late: true };
  return { open: true };
}

const bctx = () => ({ assignments, subs, points, feedback, practice, profile, isStar: !!stars?.list?.slice(0, 3).some((x) => x.uid === me.uid) });
function badgesFor() { return computeBadges(bctx()); }

// ---------------------------------------------------------------- Avatar oluşturucu
function avatarStats() { return computeStats(bctx()); }
function avatarCatalog() {
  const free = (e) => ({ e, n: "", req: {} });
  return {
    base: [...AV_BASES.map(free), ...LOCKED_BASES],
    bg: [...AV_BGS.map((c, i) => ({ i, c, req: {} })), ...LOCKED_BGS.map((x, k) => ({ ...x, n: isPrivate() && x.n === "Kocatepe" ? "Lacivert & altın" : x.n, i: AV_BGS.length + k }))],
    acc: AV_ACCS, side: AV_SIDES, frame: AV_FRAMES
  };
}
function unlockedCount() { const st = avatarStats(); const c = avatarCatalog(); return Object.values(c).flat().filter((x) => isUnlocked(x.req, st)).length; }

let avTab = "base";
function avatarBuilder(first = false) {
  const st = avatarStats();
  const lv = st.lv;
  const C = avatarCatalog();
  let av = { acc: "", side: "", frame: "", ...structuredClone(profile?.avatar || defaultAvatar(me.uid)) };
  app.className = "wrap narrow";
  const TABS = [["base", "🦊", "Karakter"], ["bg", "🎨", "Renk"], ["acc", "🎩", "Şapka"], ["side", "🎸", "Eşya"], ["frame", "✨", "Çerçeve"]];
  const lockedCount = Object.values(C).flat().filter((x) => !isUnlocked(x.req, st)).length;
  const draw = () => {
    const list = C[avTab];
    const cell = (x, sel, attr, inner) => { const lk = !isUnlocked(x.req, st); return `<button class="pick ${sel ? "on" : ""} ${lk ? "locked" : ""}" ${attr} ${lk ? `data-lock="${esc(reqLong(x.req))}" data-name="${esc(x.n || "")}"` : ""} title="${esc(x.n || "")}">${inner}${lk ? `<small>🔒 ${esc(reqShort(x.req))}</small>` : ""}</button>`; };
    let grid = "";
    if (avTab === "base") grid = list.map((x) => cell(x, av.base === x.e, `data-v="${x.e}"`, x.e)).join("");
    if (avTab === "bg") grid = list.map((x) => cell(x, av.bg === x.i, `data-v="${x.i}"`, `<span class="sw-in ${x.fx ? "fx-" + x.fx : ""}" style="--c1:${x.c[0]};--c2:${x.c[1]};background:${x.fx === "rainbow" ? "conic-gradient(#ff595e,#ffca3a,#8ac926,#1982c4,#6a4c93,#ff595e)" : `linear-gradient(135deg,${x.c[0]},${x.c[1]})`}"></span>`)).join("");
    if (avTab === "acc" || avTab === "side") grid = list.map((x) => cell(x, av[avTab] === x.e, `data-v="${x.e}"`, x.e || "∅")).join("");
    if (avTab === "frame") grid = list.map((x) => cell(x, av.frame === x.id, `data-v="${x.id}"`, `<span class="fr-prev">${avatarHtml({ ...av, frame: x.id, acc: "", side: "" }, 34)}</span>`)).join("");
    app.innerHTML = `<div class="card builder">
      <h2 class="center">${first ? "🎨 Avatarını oluştur!" : "🎨 Avatarım"}</h2>
      <p class="center muted" style="margin-top:-6px">${first ? "Seni temsil edecek karakteri seç." : ""} 🔒 Kilitli <b>${lockedCount}</b> eşya var: ödev yap, oyun oyna, derste artı al, kilitleri aç!</p>
      <div class="center" style="margin:22px 0 18px"><div class="bounce">${avatarHtml(av, 130, lv)}</div></div>
      <div class="av-tabs">${TABS.map(([k, e, n]) => `<button class="av-tab ${avTab === k ? "on" : ""}" data-t="${k}"><span>${e}</span>${n}</button>`).join("")}</div>
      <div class="pick-grid">${grid}</div>
      <button class="btn gold lg block" id="avs" style="margin-top:20px">${first ? "Hadi başlayalım! 🚀" : "Kaydet"}</button>
      ${first ? "" : `<button class="btn ghost block" id="avc" style="margin-top:8px">Vazgeç</button>`}
    </div>`;
    $$(".av-tab").forEach((b) => b.onclick = () => { avTab = b.dataset.t; draw(); });
    $$(".pick-grid .pick").forEach((b) => b.onclick = () => {
      if (b.dataset.lock) return toast(`🔒 ${b.dataset.name ? b.dataset.name + ": " : ""}Açmak için ${b.dataset.lock}! 💪`);
      const v = b.dataset.v;
      if (avTab === "base") av.base = v; else if (avTab === "bg") av.bg = Number(v); else av[avTab] = v;
      draw();
    });
    $("#avs").onclick = async () => {
      $("#avs").disabled = true;
      try {
        profile = { ...(profile || {}), uid: me.uid, grade: me.grade, section: me.section, avatar: av, updatedAt: Date.now() };
        await api.saveProfile(profile); rememberMe();
        if (first) confetti();
        showHome();
      } catch (e) { toast(friendlyError(e), "bad"); $("#avs").disabled = false; }
    };
    if ($("#avc")) $("#avc").onclick = showHome;
  };
  draw();
}

// ---------------------------------------------------------------- Ana sayfa
function showHome() {
  checkFresh();
  app.className = "wrap";
  const X = xpNow();
  const av = profile?.avatar;
  $("#who").classList.remove("hidden"); $("#logout").classList.remove("hidden");
  $("#who").innerHTML = `<span class="who-av">${avatarHtml(av, 34)}</span> <span>${esc(me.name.split(" ")[0])} · ${me.grade}-${me.section}</span>`;
  const done = Object.values(subs);
  const pending = assignments.filter((a) => !a.series && status(a).open).length;
  const plusTotal = points.reduce((x, p) => x + p.delta, 0);
  app.innerHTML = `
    <section class="welcome lv${X.level}">
      <div class="w-av" id="editAv" title="Avatarını değiştir">${avatarHtml(av, 92, X.level)}<span class="w-edit">✏️</span></div>
      <div class="w-txt">
        <h2>Hello, ${esc(me.name.split(" ")[0])}! 👋</h2>
        <p>${pending ? `Seni bekleyen <b>${pending}</b> ödev var. Hadi başlayalım!` : "Tüm ödevlerini bitirdin, harikasın! 🎉"}</p>
        <div class="xp"><div class="xp-top"><b>Lv ${X.level} · ${X.name}</b><span>${X.into}/${X.need} XP</span></div><div class="xp-bar"><span style="width:${(X.into / X.need) * 100}%"></span></div></div>
        <div class="fun-chips"><span class="fchip gold">🪙 ${goldNow().balance} altın</span><span class="fchip fire">🔥 ${streakInfo(practice).current} gün seri</span>${practice?.pet ? `<span class="fchip">${petInfo({ subs, practice }).stage ? practice.pet.sp : "🥚"} ${esc(practice.pet.name || "")} ${petInfo({ subs, practice }).mood.e}</span>` : ""}</div>
      </div>
      <div class="stats">
        <div class="stat s1"><b>${done.length}</b><span>ödev bitti</span></div>
        <div class="stat s2"><b>${done.length ? avg(done.map(scoreOf)) : "–"}</b><span>ortalama</span></div>
        ${solo() ? `<div class="stat s3"><b>${soloNow().thisWeek}</b><span>bu hafta XP</span></div>` : `<div class="stat s3"><b>${plusTotal > 0 ? "+" : ""}${plusTotal}</b><span>sınıf puanı</span></div>`}
        <div class="stat s4"><b>${badgesFor().filter((b) => b.on).length}</b><span>rozet</span></div>
      </div>
    </section>
    <nav class="tabs">
      <button class="tab" data-t="hw">📝 Ödevler</button>
      ${series().length && !akDone() ? `<button class="tab tab-dn" data-t="dn">🏁 Deneme</button>` : ""}
      <button class="tab" data-t="wd">🃏 Kelimeler</button>
      <button class="tab" data-t="pr">🚀 Gelişimim</button>
      <button class="tab" data-t="fb">💬 Geri bildirim</button>
      <button class="tab" data-t="bd">🏅 Rozetler</button>
      <button class="tab" data-t="fun">🌍 Dünyam</button>
      ${series().length && akDone() ? `<button class="tab" data-t="dn">🏆 Akademi</button>` : ""}
    </nav>
    <section id="tabBody"></section>`;
  $("#editAv").onclick = () => avatarBuilder(false);
  try {
    const k = "ewbh-unl-" + me.uid, n = unlockedCount(), prev = Number(localStorage.getItem(k) || 0);
    if (prev && n > prev) { setTimeout(() => toast(`🎁 ${n - prev} yeni avatar eşyası açıldı! Avatarına dokun.`, "ok"), 600); $("#editAv").classList.add("has-new"); }
    localStorage.setItem(k, String(n));
  } catch {}
  $$(".tab").forEach((b) => b.onclick = () => { tab = b.dataset.t; drawTab(); });
  drawTab();
  // 📌 sayfa yenilenip yarım kalan ödev varsa: devam et
  const run = pendingRuns(me.uid + "-").map((r) => ({ r, a: assignments.find((x) => x.id === r.aid) })).find((x) => x.a);
  const tabsEl = $$(".tab")[0]?.parentElement;
  if (run && tabsEl) {
    tabsEl.insertAdjacentHTML("beforebegin", `<div class="remind" id="runBox" style="margin-bottom:12px">📌 <div><b>Yarım kalan ödevin var:</b> ${esc(run.a.title)} (${run.r.idx}/${run.r.n}). <button class="btn gold sm" id="runGo">Kaldığın yerden devam →</button> <button class="btn ghost sm" id="runX">Sil</button></div></div>`);
    $("#runGo").onclick = () => start(run.a.id);
    $("#runX").onclick = () => { clearRun(run.r.key); $("#runBox").remove(); };
  }
  setTimeout(() => { if (document.querySelector(".player,.modal-back,.rx,#rxGo") || !document.querySelector("#tabBody")) return; if (!realPopup() && !run) academyPopup(); }, 700);
}

function drawTab() {
  $$(".tab").forEach((b) => b.classList.toggle("on", b.dataset.t === tab));
  const body = $("#tabBody");
  if (tab === "wd") { body.innerHTML = `<div id="dzBox"></div><div id="srsBox"></div><div id="wmBox"></div><div id="wsBox"></div>`; drawDz(); drawSrsCard(); drawWordMasters(); return wordsHome($("#wsBox"), wordsets, practice, onPlayed, settings.units[me.grade] || []); }
  if (tab === "dn" && !series().length) tab = "hw";
  body.innerHTML = (tab === "fun" || tab === "pr" ? gradesCard() : "") + ({ hw: hwList, dn: academyCard, pr: progressView, fb: fbView, bd: badgesView, fun: funView })[tab]();
  if (tab === "fun") bindFun();
  $$("[data-start]").forEach((b) => b.onclick = () => start(b.dataset.start));
  $$("[data-review]").forEach((b) => b.onclick = () => review(b.dataset.review));
  $$("[data-box]").forEach((b) => b.onclick = startBox);
  $$("[data-real]").forEach((b) => b.onclick = startReal);
  $$("[data-godn]").forEach((b) => b.onclick = () => { tab = "dn"; drawTab(); window.scrollTo(0, 0); });
  $$("[data-chest]").forEach((b) => b.onclick = () => openChest(b.dataset.chest));
  if (tab === "dn") bindAcademy();
}
// Ödevler sekmesinde akademi için küçük bant (asıl sayfa 🏁 Deneme sekmesinde)
function academyBanner() {
  const L = series(); if (!L.length || akDone()) return "";
  const done = L.filter(passed).length, cur = L.find((a) => !passed(a));
  let msg, btn = `<button class="btn ghost sm" data-godn>Akademiye git →</button>`;
  if (!cur) msg = `<b>Akademiyi bitirdin! 🎓</b> İstersen denemeleri yeni sorularla tekrar çöz.`;
  else { const lk = lockOf(cur);
    if (lk?.date) msg = `Sıradaki adım <b>${esc(cur.title)}</b> · 📅 ${fmtDate(cur.openDate)} günü açılacak.`;
    else if (lk?.wait) msg = `<b>${esc(cur.title)}</b> · ⏳ ${lk.wait} dk sonra yeni set açılır. Bu arada taktik notunu tekrar oku! 📖`;
    else { const cs = subs[cur.id], nd = cur.passNeed || 1, left = nd - (cs?.passes || 0);
      msg = `Bugünkü adımın: <b>${esc(cur.title)}</b>${hotStep()?.id === cur.id ? ` <span class="x2">BUGÜN 2× XP</span>` : ""}`
        + (cs ? `<br><b>${cs.passes ? `⭐ Yarısı tamam! Bu adımın bitmesi için yeni setle ${left} kez daha ${cur.minScore || 80}+ almalısın.` : `🔁 Bu adımı henüz geçemedin. Yeni setle tekrar çöz, ${cur.minScore || 80}+ al!`}</b>` : ""); btn = `<button class="btn gold sm" data-start="${cur.id}">Başla →</button> ` + btn; } }
  if (cur) msg += `<br><span class="small">🎁 Bitirince: <b>Mezun 🎓 çerçevesi</b>, hayvanına kep, <b>+100 🪙</b></span>`;
  btn = btn.replace("Akademiye git →", "🗺️ Haritada yerini gör");
  return `<div class="dn-banner"><div class="dn-b-top"><b>🏁 Deneme Akademisi</b><span>${done}/${L.length} adım</span></div><div class="ak-prog"><span style="width:${(done / L.length) * 100}%"></span></div><p>${msg}</p><div class="row" style="gap:8px">${btn}</div></div>`;
}

const HW_COLORS = ["#ff6a88", "#4cc9f0", "#43aa8b", "#f6a04d", "#9d4edd", "#e63946", "#2b9348", "#7f7fd5"];
function daysLeft(due) {
  if (!due) return null;
  const d = Math.round((new Date(due + "T00:00:00") - new Date(today() + "T00:00:00")) / 86400000);
  return d;
}
function dueChip(a) {
  const d = daysLeft(a.dueDate);
  if (d == null) return "";
  if (d === 0) return `<span class="due hot">🔥 Bugün son gün!</span>`;
  if (d === 1) return `<span class="due warm">⏰ Yarın son gün</span>`;
  if (d <= 3) return `<span class="due warm">⏳ ${d} gün kaldı</span>`;
  return `<span class="due">📅 ${d} gün kaldı · ${fmtDate(a.dueDate)}</span>`;
}
function rankLine() {
  if (!stars) return "";
  const r = stars.rank;
  const msg = !r ? `Bu hafta henüz XP kazanmadın. Bir ödev yap, sıralamaya gir! 🚀`
    : r === 1 ? `Bu hafta sınıfında <b>1. sıradasın</b>! 🏆 Yerini koru!`
    : `Bu hafta sınıfında <b>${r}. sıradasın</b>. ${stars.gap} XP daha kazanırsan bir üst sıraya çıkarsın! 💪`;
  return `<div class="remind" style="margin-top:10px">📈 <div>${msg}${r ? ` <span class="small muted">(Bu haftaki XP'n: ${stars.myXp})</span>` : ""}</div></div>`;
}
function starsCard() {
  if (!stars?.list?.length) return rankLine();
  return `<div class="stars-card"><div class="sc-head"><b>🌟 Haftanın Yıldızları · ${me.grade}-${me.section}</b><small>${esc(stars.label || "")}</small></div>
    ${podiumHtml(stars.list, me.uid, true)}
    ${stars.list.slice(0, 3).some((x) => x.uid === me.uid) ? `<p class="center" style="margin:8px 0 0;font-weight:800">Bu hafta sen de yıldızlar arasındasın! 🎉</p>` : `<p class="center small" style="margin:8px 0 0;opacity:.85">Ödev yap, kelime oyunu oyna, derste katıl; gelecek hafta sen de burada ol!</p>`}</div>` + (stars.rank && stars.rank <= 3 ? "" : rankLine());
}
function hwList() {
  const urgent = assignments.filter((a) => !a.series && status(a).open && daysLeft(a.dueDate) != null && daysLeft(a.dueDate) <= 2);
  const top = realCard(false) + academyBanner() + (solo() ? soloCard() : starsCard()) + (urgent.length ? `<div class="remind">⏰ <div><b>Unutma!</b> ${urgent.map((a) => `"${esc(a.title)}" ${daysLeft(a.dueDate) === 0 ? "bugün" : daysLeft(a.dueDate) === 1 ? "yarın" : "2 gün sonra"}`).join(", ")} bitiyor.</div></div>` : "");
  return top + boxCard() + hwListInner();
}
function hwListInner() {
  const live = assignments.filter((a) => !expired(a) && !a.series), gone = assignments.filter((a) => !a.series && expired(a)).length;
  const L = series(), cur = L.find((a) => !passed(a)), lkc = cur && lockOf(cur), cs = cur && subs[cur.id];
  const akItem = !cur || akDone() ? "" : `<div class="card" style="border:2px solid #e2c25a;background:linear-gradient(135deg,#fffaf0,#fff)"><div class="row between" style="gap:10px;align-items:center"><div style="flex:1">
    <b>🏁 Deneme Akademisi ödevin</b> <span class="badge">${L.filter(passed).length}/${L.length} adım</span><br><span>Sıradaki: <b>${esc(cur.title)}</b></span><br>
    <span class="small muted">${lkc?.date ? `📅 ${fmtDate(cur.openDate)} günü açılacak` : lkc?.why ? esc(lkc.why) : cs?.passes ? `⭐ Yarısı tamam: ${(cur.passNeed || 1) - cs.passes} set daha ${cur.minScore || 80}+ al` : cs ? `Henüz ${cur.minScore || 80} olmadı, yeni setle tekrar dene` : `Geçmek için ${cur.passNeed > 1 ? cur.passNeed + " farklı sette " : ""}${cur.minScore || 80}+`}</span></div>
    ${lkc?.date || lkc?.why ? `<button class="btn ghost sm" data-godn>Akademi →</button>` : lkc?.wait ? `<span class="small muted">⏳ ${lkc.wait} dk</span>` : `<button class="btn gold sm" data-start="${cur.id}">${cs ? "Devam →" : "Başla →"}</button>`}</div></div>`;
  const goneNote = gone ? `<p class="small muted center" style="margin-top:12px">📁 Süresi dolan <b>${gone}</b> ödev artık yapılamaz. Sonuçlarını <b>🚀 Gelişimim</b> sekmesinde görebilirsin.</p>` : "";
  if (!live.length) return akItem + (akItem ? "" : `<div class="card empty"><div class="big">📭</div><p>${gone ? "Şu an açık ödevin yok. Yeni ödev gelince burada göreceksin." : "Henüz ödev yok. Öğretmenin ödev verince burada göreceksin."}</p></div>`) + goneNote;
  const units = settings.units[me.grade] || [];
  const order = [...live].sort((a, b) => (status(a).done - status(b).done) || (b.week - a.week));
  return akItem + order.map((a) => {
    const st = status(a), s = st.s;
    const used = s?.attempts || 0, allowed = a.attempts || settings.defaultAttempts || 1;
    const col = HW_COLORS[(a.unit - 1) % HW_COLORS.length];
    const right = st.done
      ? `<div class="hw-act"><span class="score ${pctClass(scoreOf(s))}">${scoreOf(s)}</span>
         ${used < allowed ? `<button class="btn ghost sm" data-start="${a.id}">🔁 Tekrar</button>` : ""}
         <button class="btn ghost sm" data-review="${a.id}">👀 Cevaplarım</button></div>`
      : `<button class="btn gold" data-start="${a.id}">${st.late ? "Geç de olsa yap" : "Başla →"}</button>`;
    return `<article class="hw ${st.done ? "done" : ""}" style="--hc:${col}">
      <div class="ic">${st.done ? "✅" : st.late ? "⏰" : ["📝", "🎯", "🧩", "🎧", "✏️"][a.items.length % 5]}</div>
      <div class="meta">
        <h3>${esc(a.title)}</h3>
        <p><span class="unit-chip" style="background:${col}">Ünite ${a.unit}</span> ${esc(units[a.unit - 1] || "")} · ${a.items.length} soru${a.week ? ` · ${a.week}. hafta` : ""}</p>
        <p>${a.dueDate ? (st.late ? `<span class="badge late">Süresi geçti: ${fmtDate(a.dueDate)}</span>` : st.done ? "" : dueChip(a)) : ""}
        ${s && !s.writingGraded && s.writeTotal ? ` <span class="badge ok">Yazma kısmı puanlanıyor</span>` : ""}</p>
      </div>
      ${right}
    </article>`;
  }).join("") + goneNote;
}

// ---------------------------------------------------------------- Gelişimim
function progressView() {
  const X = xpNow();
  const chrono = [...assignments].sort((a, b) => (a.week || 0) - (b.week || 0) || (a.createdAt || 0) - (b.createdAt || 0));
  const doneN = chrono.filter((a) => subs[a.id]).length;
  const missed = chrono.filter((a) => status(a).late).length;
  const pcts = Object.values(subs).map(scoreOf);
  let streak = 0; for (const a of [...chrono].reverse()) { if (subs[a.id]) streak++; else if (status(a).late) break; }
  // beceri
  const tally = {};
  Object.values(subs).forEach((s) => {
    const a = assignments.find((x) => x.id === s.assignmentId); if (!a) return;
    a.items.forEach((it, i) => { if (it.type === "write" || s.correct?.[i] == null) return; const k = it.skill || "V"; tally[k] = tally[k] || [0, 0]; tally[k][0] += s.correct[i]; tally[k][1]++; });
  });
  const SK = { V: ["📖", "#ff6a88"], G: ["🧩", "#7f7fd5"], R: ["👓", "#43aa8b"], L: ["🎧", "#4cc9f0"], W: ["✍️", "#f6a04d"], S: ["🗣️", "#e63946"] };
  const plusT = points.filter((p) => p.delta > 0).reduce((x, p) => x + p.delta, 0);
  const minusT = points.filter((p) => p.delta < 0).reduce((x, p) => x + p.delta, 0);
  const maxCs = Math.max(1, ...classStats.map((c) => Math.abs(c.total || 0)));
  const nextLv = X.level < LEVELS.length ? LEVELS[X.level] : null;

  const goneList = [...assignments].filter(expired).sort((a, b) => (b.dueDate || "").localeCompare(a.dueDate || ""));
  const goneCard = goneList.length ? `<div class="card"><h3>📁 Süresi dolan ödevler</h3><p class="small muted" style="margin-top:-6px">Bu ödevler artık yapılamaz, sadece sonuçlarını görebilirsin.</p>
    ${goneList.map((a) => { const s = subs[a.id]; return `<div class="row between" style="padding:8px 0;border-bottom:1px solid #f0ece0;gap:8px;flex-wrap:nowrap"><div style="min-width:0"><b>${esc(a.title)}</b><br><span class="small muted">${a.dueDate ? "Son gün " + fmtDate(a.dueDate) : "Kapandı"}</span></div>
      ${s ? `<span class="row" style="gap:6px;flex-wrap:nowrap"><span class="score ${pctClass(scoreOf(s))}">${scoreOf(s)}</span><button class="btn ghost sm" data-review="${a.id}">👀</button></span>` : `<span class="badge late">Yapılmadı</span>`}</div>`; }).join("")}</div>` : "";
  return `<div class="grid">
    <div class="card level-card" style="--lc:${X.color}">
      <div class="row" style="gap:18px;flex-wrap:nowrap">
        ${avatarHtml(profile?.avatar, 86, X.level)}
        <div style="flex:1;min-width:0"><div class="lv-name">Level ${X.level}: ${X.name}</div>
          <div class="xp-bar big"><span style="width:${(X.into / X.need) * 100}%"></span></div>
          <p class="small" style="margin:6px 0 0">Toplam <b>${X.xp} XP</b>${nextLv ? ` · <b>${nextLv}</b> olmana ${X.need - X.into} XP kaldı!` : " · En üst seviyedesin! 👑"}</p></div>${X.level >= 8 ? `<div class="elite-card">${X.elite ? `💎 <b>Elit Lig'desin!</b> Adın sıralamada altın renkte parlıyor. Her elit seviye: <b>+30 🪙</b>, özel karakter, çerçeve, arka plan ve eşya.` : `🏆 <b>Lv 10'dan sonra Elit Lig başlıyor!</b> 💎 Diamond · 🌌 Galaxy · 🔥 Phoenix · ⚡ Legend+ · 🌟 Grand Master. Her seviyede özel çerçeve, karakter ve <b>+30 🪙</b>; adın sıralamada altın renkte parlar!`}</div>` : ""}
      </div>
      <p class="small muted" style="margin:12px 0 0">💡 Her ödev +10 XP, başarı puanına göre +20 XP'ye kadar; derste aldığın her artı +5 XP, öğretmeninin verdiği her yıldız +3 XP, başarıyla bitirdiğin her kelime oyunu +2 XP (günde en fazla 4).</p>
    </div>

    <div class="tiles">
      <div class="tile t1"><span>📚</span><b>${doneN}/${chrono.length}</b><small>ödev yapıldı</small></div>
      <div class="tile t2"><span>🎯</span><b>${pcts.length ? avg(pcts) : "–"}</b><small>ortalama puan</small></div>
      <div class="tile t3"><span>🔥</span><b>${streak}</b><small>ödev serisi</small></div>
      <div class="tile t4"><span>${missed ? "😬" : "🛡️"}</span><b>${missed}</b><small>kaçırılan ödev</small></div>
      <div class="tile t5"><span>🎮</span><b>${practice?.xpGames || 0}</b><small>başarılı kelime oyunu</small></div>
    </div>

    <div class="card"><h3>🗺️ Ödev yolculuğum</h3>
      ${chrono.length ? `<div class="journey">${chrono.map((a, i) => { const st = status(a); const s = subs[a.id];
        return `<div class="step ${st.done ? "ok" : st.late ? "miss" : "open"}" title="${esc(a.title)}"><div class="dot">${st.done ? scoreOf(s) : st.late ? "✗" : "?"}</div><small>${a.week ? a.week + ".h" : i + 1}</small></div>`; }).join('<div class="link"></div>')}</div>
      <div class="legend"><span><i class="ok"></i>Yapıldı</span><span><i class="open"></i>Bekliyor</span><span><i class="miss"></i>Kaçırıldı</span></div>` : `<p class="muted">Henüz ödev yok.</p>`}
    </div>

    <div class="card"><h3>📈 Puanlarım</h3>
      ${pcts.length ? `<div class="bars">${chrono.filter((a) => subs[a.id]).map((a) => { const p = scoreOf(subs[a.id]); return `<div class="bar ${pctClass(p)}" style="height:${Math.max(p, 4)}%"><span>${p}</span></div>`; }).join("")}</div>
      <div class="bar-labels">${chrono.filter((a) => subs[a.id]).map((a) => `<span>${a.week ? a.week + ".h" : "•"}</span>`).join("")}</div>` : `<p class="muted">İlk ödevini yapınca grafiğin burada çıkacak.</p>`}
    </div>

    <div class="card"><h3>💪 Becerilerim</h3>
      ${Object.keys(tally).length ? Object.keys(tally).map((k) => { const p = Math.round((tally[k][0] / tally[k][1]) * 100); const [e, c] = SK[k] || ["⭐", "#c9a227"];
        return `<div class="skill"><span class="sk-e" style="background:${c}22">${e}</span><div style="flex:1"><div class="row between small"><b>${SKILLS[k] || k}</b><b style="color:${c}">%${p}</b></div><div class="sk-bar"><span style="width:${p}%;background:${c}"></span></div></div></div>`; }).join("") : `<p class="muted">Ödev yaptıkça hangi becerilerde güçlü olduğunu burada göreceksin.</p>`}
    </div>

    <div class="card"><h3>🙋 Ders içi puanlarım</h3>
      <div class="row" style="gap:10px;margin-bottom:10px"><span class="pm plus">+${plusT}</span><span class="pm minus">${minusT}</span></div>
      ${points.length ? `<div class="plist">${points.slice(0, 12).map((p) => `<div class="pitem ${p.delta > 0 ? "plus" : "minus"}"><span class="pe">${esc(p.emoji || (p.delta > 0 ? "👍" : "👎"))}</span><span style="flex:1">${esc(p.reason || "")}</span><b>${p.delta > 0 ? "+" : ""}${p.delta}</b><small>${new Date(p.at).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}</small></div>`).join("")}</div>` : `<p class="muted small">Derste katıldıkça öğretmenin sana artı puan verecek!</p>`}
    </div>

    ${classStats.length ? `<div class="card"><h3>🏁 Şube yarışı</h3><p class="small muted" style="margin-top:-4px">Şubelerin toplam ders içi puanı</p>
      ${[...classStats].sort((a, b) => (b.total || 0) - (a.total || 0)).map((c, i) => `<div class="race ${c.section === me.section ? "mine" : ""}"><b>${["🥇", "🥈", "🥉"][i] || "🏳️"} ${c.grade}-${c.section}</b><div class="race-bar"><span style="width:${(Math.max(0, c.total || 0) / maxCs) * 100}%"></span></div><b>${c.total || 0}</b></div>`).join("")}</div>` : ""}
    ${goneCard}
  </div>`;
}

// ================================================================ SOLO MOD (özel ders)
function soloCard() {
  const R = soloNow(), goal = settings.soloGoal || 150, C = chestState(practice, R.thisWeek, goal);
  const max = Math.max(R.thisWeek, R.lastWeek, goal, 1), pct = (x) => Math.min(100, Math.round((x / max) * 100));
  const diff = R.thisWeek - R.ghost;
  const av = profile?.avatar;
  try { const k = "ewbh-rec-" + chestKey(); if (R.newRecord && !localStorage.getItem(k)) { localStorage.setItem(k, "1"); setTimeout(() => { confetti(); toast(`🏆 YENİ REKOR! Bu hafta ${R.thisWeek} XP ile en iyi haftanı geçtin!`, "ok"); }, 500); } } catch {}
  const chestBtn = (k, can, got, label, icon) => got ? `<div class="chest open">${icon}<small>${got.item ? "🎁 " + esc((SHOP.find((x) => x.id === got.item) || {}).n || "Eşya") : `+${got.g} 🪙`}</small></div>`
    : `<button class="chest ${can ? "ready" : ""}" ${can ? `data-chest="${k}"` : "disabled"}>${icon}<small>${label}</small></button>`;
  return `<div class="card solo-card">
    <div class="row between"><h3 style="margin:0">🏁 Kendinle yarış</h3><span class="league-pill" style="--lc:${R.league.c}">${R.league.e} ${R.league.n}</span></div>
    <div class="race">
      <div class="lane"><span class="ln">Bu hafta sen</span><div class="track"><i style="width:${pct(R.thisWeek)}%"></i><span class="runner" style="left:${pct(R.thisWeek)}%">${avatarHtml(av, 34)}</span></div><b>${R.thisWeek}</b></div>
      <div class="lane ghost"><span class="ln">👻 Geçen haftaki sen</span><div class="track"><i style="width:${pct(R.ghost)}%"></i><span class="runner" style="left:${pct(R.ghost)}%">👻</span><span class="finish" style="left:${pct(R.lastWeek)}%" title="Geçen haftanın toplamı">🏁</span></div><b>${R.ghost}</b></div>
    </div>
    <p class="small" style="margin:6px 0 0">${diff > 0 ? `🔥 Geçen haftaki kendinden <b>${diff} XP önündesin!</b>` : diff < 0 ? `💪 Geçen haftaki sen bu saatlerde <b>${-diff} XP önündeydi</b>. Yetiş ve geç!` : "Başa baş gidiyorsunuz! Bir ödev ya da oyunla öne geç!"} ${R.lastWeek ? `Geçen haftanın toplamı: <b>${R.lastWeek} XP</b> 🏁` : ""}</p>
    <div class="league-row">${LEAGUES.map((L) => `<span class="lg ${R.league === L ? "on" : ""}" title="${L.n}: ${L.min}+ XP">${L.e}<small>${L.min}+</small></span>`).join("")}</div>
    ${R.next ? `<p class="small muted" style="margin:4px 0 0">${R.next.e} ${R.next.n} için bu hafta <b>${R.next.min - R.thisWeek} XP</b> daha. Lig her pazartesi sıfırlanır.</p>` : `<p class="small" style="margin:4px 0 0"><b>👑 En üst ligdesin!</b></p>`}
    <h4 style="margin:14px 0 6px">🎁 Haftalık hedef sandıkları</h4>
    <div class="xp-bar"><span style="width:${Math.min(100, (R.thisWeek / C.gold2) * 100)}%"></span></div>
    <div class="chests">${chestBtn("n", C.canN, C.n, `${goal} XP`, "🎁")}${chestBtn("s", C.canS, C.s, `${C.gold2} XP · altın sandık`, "👑")}</div>
    <p class="small muted" style="margin:6px 0 0">Hedefe ulaşınca sandığı aç: içinden altın ya da mağazadan <b>bedava bir avatar eşyası</b> çıkar. Altın sandıkta eşya garanti!</p>
    <h4 style="margin:14px 0 6px">🏅 Rekorların</h4>
    <div class="records">
      <div><b>${Math.max(R.bestPrev, R.thisWeek)}</b><small>en iyi hafta (XP)</small></div>
      <div><b>${R.longest}</b><small>en uzun seri (gün)</small></div>
      <div><b>${R.words}</b><small>albümdeki kelime</small></div>
      <div><b>${R.perfect}</b><small>💯 tam puanlı ödev</small></div>
      <div><b>${R.duelWins}</b><small>🥊 Hoca'yı geçiş</small></div>
    </div>
    ${R.history.length ? `<p class="small muted" style="margin:8px 0 0">Son haftaların: ${R.history.map((h) => `${h.L.e}<small>${h.xp}</small>`).join(" · ")}</p>` : ""}
  </div>`;
}
async function openChest(k) {
  const R = soloNow(), C = chestState(practice, R.thisWeek, settings.soloGoal || 150);
  if (!(k === "n" ? C.canN : C.canS)) return;
  const p = pr0(), got = rollChest(p, k);
  p.chests = { ...(p.chests || {}), [chestKey()]: { ...((p.chests || {})[chestKey()] || {}), [k]: got } };
  if (got.item) p.owned = [...new Set([...(p.owned || []), got.item])];
  if (!(await savePr(p))) return;
  const it = got.item ? SHOP.find((x) => x.id === got.item) : null;
  confetti();
  const box = document.createElement("div"); box.className = "chest-pop";
  box.innerHTML = `<div class="card center"><div class="big">${k === "s" ? "👑" : "🎁"}</div><h2>Sandık açıldı!</h2>${it ? `<div style="font-size:64px">${it.e || "🎨"}</div><p><b>${esc(it.n)}</b> artık senin! Giymek için avatarına dokun.</p>` : ""}${got.g ? `<p style="font-size:1.4rem"><b>+${got.g} 🪙</b></p>` : ""}<button class="btn gold" id="cpOk">Harika! 🎉</button></div>`;
  document.body.appendChild(box); $("#cpOk").onclick = () => { box.remove(); showHome(); };
}
function homeView() {
  const H = homeInfo(practice), P = petInfo({ subs, practice }), G = goldNow(), pet = practice?.pet;
  const night = (() => { const h = new Date().getHours(); return h < 7 || h >= 19; })();
  const pct = Math.round((H.comfort / H.max) * 100);
  return `<div class="card center"><div class="row between"><h3 style="margin:0">${H.level.e} ${esc(pet?.name || "Hayvanım")}'in evi · ${H.level.n}</h3><b>🪙 ${G.balance}</b></div>
    <div class="room ${night ? "night" : ""}">
      <div class="room-wall"></div><div class="room-floor"></div>
      ${night ? `<span class="room-moon">🌙</span>` : `<span class="room-sun">☀️</span>`}
      ${H.items.map((i) => `<span class="ritem" style="left:${i.x}%;bottom:${i.y}%;font-size:${i.s}px" title="${esc(i.n)}">${i.e}</span>`).join("")}
      <div class="room-pet pet-stage pet-${P.mood.k}">${pet ? petSVG(pet.sp, P.stage, P.mood.k, 120, pet.gear || {}) : "🥚"}</div>
    </div>
    <div style="max-width:360px;margin:10px auto 0"><div class="xp-top small"><span>Ev konforu</span><b>${H.comfort}/${H.max}${H.next ? ` · ${H.next.e} ${H.next.n} için ${H.next.min - H.comfort}` : " · 🏰 En güzel ev!"}</b></div><div class="xp-bar"><span style="width:${pct}%"></span></div></div>
    <p class="small muted" style="margin:8px 0 0">Aldığın her eşya hayvanına <b>+1 büyüme puanı</b> verir. Konfor <b>12</b> olunca hayvanın rahat evinde <b>bir gün daha mutlu</b> kalır!</p></div>
  <div class="card"><h3 style="margin:0 0 8px">🛋️ Ev mağazası</h3><div class="shop-grid">${HOME_ITEMS.map((i) => H.have.has(i.id) ? `<div class="shop-item own"><span style="font-size:34px">${i.e}</span><b class="small">${esc(i.n)}</b><span class="badge ok">✓ Evde</span></div>`
    : `<div class="shop-item"><span style="font-size:34px">${i.e}</span><b class="small">${esc(i.n)}</b><small class="muted">konfor +${i.c}</small><button class="btn ${G.balance >= i.price ? "gold" : "ghost"} sm" data-hbuy="${i.id}" ${G.balance >= i.price && pet ? "" : "disabled"}>🪙 ${i.price}</button></div>`).join("")}</div>
    ${pet ? "" : `<p class="small muted center">Önce 🐣 Hayvanım sekmesinden bir hayvan seç!</p>`}</div>`;
}
function bindHome() {
  $$("[data-hbuy]").forEach((b) => b.onclick = async () => {
    const it = HOME_ITEMS.find((x) => x.id === b.dataset.hbuy); if (!it || goldNow().balance < it.price) return;
    const p = pr0(); p.home = [...new Set([...(p.home || []), it.id])]; p.spent = (p.spent || 0) + it.price;
    if (await savePr(p)) { toast(`${it.e} ${it.n} evine yerleşti! +1 büyüme`, "ok"); confetti(); drawTab(); }
  });
  const rp = $(".room-pet");
  if (rp) rp.onclick = () => { const say = ["I love my home! 🏡", "Thank you! 💛", "Let's play! ⚽", "This is my bed! 🛏️", "Look at my room! ✨"]; const t = say[Math.floor(Math.random() * say.length)]; toast(`${practice?.pet?.name || "🐾"}: ${t}`); speak(t.replace(/[^\p{L}\p{N}\s'!?.,]/gu, ""), { pitch: 1.6, rate: 1.05, onFail: () => {} }); rp.classList.remove("tap"); void rp.offsetWidth; rp.classList.add("tap"); };
}
function soloWordsCard() {
  const mine = wordsThisWeek(practice), goal = 30, D = duelState(practice), wins = D.filter((x) => x.won).length;
  return `<div class="card"><div class="row between"><h3 style="margin:0">📒 Bu haftaki kelimelerin</h3><b>${mine}/${goal}</b></div>
    <div class="xp-bar" style="margin:8px 0"><span style="width:${Math.min(100, (mine / goal) * 100)}%"></span></div>
    <p class="small muted" style="margin:0">Haftalık hedef: <b>${goal} farklı kelime</b>. Albümünde toplam <b>${(practice?.album || []).length}</b> kelime var.</p></div>
  <div class="card duel-card"><div class="row between"><h3 style="margin:0">🥊 Betül Hoca'ya meydan oku!</h3><span class="badge ${wins === 3 ? "ok" : ""}">${wins}/3 bu hafta</span></div>
    <p class="small muted" style="margin:4px 0 10px">Hocanın skorunu geç! Her oyunda haftanın ilk galibiyeti <b>+${DUEL_GOLD} 🪙</b>. Meydan okumalar her pazartesi yenilenir.</p>
    ${D.map((x) => `<div class="duel ${x.won ? "won" : ""}"><span class="de">${x.won ? "🏆" : x.e}</span><div style="flex:1"><b>${x.n}</b><br><span class="small muted">Hoca skoru: ${x.t}</span></div><span>${x.won ? "✅ Geçtin!" : "⚔️"}</span></div>`).join("")}
    <p class="small muted" style="margin:8px 0 0">Aşağıdan bir kelime seti seç, oyunu oyna. Geçersen burada 🏆 belirir!</p></div>`;
}

// ---------------------------------------------------------------- Geri bildirim
const FB_COLORS = [["#ff9a8b", "#ff6a88"], ["#a1c4fd", "#6c8cff"], ["#84fab0", "#43aa8b"], ["#fddb92", "#f6a04d"], ["#c3a6ff", "#7f7fd5"], ["#fbc2eb", "#ff7eb3"]];
// Okul notlarım: sadece öğrencinin kendi notları (Firestore kuralı: öğrenci yalnız kendi kaydını okur)
function gradesCard() {
  const cols = (settings.gradeColumns || []).filter((c) => me.scores?.[c] != null && me.scores[c] !== "");
  if (!cols.length) return "";
  const v = (x) => (x === "G" ? "Girmedi" : String(x).replace(".", ","));
  const col = (x) => (x === "G" ? "#9aa5b8" : x >= 85 ? "#1f9d63" : x >= 70 ? "#2b7de9" : x >= 50 ? "#f6a04d" : "#d64545");
  const ort = cols.filter((c) => /ort/i.test(c)), rest = cols.filter((c) => !/ort/i.test(c));
  return `<div class="card grades-card"><div class="row between"><h3 style="margin:0">📒 Okul notlarım</h3><span class="small muted">🔒 Bu notları sadece sen görürsün</span></div>
    ${ort.map((c) => { const x = me.scores[c]; return `<div class="gr-big" style="--gc:${col(x)}"><small>${esc(c)}</small><b>${v(x)}</b></div>`; }).join("")}
    <div class="note-tiles">${rest.map((c, i) => { const x = me.scores[c]; return `<div class="note-tile" style="background:linear-gradient(135deg,${FB_COLORS[i % 6][0]},${FB_COLORS[i % 6][1]})"><small>${esc(c)}</small><b>${v(x)}</b></div>`; }).join("")}</div></div>`;
}
function fbView() {
  const cols = settings.gradeColumns || [];
  const sc = me.scores || {};
  const grades = gradesCard();
  const notes = feedback.length ? feedback.map((f, i) => { const [c1, c2] = FB_COLORS[i % FB_COLORS.length]; return `<article class="fbc" style="--c1:${c1};--c2:${c2}">
      <div class="fbc-head"><span class="wk">${f.letter ? esc(f.title || "💌 Özel mesaj") : `${f.week}. hafta`}</span>${f.letter ? "" : `<span class="stars big">${"★".repeat(f.stars || 0)}<i>${"★".repeat(5 - (f.stars || 0))}</i></span>`}</div>
      <div class="bubble-row"><span class="t-av">B</span><div class="bubble${f.letter ? " letter" : ""}">${f.note ? esc(f.note) : "Bu hafta için yıldızların var! ⭐"}</div></div>
      ${f.strength ? `<div class="fbc-chip"><span>💪</span><div><small>Güçlü yanın</small><b>${esc(f.strength)}</b></div></div>` : ""}
      ${f.work ? `<div class="fbc-chip"><span>🎯</span><div><small>Bu hafta çalış</small><b>${esc(f.work)}</b></div></div>` : ""}
    </article>`; }).join("") : `<div class="card empty"><div class="big">💌</div><p>Öğretmeninin sana yazdığı mesajlar burada görünecek.</p></div>`;
  return `<div class="grid">${grades}${notes}</div>`;
}

// ---------------------------------------------------------------- Dünyam: görevler, altın, hayvan, mağaza, albüm
let funSub = "quest";
function funView() {
  const G = goldNow(), S = streakInfo(practice);
  const subTabs = [["quest", "🎯 Görevler"], ["pet", "🐣 Hayvanım"], ["garden", solo() ? "🏡 Hayvanımın evi" : "🏞️ Sınıf bahçesi"], ["shop", "🛒 Mağaza"], ["album", "📒 Albüm"]];
  const top = `<div class="fun-top"><div class="fun-gold"><span>🪙</span><b>${G.balance}</b><small>altın</small></div>
    <div class="fun-streak"><span>🔥</span><b>${S.current}</b><small>gün seri</small></div>
    <p class="small muted" style="flex:1 1 260px;margin:0">Altın kazanmak için: ödev yap (+10), tekrar kutusundan soru düzelt (+1), kelime oyunu kazan (+2), her gün gir (+2…+7), görevleri bitir, albüme kelime ekle (+1).</p></div>
    <div class="fun-tabs">${subTabs.map(([k, t]) => `<button class="ftab ${funSub === k ? "on" : ""}" data-fs="${k}">${t}</button>`).join("")}</div>`;
  return top + `<div id="funBody">${({ quest: questView, pet: petView, garden: () => solo() ? homeView() : `<div id="gBox"><p class="muted center">Bahçe yükleniyor… 🌱</p></div>`, shop: shopView, album: albumView })[funSub]()}</div>`;
}
function questView() {
  const qs = weeklyQuests({ subs, practice, boxLeft: boxItems().length });
  const n = qs.filter((q) => q.done).length;
  return `<div class="card"><div class="row between"><h3 style="margin:0">🎯 Bu haftanın görevleri</h3><span class="small muted">${weekLabel()}</span></div>
    <p class="small muted" style="margin:4px 0 12px">Her görev <b>+${QUEST_GOLD} 🪙</b>, üçü birden <b>+${QUEST_BONUS} 🪙 bonus</b>. Görevler her pazartesi yenilenir.</p>
    ${qs.map((q) => `<div class="quest ${q.done ? "done" : ""}"><span class="qe">${q.done ? "✅" : q.e}</span><div style="flex:1"><b>${q.t}</b><div class="xp-bar" style="margin-top:6px"><span style="width:${(q.p / q.target) * 100}%"></span></div></div><b class="qn">${q.p}/${q.target}</b></div>`).join("")}
    ${n === 3 ? `<div class="remind" style="margin-top:12px">🏆 <div><b>Haftanın tüm görevlerini bitirdin!</b> Bonus altının hesabında.</div></div>` : ""}</div>`;
}
function claimQuests() {
  const qs = weeklyQuests({ subs, practice, boxLeft: boxItems().length });
  const wk = weekKey(), p = pr0(), w = { ...((p.quests || {})[wk] || { done: [] }) };
  const newly = qs.filter((q) => q.done && !w.done.includes(q.id));
  if (!newly.length && !(qs.every((q) => q.done) && !w.bonus)) return;
  w.done = [...w.done, ...newly.map((q) => q.id)];
  let g = newly.length * QUEST_GOLD;
  let rare = null;
  if (qs.every((q) => q.done) && !w.bonus) { w.bonus = true; g += QUEST_BONUS; }
  p.quests = { ...(p.quests || {}), [wk]: w };
  if (w.bonus && newly.length) { const r = rareOwned(p, me.uid); rare = r[r.length - 1] || null; }
  savePr(p).then((ok) => { if (ok) { toast(rare ? `🌟 NADİR ÇIKARTMA: ${rare.e} ${rare.en}! · +${g + 5} 🪙 (Albüm'e bak)` : `🎯 Görev tamamlandı! +${g} 🪙`, "ok"); confetti(); } });
}
function petView() {
  const P = petInfo({ subs, practice });
  if (!P.pet) return `<div class="card center"><h3>🥚 Bir yumurtan var!</h3><p class="muted">Bir hayvan seç ve ona isim ver. Ödev yaptıkça büyüyecek: yumurta → bebek → minik → genç → yetişkin → efsane!</p>
    <p class="small muted" style="margin:0">38 hayvan var, aşağı kaydırıp hepsine bak! 👇 Hiçbiri seçili değil, sen seç.</p>
    <div class="pet-pick">${PET_SPECIES.map((e, i) => `<button class="pet-opt" data-sp="${e}">${petSVG(e, 2, "happy", 84)}<small>${PET_TYPES[e]?.n || ""}</small></button>`).join("")}</div>
    <input id="petName" maxlength="12" placeholder="Hayvanının adı (örn. Pamuk)" style="max-width:260px;margin:0 auto 12px;display:block;text-align:center">
    <button class="btn gold" id="petGo">🥚 Yumurtamı al</button></div>`;
  const pet = P.pet, gear = pet.gear || {}, owned = new Set(practice?.petOwned || []), G = goldNow();
  return `<div class="card center pet-card" style="${petBg(gear)}">
    <div class="pet-say ${P.mood.k}">${({ happy: P.stage ? "Seninle çok mutluyum! 💛" : "Yakında çıkıyorum! 🥚✨", hungry: "Karnım guruldadı… bir elma? 🍎", sad: "Çok acıktım… beni unutma 😢" })[P.mood.k]}</div>
    <div class="pet-stage pet-${P.mood.k}">${petSVG(pet.sp, P.stage, P.mood.k, [150, 130, 150, 170, 190, 210][P.stage], gear)}</div>
    <h2 style="margin:6px 0 0">${esc(pet.name || "Hayvanım")}</h2>
    <p class="muted" style="margin:4px 0">${P.stageName} · ${P.mood.e} ${P.mood.t}</p>
    ${P.next ? `<div style="max-width:320px;margin:10px auto"><div class="xp-top small"><span>${P.next.n} olmasına</span><b>${P.toNext} büyüme puanı</b></div><div class="xp-bar"><span style="width:${Math.max(4, Math.round(((P.gp - P.curMin) / (P.next.min - P.curMin)) * 100))}%"></span></div></div>` : `<p><b>🏆 Hayvanın efsane oldu!</b></p>`}
    <div class="feed-row">${P.fedToday ? `<span class="badge ok">😋 Bugün doydu, yarın yine besle!</span>` : PET_FOODS.map((f) => `<button class="btn ${G.balance >= f.price ? "gold" : "ghost"} sm" data-food="${f.id}" ${G.balance >= f.price ? "" : "disabled"}>${f.e} ${f.n} · ${f.price}🪙 <small>(+${f.grow})</small></button>`).join("")}</div>
    <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn ghost" id="petChange">🔄 Hayvanımı değiştir</button></div>
    <div id="petChBox" style="display:none;margin-top:12px"><p class="small muted" style="margin:0">Yeni hayvanını seç. <b>Büyümesi, aşaması ve tokluğu aynen kalır</b>, sadece görünüşü değişir.</p>
      <div class="pet-pick">${PET_SPECIES.map((e) => `<button class="pet-opt ${e === pet.sp ? "on" : ""}" data-csp="${e}">${petSVG(e, Math.max(1, P.stage), "happy", 76)}<small>${PET_TYPES[e]?.n || ""}</small></button>`).join("")}</div>
      <input id="petNewName" maxlength="12" value="${esc(pet.name || "")}" placeholder="Adı" style="max-width:240px;margin:0 auto 10px;display:block;text-align:center">
      <button class="btn gold" id="petChSave">✓ Kaydet</button></div>
    <p class="small" style="margin:8px 0 0;color:#2b62c4"><b>👆 Hayvanına dokun, sana İngilizce bir şey söylesin!</b></p>
    <p class="small muted" style="margin-top:10px">Büyüme puanı: her ödev +2, her 5 düzeltilen soru +1, her 3 kelime oyunu +1. Elma ve havuç +1, kurabiye +2, pasta +3. Günde bir kez besleyebilirsin; beslemezsen acıkır ve üzülür!</p></div>
  <div class="card"><div class="row between"><h3 style="margin:0">🛍️ Hayvan dükkânı</h3><b>🪙 ${G.balance}</b></div>
    <p class="small muted" style="margin:4px 0 10px">Hayvanına şapka, gözlük, oyuncak ve yuva al! Aldığın eşyayı istediğin zaman takıp çıkarabilirsin.</p>
    ${PET_SLOTS.map(([slot, t]) => `<h4 style="margin:12px 0 6px">${t}</h4><div class="shop-grid">${PET_ITEMS.filter((x) => x.slot === slot && (!x.grad || owned.has(x.id))).map((x) => { const has = owned.has(x.id), on = gear[slot] === x.id;
      return `<div class="shop-item ${on ? "own" : ""}"><span style="font-size:34px">${x.e}</span><b class="small">${esc(x.n)}</b>${has ? `<button class="btn ${on ? "ghost" : "gold"} sm" data-wear="${x.id}">${on ? "Çıkar" : "Tak"}</button>` : `<button class="btn ${G.balance >= x.price ? "gold" : "ghost"} sm" data-pbuy="${x.id}" ${G.balance >= x.price ? "" : "disabled"}>🪙 ${x.price}</button>`}</div>`; }).join("")}</div>`).join("")}</div>`;
}
function shopView() {
  const G = goldNow(), owned = new Set(practice?.owned || []);
  const kinds = [["base", "🐾 Karakterler"], ["acc", "🎩 Şapka / takı"], ["side", "🎒 Yan eşyalar"], ["bg", "🎨 Arka planlar"]];
  return kinds.map(([k, t]) => `<div class="card"><h3>${t}</h3><div class="shop-grid">${SHOP.filter((x) => x.kind === k).map((x) => {
    const has = owned.has(x.id), can = G.balance >= x.price;
    const vis = x.kind === "bg" ? `<span class="sw-in" style="display:inline-block;width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,${x.c[0]},${x.c[1]})"></span>` : `<span style="font-size:40px">${x.e}</span>`;
    return `<div class="shop-item ${has ? "own" : ""}">${vis}<b>${esc(x.n)}</b>${has ? `<span class="badge ok">✓ Senin</span>` : `<button class="btn ${can ? "gold" : "ghost"} sm" data-buy="${x.id}" ${can ? "" : "disabled"}>🪙 ${x.price}</button>`}</div>`; }).join("")}</div></div>`).join("") +
    `<p class="small muted center">Aldığın eşyayı giymek için avatarına dokun.</p>`;
}
function albumView() {
  const have = albumSet(practice);
  const sets = wordsets.filter((w) => w.words?.length);
  if (!sets.length) return `<div class="card empty"><p>Henüz kelime seti yok.</p></div>`;
  const tot = sets.reduce((x, w) => x + w.words.length, 0), got = sets.reduce((x, w) => x + w.words.filter((y) => have.has(wordKey(y.en))).length, 0);
  const shn = sets.reduce((x, w) => x + w.words.filter((y) => isShiny(practice, wordKey(y.en))).length, 0);
  const rare = rareOwned(practice, me.uid), rs = new Set(rare.map((r) => r.id));
  const dots = (k) => `<i class="shd">${"●".repeat(shineN(practice, k))}${"○".repeat(SHINE_DAYS - shineN(practice, k))}</i>`;
  return `<div class="card"><h3 style="margin:0">📒 Kelime albümüm · ${got}/${tot} · ✨ ${shn}</h3><p class="small muted" style="margin:4px 0 0">Kelime oyunlarında doğru bildiğin kelime albüme çıkartma olarak yapışır (+1 🪙), set bitince <b>+10 🪙</b>.
    <br>✨ <b>Parlak kart:</b> albümdeki bir kelimeyi <b>farklı günlerde ${SHINE_DAYS} kez daha</b> doğru bil, kartın altın olsun (+2 🪙; bütün set parlarsa +10 🪙). Noktalar ilerlemeni gösterir.</p></div>
    <div class="card"><div class="row between"><h3 style="margin:0">🌟 Nadir çıkartmalar</h3><b>${rare.length}/${RARE.length}</b></div><p class="small muted" style="margin:4px 0 0">Haftanın 3 görevini de bitirdiğin her hafta 1 nadir çıkartma kazanırsın (+5 🪙).</p>
      <div class="stickers">${RARE.map((r) => rs.has(r.id) ? `<div class="stk on rare" title="${esc(r.tr)}"><span>${r.e}</span><b>${esc(r.en)}</b><small>${esc(r.tr)}</small></div>` : `<div class="stk rare-off"><span>🔒</span><b>?</b><small>nadir</small></div>`).join("")}</div></div>` +
    sets.map((w) => { const n = w.words.filter((y) => have.has(wordKey(y.en))).length, sh = w.words.filter((y) => isShiny(practice, wordKey(y.en))).length;
      return `<div class="card"><div class="row between"><h3 style="margin:0">${esc(w.title)}</h3><b class="${n === w.words.length ? "" : "muted"}">${sh === w.words.length ? "✨🏆 " : n === w.words.length ? "🏆 " : ""}${n}/${w.words.length}${sh ? ` · ✨${sh}` : ""}</b></div>
      <div class="stickers">${w.words.map((y) => { const k = wordKey(y.en); return have.has(k) ? `<div class="stk on ${isShiny(practice, k) ? "shiny" : ""}" title="${esc(y.tr)}"><span>${y.e || "⭐"}</span><b>${esc(y.en)}</b><small>${esc(y.tr)}</small>${isShiny(practice, k) ? "" : dots(k)}</div>` : `<div class="stk"><span>❔</span><b>?</b><small>&nbsp;</small></div>`; }).join("")}</div></div>`; }).join("");
}
async function loadGarden() {
  let list = [];
  try { list = await api.listClassPets(me.grade, me.section); } catch (e) { console.warn(e); }
  const mine = petPublic({ subs, practice });
  list = list.filter((x) => x.uid !== me.uid);
  if (mine) list.push({ uid: me.uid, name: me.name, pet: mine });
  const items = list.map((x) => ({ uid: x.uid, name: (x.name || "").split(" ")[0], petName: x.pet.name, sp: x.pet.sp, stage: x.pet.stage || 0, mood: moodOf(x.pet.fed).k, gear: x.pet.gear || {}, me: x.uid === me.uid }));
  const box = $("#gBox"); if (!box) return;
  box.innerHTML = gardenHtml(items, `🏞️ ${me.grade}-${me.section} Sınıf Bahçesi`) + `<p class="small muted center" style="margin-top:8px">⭐ işaretli olan senin hayvanın. Bir hayvana dokun, ne söylediğini gör! ${mine ? "" : "<b>Sen de bir hayvan seç, bahçeye katıl!</b>"}</p>`;
  $$("[data-g]").forEach((el) => el.onclick = () => {
    const x = items.find((i) => i.uid === el.dataset.g); if (!x) return;
    $$(".zbubble").forEach((b) => b.remove());
    const b = document.createElement("div"); b.className = "zbubble";
    const say = { happy: ["Hello! 👋", "I'm happy! 💛", "Let's play! 🎮"], hungry: ["I'm hungry! 🍎", "Apple, please! 🍎"], sad: ["Please feed me! 😢", "I miss my friend… 💧"] }[x.mood];
    b.innerHTML = `<b>${esc(x.petName)}</b> <span class="small">(${esc(x.name)})</span><br>“${say[Math.floor(Math.random() * say.length)]}”`;
    el.appendChild(b); const st = el.querySelector(".pet-stage"); st.classList.remove("tap"); void st.offsetWidth; st.classList.add("tap");
    setTimeout(() => b.remove(), 3000);
  });
}
function bindFun() {
  $$("[data-fs]").forEach((b) => b.onclick = () => { funSub = b.dataset.fs; drawTab(); });
  if (funSub === "quest") claimQuests();
  if (funSub === "garden" && !solo()) loadGarden();
  if (funSub === "garden" && solo()) bindHome();
  if ($("#petGo")) {
    let sp = null;
    $$("[data-sp]").forEach((b) => b.onclick = () => { sp = b.dataset.sp; $$("[data-sp]").forEach((x) => x.classList.toggle("on", x === b)); });
    $("#petGo").onclick = async () => { if (!sp) return toast("Önce bir hayvan seç! 🐾"); const p = pr0(); p.pet = { sp, name: ($("#petName").value || "").trim().slice(0, 12) || "Minik", born: dayKey(), fed: dayKey(), feeds: 0 }; if (await savePr(p)) { confetti(); drawTab(); refreshStars(); } };
  }
  const ps = $(".pet-stage");
  if (ps && practice?.pet) ps.onclick = () => {
    const P = petInfo({ subs, practice }), words = [...(practice?.album || [])];
    const w = words.length ? words[Math.floor(Math.random() * words.length)] : null;
    const lines = { happy: ["Hello! 👋", "I love English! 💛", "Let's play! 🎮", "You are my best friend! 🤗", w ? `I know the word “${w}”! 📒` : "Teach me new words! 📒", "Do your homework, I grow! 🌱"], hungry: ["I'm hungry! 🍎", "Can I have an apple, please? 🍎", "Yummy food? 😋"], sad: ["I'm so hungry… 😢", "Please feed me! 🍎", "I miss you! 💧"] }[P.mood.k];
    const say = $(".pet-say"); if (say) say.textContent = lines[Math.floor(Math.random() * lines.length)];
    speak(say.textContent.replace(/[^\p{L}\p{N}\s'!?.,]/gu, ""), { pitch: 1.6, rate: 1.05, onFail: () => {} });
    ps.classList.remove("tap"); void ps.offsetWidth; ps.classList.add("tap");
  };
  if ($("#petChange")) {
    let nsp = practice.pet.sp;
    $("#petChange").onclick = () => { const b = $("#petChBox"); b.style.display = b.style.display === "none" ? "block" : "none"; };
    $$("[data-csp]").forEach((b) => b.onclick = () => { nsp = b.dataset.csp; $$("[data-csp]").forEach((x) => x.classList.toggle("on", x === b)); });
    $("#petChSave").onclick = async () => {
      const p = pr0(); const name = ($("#petNewName").value || "").trim().slice(0, 12) || p.pet.name;
      p.pet = { ...p.pet, sp: nsp, name };   // aşama, besleme ve büyüme puanları korunur
      if (await savePr(p)) { toast(`✨ ${name} artık bir ${PET_TYPES[nsp]?.n || "hayvan"}!`, "ok"); confetti(); drawTab(); refreshStars(); }
    };
  }
  $$("[data-food]").forEach((b) => b.onclick = async () => {
    const f = PET_FOODS.find((x) => x.id === b.dataset.food); if (!f) return;
    if (goldNow().balance < f.price) return toast(`${f.n} için ${f.price} 🪙 lazım.`);
    const p = pr0(); if (p.pet?.fed === dayKey()) return toast("Bugün zaten doydu 😋");
    p.spent = (p.spent || 0) + f.price; p.pet = { ...p.pet, fed: dayKey(), feeds: (p.pet.feeds || 0) + f.grow };
    if (await savePr(p)) { toast(`${f.e} Afiyet olsun! +${f.grow} büyüme`, "ok"); drawTab(); refreshStars(); }
  });
  $$("[data-pbuy]").forEach((b) => b.onclick = async () => {
    const it = PET_ITEM[b.dataset.pbuy]; if (!it) return;
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Emin misin? ✓"; return; }
    if (goldNow().balance < it.price) return toast("Yeterli altının yok.");
    const p = pr0(); p.spent = (p.spent || 0) + it.price; p.petOwned = [...new Set([...(p.petOwned || []), it.id])];
    p.pet = { ...p.pet, gear: { ...(p.pet.gear || {}), [it.slot]: it.id } };
    if (await savePr(p)) { confetti(); toast(`🎉 ${it.n} aldın ve taktın!`, "ok"); drawTab(); refreshStars(); }
  });
  $$("[data-wear]").forEach((b) => b.onclick = async () => {
    const it = PET_ITEM[b.dataset.wear]; if (!it) return;
    const p = pr0(); const g = { ...(p.pet.gear || {}) };
    g[it.slot] = g[it.slot] === it.id ? null : it.id; p.pet = { ...p.pet, gear: g };
    if (await savePr(p)) { drawTab(); refreshStars(); }
  });
  if ($("#petFeed")) $("#petFeed").onclick = async () => {
    if (goldNow().balance < PET_FOOD) return toast(`Beslemek için ${PET_FOOD} 🪙 lazım. Ödev yap, altın kazan! 💪`);
    const p = pr0(); p.spent = (p.spent || 0) + PET_FOOD; p.pet = { ...p.pet, fed: dayKey(), feeds: (p.pet.feeds || 0) + 1 };
    if (await savePr(p)) { toast("😋 Afiyet olsun! +1 büyüme", "ok"); drawTab(); refreshStars(); }
  };
  $$("[data-buy]").forEach((b) => b.onclick = async () => {
    const it = SHOP.find((x) => x.id === b.dataset.buy); if (!it) return;
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Emin misin? ✓"; return; }
    if (goldNow().balance < it.price) return toast("Yeterli altının yok.");
    const p = pr0(); p.spent = (p.spent || 0) + it.price; p.owned = [...new Set([...(p.owned || []), it.id])];
    if (await savePr(p)) { confetti(); toast(`🎉 ${it.n} senin! Avatarına dokunup giyebilirsin.`, "ok"); drawTab(); }
  });
}

function badgesView() {
  const bs = badgesFor(); const n = bs.filter((b) => b.on).length;
  return `<p class="muted"><b>${n}/${bs.length}</b> rozet kazandın${n === bs.length ? " — hepsini topladın! 🏆" : ". Hepsini toplayabilir misin?"}</p>
    <div class="badges">${bs.map((b) => `<div class="bdg ${b.on ? "" : "off"}" style="--bc:${b.c}"><div class="e">${b.on ? b.e : "🔒"}</div><b>${b.n}</b><small>${b.d}</small></div>`).join("")}</div>`;
}

// ---------------------------------------------------------------- Tekrar kutusu: ödevlerdeki yanlışlar
const BOX_SIZE = 10;
function boxItems() {
  const fixed = new Set(practice?.fixed || []);
  const out = [];
  for (const a of assignments) {
    const s = subs[a.id]; if (!s?.correct || a.series) continue;
    a.items.forEach((it, i) => {
      const c = s.correct[i];
      if (it.type !== "write" && c != null && c < 1 && !fixed.has(`${a.id}:${i}`)) out.push({ key: `${a.id}:${i}`, it });
    });
  }
  return out;
}
function boxCard() {
  const n = boxItems().length, f = (practice?.fixed || []).length;
  if (!n && !f) return "";
  if (!n) return `<div class="remind" style="margin-top:10px">🔁 <div><b>Tekrar kutun boş!</b> Ödevlerdeki tüm yanlışlarını düzelttin (${f} soru). Harikasın! 🎉</div></div>`;
  return `<div class="card box-card" style="margin-top:12px;border:3px solid var(--gold,#c9a227)"><div class="row between" style="gap:12px;flex-wrap:wrap">
    <div><h3 style="margin:0">🔁 Tekrar kutusu</h3><p class="small muted" style="margin:4px 0 0">Ödevlerde yanlış yaptığın <b>${n}</b> soru seni bekliyor. Doğru yaptığın her soru kutudan çıkar ve <b>+${BOX_XP} XP</b> kazandırır!${f ? ` · Şimdiye kadar ${f} soruyu düzelttin 💪` : ""}</p></div>
    <button class="btn gold" data-box>Başla (${Math.min(n, BOX_SIZE)} soru) →</button></div></div>`;
}
function startBox() {
  const pool = boxItems().sort(() => Math.random() - 0.5).slice(0, BOX_SIZE);
  if (!pool.length) return showHome();
  app.className = "wrap"; window.scrollTo(0, 0);
  const a = { id: "box", title: "Tekrar kutusu", items: pool.map((x) => x.it) };
  play(app, a, {
    practice: true, onExit: showHome,
    onFinish: async (answers) => {
      const ok = pool.filter((x, i) => scoreItem(x.it, answers[i]) === 1).map((x) => x.key);
      const p = practice || { uid: me.uid, grade: me.grade, section: me.section, games: 0, log: {}, best: {} };
      const before = (p.fixed || []).length;
      p.fixed = [...new Set([...(p.fixed || []), ...ok])];
      const gained = p.fixed.length - before, k = dayKey();
      if (gained) p.fixedLog = { ...(p.fixedLog || {}), [k]: ((p.fixedLog || {})[k] || 0) + gained };
      p.updatedAt = Date.now(); practice = p;
      try { await api.savePractice(p); await refreshStars(); } catch (e) { toast("Kaydedilemedi: " + friendlyError(e), "bad"); }
      const left = boxItems().length;
      if (ok.length) confetti();
      app.innerHTML = `<div class="card result"><div class="big">${left ? "🔁" : "🏆"}</div>
        <h2>${ok.length}/${pool.length} soruyu düzelttin!</h2>${gained ? `<div class="levelup" style="margin:8px auto">+${gained * BOX_XP} XP kazandın! ⭐</div>` : ""}
        <p class="muted">${left ? `Kutunda <b>${left}</b> soru kaldı. Yanlış yaptıkların kutuda kalır, tekrar dene!` : "Tekrar kutun bomboş! Tüm yanlışlarını düzelttin. 🎉"}</p>
        <div class="row" style="justify-content:center;margin-top:18px">${left ? `<button class="btn gold" id="again">🔁 Devam et</button>` : ""}<button class="btn ghost" id="hm">🏠 Ana sayfa</button></div></div>`;
      $("#hm").onclick = showHome; if (left) $("#again").onclick = startBox;
    }
  });
}

// ---------------------------------------------------------------- 📝 Gerçek deneme
const realOn = () => me.grade === EXAM.grade && !solo() && akDone();
const realMine = () => (practice?.realEx?.id === EXAM.id ? practice.realEx : null);
function realCard(inTab) {
  if (!realOn()) return "";
  const r = realMine();
  if (!r) return `<div class="card rx-c"><div class="row between" style="gap:12px;flex-wrap:wrap"><div style="flex:1;min-width:200px"><h3 style="margin:0">📝 Denemede ne işaretledin?</h3><p class="small" style="margin:4px 0 0">Kitapçığını eline al, 10 soruda işaretlediklerini gir, sonucunu gör!</p></div><button class="btn gold" data-real>Başla →</button></div></div>`;
  return inTab ? realResult(r) : "";
}
function realResult(r) {
  const g = realScore(r.a, KEY), row = (i) => { const ok = r.a[i] === KEY[i], t = !ok && tacticsL().find((x) => x.focus === QS[i][3]);
    return `<div class="item-ed rv ${ok ? "ok" : "no"}"><div style="display:flex;gap:10px;justify-content:space-between"><b>${i + 1}. ${QS[i][0]} ${QS[i][1]}</b><span>${ok ? "✅" : r.a[i] === -1 ? "⬜" : r.a[i] === -2 ? "🤔" : "❌"}</span></div><p class="small" style="margin:6px 0 0">Senin cevabın: <b>${esc(realLabel(i, r.a[i]))}</b>${ok ? "" : `<br><span style="color:var(--green)">Doğrusu: <b>${esc(realLabel(i, KEY[i]))}</b></span><br>💡 ${esc(WHY[i])}`}</p>${t ? `<button class="btn ghost sm" style="margin-top:8px" data-start="${t.id}">🔁 Bu tür soruları çalış</button>` : ""}</div>`; };
  return `<div class="card"><h3 style="margin:0">📝 Deneme sonucun</h3><p class="small muted" style="margin:2px 0 0">${esc(EXAM.title)}</p><div class="pct ${pctClass(g.d * 10)}" style="text-align:center;font-size:3rem;font-weight:800;line-height:1.2">${fmtNet(netOf(g.d, g.y))}<small style="font-size:1.1rem"> net</small></div><div class="dyb"><span class="d">✅ ${g.d} doğru</span><span class="y">❌ ${g.y} yanlış</span><span class="b">⬜ ${g.b} boş</span>${g.u ? `<span class="b">🤔 ${g.u} hatırlanmıyor</span>` : ""}</div><p class="small muted center" style="margin:6px 0">3 yanlış 1 doğruyu götürür.${g.u ? " Hatırlamadıkların nete katılmadı." : ""}</p>${g.d === EXAM.n ? `<p class="center">Hepsi doğru, harikasın! 🏆</p>` : ""}${QS.map((_, i) => row(i)).join("")}</div>`;
}
function startReal() {
  if (realMine()) { tab = "dn"; return showHome(); }
  app.className = "wrap"; window.scrollTo(0, 0);
  examForm(app, { draftKey: `ewbh-rx-${me.uid}`, onExit: showHome, onSave: async (a) => {
    // başka cihazda kaydettiyse ilk kayıt geçerli: bir kez kaydedilir, değişmez
    try { const f = await api.getPractice(me.uid); if (f) practice = f; } catch (e) { toast("Kaydedilemedi: " + friendlyError(e), "bad"); return false; }
    if (!realMine()) { const old = practice, p = { ...pr0(), realEx: { id: EXAM.id, a, at: Date.now() } }; if (!(await savePr(p))) { practice = old; return false; } }
    const r = realMine(); if (realScore(r.a, KEY).d >= 7) confetti();
    app.innerHTML = `${realResult(r)}<div class="row" style="justify-content:center;margin-top:14px"><button class="btn gold" id="hm">🏠 Ana sayfa</button></div>`; window.scrollTo(0, 0);
    $("#hm").onclick = showHome; $$("[data-start]").forEach((b) => b.onclick = () => start(b.dataset.start)); return true;
  } });
}
// ---------------------------------------------------------------- Ödev çözme
// 👀 sayfadan çıkma + 💡 ipucu özeti (ödev kaydına yazılır; sınıf arkadaşları göremez)
const watchInfo = (prev, mt, orig = (i) => i) => ({
  focus: { n: mt?.focus?.n || 0, sec: mt?.focus?.sec || 0, q: mt?.focus?.q || [], tot: (prev?.focus?.tot || 0) + (mt?.focus?.n || 0), totSec: (prev?.focus?.totSec || 0) + (mt?.focus?.sec || 0) },
  hints: (mt?.hints || []).map((h) => ({ ...h, i: orig(h.i) }))
});
function start(id) {
  const a = assignments.find((x) => x.id === id);
  if (!a || (a.series ? !akIn(a) : expired(a))) { toast("Bu ödevin süresi doldu, artık yapılamaz. ⏰"); return showHome(); }
  if (a.series) { const lk = lockOf(a); if (lk) { toast(lk.why ? lk.why + " 🔒" : `Yeni set ${lk.wait} dakika sonra açılır ⏳ Bu sürede taktik notlarını hatırla!`); return showHome(); } return startDeneme(a); }
  app.className = "wrap";
  window.scrollTo(0, 0);
  const lvBefore = xpNow().level;
  const finish = async (answers, mt) => {
    const ans = Object.fromEntries(answers.map((v, i) => [i, Array.isArray(v) ? [...v] : v]));
    const prev = subs[id];
    const awp = a.items.some((it) => it.type === "write") ? autoWritePoints(a, ans) : null;
    const r = computeResult(a, ans, awp, mt?.hints);
    const sub = {
      assignmentId: id, uid: me.uid, grade: me.grade, section: me.section, no: me.no, name: me.name,
      week: a.week || 0, unit: a.unit, answers: ans, correct: r.correct, auto: r.auto, autoTotal: r.autoTotal,
      writeTotal: r.writeTotal, percent: r.percent, writingGraded: true, writingPoints: null, autoWP: awp,
      best: Math.max(r.percent, prev?.best ?? 0), attempts: (prev?.attempts || 0) + 1, submittedAt: Date.now(),
      ...watchInfo(prev, mt)
    };
    app.innerHTML = `<div class="card result"><div class="big spin">⭐</div><p>Kaydediliyor…</p></div>`;
    try {
      await api.saveSubmission(sub);
      subs[id] = { ...prev, ...sub };
      await refreshStars();
      resultScreen(a, r, lvBefore);
    } catch (e) {
      app.innerHTML = `<div class="card result"><div class="big">⚠️</div><h2>Kaydedilemedi</h2><p>${esc(friendlyError(e))}</p><button class="btn gold" id="retry">Tekrar dene</button></div>`;
      $("#retry").onclick = () => finish(answers, mt);
    }
  };
  play(app, { ...a, items: [...a.items] }, { onExit: showHome, onFinish: finish, saveKey: `${me.uid}-${a.id}`, watch: true, hintSets: wordsets });
}

function startDeneme(a) {
  app.className = "wrap"; window.scrollTo(0, 0);
  const lvBefore = xpNow().level, rk = `${me.uid}-${a.id}`, old = loadRun(rk)?.extra?.map;
  const { map, sub: A } = Array.isArray(old) && old.every((i) => a.items[i]) ? { map: old, sub: { ...a, items: old.map((i) => a.items[i]) } } : drawSet(a);
  const intro = a.mode === "exam"
    ? `<p>Gerçek deneme gibi: <b>${A.items.length} soru</b>${a.timeLimit ? `, <b>${Math.round(a.timeLimit / 60)} dakika</b>` : ""}. Cevaplar sona kadar gösterilmez.</p><p class="small">💡 Hatırla: <b>3 yanlış 1 doğruyu götürür.</b> Hiç fikrin yoksa boş bırak; 2 şıkkı eleyebildiysen işaretle!</p><p class="small">📖 Uzun sorudan korkma: <b>soru kökü → anahtar kelime → kanıt cümlesi</b>. Cevap metinde tek bir cümlede!</p>`
    : `<p>Önce <b>taktik notunu</b> oku, sonra <b>${A.items.filter((x) => x.type !== "note").length} soru</b> çöz. Geçmek için <b>${a.minScore || 80}</b> puan${(a.passNeed || 1) > 1 ? ` (<b>${a.passNeed} farklı sette</b>)` : ""} ${akDone() ? "yeter. Serbest tekrar: bekleme yok, istediğin kadar dene" : "gerekiyor"}.</p>`;
  app.innerHTML = `<div class="card result"><div class="big">🎯</div><h2>${esc(a.title)}</h2>${intro}<div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost" id="bk">← Geri</button><button class="btn gold lg" id="go">Başla →</button></div></div>`;
  $("#bk").onclick = showHome;
  // sekmeden çıkınca: havuzdan aynı konuda, zorluğu en yakın, henüz sorulmamış bir soru
  const seen = new Set(map);
  const swap = (k) => {
    const cur = a.items[map[k]], free = shuffle(a.items.map((it, i) => i).filter((i) => a.items[i].type !== "note" && !seen.has(i) && a.items[i].tag === cur.tag)).sort((x, y) => Math.abs((a.items[x].lv || 1) - (cur.lv || 1)) - Math.abs((a.items[y].lv || 1) - (cur.lv || 1)));
    if (!free.length) return null; map[k] = free[0]; seen.add(free[0]); return a.items[free[0]];
  };
  swap.id = (k) => map[k];
  $("#go").onclick = () => play(app, A, { saveKey: rk, extra: { map }, watch: true, swap, hintSets: wordsets, onExit: showHome, onFinish: async (answers, mt) => {
    const prev = subs[a.id], r = computeResult(A, Object.fromEntries(answers.map((v, i) => [i, v])), null, mt?.hints);
    const correct = a.items.map(() => null), ans = {};
    map.forEach((orig, k) => { correct[orig] = r.correct[k]; ans[orig] = Array.isArray(answers[k]) ? [...answers[k]] : answers[k]; });
    const qk = map.filter((o) => a.items[o].type !== "note");
    const D = qk.filter((o) => correct[o] === 1).length, B = qk.filter((o) => ans[o] == null).length, Y = qk.length - D - B;
    const tg = {}; qk.forEach((o) => { const t = a.items[o].tag || "voc"; tg[t] = tg[t] || [0, 0]; tg[t][0] += correct[o] === 1 ? 1 : 0; tg[t][1]++; });
    const pass = r.percent >= (a.minScore || 80);
    const sub = {
      assignmentId: a.id, uid: me.uid, grade: me.grade, section: me.section, no: me.no, name: me.name,
      week: a.week || 0, unit: a.unit, answers: ans, correct, picked: map, auto: r.auto, autoTotal: r.autoTotal, writeTotal: 0,
      percent: r.percent, writingGraded: true, writingPoints: null, best: Math.max(r.percent, prev?.best ?? 0),
      attempts: (prev?.attempts || 0) + 1, passes: (prev?.passes || 0) + (pass ? 1 : 0), submittedAt: Date.now(),
      dbl: (prev?.dbl || 0) + (pass && a.openDate === today() && (prev?.passes || 0) < 2 ? 1 : 0),
      late: (prev?.late || 0) + (pass && isLate(a) && (prev?.passes || 0) < 2 ? 1 : 0),
      ...(prev?.mergedFrom?.length ? { mergedFrom: prev.mergedFrom } : {}),
      dyb: [D, Y, B], tagLog: [...(prev?.tagLog || []), tg].slice(-12), hist: [...(prev?.hist || []), r.percent].slice(-30),
      ...watchInfo(prev, mt, (k) => map[k])
    };
    app.innerHTML = `<div class="card result"><div class="big spin">⭐</div><p>Kaydediliyor…</p></div>`;
    try { await api.saveSubmission(sub); subs[a.id] = { ...prev, ...sub }; await refreshStars();
      if (pass && series().every(passed) && bonusSteps().every(passed) && !practice?.grad) { const p = pr0(); p.grad = Date.now(); p.petOwned = [...new Set([...(p.petOwned || []), "h_grad"])]; await savePr(p); sub.grad = true; } }
    catch (e) { toast("Kaydedilemedi: " + friendlyError(e), "bad"); return showHome(); }
    denemeResult(a, { ...sub, hintLost: r.hintLost }, tg, lvBefore);
  } });
}
function denemeResult(a, s, tg, lvBefore) {
  const [D, Y, B] = s.dyb, net = Math.round((D - Y / 3) * 100) / 100, ok = passed(a), need = a.passNeed || 1, pass = s.percent >= (a.minScore || 80);
  const nxt = series().find((x) => (x.step || 0) > (a.step || 0));
  const weak = Object.entries(tg).filter(([, [d, n]]) => d < n).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]);
  const tips = weak.slice(0, 2).map(([k]) => { const t = TAGS[k] || ["❓", k, "?"]; const lesson = series().find((x) => x.focus === k); return `<li>${t[0]} <b>${t[1]}</b> sorularında hata yaptın → ${lesson ? `<b>${esc(lesson.title)}</b> taktik notunu tekrar oku.` : "taktiği hatırla."}</li>`; }).join("");
  const x2 = pass && (s.passes || 0) <= 2 && a.openDate === today();
  const bonus = (pass && (s.passes || 0) <= 2 ? `<div class="levelup" style="margin:8px auto">${x2 ? "🔥 2× BONUS: +30 XP · +10 🪙" : isLate(a) ? "⏰ Geç tamamlandı: +7 XP · +2 🪙 (zamanında olsa +15 XP · +5 🪙)" : "+15 XP · +5 🪙 akademi bonusu! ⭐"}</div>` : "")
    + (s.grad ? `<div class="prizes" style="max-width:420px;margin:10px auto"><b>🎓 AKADEMİ MEZUNU OLDUN!</b><p class="small" style="margin:6px 0 0">+100 🪙 · <b>Mezun 🎓</b> avatar çerçevesi · hayvanına <b>mezuniyet kepi</b> (Dünyam → hayvanım) · 🏁 Akademi Mezunu rozeti</p></div>` : "");
  const head = pass ? (ok ? ["🏆", nxt ? "Adım geçildi! Sıradaki adım açıldı." : "Akademiyi bitirdin!"] : ["🌟", `Süper, yarısı tamam! Bu adımı bitirmek için <b>${need - (s.passes || 0)}</b> kez daha ${a.minScore || 80}+ almalısın. <b>Hemen yeni setle çözebilirsin</b>, beklemek yok! 🚀`])
    : ["💪", `Geçmek için <b>${a.minScore || 80}</b> puan lazım. ${a.mode === "exam" ? "Aşağıdaki zayıf soru tiplerinin taktiklerini hatırla" : "Notu tekrar oku"}; ${cdMin(a) ? `<b>${cdMin(a)} dakika</b> sonra` : ""} yeni sorularla dene!`];
  const tot = D + Y + B, needC = Math.ceil(((a.minScore || 80) / 100) * tot), have = Math.min(s.passes || 0, need);
  const whyBox = ok ? "" : `<div class="remind" style="text-align:left;max-width:420px;margin:10px auto;display:block">
    <b>📌 Bu adımı geçme kuralı:</b> ${need > 1 ? `<b>${need} farklı sette</b> ` : ""}<b>${a.minScore || 80} ve üstü</b> almak (${tot} soruda en az <b>${needC} doğru</b>).<br>
    ${pass ? `✅ Bu set sayıldı! Durumun: <b>${have} / ${need}</b> set tamam. ${need - have} set daha 80+ al, adım biter.`
      : `❌ Bu set sayılmadı: ${D >= needC ? `<b>${D}</b> doğru yaptın ama puanın ipuçlarıyla <b>${s.percent}</b> oldu.` : `<b>${D}</b> doğru yaptın, <b>${needC}</b> gerekiyordu → <b>${needC - D} doğru eksik</b>.`}${need > 1 ? ` Şu ana kadar <b>${have} / ${need}</b> set tamam.` : ""}`}<br>
    ${s.hintLost ? `💡 Kullandığın ipuçları puanını <b>${s.hintLost}</b> düşürdü.${!pass && D >= needC ? " Doğru sayın yetiyordu, bir dahaki sette daha az ipucu kullan!" : ""}<br>` : ""}<span class="small">💡 Her girişte yeni sorular gelir, şıkların yeri değişir; ezber işe yaramaz, taktiği uygula!</span></div>`;
  app.innerHTML = `<div class="card result"><div class="big">${head[0]}</div><h2>${esc(a.title)}</h2>
    <div class="pct ${pctClass(s.percent)}">${s.percent}<small>/100</small></div>
    <div class="dyb"><span class="d">✅ ${D} doğru</span><span class="y">❌ ${Y} yanlış</span><span class="b">⬜ ${B} boş</span>${a.mode === "exam" ? `<span class="n">Net: <b>${net}</b></span>` : ""}</div>
    <p>${head[1]}</p>${whyBox}${bonus}
    <div class="ak-tags" style="text-align:left;max-width:420px;margin:10px auto">${Object.entries(tg).map(([k, [d, n]]) => `<div class="ak-tag"><span>${(TAGS[k] || ["❓", k])[0]} ${(TAGS[k] || ["", k])[1]}</span><div class="ak-bar"><i style="width:${100 * d / n}%;background:${d === n ? "#1f9d63" : d / n >= 0.5 ? "#f6a04d" : "#d64545"}"></i></div><b>${d}/${n}</b></div>`).join("")}</div>
    ${tips ? `<ul class="small" style="text-align:left;max-width:420px;margin:8px auto">${tips}</ul>` : ""}
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn ghost" id="rv">👀 Cevaplarım</button>${pass && !ok ? `<button class="btn gold" id="nset">🔁 Hemen yeni set</button>` : ""}<button class="btn ${pass && !ok ? "ghost" : "gold"}" id="hm">🏠 Ana sayfa</button></div></div>`;
  if (pass) confetti();
  $("#hm").onclick = showHome; $("#rv").onclick = () => review(a.id);
  if ($("#nset")) $("#nset").onclick = () => start(a.id);
}

function resultScreen(a, r, lvBefore) {
  const p = r.percent, X = xpNow();
  const up = X.level > lvBefore;
  const msg = p >= 90 ? ["🏆", "Outstanding!", "Muhteşemsin!"] : p >= 70 ? ["🌟", "Great job!", "Çok iyi iş çıkardın!"] : p >= 50 ? ["👍", "Good effort!", "Güzel, biraz daha tekrar edersen süper olacak."] : ["💪", "Keep going!", "Pes etmek yok, tekrar dene!"];
  app.innerHTML = `<div class="card result">
    ${up ? `<div class="levelup">⬆️ LEVEL UP! <b>Lv ${X.level} · ${X.name}</b></div>` : ""}
    <div class="center">${avatarHtml(profile?.avatar, 100, X.level)}</div>
    <h2 style="margin-top:12px">${msg[0]} ${msg[1]}</h2>
    <div class="pct ${pctClass(p)}">${p}<small>/100</small></div>
    <p class="muted">${msg[2]}</p>${r.hintLost ? `<p class="small">💡 Kullandığın ipuçları puanını <b>${r.hintLost}</b> düşürdü.</p>` : ""}
    <div class="xp" style="max-width:320px;margin:10px auto"><div class="xp-top"><b>Lv ${X.level}</b><span>${X.into}/${X.need} XP</span></div><div class="xp-bar"><span style="width:${(X.into / X.need) * 100}%"></span></div></div>
    ${r.writeTotal ? `<p class="small"><span class="badge ok">Yazma bölümü otomatik puanlandı; öğretmenin puanı değiştirebilir.</span></p>` : ""}
    <div class="row" style="justify-content:center;margin-top:18px">
      <button class="btn ghost" id="rv">👀 Cevaplarımı gör</button>
      <button class="btn gold" id="hm">🏠 Ana sayfa</button>
    </div></div>`;
  if (p >= 70 || up) confetti();
  $("#hm").onclick = showHome;
  $("#rv").onclick = () => review(a.id);
}

function review(id) {
  const a = assignments.find((x) => x.id === id);
  const s = subs[id];
  if (a.series) {
    const rows = (s.picked || []).filter((o) => a.items[o].type !== "note").map((o, k) => {
      const it = a.items[o], c = s.correct?.[o], blank = s.answers?.[o] == null;
      return `<div class="item-ed rv ${c === 1 ? "ok" : "no"}"><div class="row between"><b>${k + 1}. ${esc(it.prompt || "")}</b><span>${c === 1 ? "✅" : blank ? "⬜" : "❌"}</span></div>
        <p class="small" style="margin:6px 0 0">${(TAGS[it.tag] || ["", ""])[0]} ${(TAGS[it.tag] || ["", ""])[1]} · Senin cevabın: <b>${blank ? "boş" : esc(answerText(it, s.answers[o]))}</b></p>
        ${c !== 1 && it.why ? `<p class="small" style="margin:2px 0 0">💡 ${esc(it.why)}</p>` : ""}</div>`;
    }).join("");
    app.innerHTML = `<div class="row between" style="margin-bottom:14px"><h2 style="margin:0">${esc(a.title)}</h2><button class="btn ghost" id="bk">← Geri</button></div>
      <p class="muted">Son denemen: <b>${s.percent}</b> · En iyi: <b>${s.best ?? s.percent}</b><br><span class="small">🔐 Doğru cevaplar gösterilmez: ipucunu oku, bir sonraki sette kendin bul!</span></p>${rows}`;
    $("#bk").onclick = showHome; window.scrollTo(0, 0); return;
  }
  const rows = a.items.map((it, i) => {
    const c = s.correct?.[i];
    const icon = it.type === "write" ? "✍️" : c === 1 ? "✅" : c > 0 ? "🟡" : "❌";
    const wp = s.writingPoints?.[i] ?? s.autoWP?.[i];
    return `<div class="item-ed rv ${it.type === "write" ? "" : c === 1 ? "ok" : "no"}"><div class="row between"><b>${i + 1}. ${esc(itemSummary(it))}</b><span>${icon}</span></div>
      <p class="small" style="margin:6px 0 0">Senin cevabın: <b>${esc(answerText(it, s.answers?.[i]))}</b></p>
      ${it.type === "write" ? `<p class="small" style="margin:2px 0 0">Öğretmen puanı: <b>${wp != null ? `${wp}/${it.points || 3}` : "bekleniyor"}</b></p>` : c !== 1 ? `<p class="small" style="margin:2px 0 0;color:var(--green)">Doğrusu: <b>${esc(correctText(it))}</b></p>` : ""}</div>`;
  }).join("");
  app.innerHTML = `<div class="row between" style="margin-bottom:14px"><h2 style="margin:0">${esc(a.title)}</h2><button class="btn ghost" id="bk">← Geri</button></div>
    <p class="muted">Puanın: <span class="score ${pctClass(scoreOf(s))}">${scoreOf(s)}</span> ${s.attempts > 1 ? `(son denemen: ${s.percent})` : ""}</p>${rows}`;
  $("#bk").onclick = showHome;
  window.scrollTo(0, 0);
}

function confetti() {
  const box = document.createElement("div"); box.className = "confetti";
  const bits = ["🎉", "⭐", "✨", "🎊", "💛", "🌟"];
  for (let i = 0; i < 36; i++) { const s = document.createElement("span"); s.textContent = bits[i % bits.length]; s.style.left = Math.random() * 100 + "%"; s.style.animationDelay = Math.random() * 0.8 + "s"; s.style.fontSize = 16 + Math.random() * 20 + "px"; box.appendChild(s); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3500);
}

// ---------------------------------------------------------------- 🧠 Günün kelimeleri + kelime ustaları
const allWords = () => wordsets.flatMap((w) => w.words || []);
function drawSrsCard() {
  const box = $("#srsBox"); if (!box) return;
  const S = srsPick(practice, allWords());
  if (!S.total) { box.innerHTML = ""; return; }
  box.innerHTML = `<div class="card srs-card"><div class="row between" style="gap:12px;flex-wrap:wrap"><div><h3 style="margin:0">🧠 Günün Kelimeleri</h3>
    <p class="small muted" style="margin:4px 0 0">Akıllı tekrar: iyi bildiğin kelimeler seyrek, zorlandıkların sık gelir. Her gün 5 dakika! Bitirince <b>+${SRS_GOLD} 🪙</b></p>
    <div class="srs-stats"><span>📚 ${S.total} kelime</span><span>✅ ${S.learned} iyi biliyorum</span><span>⏰ ${S.due} tekrar bekliyor</span><span>🆕 ${S.fresh} yeni</span></div></div>
    ${S.doneToday ? `<div class="center"><div style="font-size:40px">✅</div><b>Bugünkü tekrar bitti!</b><br><span class="small muted">Yarın yeni kelimeler gelecek.</span>${S.pick.length ? `<br><button class="btn ghost sm" id="srsMore" style="margin-top:6px">Biraz daha çalış</button>` : ""}</div>`
      : `<button class="btn gold lg" id="srsGo" ${S.pick.length ? "" : "disabled"}>${S.pick.length ? `Başla (${S.pick.length} kelime) →` : "Bugün tekrar yok 🎉"}</button>`}</div></div>`;
  const start = () => {
    const pick = srsPick(practice, allWords()).pick; if (!pick.length) return toast("Şu an tekrar edilecek kelime yok 🎉");
    const p = pr0();
    app.className = "wrap"; window.scrollTo(0, 0);
    srsSession(app, { words: pick, all: allWords(), srs: p.srs || {},
      onAnswer: (w, ok) => { srsApply(p, w.en, ok); if (ok) { shineMark(p, [w.en], dayKey()); const have = new Set(p.album || []); const k = wordKey(w.en); if (!have.has(k)) { p.album = [...have, k]; p.albumLog = { ...(p.albumLog || {}), [dayKey()]: ((p.albumLog || {})[dayKey()] || 0) + 1 }; } } },
      onExit: () => { savePr(p).then(() => { showHome(); }); },
      onDone: async ({ right, asked }) => {
        const first = !(p.srsLog || {})[dayKey()];
        p.srsLog = { ...(p.srsLog || {}), [dayKey()]: { n: asked, ok: right } };
        await savePr(p); refreshStars();
        if (first) confetti();
        app.innerHTML = `<div class="card result"><div class="big">🧠</div><h2>${right}/${asked} doğru</h2>
          <p class="muted">${first ? `+${SRS_GOLD} 🪙 kazandın! ` : ""}Doğru bildiğin kelimeler üst kutuya çıktı; yanlışlar yarın tekrar gelecek.<br>Bu hafta <b>${wordsThisWeek(p)}</b> farklı kelimeyi doğru bildin! 🏆</p>
          <button class="btn gold" id="hm">🏠 Ana sayfa</button></div>`;
        $("#hm").onclick = () => { tab = "wd"; showHome(); };
      } });
  };
  if ($("#srsGo")) $("#srsGo").onclick = start;
  if ($("#srsMore")) $("#srsMore").onclick = start;
}
async function drawWordMasters() {
  const box = $("#wmBox"); if (!box) return;
  if (solo()) { box.innerHTML = soloWordsCard(); return; }
  let list = [];
  try { list = (await api.listWeekly(me.grade, me.section, weekKey())).filter((x) => x.words > 0).sort((a, b) => b.words - a.words); } catch {}
  const mine = wordsThisWeek(practice);
  if (!list.length && !mine) { box.innerHTML = ""; return; }
  box.innerHTML = `<div class="card"><h3 style="margin:0 0 8px">🏆 Haftanın kelime ustaları <span class="small muted">(${weekLabel()})</span></h3>
    ${list.length ? podiumHtml(list.slice(0, 3).map((x) => ({ ...x, xp: x.words })), me.uid).replace(/XP/g, "kelime") : ""}
    <p class="small muted center" style="margin:8px 0 0">Sen bu hafta <b>${mine}</b> farklı kelimeyi doğru bildin. Günün Kelimeleri, Dinle-Seç ve Yazım oyunlarıyla artır! 💪</p></div>`;
}

// 🎨 Karakter Atölyesi (3. Ünite oyunu)
function drawDz() {
  const box = $("#dzBox"); if (!box) return;
  box.innerHTML = `<div class="card dz-promo"><div style="font-size:40px">🎨</div><div style="flex:1"><b>Karakter Atölyesi</b> <span class="badge">YENİ</span><br><span class="small">3. Ünitenin tüm kelimelerini öğren, karakterini giydir, İngilizce anlat! Kıyafet · vücut · görünüş · rutin.</span></div><button class="btn gold sm" id="dzGo">Aç →</button></div>`;
  $("#dzGo").onclick = () => {
    app.className = "wrap"; window.scrollTo(0, 0);
    openAtelier(app, { get practice() { return practice || pr0(); }, meUid: me.uid, week: weekKey(),
      albumHas: (en) => albumSet(practice).has(wordKey(en)),
      save: async (p) => { p.updatedAt = Date.now(); practice = p; try { await api.savePractice(p); await refreshStars(); } catch (e) { toast("Kaydedilemedi: " + friendlyError(e), "bad"); } },
      onPlayed: (r) => onPlayed({ setId: "atolye", ...r }),
      roster: () => api.listSection(me.grade, me.section),
      onExit: () => { tab = "wd"; showHome(); } });
  };
}
async function onPlayed({ setId, mode, score, total, moves, pairs, ms, learned = [], missed = [] }) {
  const lvBefore = xpNow().level;
  const p = practice || { uid: me.uid, grade: me.grade, section: me.section, games: 0, log: {}, best: {} };
  const k = dayKey();
  p.games = (p.games || 0) + 1;
  p.log = { ...(p.log || {}), [k]: ((p.log || {})[k] || 0) + 1 };
  const bk = `${setId}_${mode}`; p.best = { ...(p.best || {}), [bk]: Math.max(score, (p.best || {})[bk] ?? 0) };
  // Başarı kontrolü
  let ok = true, msg = "";
  if (mode === "quiz") {
    p.quizRight = (p.quizRight || 0) + score; p.quizTotal = (p.quizTotal || 0) + total;
    if (score / total < QUIZ_MIN_CORRECT) { ok = false; msg = `XP için en az ${Math.ceil(total * QUIZ_MIN_CORRECT)} doğru gerekiyor. Kartlarla çalışıp tekrar dene! 💪`; }
    else if (ms / total < QUIZ_MIN_MS) { ok = false; msg = "Çok hızlı bastın! Dinleyip düşünerek cevap verirsen XP kazanırsın. 🎧"; }
  }
  if (mode === "spell") {
    p.spellMiss = { ...(p.spellMiss || {}) }; missed.forEach((m) => { const k2 = wordKey(m); p.spellMiss[k2] = (p.spellMiss[k2] || 0) + 1; });
    if (score / total < QUIZ_MIN_CORRECT) { ok = false; msg = `XP için en az ${Math.ceil(total * QUIZ_MIN_CORRECT)} doğru yazman gerekiyor. Kartlarla çalışıp tekrar dene! 🐝`; }
    else if (ms / total < 2500) { ok = false; msg = "Çok hızlı geçtin! Dikkatlice yazarsan XP kazanırsın. ✍️"; }
  }
  if (["dress", "who", "routine", "learn", "touch", "build"].includes(mode)) {
    p.dzM = { ...(p.dzM || {}), [mode]: ((p.dzM || {})[mode] || 0) + 1 }; p.dzDays = { ...(p.dzDays || {}), [k]: ((p.dzDays || {})[k] || 0) + 1 };
    if (score / total < 0.6) { ok = false; msg = `XP için en az ${Math.ceil(total * 0.6)} doğru gerekiyor. Yanlışlarına bak, tekrar dene! 🎨`; }
    else { p.dz = (p.dz || 0) + 1; p.dzLog = { ...(p.dzLog || {}), [k]: ((p.dzLog || {})[k] || 0) + 1 }; }
  }
  if (learned.length && (mode === "spell" || mode === "quiz") && ok) wordWeekAdd(p, learned);
  if (mode === "memory" && score < MEMORY_MIN_STARS) { ok = false; msg = `XP için en az ${MEMORY_MIN_STARS} yıldız gerekiyor; daha az hamlede bitirmeye çalış! 🧠`; }
  let newWords = 0;
  if (ok && learned.length) {
    shineMark(p, learned, k);
    const have = new Set(p.album || []); const add = learned.map(wordKey).filter((w) => w && !have.has(w));
    if (add.length) { newWords = add.length; p.album = [...have, ...add]; p.albumLog = { ...(p.albumLog || {}), [k]: ((p.albumLog || {})[k] || 0) + add.length }; }
  }
  const today = (p.xpLog || {})[k] || 0;
  const doneKeys = p.xpDay === k ? (p.xpKeys || []) : [];
  if (ok && doneKeys.includes(bk)) { ok = false; msg = "Bu oyundan bugün XP aldın. Başka bir set ya da oyun dene! 🔁"; }
  if (ok && today >= GAME_DAILY_XP_LIMIT) { ok = false; msg = `Bugünlük oyun XP'si tamam (${GAME_DAILY_XP_LIMIT}/${GAME_DAILY_XP_LIMIT}). Yarın yine gel! 🌙`; }
  if (ok) {
    p.xpGames = (p.xpGames || 0) + 1;
    p.xpLog = { ...(p.xpLog || {}), [k]: today + 1 };
    p.xpDay = k; p.xpKeys = [...doneKeys, bk];
    msg = `+2 XP kazandın! (Bugün ${today + 1}/${GAME_DAILY_XP_LIMIT})`;
  }
  const duelMsg = solo() ? duelCheck(p, { mode, score, total, ms }) : null;
  p.updatedAt = Date.now();
  practice = p;
  try { await api.savePractice(p); } catch (e) { toast("Oyun kaydedilemedi: " + friendlyError(e), "bad"); }
  if (ok || duelMsg) confetti();
  if (duelMsg) { msg += " · " + duelMsg; setTimeout(() => toast(duelMsg, "ok"), 400); }
  refreshStars();
  if (xpNow().level > lvBefore) toast(`⬆️ LEVEL UP! Lv ${xpNow().level} · ${xpNow().name}`, "ok");
  if (newWords) msg += ` · 📒 Albümüne ${newWords} yeni kelime eklendi!`;
  return { xp: ok ? 2 : 0, msg };
}
