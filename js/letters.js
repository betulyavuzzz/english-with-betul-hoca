// Kişisel geri bildirim mektubu: öğrencinin bugüne kadarki ödevlerinden otomatik taslak
import { computeXP } from "./game.js?v=54";
import { streakInfo } from "./fun.js?v=54";

export const LETTER_WEEK = 99;   // geri bildirim kutusunda en üstte durur
export const LETTER_TITLE = "💌 Betül Hoca'dan sana özel mesaj";

const SK = { V: "kelime bilgisi", G: "dil bilgisi", R: "okuma", L: "dinleme", W: "yazma", S: "konuşma" };
const TIP = {
  V: "Her gün 5 dakika **Günün Kelimeleri**'ni yaparsan kelimeler kalıcı olur.",
  G: "Ödevlerdeki 📒 dil bilgisi notlarını bir kez daha okuman çok işine yarar.",
  R: "Okuma sorularında önce soruyu, sonra metni okumayı dene; cevap hep metnin içinde.",
  L: "Dinleme sorularında 🐢 yavaş dinle düğmesini kullanmaktan çekinme.",
  W: "Yazarken kısa ama doğru cümleler kurman yeterli; örnek cümlelere bakarak başla.",
  S: "Derste sesli tekrar yapmak sana çok şey katacak."
};
const today = () => new Date().toISOString().slice(0, 10);
const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
const pickBy = (seed, arr) => { let h = 0; for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return arr[h % arr.length]; };
export const firstName = (n) => { const w = String(n || "").trim().split(/\s+/)[0] || ""; const l = w.toLocaleLowerCase("tr"); return l.charAt(0).toLocaleUpperCase("tr") + l.slice(1); };

export function personalLetter(st, ctx) {
  const P = (arr) => pickBy(st.uid + arr[0], arr);
  const hw = ctx.assignments.filter((a) => !a.series && a.items?.length);
  const given = hw.filter((a) => ctx.subs[a.id] || !a.dueDate || a.dueDate < today() || a.closed);
  const done = given.filter((a) => ctx.subs[a.id]).sort((a, b) => (a.week || 0) - (b.week || 0) || (ctx.subs[a.id].submittedAt || 0) - (ctx.subs[b.id].submittedAt || 0));
  const missed = given.filter((a) => !ctx.subs[a.id] && ((a.dueDate && a.dueDate < today()) || a.closed));
  const sc = done.map((a) => ctx.subs[a.id].best ?? ctx.subs[a.id].percent ?? 0);
  const A = avg(sc), perfect = sc.filter((p) => p >= 100).length;
  const L = [];
  L.push(`Sevgili ${firstName(st.name)},`);

  // emek
  const n = given.length, d = done.length;
  if (!d) L.push(P(["Platformda henüz ödev yapmadığını görüyorum. Seni orada görmeyi çok istiyorum! İlk adımı at; ilk ödevden sonra her şey çok daha kolay gelecek. 🌱", "Henüz hiç ödev göndermemişsin. Biliyorum, başlamak bazen zor gelir; ama sen bunu yapabilirsin! Bugün tek bir ödevle başla. 🌱"]));
  else if (d >= n * 0.9) L.push(P([`Bugüne kadar verdiğim ${n} ödevin ${d} tanesini yaptın. Bu, ne kadar düzenli ve sorumlu olduğunu gösteriyor. Seninle gurur duyuyorum! 👏`, `${n} ödevin ${d} tanesini tamamladın! Bu kadar düzenli çalışman beni çok mutlu ediyor. 👏`]));
  else if (d >= n * 0.6) L.push(P([`${n} ödevin ${d} tanesini yaptın; güzel bir emek bu. 👍 Kaçırdığın ${n - d} ödevi de yakalarsan çok daha hızlı ilerlersin.`, `Verdiğim ${n} ödevin ${d} tanesini yaptın, emeğin görülüyor. 👍 Biraz daha düzenli olursan sonuçların da hemen yükselecek.`]));
  else L.push(P([`${n} ödevin ${d} tanesini yaptın. ${missed.length ? `Kaçırdığın ${missed.length} ödev var. ` : ""}Her ödev seni bir adım ileri taşıyor; bundan sonra hiçbirini kaçırmayalım, olur mu? 💪`, `Şu ana kadar ${n} ödevden ${d} tanesini yaptın. Yaptıklarında güzel şeyler görüyorum; şimdi hedefimiz hiçbir ödevi kaçırmamak! 💪`]));

  // başarı
  if (A != null) {
    if (A >= 85) L.push(P([`Ödev ortalaman ${A}. Gerçekten harika bir başarı! 🌟`, `Ortalaman ${A}, bu çok yüksek bir puan. Böyle devam! 🌟`]));
    else if (A >= 70) L.push(P([`Ödev ortalaman ${A}; çok iyi gidiyorsun. Biraz daha dikkatle 85'in üstü senin için çok yakın!`, `Ortalaman ${A}. İyi bir seviyedesin; birkaç küçük dikkat hatasını düzeltirsen zirveye çıkarsın.`]));
    else if (A >= 50) L.push(`Ödev ortalaman ${A}. Soruları acele etmeden, dikkatle okursan 70'in üstüne rahatça çıkabilirsin.`);
    else L.push(`Ödev ortalaman ${A}. Yanlışlarını **🔁 Tekrar kutusu**nda düzeltmek ve ödevleri ikinci kez denemek sana çok yardımcı olacak. Ben sana güveniyorum!`);
    if (perfect) L.push(`${perfect} ödevden tam puan aldın! 💯`);
  }
  // okul sınavı (Not defteri'ndeki notlar)
  const S0 = st.scores || {}, oc = Object.keys(S0).find((c) => /ort/i.test(c)), ov = oc ? S0[oc] : null;
  if (ov != null && ov !== "G" && ov !== "") {
    const x = String(ov).replace(".", ",");
    if (ov >= 85) L.push(P([`Okuldaki sınavından da ${x} aldın, tebrikler! 🎉`, `Okul sınavındaki ${x} puanın da emeğinin karşılığı. Tebrikler! 🎉`]));
    else if (ov >= 70) L.push(`Okuldaki sınavından ${x} aldın; güzel bir sonuç. Bir sonraki sınavda 85'in üstü hedefimiz olsun!`);
    else L.push(`Okuldaki sınavından ${x} aldın. Bir sonraki sınavda çok daha yükseğe çıkabilirsin; Deneme Akademisi ve tekrar kutusu en büyük yardımcın olacak.`);
    const yk = Object.keys(S0).find((c) => /yaz/i.test(c)), dk = Object.keys(S0).find((c) => /dinle/i.test(c)), kk = Object.keys(S0).find((c) => /konu/i.test(c));
    const y = S0[yk], dl = S0[dk], kn = S0[kk];
    if (typeof y === "number" && typeof dl === "number" && typeof kn === "number" && (dl + kn) / 2 - y >= 20) L.push("Dinleme ve konuşmada çok iyisin! Yazılıda da aynı başarıyı yakalamak için soruları dikkatle okumak ve kelime tekrarı yapmak sana çok yardımcı olacak.");
  }
  // gelişim
  if (sc.length >= 4) {
    const h = Math.floor(sc.length / 2), a1 = avg(sc.slice(0, h)), a2 = avg(sc.slice(h));
    if (a2 - a1 >= 10) L.push(P(["Son ödevlerinde puanların belirgin şekilde yükseldi; bu gelişim harika! 📈", "İlk ödevlerine göre çok ilerledin, gelişimin gözümden kaçmadı! 📈"]));
    else if (a1 - a2 >= 10) L.push("Son ödevlerde puanların biraz düştü. Acele etmeden, soruları dikkatle okuyarak çözersen eski başarına hemen dönersin.");
  }
  // beceriler
  const t = {};
  done.forEach((a) => { const s = ctx.subs[a.id]; a.items.forEach((it, i) => { const c = s.correct?.[i]; if (c == null || it.type === "write" || it.type === "note") return; const k = it.skill || "V"; t[k] = t[k] || [0, 0]; t[k][0] += c; t[k][1]++; }); });
  const ks = Object.entries(t).filter(([, [, m]]) => m >= 4).map(([k, [c, m]]) => [k, Math.round((100 * c) / m)]).sort((x, y) => y[1] - x[1]);
  if (ks.length >= 2) {
    const [bk, bp] = ks[0], [wk, wp] = ks[ks.length - 1];
    if (bp >= 70) L.push(`En güçlü olduğun alan **${SK[bk] || bk}** (%${bp} doğru). 💪`);
    if (wp < 75 && wk !== bk) L.push(`**${SK[wk] || wk}** biraz daha çalışmamız gereken alan. ${TIP[wk] || ""}`);
  }
  // oyun dünyası
  const X = computeXP({ subs: Object.values(ctx.subs), points: ctx.points, feedback: ctx.feedback, practice: ctx.practice });
  const S = streakInfo(ctx.practice);
  const fun = [];
  if (d) fun.push(`şu an **Lv ${X.level} (${X.name})** seviyesindesin`);
  if ((S?.current || 0) >= 3) fun.push(`${S.current} gündür üst üste giriyorsun 🔥`);
  if (fun.length) L.push(`Bu arada ${fun.join(" ve ")}!`);
  const fixed = new Set(ctx.practice?.fixed || []);
  let box = 0; done.forEach((a) => { const s = ctx.subs[a.id]; a.items.forEach((it, i) => { const c = s.correct?.[i]; if (it.type !== "write" && c != null && c < 1 && !fixed.has(`${a.id}:${i}`)) box++; }); });
  if (box >= 3) L.push(`🔁 Tekrar kutunda ${box} soru seni bekliyor; her düzelttiğin soru sana XP kazandırıyor.`);
  // deneme
  const acad = ctx.assignments.filter((a) => a.series);
  if (acad.length) {
    const ok = acad.filter((a) => (ctx.subs[a.id]?.passes || 0) >= (a.passNeed || 1)).length;
    L.push(ok ? `🏁 Deneme Akademisi'nde ${ok} adımı geçtin, süpersin! 30 Aralık'ta 10'da 8 hedefine çok yakınsın. 🎯` : "🏁 30 Aralık denemesi için **Deneme Akademisi** açıldı. Her gün bir adımı tamamlarsan 10'da 8 hedefine rahatça ulaşırsın. 🎯");
  }
  L.push(P(["Sana güveniyorum, birlikte çok daha iyisini yapacağız!", "Emeğin için teşekkür ederim, seninle çalışmak çok güzel!", "Unutma: her gün biraz çalışmak, bir günde çok çalışmaktan daha değerli!"]));
  L.push("Sevgiyle, Betül Hoca 💛");
  return L.join("\n\n").replace(/\*\*(.+?)\*\*/g, "$1");
}
