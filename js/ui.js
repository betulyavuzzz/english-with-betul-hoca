// Küçük arayüz yardımcıları
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function toast(msg, kind = "") {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.className = "show " + kind;
  clearTimeout(t._h); t._h = setTimeout(() => (t.className = ""), 2800);
}

export function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

// Sesli okuma (tarayıcının kendi sesi). Okul ağı Google'ın internet seslerini engelleyebildiği için
// önce cihazdaki yerel İngilizce sesi seçer; çalmazsa onFail çağrılır.
let VOICES = [];
const loadVoices = () => { try { VOICES = speechSynthesis.getVoices() || []; } catch { VOICES = []; } };
try { loadVoices(); speechSynthesis.addEventListener?.("voiceschanged", loadVoices); } catch {}
function pickVoice() {
  if (!VOICES.length) loadVoices();
  const en = VOICES.filter((v) => /^en[-_]/i.test(v.lang) || /^en$/i.test(v.lang));
  const pref = (re) => en.find((v) => re.test(v.lang) && v.localService) || en.find((v) => re.test(v.lang));
  return pref(/en[-_]GB/i) || pref(/en[-_]US/i) || en.find((v) => v.localService) || en[0] || null;
}
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
export function speak(text, { rate = 0.85, pitch = 1, onFail } = {}) {
  if (!canSpeak()) { onFail ? onFail() : toast("Bu cihazda sesli okuma yok."); return; }
  try {
    const u = new SpeechSynthesisUtterance(String(text));
    const v = pickVoice();
    u.lang = v?.lang || "en-GB"; if (v) u.voice = v; u.rate = rate; u.pitch = pitch;
    let started = false, failed = false;
    const fail = () => { if (failed || started) return; failed = true; onFail?.(); };
    u.onstart = () => { started = true; };
    u.onerror = (e) => { if (!["interrupted", "canceled"].includes(e?.error)) { started = false; fail(); } };
    speechSynthesis.cancel();
    setTimeout(() => {                       // Chrome: cancel'dan hemen sonra speak bazen sessiz kalıyor
      try { speechSynthesis.resume(); speechSynthesis.speak(u); } catch { fail(); }
      setTimeout(() => { if (!started) { try { speechSynthesis.cancel(); } catch {} fail(); } }, 3000);
    }, 80);
  } catch { onFail ? onFail() : toast("Bu cihazda ses çalınamıyor."); }
}

export function fmtDate(d) {
  if (!d) return "";
  const x = new Date(d);
  return isNaN(x) ? d : x.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" });
}

export function pctClass(p) { return p == null ? "" : p >= 85 ? "great" : p >= 70 ? "good" : p >= 50 ? "ok" : "low"; }

export function modal(html, { wide = false } = {}) {
  const w = document.createElement("div");
  w.className = "modal-back";
  w.innerHTML = `<div class="modal ${wide ? "wide" : ""}" role="dialog"><button class="modal-x" aria-label="Kapat">✕</button>${html}</div>`;
  document.body.appendChild(w);
  const close = () => w.remove();
  w.addEventListener("click", (e) => { if (e.target === w || e.target.classList.contains("modal-x")) close(); });
  return { el: w.querySelector(".modal"), close };
}

export function download(filename, text, type = "text/csv;charset=utf-8") {
  const blob = new Blob(["﻿" + text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
