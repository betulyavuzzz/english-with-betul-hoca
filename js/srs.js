// 🧠 Günün Kelimeleri: akıllı tekrar oturumu
import { esc, shuffle, speak } from "./ui.js?v=47";
import { wordKey } from "./fun.js?v=47";

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-zçğıöşü]/gi, "");

// words: [{en,tr,e}] (seçilmiş), all: tüm kelimeler (yanlış şıklar için), srs: mevcut kutular
export function srsSession(root, { words, all, srs, onAnswer, onDone, onExit }) {
  const queue = words.map((w) => ({ w, retry: false }));
  let i = 0, right = 0, asked = 0;
  const box = (w) => srs?.[wordKey(w.en)]?.b || 0;
  const opts = (w, key) => shuffle([w[key], ...shuffle(all.filter((x) => wordKey(x.en) !== wordKey(w.en) && x[key] !== w[key])).slice(0, 3).map((x) => x[key])]);

  function next() {
    if (i >= queue.length) return finish();
    const { w, retry } = queue[i];
    const b = box(w);
    const kind = retry ? "en2tr" : b === 0 ? "intro" : b === 1 ? "en2tr" : b === 2 ? "tr2en" : b === 3 ? "listen" : "spell";
    const top = `<div class="player-top"><button class="btn ghost sm" data-x>✕ Çık</button><div class="pbar"><span style="width:${Math.round((i / queue.length) * 100)}%"></span></div><div class="pcount">${i + 1}/${queue.length}</div></div>`;
    const boxBadge = `<span class="srs-box b${b}">${b === 0 ? "🆕 Yeni kelime" : `📦 ${b}. kutu`}</span>`;
    if (kind === "intro") {
      root.innerHTML = `<div class="player">${top}<div class="qcard center">${boxBadge}
        <div class="srs-intro"><div class="fc-e">${esc(w.e || "⭐")}</div><div class="fc-w">${esc(w.en)}</div><div class="muted" style="font-size:20px">${esc(w.tr)}</div>
        <button class="btn gold" data-say>🔊 Dinle</button></div><p class="small muted">Yeni kelimeyle tanış! Bir kez yüksek sesle tekrar et, sonra devam et. Hemen ardından soracağım. 😉</p></div>
        <div class="player-foot"><div class="fb"></div><button class="btn gold lg" data-go>Tanıştık, devam →</button></div></div>`;
      root.querySelector("[data-say]").onclick = () => speak(w.en);
      setTimeout(() => speak(w.en), 300);
      root.querySelector("[data-go]").onclick = () => { queue[i] = { w, retry: false, introduced: true }; srs = { ...srs, [wordKey(w.en)]: { b: 1 } }; next(); };
      root.querySelector("[data-x]").onclick = onExit;
      return;
    }
    let q, choices, ans;
    if (kind === "en2tr") { q = `<p class="qtitle">“<b>${esc(w.en)}</b>” ne demek?</p>`; choices = opts(w, "tr"); ans = w.tr; }
    if (kind === "tr2en") { q = `<p class="qtitle">${esc(w.e || "")} “<b>${esc(w.tr)}</b>” İngilizcesi hangisi?</p>`; choices = opts(w, "en"); ans = w.en; }
    if (kind === "listen") { q = `<p class="qtitle">🎧 Dinle. Ne demek?</p><button class="listen-btn" data-say>🔊</button>`; choices = opts(w, "tr"); ans = w.tr; }
    const t0 = Date.now();
    if (kind === "spell") {
      root.innerHTML = `<div class="player">${top}<div class="qcard center">${boxBadge}<p class="qtitle">✍️ Duy ve yaz: <b>${esc(w.e || "")} ${esc(w.tr)}</b></p><button class="listen-btn" data-say>🔊</button>
        <input class="type-in" id="sp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="İngilizcesini yaz…"></div>
        <div class="player-foot"><div class="fb"></div><button class="btn gold lg" data-go disabled>Kontrol et</button></div></div>`;
      const inp = root.querySelector("#sp"), go = root.querySelector("[data-go]");
      inp.oninput = () => { go.disabled = !inp.value.trim(); };
      inp.onkeydown = (e) => { if (e.key === "Enter" && inp.value.trim()) go.click(); };
      setTimeout(() => { inp.focus(); speak(w.en); }, 200);
      go.onclick = () => check(norm(inp.value) === norm(w.en), w.en, () => { inp.readOnly = true; });
    } else {
      root.innerHTML = `<div class="player">${top}<div class="qcard center">${boxBadge}${q}<div class="opts">${choices.map((c) => `<button class="opt" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div></div>
        <div class="player-foot"><div class="fb"></div><button class="btn gold lg" data-go disabled>Kontrol et</button></div></div>`;
      let sel = null; const go = root.querySelector("[data-go]");
      root.querySelectorAll(".opt").forEach((b) => b.onclick = () => { if (go.dataset.done) return; root.querySelectorAll(".opt").forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); sel = b.dataset.v; go.disabled = false; });
      if (kind === "listen") setTimeout(() => speak(w.en), 300);
      go.onclick = () => check(sel === ans, ans, () => root.querySelectorAll(".opt").forEach((b) => { if (b.dataset.v === ans) b.classList.add("right"); else if (b.classList.contains("sel")) b.classList.add("wrong"); }));
    }
    const say = root.querySelector("[data-say]"); if (say) say.onclick = () => speak(w.en);
    root.querySelector("[data-x]").onclick = onExit;

    function check(ok, correct, mark) {
      const go = root.querySelector("[data-go]");
      if (go.dataset.done) { i++; return next(); }
      go.dataset.done = "1"; mark(); asked++;
      const fb = root.querySelector(".fb");
      if (ok) { right++; fb.innerHTML = `<span class="fb-ok">${["Great!", "Super!", "Well done!", "Perfect!"][Math.floor(Math.random() * 4)]} 🎉 ${retry ? "" : `<small>→ ${Math.min(5, box(w) + 1)}. kutuya çıktı</small>`}</span>`; }
      else { fb.innerHTML = `<span class="fb-no">Doğrusu: <b>${esc(correct)}</b> · ${esc(w.en)} = ${esc(w.tr)}. Az sonra tekrar soracağım!</span>`; if (!retry) queue.push({ w, retry: true }); }
      if (!retry) onAnswer(w, ok);
      void t0;
      go.textContent = i === queue.length - 1 && ok ? "Bitir ✓" : "Devam →";
    }
  }
  function finish() { onDone({ right, asked, n: words.length }); }
  next();
}
