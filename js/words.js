// Kelime kartları, hafıza oyunu, dinle-seç
import { esc, shuffle, speak } from "./ui.js?v=54";

export function wordsHome(root, sets, practice, onPlayed, units = []) {
  if (!sets.length) { root.innerHTML = `<div class="card empty"><div class="big">🃏</div><p>Öğretmenin kelime seti ekleyince burada oyun oynayabileceksin.</p></div>`; return; }
  const best = practice?.best || {};
  root.innerHTML = `<p class="muted" style="margin-top:0">Bir kelime seti seç, kartlarla çalış ya da oyun oyna. Oyunu <b>başarıyla</b> bitirirsen <b>+2 XP</b> kazanırsın (günde en fazla 4 oyun). Dikkatli oyna, rastgele basarsan XP gelmez! 🎮</p>
    <div class="grid g2">${sets.map((w, i) => `<div class="wset" style="--wc:${["#ff6a88", "#4cc9f0", "#43aa8b", "#f6a04d", "#9d4edd", "#e63946"][i % 6]}">
      <div class="wset-top"><span class="wset-e">${esc(w.words[0]?.e || "🃏")}</span><div><b>${esc(w.title)}</b><small>Ünite ${w.unit}${units[w.unit - 1] ? " · " + esc(units[w.unit - 1]) : ""} · ${w.words.length} kelime</small></div></div>
      <div class="wset-btns">
        <button class="wbtn" data-m="cards" data-w="${w.id}">🃏<span>Kartlar</span></button>
        <button class="wbtn" data-m="memory" data-w="${w.id}">🧠<span>Hafıza</span>${best[w.id + "_memory"] ? `<i>⭐${best[w.id + "_memory"]}</i>` : ""}</button>
        <button class="wbtn" data-m="quiz" data-w="${w.id}">🎧<span>Dinle-Seç</span>${best[w.id + "_quiz"] != null ? `<i>${best[w.id + "_quiz"]}/8</i>` : ""}</button>
        <button class="wbtn" data-m="spell" data-w="${w.id}">🐝<span>Yazım</span>${best[w.id + "_spell"] != null ? `<i>${best[w.id + "_spell"]}/8</i>` : ""}</button>
      </div></div>`).join("")}</div>`;
  root.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => {
    const w = sets.find((x) => x.id === b.dataset.w);
    const back = () => wordsHome(root, sets, practice, onPlayed, units);
    ({ cards, memory, quiz, spell })[b.dataset.m](root, w, back, onPlayed);
    root.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function head(w, title, back) {
  return `<div class="row between" style="margin-bottom:12px"><h3 style="margin:0">${title} · <span class="muted">${esc(w.title)}</span></h3><button class="btn ghost sm" data-back>← Setler</button></div>`;
}

function cards(root, w, back) {
  let i = 0, flipped = false; const order = shuffle(w.words);
  const draw = () => {
    const x = order[i];
    root.innerHTML = head(w, "🃏 Kartlar", back) + `
      <div class="fcard ${flipped ? "flip" : ""}" id="fc"><div class="fc-in">
        <div class="fc-f"><div class="fc-e">${esc(x.e || "")}</div><div class="fc-w">${esc(x.en)}</div><small>Çevirmek için dokun</small></div>
        <div class="fc-b"><div class="fc-e">${esc(x.e || "")}</div><div class="fc-w">${esc(x.tr)}</div><small>${esc(x.en)}</small></div>
      </div></div>
      <div class="row" style="justify-content:center;margin-top:16px">
        <button class="btn ghost" id="pv" ${i === 0 ? "disabled" : ""}>←</button>
        <button class="btn gold" id="sp">🔊 Dinle</button>
        <span class="pcount">${i + 1}/${order.length}</span>
        <button class="btn ghost" id="nx">${i === order.length - 1 ? "🔀 Baştan" : "→"}</button>
      </div>`;
    root.querySelector("[data-back]").onclick = back;
    root.querySelector("#fc").onclick = () => { flipped = !flipped; root.querySelector("#fc").classList.toggle("flip", flipped); };
    root.querySelector("#sp").onclick = () => speak(x.en);
    root.querySelector("#pv").onclick = () => { i--; flipped = false; draw(); };
    root.querySelector("#nx").onclick = () => { if (i === order.length - 1) { i = 0; order.sort(() => Math.random() - .5); } else i++; flipped = false; draw(); };
    speak(x.en);
  };
  draw();
}

function memory(root, w, back, onPlayed) {
  const pick = shuffle(w.words).slice(0, Math.min(6, w.words.length));
  const deck = shuffle(pick.flatMap((x, k) => [{ k, t: "en", v: x.en }, { k, t: "pic", v: (x.e ? x.e + " " : "") + x.tr }]));
  let open = [], matched = new Set(), moves = 0, lock = false; const t0 = Date.now();
  const draw = () => {
    root.innerHTML = head(w, "🧠 Hafıza oyunu", back) + `<p class="small muted center" style="margin-top:-4px">İngilizce kelimeyi anlamıyla eşleştir · Hamle: <b>${moves}</b></p>
      <div class="mem">${deck.map((c, i) => `<button class="mc ${open.includes(i) || matched.has(c.k) ? "up" : ""} ${matched.has(c.k) ? "ok" : ""} ${c.t}" data-i="${i}"><span class="mc-back">?</span><span class="mc-front">${esc(c.v)}</span></button>`).join("")}</div>`;
    root.querySelector("[data-back]").onclick = back;
    root.querySelectorAll(".mc").forEach((b) => b.onclick = () => {
      const i = Number(b.dataset.i); const c = deck[i];
      if (lock || open.includes(i) || matched.has(c.k)) return;
      open.push(i); if (c.t === "en") speak(c.v);
      if (open.length === 2) {
        moves++; const [a, bb] = open.map((j) => deck[j]);
        if (a.k === bb.k && a.t !== bb.t) { matched.add(a.k); open = []; draw(); if (matched.size === pick.length) setTimeout(done, 400); return; }
        lock = true; draw(); setTimeout(() => { open = []; lock = false; draw(); }, 900); return;
      }
      draw();
    });
  };
  const done = () => {
    const sec = Math.round((Date.now() - t0) / 1000);
    const stars = moves <= pick.length + 2 ? 3 : moves <= pick.length * 2 ? 2 : 1;
    root.innerHTML = `<div class="card result"><div class="big">${"⭐".repeat(stars)}</div><h2>Well done!</h2><p>${moves} hamlede, ${sec} saniyede bitirdin.</p><p class="xp-msg" id="xpm">…</p>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost" id="ag">🔁 Tekrar</button><button class="btn gold" id="bk">← Setler</button></div></div>`;
    root.querySelector("#ag").onclick = () => memory(root, w, back, onPlayed);
    root.querySelector("#bk").onclick = back;
    Promise.resolve(onPlayed?.({ setId: w.id, mode: "memory", score: stars, moves, pairs: pick.length, ms: Date.now() - t0, learned: pick.map((x) => x.en) })).then((r) => showReward(root, r));
  };
  draw();
}

function quiz(root, w, back, onPlayed) {
  const qs = shuffle(w.words).slice(0, Math.min(8, w.words.length));
  let i = 0, score = 0; const t0 = Date.now(); const learned = [];
  const draw = () => {
    const x = qs[i];
    const opts = shuffle([x, ...shuffle(w.words.filter((y) => y !== x)).slice(0, 3)]);
    root.innerHTML = head(w, "🎧 Dinle-Seç", back) + `<div class="qcard"><div class="qprompt"><button class="listen-btn" id="ls">🔊</button><p>Duyduğun kelimenin anlamı ne?</p><p class="small">${i + 1}/${qs.length} · Puan: ${score}</p></div>
      <div class="opts">${opts.map((o) => `<button class="opt" data-ok="${o === x ? 1 : 0}">${esc((o.e ? o.e + " " : "") + o.tr)}</button>`).join("")}</div></div>`;
    root.querySelector("[data-back]").onclick = back;
    root.querySelector("#ls").onclick = () => speak(x.en);
    setTimeout(() => speak(x.en), 300);
    root.querySelectorAll(".opt").forEach((b) => b.onclick = () => {
      root.querySelectorAll(".opt").forEach((o) => { o.disabled = true; if (o.dataset.ok === "1") o.classList.add("right"); });
      if (b.dataset.ok === "1") { score++; learned.push(x.en); } else b.classList.add("wrong");
      setTimeout(() => { i++; i < qs.length ? draw() : done(); }, 900);
    });
  };
  const done = () => {
    root.innerHTML = `<div class="card result"><div class="big">${score >= qs.length - 1 ? "🏆" : score >= qs.length / 2 ? "🌟" : "💪"}</div><h2>${score}/${qs.length}</h2><p class="xp-msg" id="xpm">…</p>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost" id="ag">🔁 Tekrar</button><button class="btn gold" id="bk">← Setler</button></div></div>`;
    root.querySelector("#ag").onclick = () => quiz(root, w, back, onPlayed);
    root.querySelector("#bk").onclick = back;
    Promise.resolve(onPlayed?.({ setId: w.id, mode: "quiz", score, total: qs.length, ms: Date.now() - t0, learned })).then((r) => showReward(root, r));
  };
  draw();
}

// 🐝 Yazım yarışması: dinle, Türkçesine bak, harf harf yaz (Kolay mod: karışık harfleri diz)
function spell(root, w, back, onPlayed, easy = false) {
  const qs = shuffle(w.words).slice(0, Math.min(8, w.words.length));
  const N = (s) => String(s || "").toLowerCase().replace(/[^a-zçğıöşü]/gi, "");
  let i = 0, score = 0; const t0 = Date.now(); const learned = [], missed = [];
  const draw = () => {
    const x = qs[i]; let typed = [];
    const letters = easy ? shuffle([...N(x.en)].map((c, k) => ({ c, k }))) : [];
    root.innerHTML = head(w, "🐝 Yazım yarışması", back) + `<div class="qcard center"><div class="row between"><span class="small muted">${i + 1}/${qs.length} · Puan: ${score}</span>
        <label class="small" style="cursor:pointer"><input type="checkbox" id="ez" ${easy ? "checked" : ""} style="width:auto"> Kolay mod (harfleri diz)</label></div>
      <div class="fc-e" style="font-size:54px">${esc(x.e || "🐝")}</div><p class="qtitle"><b>${esc(x.tr)}</b></p>
      <button class="listen-btn" id="ls">🔊</button>
      ${easy ? `<div class="order-ans sp-ans" id="ans"><span class="ph">Harflere sırayla dokun…</span></div><div class="order-pool">${letters.map((l, j) => `<button class="chip" data-j="${j}">${esc(l.c)}</button>`).join("")}</div><button class="btn ghost sm" id="undo">⌫ Geri al</button>`
        : `<input class="type-in" id="sp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Duyduğun kelimeyi yaz…">`}
      <div class="fb" id="fb" style="margin-top:10px"></div><button class="btn gold lg" id="ok" disabled>Kontrol et</button></div>`;
    root.querySelector("[data-back]").onclick = back;
    root.querySelector("#ls").onclick = () => speak(x.en);
    root.querySelector("#ez").onchange = (e) => spell(root, w, back, onPlayed, e.target.checked);
    setTimeout(() => speak(x.en), 300);
    const okb = root.querySelector("#ok");
    const val = () => (easy ? typed.map((j) => letters[j].c).join("") : root.querySelector("#sp").value);
    if (easy) {
      const paint = () => {
        root.querySelector("#ans").innerHTML = typed.length ? typed.map((j) => `<span class="chip on">${esc(letters[j].c)}</span>`).join("") : `<span class="ph">Harflere sırayla dokun…</span>`;
        root.querySelectorAll(".order-pool .chip").forEach((b) => b.disabled = typed.includes(Number(b.dataset.j)));
        okb.disabled = typed.length !== letters.length;
      };
      root.querySelectorAll(".order-pool .chip").forEach((b) => b.onclick = () => { typed.push(Number(b.dataset.j)); paint(); });
      root.querySelector("#undo").onclick = () => { typed.pop(); paint(); };
    } else {
      const inp = root.querySelector("#sp");
      inp.oninput = () => { okb.disabled = !inp.value.trim(); };
      inp.onkeydown = (e) => { if (e.key === "Enter" && inp.value.trim()) okb.click(); };
      setTimeout(() => inp.focus(), 50);
    }
    okb.onclick = () => {
      if (okb.dataset.done) { i++; return i < qs.length ? draw() : done(); }
      okb.dataset.done = "1";
      const good = N(val()) === N(x.en);
      if (good) { score++; learned.push(x.en); } else missed.push(x.en);
      root.querySelector("#fb").innerHTML = good ? `<span class="fb-ok">Doğru! 🐝 <b>${esc(x.en)}</b></span>` : `<span class="fb-no">Doğrusu: <b>${esc(x.en)}</b></span>`;
      if (!easy) root.querySelector("#sp").readOnly = true;
      okb.textContent = i === qs.length - 1 ? "Bitir ✓" : "Devam →";
    };
  };
  const done = () => {
    root.innerHTML = `<div class="card result"><div class="big">${score >= qs.length - 1 ? "🏆" : score >= qs.length / 2 ? "🐝" : "💪"}</div><h2>${score}/${qs.length}</h2>${missed.length ? `<p class="small">Çalış: <b>${missed.map(esc).join(", ")}</b></p>` : ""}<p class="xp-msg" id="xpm">…</p>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost" id="ag">🔁 Tekrar</button><button class="btn gold" id="bk">← Setler</button></div></div>`;
    root.querySelector("#ag").onclick = () => spell(root, w, back, onPlayed, easy);
    root.querySelector("#bk").onclick = back;
    Promise.resolve(onPlayed?.({ setId: w.id, mode: easy ? "spell" : "spell", score, total: qs.length, ms: Date.now() - t0, learned, missed })).then((r) => showReward(root, r));
  };
  draw();
}

function showReward(root, r) {
  const el = root.querySelector("#xpm"); if (!el || !r) return;
  el.className = "xp-msg " + (r.xp ? "ok" : "no");
  el.textContent = r.msg;
}
