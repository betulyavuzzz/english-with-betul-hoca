// 📝 Gerçek deneme: çocuk sınavda işaretlediğini girer, puanı sistem hesaplar.
// Soru ve cevaplar içerikle gösterilir (harfle değil): A ve B kitapçığında sıra farklı olsa da aynı form kullanılır.
// Sorular tek tek gelir; hepsi bitip kaydedilince cevaplar kilitlenir ve sonuç o zaman gösterilir.
import { esc } from "./ui.js?v=99";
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
// A kitapçığı sırasıyla: B D A C D B A C D A
export const KEY = [1, 3, 0, 2, 3, 1, 0, 2, 3, 0];
export const WHY = ["Tabloda ilk ders 08.50'de. Quarter past eight ise 8.15 demek.", "Afişte sporlar, yer ve tarih var; takımdaki öğrenci sayısı yok.", "Metinde 8.45, 9.00, 12.30 ve 3.20 geçiyor. 10.30 hiç geçmiyor.", "In public herkesin içinde demek. Bu genel bir görgü kuralı, laboratuvar kuralı değil.", "Çöp kutusu, sözlük ve silgi anlatılmış. Tahta kalemini kimse anlatmamış.", "Raise your hand, run ve listen boşluklara uyar. Keep your books ready hiçbirine uymaz.", "What is your favourite lesson? sorusunun cevabı: It is Art.", "Doktor hastanede çalışır. I teach English cümlesi öğretmene ait.", "İlk cümle: Juan is a student from Mexico.", "Müdür, kulüpler, kantin ve laboratuvar anlatılmış. Kurallardan söz yok."];
export const BLANK = -1, UNSURE = -2;   // UNSURE artık seçilemez; eski kayıtlar bozulmasın diye duruyor
export const label = (i, v) => v == null ? "–" : v === BLANK ? "boş" : v === UNSURE ? "hatırlamıyor" : QS[i][2][v];
export function grade(marks, key) { const r = { d: 0, y: 0, b: 0, u: 0 }; key.forEach((k, i) => { const v = marks?.[i]; if (v === k) r.d++; else if (v === BLANK || v == null) r.b++; else if (v === UNSURE) r.u++; else r.y++; }); return r; }

// net: 3 yanlış 1 doğruyu götürür
export const netOf = (d, y) => d - y / 3;
export const fmtNet = (x) => (Math.round(x * 100) / 100).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// form: tek tek soru → son kontrol → onSave(marks). Yarım kalırsa draftKey ile kaldığı yerden sürer.
export function examForm(root, { draftKey, onSave, onExit }) {
  let m = QS.map(() => null), i = 0;
  try { const d = JSON.parse(localStorage.getItem(draftKey) || "null"); if (Array.isArray(d) && d.length === QS.length) { m = d.map((x) => (x === UNSURE ? null : x)); i = m.findIndex((x) => x == null); if (i < 0) i = QS.length; } } catch {}
  const keep = () => { try { localStorage.setItem(draftKey, JSON.stringify(m)); } catch {} }, $ = (s) => root.querySelector(s);
  const top = (n) => `<div class="player-top"><button class="btn ghost sm" id="rxB">✕ Çık</button><div class="pbar"><span style="width:${n * 10}%"></span></div><div class="pcount">${Math.min(n + 1, QS.length)}/${QS.length}</div></div>`;
  function start() {
    root.innerHTML = `<div class="card result"><div class="big">📖</div><h2>Kitapçığını eline al!</h2><p>${esc(EXAM.title)}</p><p>Sorular tek tek gelecek. Kitapçığında <b>sınavda işaretlediğin</b> cevabı seç.</p><p class="small"><b>Harfe değil, yazıya bak:</b> A ve B kitapçığında sıra farklı olabilir.</p><p class="small">🔒 Bitirip kaydedince cevapların <b>değiştirilemez</b>. Sonucun ve doğrular o zaman çıkar.</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost" id="rxB">← Geri</button><button class="btn gold lg" id="rxGo">Başla →</button></div></div>`;
    $("#rxB").onclick = onExit; $("#rxGo").onclick = () => ask();
  }
  function ask() {
    scrollTo(0, 0); if (i >= QS.length) return check(); const [e, q, o] = QS[i];
    root.innerHTML = `<div class="rx player">${top(i)}<div class="card rx-q"><p style="margin:0 0 12px"><span class="rx-e">${e}</span> <span>${q}</span></p><div class="rx-o">${o.map((t, k) => `<button type="button" data-k="${k}">${esc(t)}</button>`).join("")}</div>
      <div class="rx-x"><button type="button" data-k="${BLANK}">⬜ Boş bıraktım</button></div></div>
      <div class="row between"><button class="btn ghost" id="rxP" ${i ? "" : "disabled"}>← Önceki</button><button class="btn gold lg" id="rxN">Sonraki →</button></div></div>`;
    const paint = () => { root.querySelectorAll("[data-k]").forEach((b) => { const on = m[i] === Number(b.dataset.k); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); $("#rxN").disabled = m[i] == null; };
    root.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { m[i] = Number(b.dataset.k); keep(); paint(); });
    $("#rxB").onclick = onExit; $("#rxP").onclick = () => { i--; ask(); }; $("#rxN").onclick = () => { i++; ask(); }; paint();
  }
  function check() {
    root.innerHTML = `<div class="rx player">${top(QS.length)}<div class="card"><h2 style="margin:0">🔎 Son kontrol</h2><p class="small muted" style="margin:4px 0 8px">Yanlış bastığın varsa üstüne dokunup düzelt. Kaydedince değiştiremezsin.</p>
      ${QS.map(([e, q], k) => `<button type="button" class="rx-r" data-r="${k}"><span>${e} ${q}</span><b>${esc(label(k, m[k]))}</b></button>`).join("")}</div>
      <button class="btn gold lg" id="rxS" style="width:100%">🔒 Kaydet ve sonucumu gör</button></div>`;
    $("#rxB").onclick = onExit; root.querySelectorAll("[data-r]").forEach((b) => b.onclick = () => { i = Number(b.dataset.r); one(); });
    $("#rxS").onclick = async () => { $("#rxS").disabled = true; $("#rxS").textContent = "Kaydediliyor…"; if (await onSave([...m])) { try { localStorage.removeItem(draftKey); } catch {} } else if ($("#rxS")) { $("#rxS").disabled = false; $("#rxS").textContent = "Tekrar dene"; } };
  }
  function one() { ask(); $("#rxP").remove(); $("#rxN").textContent = "Tamam ✓"; $("#rxN").onclick = () => { i = QS.length; ask(); }; }
  if (m.some((x) => x != null)) ask(); else start();
}
