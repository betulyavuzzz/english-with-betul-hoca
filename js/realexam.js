// 📝 Gerçek deneme: çocuk sınavda işaretlediğini girer, puanı sistem hesaplar.
// Soru ve cevaplar içerikle gösterilir (harfle değil): A ve B kitapçığında sıra farklı olsa da aynı form kullanılır.
// Doğru cevaplar burada değil; öğretmen "Sonuçları aç" deyince ayarlara yazılır.
import { esc } from "./ui.js?v=94";
export const EXAM = { id: "gd3", grade: 5, title: "5. Sınıf Gelişim Değerlendirme 3 · İngilizce", date: "30 Aralık", n: 10 };
// [resim, soru, seçenekler, akademide çalışılacak konu]
export const QS = [
  ["📅", "Ders programı (timetable): hangi öğrencinin söylediği <b>yanlış</b>?", ["Sema: Salı günü problem çözme ve spor", "Arda: dersler sekizi çeyrek geçe başlıyor", "Turan: Pazartesi atlas kullanma", "Yağmur: haftada bir bilgisayar dersi"], "vis"],
  ["🏐", "19 Mayıs turnuva afişi: hangi sorunun cevabı afişte <b>yok</b>?", ["Hangi sporlar var?", "Turnuva nerede?", "Etkinlik ne zaman?", "Voleybol takımında kaç öğrenci var?"], "vis"],
  ["🕐", "Serdar'ın okul günü: hangi saatten <b>bahsetmiyor</b>?", ["🕥 10.30", "🕧 12.30", "🕘 8.45", "🕞 3.20"], "neg"],
  ["🧪", "Mr Morris'in laboratuvar panosu: hangisi laboratuvar kuralı <b>olamaz</b>?", ["I · koşmak yasak (pembe)", "II · önlük ve eldiven giy (mavi)", "III · herkesin içinde sakız çiğneme (yeşil)", "IV · deneylerde güvenli ol (mor)"], "neg"],
  ["💬", "Scott, Betty ve Brian'ın tahmin oyunu: hangi eşya <b>anlatılmamış</b>?", ["📕 Sözlük", "🗑️ Çöp kutusu", "🧽 Silgi", "🖊️ Tahta kalemi"], "voc"],
  ["📋", "Classroom Rules tahtası: hangisi boşlukların hiçbirine <b>uymaz</b>?", ["listen to your teacher", "keep your books… ready", "raise your hand", "run in the classroom"], "neg"],
  ["❓", "Pembe soru tablosu (a, b, c, d): hangisi bu sorulardan birinin cevabı?", ["It is Art…", "I usually get up at…", "I never go out…", "He has got short dark hair…"], "dlg"],
  ["👩‍⚕️", "Doktor Tuana'nın metni: hangi numaralı cümle metne <b>uymuyor</b> (ODD)?", ["I · mesleğini söylüyor", "II · çalıştığı yer", "III · İngilizce öğretiyor", "IV · bazen gece çalışıyor"], "read"],
  ["🌍", "Juan nereli? (bayraklar)", ["🇪🇸 İspanya", "🇨🇦 Kanada", "🇹🇷 Türkiye", "🇲🇽 Meksika"], "read"],
  ["🏫", "Juan'ın okulu metni: hangisi hakkında bilgi <b>yok</b>?", ["rules (kurallar)", "people (insanlar)", "clubs (kulüpler)", "places (yerler)"], "read"]
];
export const BLANK = -1, UNSURE = -2;
export const label = (i, v) => v == null ? "–" : v === BLANK ? "boş" : v === UNSURE ? "hatırlamıyor" : QS[i][2][v];
export function grade(marks, key) { const r = { d: 0, y: 0, b: 0, u: 0 }; key.forEach((k, i) => { const v = marks?.[i]; if (v === k) r.d++; else if (v === BLANK || v == null) r.b++; else if (v === UNSURE) r.u++; else r.y++; }); return r; }

// form · onSave(marks) kaydeder
export function examForm(root, { marks = [], onSave, onExit }) {
  const m = QS.map((_, i) => marks[i] ?? null);
  root.innerHTML = `<div class="rx"><div class="row between"><button class="btn ghost sm" id="rxB">← Geri</button><b class="small" id="rxN"></b></div>
    <div class="card"><h2 style="margin:0">📝 Denemede ne işaretledin?</h2><p class="small muted" style="margin:4px 0 8px">${esc(EXAM.title)}</p>
      <div class="remind" style="margin:0;font-size:.95rem">👀 <div><b>Harfe bakma, yazıya bak!</b> A ve B kitapçığında sıra farklı olabilir. Doğrusunu değil, <b>sınavda gerçekten işaretlediğini</b> seç. Not verilmeyecek, gerçek sonuçlarla karşılaştırılacak.</div></div></div>
    ${QS.map(([e, q, o], i) => `<div class="card rx-q" data-q="${i}"><p style="margin:0 0 10px"><span class="rx-e">${e}</span> <span>${q}</span></p><div class="rx-o">${o.map((t, k) => `<button type="button" data-k="${k}">${esc(t)}</button>`).join("")}</div>
      <div class="rx-x"><button type="button" data-k="${BLANK}">⬜ Boş bıraktım</button><button type="button" data-k="${UNSURE}">🤔 Hatırlamıyorum</button></div></div>`).join("")}
    <button class="btn gold lg" id="rxS" style="width:100%"></button></div>`;
  const $ = (s) => root.querySelector(s);
  const paint = () => {
    root.querySelectorAll(".rx-q").forEach((c) => { const v = m[c.dataset.q]; c.classList.toggle("done", v != null); c.querySelectorAll("[data-k]").forEach((b) => { const on = v === Number(b.dataset.k); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); });
    const n = m.filter((x) => x != null).length; $("#rxN").textContent = `${n}/${EXAM.n}`; $("#rxS").textContent = n < EXAM.n ? `${EXAM.n - n} soru kaldı` : "Kaydet ✓"; $("#rxS").classList.toggle("wait", n < EXAM.n);
  };
  root.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { m[b.closest(".rx-q").dataset.q] = Number(b.dataset.k); paint(); });
  $("#rxB").onclick = onExit;
  $("#rxS").onclick = async () => { const f = m.findIndex((x) => x == null); if (f >= 0) return root.querySelector(`[data-q="${f}"]`).scrollIntoView({ behavior: "smooth", block: "center" }); $("#rxS").disabled = true; await onSave(m); };
  paint();
}
