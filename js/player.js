// Etkinlik oynatıcı ve puanlama
import { esc, shuffle, speak } from "./ui.js?v=93";
import { hintWords } from "./hint.js?v=93";

export const itemPoints = (it) => (it.type === "write" ? Number(it.points || 3) : Number(it.points || 1));

export function scoreItem(it, ans) {
  if (ans == null) return 0;
  switch (it.type) {
    case "mcq": case "listen": case "fill": return ans === it.answer ? 1 : 0;
    case "tf": return ans === it.answer ? 1 : 0;
    case "match": { const n = it.pairs.length; let c = 0; for (let i = 0; i < n; i++) if (ans[i] === i) c++; return c / n; }
    case "order": return norm(ans.join(" ")) === norm(it.words.join(" ")) ? 1 : 0;
    case "type":
      if ((it.accept || []).some((a) => normT(a) === normT(ans))) return 1;
      return (it.patterns || []).some((r) => { try { return new RegExp(r, "i").test(normT(ans)); } catch { return false; } }) ? 1 : 0;
    default: return 0;
  }
}
const norm = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();
// Yazarak cevap: büyük/küçük harf, noktalama ve fazla boşluk önemsiz
const normT = (s) => String(s ?? "").toLocaleLowerCase("en").replace(/[’`]/g, "'").replace(/[.,!?;:"]/g, " ").replace(/\s+/g, " ").trim();

// Yazma sorusu otomatik puanı: kelime sayısı, İngilizce olması, tekrar etmemesi
export function autoWriteScore(it, text) {
  const max = itemPoints(it), t = String(text || "");
  const words = t.match(/[A-Za-z']+/g) || [], wc = words.length, min = it.minWords || 5;
  const uniq = new Set(words.map((w) => w.toLowerCase())).size;
  const tr = (t.match(/[ğüşıöçĞÜŞİÖÇ]/g) || []).length;
  let sc = wc >= min ? max : wc >= Math.ceil(min / 2) ? Math.max(1, max - 1) : wc >= 2 ? 1 : 0;
  if (wc && uniq < wc * 0.4) sc = Math.min(sc, 1);
  const EN = /^(i|my|me|you|your|he|she|it|we|they|the|a|an|is|am|are|was|have|has|do|does|don't|like|likes|love|to|in|on|at|and|because|there|this|is|of|with|can|must|mustn't|be|play|go|name|hello|hi|school|teacher|lesson|favourite|favorite|class|friend)$/;
  const enN = words.filter((w) => EN.test(w.toLowerCase())).length;
  if (tr > 3 || (tr > 0 && enN < 2) || (wc >= 3 && enN === 0)) sc = Math.min(sc, 1);
  return sc;
}
export function autoWritePoints(a, answers, keep = {}) {
  const wp = { ...(keep || {}) };
  a.items.forEach((it, i) => { if (it.type === "write" && wp[i] == null) wp[i] = autoWriteScore(it, answers?.[i]); });
  return wp;
}

// 💡 her ipucu, doğru yapılan sorunun puanından bu kadarını düşürür (soru yine doğru sayılır)
export const HINT_CUT = 0.2, HINT_MAX = 2;
export function computeResult(a, answers, writingPoints = null, hints = null) {
  const cut = Object.fromEntries((hints || []).map((h) => [h.i, Math.min(HINT_MAX, h.n) * HINT_CUT])); let lost = 0;
  let auto = 0, autoTotal = 0, writeTotal = 0;
  const correct = a.items.map((it, i) => {
    if (it.type === "note") return null;
    if (it.type === "write") { writeTotal += itemPoints(it); return null; }
    const s = scoreItem(it, answers[i]) * itemPoints(it);
    const c = s * (cut[i] || 0); lost += c; auto += s - c; autoTotal += itemPoints(it); return Math.round((s / itemPoints(it)) * 100) / 100;
  });
  const wp = writingPoints ? Object.values(writingPoints).reduce((x, y) => x + Number(y || 0), 0) : 0;
  const writingGraded = writeTotal === 0 || (writingPoints && a.items.every((it, i) => it.type !== "write" || writingPoints[i] != null));
  const total = autoTotal + writeTotal;
  const percent = writingGraded ? Math.round(((auto + wp) / (total || 1)) * 100) : Math.round((auto / (autoTotal || 1)) * 100);
  return { correct, hintLost: Math.round((lost / (total || 1)) * 100), auto: Math.round(auto * 100) / 100, autoTotal, writeTotal, percent, writingGraded };
}

// Soru metni (öğretmen incelemesi ve önizleme için)
export function itemSummary(it) {
  if (it.type === "note") return `📒 Not: ${it.title || ""}`;
  if (it.type === "fill") return `${it.text}`;
  if (it.type === "type") return `${it.prompt || ""} ${it.text || ""}`.trim();
  if (it.type === "listen") return `🔊 "${it.audio}" — ${it.prompt}`;
  return `${it.emoji ? it.emoji + " " : ""}${it.prompt || ""}`;
}
export function answerText(it, ans) {
  if (ans == null || ans === "") return "—";
  switch (it.type) {
    case "mcq": case "listen": case "fill": return it.options[ans] ?? "—";
    case "tf": return ans ? "True" : "False";
    case "match": return it.pairs.map((p, i) => `${p.l} → ${it.pairs[ans[i]]?.r ?? "?"}`).join(", ");
    case "order": return ans.join(" ");
    case "write": case "type": return ans;
    case "note": return "📒 okundu";
  }
}
export function correctText(it) {
  switch (it.type) {
    case "mcq": case "listen": case "fill": return it.options[it.answer];
    case "tf": return it.answer ? "True" : "False";
    case "match": return it.pairs.map((p) => `${p.l} → ${p.r}`).join(", ");
    case "order": return it.words.join(" ");
    case "type": return it.example || (it.accept || [])[0] || "";
    case "note": return "";
    default: return "";
  }
}

// ---------------------------------------------------------------
//  Deneme Akademisi: soru havuzundan her denemede yeni set çek
//  notlar hep gelir (sırasıyla), sorular havuzdan rastgele; zorluk (lv) sırasına dizilir
// ---------------------------------------------------------------
export const TAGS = {
  kok: ["🎯", "Soru kökü okuma", 0], ref: ["🔗", "Gönderim (it, them…)", 1], onc: ["🧩", "Öncüllü (I–IV)", 2], inf: ["🔍", "İnce anlam (every, some…)", 3], dlg: ["💬", "Diyalog tamamlama", 1], vis: ["📅", "Tablo / görsel", 2], read: ["📖", "Okuma parçası", 3],
  neg: ["🚫", "Olumsuz soru (NOT)", 4], voc: ["🔤", "Kelime & anlam", 5], ord: ["🔢", "Sıralama & eleme", 6]
};
export function drawSet(a) {
  const qs = a.items.map((it, i) => i).filter((i) => a.items[i].type !== "note");
  const notes = a.items.map((it, i) => i).filter((i) => a.items[i].type === "note");
  const n = Math.min(a.draw || qs.length, qs.length);
  let pick = shuffle(qs).slice(0, n);
  // her etiketten en az biri gelsin (varsa)
  if (a.draw && a.draw < qs.length) {
    const tags = [...new Set(qs.map((i) => a.items[i].tag).filter(Boolean))];
    for (const t of tags) if (!pick.some((i) => a.items[i].tag === t)) {
      const cand = shuffle(qs.filter((i) => a.items[i].tag === t && !pick.includes(i)))[0];
      const counts = {}; pick.forEach((i) => counts[a.items[i].tag] = (counts[a.items[i].tag] || 0) + 1);
      const k = pick.findIndex((i) => counts[a.items[i].tag] > 1);
      if (cand != null && k >= 0) pick[k] = cand;
    }
  }
  pick.sort((x, y) => (a.items[x].lv || 1) - (a.items[y].lv || 1) || Math.random() - 0.5);
  const map = [...notes, ...pick];
  return { map, sub: { ...a, items: map.map((i) => a.items[i]) } };
}

// ---------------------------------------------------------------
//  Oynatıcı: root içine ödevi soru soru çizer; bitince onFinish(answers)
// ---------------------------------------------------------------
// ---- Yarım kalan ödev: sayfa yenilenirse kaldığı yerden devam
const RUN = "ewbh-run-";
export function loadRun(key) {
  try { const s = JSON.parse(localStorage.getItem(RUN + key) || "null"); return s && Date.now() - s.at < 3 * 86400000 ? s : null; } catch { return null; }
}
export function clearRun(key) { try { localStorage.removeItem(RUN + key); } catch {} }
export function pendingRuns(prefix) {
  const out = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(RUN + prefix)) { const s = loadRun(k.slice(RUN.length)); if (s && s.idx > 0) out.push({ key: k.slice(RUN.length), ...s }); } } } catch {}
  return out;
}
export const fmtAway = (s) => (s < 60 ? `${s} sn` : s < 3600 ? `${Math.floor(s / 60)} dk${s % 60 ? ` ${s % 60} sn` : ""}` : `${Math.floor(s / 3600)} sa ${Math.floor((s % 3600) / 60)} dk`);
const guard = (e) => { e.preventDefault(); e.returnValue = ""; };

export function play(root, a, { onFinish: finishCb, onExit: exitCb, practice = false, saveKey = null, extra = null, watch = false, swap = null, hintSets = null }) {
  const answers = new Array(a.items.length).fill(null);
  let ord = a.items.map((_, i) => i), pos = 0, idx = 0;   // ord: soruların sırası (sekmeden çıkınca soru sona alınabilir)
  let checked = false, running = false;
  // 👀 sayfadan çıkma kaydı ve 💡 ipuçları (yalnız öğretmen ve öğrencinin kendisi görür)
  let fx = { n: 0, sec: 0, q: {}, late: {}, out: 0 }, hints = {};
  const exam = a.mode === "exam", dn = !!a.series;   // dn: Deneme Akademisi (cevap gösterilmez)
  let deadline = a.timeLimit ? Date.now() + a.timeLimit * 1000 : 0, T = null, ended = false;
  const save = () => { if (!saveKey || ended) return; try { localStorage.setItem(RUN + saveKey, JSON.stringify({ at: Date.now(), idx: pos, ord, fx, hints, answers, n: a.items.length, deadline, extra, title: a.title, aid: a.id })); } catch {} };
  addEventListener("beforeunload", guard);
  const stop = () => { ended = true; unwatch(); clearInterval(T); removeEventListener("beforeunload", guard); if (saveKey) clearRun(saveKey); };
  const onFinish = (ans) => { if (ended) return; stop(); finishCb(ans, meta()); };
  const onExit = () => { stop(); exitCb?.(); };
  const fmtT = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
  if (deadline) T = setInterval(() => {
    const left = deadline - Date.now(), el = root.querySelector(".ptimer");
    if (el) { el.textContent = "⏱ " + fmtT(left); el.classList.toggle("warn", left < 60000); }
    if (left <= 0) { alert("⏰ Süre bitti! Cevapların kaydediliyor."); onFinish(answers); }
  }, 500);
  const meta = () => ({ focus: watch ? { n: fx.n, sec: Math.round(fx.sec), q: Object.entries(fx.q).map(([i, n]) => ({ i: Number(i), n })) } : null, hints: Object.entries(hints).map(([i, h]) => ({ i: Number(i), n: h.w.length + h.x.length, w: h.w })) });

  // ---- 👀 Sayfadan çıkma: başka sekme/uygulama (telefon ve bilgisayar), yan pencere (bilgisayar)
  let hid = 0, blurAt = 0;
  const live = () => running && !ended && !checked && a.items[idx] && a.items[idx].type !== "note";
  const onVis = () => {
    if (document.visibilityState === "hidden") { blurAt = 0; hid = live() ? Date.now() : 0; if (hid) { fx.out = hid; save(); } return; }
    const s = hid ? (Date.now() - hid) / 1000 : 0; hid = 0; blurAt = 0; if (fx.out) { fx.out = 0; save(); } if (s >= 2) back(s);
  };
  const fine = typeof matchMedia !== "undefined" && matchMedia("(pointer:fine)").matches;
  const onBlur = () => { blurAt = fine && live() && document.visibilityState !== "hidden" ? Date.now() : 0; };
  const onFocus = () => { const s = blurAt ? (Date.now() - blurAt) / 1000 : 0; blurAt = 0; if (s >= 4) back(s); };
  const noCopy = (e) => { if (!e.target.closest?.("input,textarea")) e.preventDefault(); };
  const EV = ["copy", "cut", "contextmenu", "dragstart", "selectstart"];
  function unwatch() { document.removeEventListener("visibilitychange", onVis); removeEventListener("blur", onBlur); removeEventListener("focus", onFocus); EV.forEach((e) => root.removeEventListener(e, noCopy)); document.querySelector(".away")?.remove(); }
  if (watch) { document.addEventListener("visibilitychange", onVis); addEventListener("blur", onBlur); addEventListener("focus", onFocus); EV.forEach((e) => root.addEventListener(e, noCopy)); }
  // soruyu değiştir: havuzda benzeri varsa yenisi, yoksa bu soru sona, o da olmazsa baştan (şıklar karışır)
  function renew() {
    if (a.items[idx].type === "write") return "";           // yazılan metin silinmesin
    answers[idx] = null; const nw = swap?.(idx);
    if (nw) { a.items[idx] = nw; delete hints[idx]; return "Bu yüzden soru <b>benzeriyle değişti</b>."; }
    if (!fx.late[idx] && pos < ord.length - 1) { fx.late[idx] = 1; ord.push(ord.splice(pos, 1)[0]); idx = ord[pos]; return "Bu yüzden o soru <b>sona alındı</b>, şimdi başka bir soru geliyor."; }
    return "Bu yüzden soruya <b>baştan</b> başlıyorsun, şıkların yeri de değişti.";
  }
  function back(s) {
    if (!live()) return;
    fx.n++; fx.sec += Math.min(s, 3600); const k = swap?.id ? swap.id(idx) : idx; fx.q[k] = (fx.q[k] || 0) + 1;
    const how = renew(); if (how) render(); else save();
    document.querySelector(".away")?.remove(); const canHint = !!root.querySelector("[data-hint]");
    document.body.insertAdjacentHTML("beforeend", `<div class="away" role="alertdialog" aria-modal="true"><div class="away-c"><div class="away-e">👀</div><h3>Sayfadan ayrıldın</h3><p><b>${fmtAway(Math.max(1, Math.round(s)))}</b> başka yerdeydin. <b>Öğretmenin bunu görüyor.</b></p>${how ? `<p>${how}</p>` : ""}${canHint ? `<p class="small">Takıldıysan çeviriye gitme: <b>💡 İpucu</b> düğmesine dokun.</p>` : ""}<button class="btn gold lg">Tamam, devam →</button></div></div>`);
    const w = document.querySelector(".away"), b = w.querySelector("button"); b.onclick = () => w.remove(); b.focus();
  }

  // ---- 💡 İpucu
  const hintable = (it) => hintSets && !exam && !["note", "write"].includes(it.type);
  const hintX = (it) => (["mcq", "listen", "fill"].includes(it.type) && it.options.length > 2 ? it.options.map((_, i) => i).filter((i) => i !== it.answer) : []);
  function drawHint(open) {
    const it = a.items[idx], card = root.querySelector(".qcard"); root.querySelector(".hintbar")?.remove(); if (!hintable(it)) return;
    const words = hintWords(it, hintSets), xs = hintX(it); if (!words.length && !xs.length) return;
    const h = hints[idx] || { w: [], x: [] }, used = h.w.length + h.x.length, left = HINT_MAX - used, D = Object.fromEntries(words);
    card.insertAdjacentHTML("beforeend", `<div class="hintbar">${open ? "" : `<button type="button" class="btn ghost sm" data-hint>💡 İpucu${used ? ` (${used}/${HINT_MAX})` : ""}</button>`}
      ${h.w.length ? `<div class="hint-got">${h.w.map((w) => `<span><b>${esc(w)}</b> = ${esc(D[w] || "")}</span>`).join("")}</div>` : ""}
      ${open ? `<div class="hint-box"><b>💡 Neye takıldın?</b><p class="small">${left > 0 ? `Her ipucu bu sorunun puanından <b>%${HINT_CUT * 100}</b> düşürür. ${left} hakkın var.` : "Bu soruda ipucu hakkın bitti."}</p>
        ${left > 0 ? `<div class="hint-w">${words.filter(([w]) => !h.w.includes(w)).map(([w]) => `<button type="button" data-hw="${esc(w)}">${esc(w)}</button>`).join("")}${xs.length && !h.x.length ? `<button type="button" class="hx" data-hx>❌ Yanlış bir şıkkı sil</button>` : ""}</div>` : ""}
        <button type="button" class="btn ghost sm" data-hc>Kapat</button></div>` : ""}</div>`);
    h.x.forEach((v) => { const b = card.querySelector(`.opt[data-v="${v}"]`); if (b) { b.disabled = true; b.classList.add("gone"); if (answers[idx] === v) { answers[idx] = null; b.classList.remove("sel"); enable(false); } } });
    const add = (k, v) => { if (checked) return; const o = (hints[idx] = hints[idx] || { w: [], x: [] }); if (o.w.length + o.x.length >= HINT_MAX) return; o[k].push(v); save(); drawHint(false); };
    const q = (s) => card.querySelector(s);
    if (q("[data-hint]")) q("[data-hint]").onclick = () => { if (!checked) drawHint(true); };
    if (q("[data-hc]")) q("[data-hc]").onclick = () => drawHint(false);
    card.querySelectorAll("[data-hw]").forEach((b) => b.onclick = () => add("w", b.dataset.hw));
    if (q("[data-hx]")) q("[data-hx]").onclick = () => { const sel = xs.filter((i) => i !== answers[idx]); add("x", (sel.length ? sel : xs)[Math.floor(Math.random() * (sel.length || xs.length))]); };
  }
  const L = (k) => dn ? `<b class="optl">${"ABCD"[k]})</b> ` : "";

  function frame(inner, canCheck) {
    const pct = Math.round((pos / a.items.length) * 100);
    root.innerHTML = `
      <div class="player${watch ? " guarded notranslate" : ""}"${watch ? ' translate="no"' : ""}>
        <div class="player-top">
          <button class="btn ghost sm" data-exit>✕ Çık</button>
          <div class="pbar"><span style="width:${pct}%"></span></div>
          <div class="pcount">${pos + 1}/${a.items.length}</div>${deadline ? `<div class="ptimer">⏱ ${fmtT(deadline - Date.now())}</div>` : ""}
        </div>
        <div class="qcard">${inner}</div>
        <div class="player-foot">
          <div class="fb" aria-live="polite"></div>
          <button class="btn gold lg" data-next ${canCheck || exam ? "" : "disabled"}>${exam ? "Boş bırak →" : "Kontrol et"}</button>
        </div>${watch ? `<p class="watch">👀 Soru açıkken başka sekmeye ya da uygulamaya geçersen öğretmenin görür ve soru değişir.</p>` : ""}
      </div>`;
    root.querySelector("[data-exit]").onclick = () => { const ok = confirm("Ödevden çıkmak istiyor musun? Cevapların kaydedilmez."); blurAt = 0; if (ok) onExit(); };
    root.querySelector("[data-next]").onclick = next;
    checked = false;
  }
  const enable = (on = true) => {
    const b = root.querySelector("[data-next]"); if (!b) return;
    if (exam) { b.disabled = false; b.textContent = on ? (pos === ord.length - 1 ? "Bitir ✓" : "Sonraki →") : "Boş bırak →"; return; }
    b.disabled = !on;
  };

  function next() {
    const it = a.items[idx];
    const btn = root.querySelector("[data-next]");
    if (it.type === "note") { answers[idx] = "read"; return adv(); }
    if (exam && it.type !== "note") { return adv(); }
    if (!checked) {
      checked = true; root.querySelector(".hint-box")?.remove(); root.querySelector("[data-hint]")?.remove();
      root.querySelector(".qcard").classList.add("locked");
      const fb = root.querySelector(".fb");
      if (it.type === "write") {
        fb.innerHTML = `<span class="fb-ok">✍️ Cevabın kaydedildi ve puanlandı. Öğretmenin puanı değiştirebilir.</span>`;
      } else {
        const s = scoreItem(it, answers[idx]);
        if (dn) fb.innerHTML = s === 1 ? `<span class="fb-ok">✅ Doğru! ${it.why ? `<span class="why">💡 ${esc(it.why)}</span>` : ""}</span>` : `<span class="fb-no">❌ Yanlış. ${it.why ? `<span class="why">💡 İpucu: ${esc(it.why)}</span>` : "Taktiği hatırla!"}</span>`;
        else if (s === 1) fb.innerHTML = `<span class="fb-ok">${pick(["Great job!", "Excellent!", "Well done!", "Super!", "Perfect!"])} 🎉</span>`;
        else fb.innerHTML = `<span class="fb-no">${s > 0 ? "Neredeyse!" : "Oops!"} Doğru cevap: <b>${esc(correctText(it))}</b></span>`;
        markCorrect(it);
      }
      btn.textContent = pos === ord.length - 1 ? "Bitir ✓" : "Devam →";
      btn.disabled = false;
      return;
    }
    adv();
  }
  function adv() { pos++; if (pos >= ord.length) return onFinish(answers); idx = ord[pos]; render(); }
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function markCorrect(it) {
    const card = root.querySelector(".qcard");
    if (["mcq", "listen", "fill", "tf"].includes(it.type)) {
      card.querySelectorAll("[data-v]").forEach((b) => {
        const v = it.type === "tf" ? b.dataset.v === "true" : Number(b.dataset.v);
        if (dn) { if (b.classList.contains("sel")) b.classList.add(v === it.answer ? "right" : "wrong"); return; }
        if (v === it.answer) b.classList.add("right");
        else if (b.classList.contains("sel")) b.classList.add("wrong");
      });
    }
    if (it.type === "match") {
      card.querySelectorAll(".mleft").forEach((b) => b.classList.add(answers[idx][Number(b.dataset.i)] === Number(b.dataset.i) ? "right" : "wrong"));
    }
    if (it.type === "order") card.querySelector(".order-ans").classList.add(scoreItem(it, answers[idx]) ? "right" : "wrong");
    if (it.type === "type") { const i = card.querySelector(".type-in"); i.readOnly = true; i.classList.add(scoreItem(it, answers[idx]) ? "right" : "wrong"); }
  }

  function render() { running = true; draw1(); drawHint(false); }
  function draw1() {
    save();
    const it = a.items[idx];
    const table = it.table ? `<div class="qtable-w"><table class="qtable">${it.table.map((r) => (Array.isArray(r) ? r : String(r).split("|").map((x) => x.trim()))).map((r, k) => `<tr>${r.map((c) => k ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join("")}</tr>`).join("")}</table></div>` : "";
    const passage = (it.passage ? `<div class="passage${dn ? " dn" : ""}">${dn ? "" : "📖 "}${esc(it.passage).replace(/___/g, '<span class="blank">______</span>')}</div>` : "") + table;
    const head = (txt) => `${passage}<div class="qprompt">${it.emoji ? `<div class="qemoji">${it.emoji}</div>` : ""}<p>${esc(txt).replace(/\*\*(.+?)\*\*/g, "<b><u>$1</u></b>")}</p></div>`;
    if (it.type === "mcq" || it.type === "listen" || it.type === "fill") {
      const order = shuffle(it.options.map((_, i) => i));
      let top = head(it.prompt || "");
      if (it.type === "listen") top = `<div class="qprompt"><button class="listen-btn" data-say>🔊</button><p>${esc(it.prompt || "Listen and choose.")}</p><button class="btn ghost sm" data-slow>🐢 Yavaş dinle</button></div>`;
      if (it.type === "fill") top = `<div class="qprompt"><p class="small">${esc(it.prompt || "Choose the correct word.")}</p><p class="fill-text">${esc(it.text).replace("___", '<span class="blank">____</span>')}</p></div>`;
      if (dn && it.type === "mcq") top = top.replace('<div class="qprompt">', '<div class="qprompt stem">');
      frame(`${top}<div class="opts${dn ? " dn" : ""}${dn && !exam ? " wait" : ""}">${order.map((i, k) => `<button class="opt" data-v="${i}">${L(k)}${esc(it.options[i])}</button>`).join("")}</div>`, false);
      const card = root.querySelector(".qcard");
      if (dn && !exam) { const o = card.querySelector(".opts"); o.insertAdjacentHTML("beforebegin", `<p class="stem-wait">👀 Önce soru kökünü oku: ne isteniyor?</p>`); setTimeout(() => { o.classList.remove("wait"); card.querySelector(".stem-wait")?.remove(); }, 2200); }
      card.querySelectorAll(".opt").forEach((b) => b.onclick = () => {
        if (checked) return;
        card.querySelectorAll(".opt").forEach((x) => x.classList.remove("sel"));
        b.classList.add("sel"); answers[idx] = Number(b.dataset.v); enable();
        if (it.type === "fill") card.querySelector(".blank").textContent = it.options[answers[idx]];
      });
      if (it.type === "listen") {
        const noSound = () => {
          if (card.querySelector(".nosound")) return;
          card.querySelector(".qprompt").insertAdjacentHTML("afterend", `<div class="nosound">🔇 Bu cihazda ses çalınamadı. Cümleyi oku ve cevapla:<br><b>“${esc(it.audio)}”</b><br><span class="small">İpucu: sesi açık mı? iPhone'da yan taraftaki sessiz düğmesini kapatın.</span></div>`);
        };
        card.querySelector("[data-say]").onclick = () => speak(it.audio, { onFail: noSound });
        card.querySelector("[data-slow]").onclick = () => speak(it.audio, { rate: 0.6, onFail: noSound });
        setTimeout(() => speak(it.audio), 400);   // otomatik çalma: telefonlar engelleyebilir, o yüzden burada uyarı yok
      }
    } else if (it.type === "tf") {
      frame(`${head(it.prompt)}<div class="opts two"><button class="opt tf" data-v="true">👍 True</button><button class="opt tf" data-v="false">👎 False</button></div>`, false);
      const card = root.querySelector(".qcard");
      card.querySelectorAll(".opt").forEach((b) => b.onclick = () => {
        if (checked) return;
        card.querySelectorAll(".opt").forEach((x) => x.classList.remove("sel"));
        b.classList.add("sel"); answers[idx] = b.dataset.v === "true"; enable();
      });
    } else if (it.type === "match") {
      const rights = shuffle(it.pairs.map((_, i) => i));
      answers[idx] = new Array(it.pairs.length).fill(null);
      frame(`${head(it.prompt || "Match.")}<div class="match">
        <div class="mcol">${it.pairs.map((p, i) => `<button class="mleft" data-i="${i}">${esc(p.l)}</button>`).join("")}</div>
        <div class="mcol">${rights.map((j) => `<button class="mright" data-j="${j}">${esc(it.pairs[j].r)}</button>`).join("")}</div>
      </div><p class="hint">Önce soldan bir kelimeye, sonra sağdan eşine dokun.</p>`, false);
      const card = root.querySelector(".qcard");
      const colors = ["c1", "c2", "c3", "c4", "c5", "c6"];
      let selL = null;
      const paint = () => {
        card.querySelectorAll(".mleft,.mright").forEach((b) => b.className = b.className.replace(/\bc\d\b/g, "").replace(/\bsel\b/g, "").trim());
        answers[idx].forEach((j, i) => {
          if (j == null) return;
          card.querySelector(`.mleft[data-i="${i}"]`).classList.add(colors[i % 6]);
          card.querySelector(`.mright[data-j="${j}"]`).classList.add(colors[i % 6]);
        });
        if (selL != null) card.querySelector(`.mleft[data-i="${selL}"]`).classList.add("sel");
        enable(answers[idx].every((x) => x != null));
      };
      card.querySelectorAll(".mleft").forEach((b) => b.onclick = () => { if (checked) return; selL = Number(b.dataset.i); answers[idx][selL] = null; paint(); });
      card.querySelectorAll(".mright").forEach((b) => b.onclick = () => {
        if (checked || selL == null) return;
        const j = Number(b.dataset.j);
        answers[idx] = answers[idx].map((x) => (x === j ? null : x));
        answers[idx][selL] = j; selL = null; paint();
      });
    } else if (it.type === "order") {
      const pool = shuffle(it.words.map((w, i) => ({ w, i })));
      answers[idx] = [];
      frame(`${head(it.prompt || "Put the words in order.")}<div class="order-ans" aria-label="Cümlen"></div><div class="order-pool"></div><p class="hint">Kelimelere sırayla dokun. Geri almak için üstteki kelimeye dokun.</p>`, false);
      const card = root.querySelector(".qcard");
      const used = new Set();
      const draw = () => {
        card.querySelector(".order-ans").innerHTML = answers[idx].length ? answers[idx].map((w, k) => `<button class="chip on" data-k="${k}">${esc(w)}</button>`).join("") : `<span class="ph">Cümlen burada oluşacak…</span>`;
        card.querySelector(".order-pool").innerHTML = pool.map((p) => `<button class="chip" data-i="${p.i}" ${used.has(p.i) ? "disabled" : ""}>${esc(p.w)}</button>`).join("");
        card.querySelectorAll(".order-pool .chip").forEach((b) => b.onclick = () => { if (checked) return; const i = Number(b.dataset.i); used.add(i); answers[idx].push(it.words[i]); answers[idx]._ids = [...(answers[idx]._ids || []), i]; draw(); });
        card.querySelectorAll(".order-ans .chip").forEach((b) => b.onclick = () => { if (checked) return; const k = Number(b.dataset.k); const ids = answers[idx]._ids; used.delete(ids[k]); ids.splice(k, 1); answers[idx].splice(k, 1); answers[idx]._ids = ids; draw(); });
        enable(answers[idx].length === it.words.length);
      };
      draw();
    } else if (it.type === "type") {
      frame(`${head(it.prompt)}${it.text ? `<p class="fill-text center">${esc(it.text).replace("___", '<span class="blank">______</span>')}</p>` : ""}<input type="text" class="type-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Cevabını yaz…">`, false);
      const inp = root.querySelector(".type-in");
      inp.oninput = () => { answers[idx] = inp.value; enable(inp.value.trim().length > 0); };
      inp.onkeydown = (e) => { if (e.key === "Enter" && inp.value.trim()) root.querySelector("[data-next]").click(); };
      setTimeout(() => inp.focus(), 50);
    } else if (it.type === "note") {
      const md = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
      const wait = it.minSec ?? 8, ch = it.check;
      frame(`<div class="note-card"><div class="note-tag">📒 Önce oku, sonra devam et!</div><h3>${esc(it.title || "Grammar note")}</h3>
        ${(it.body || []).map((l) => `<p>${md(l)}</p>`).join("")}
        ${it.examples?.length ? `<div class="note-ex">${it.examples.map((e) => `<div>✅ ${md(e)}</div>`).join("")}</div>` : ""}
        ${it.tip ? `<div class="note-tip">💡 ${md(it.tip)}</div>` : ""}
        ${ch ? `<div class="note-check" style="display:none"><p><b>🧐 Anladın mı?</b> ${md(ch.q)}</p><div class="opts">${ch.options.map((o, i) => `<button class="opt" data-c="${i}">${md(o)}</button>`).join("")}</div><div class="note-msg"></div></div>` : ""}</div>`, false);
      const btn = root.querySelector("[data-next]"), card = root.querySelector(".qcard");
      let left = wait; btn.textContent = `⏳ Notu oku… ${left}`;
      const tm = setInterval(() => {
        left--;
        if (left > 0) { btn.textContent = `⏳ Notu oku… ${left}`; return; }
        clearInterval(tm);
        if (ch) { btn.textContent = "Soruyu cevapla 👆"; card.querySelector(".note-check").style.display = "block"; card.querySelector(".note-check").scrollIntoView({ behavior: "smooth", block: "center" }); }
        else { btn.textContent = "Okudum, devam →"; btn.disabled = false; }
      }, 1000);
      if (ch) card.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => {
        if (!btn.disabled) return;
        const ok = Number(b.dataset.c) === ch.answer, msg = card.querySelector(".note-msg");
        if (ok) { b.classList.add("right"); msg.innerHTML = `<span class="fb-ok">Harika, anlamışsın! 🎉</span>`; btn.textContent = pos === ord.length - 1 ? "Bitir ✓" : "Devam →"; btn.disabled = false; }
        else {
          b.classList.add("wrong"); card.querySelectorAll("[data-c]").forEach((x) => x.disabled = true);
          let w = 4; msg.innerHTML = `<span class="fb-no">Notu bir daha oku 👀 (${w})</span>`;
          const t2 = setInterval(() => { w--; if (w > 0) { msg.innerHTML = `<span class="fb-no">Notu bir daha oku 👀 (${w})</span>`; return; } clearInterval(t2); msg.innerHTML = "Tekrar dene!"; card.querySelectorAll("[data-c]").forEach((x) => { x.disabled = false; x.classList.remove("wrong"); }); }, 1000);
          card.querySelector(".note-card").scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    } else if (it.type === "write") {
      frame(`${head(it.prompt)}<textarea class="write" rows="6" placeholder="Write here… (İngilizce yaz)"></textarea><div class="wc">0 kelime</div>`, false);
      const ta = root.querySelector("textarea");
      ta.oninput = () => {
        const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
        root.querySelector(".wc").textContent = `${n} kelime${it.minWords ? ` (en az ${it.minWords})` : ""}`;
        answers[idx] = ta.value; enable(n >= (it.minWords || 1));
      };
    }
  }
  const saved = saveKey ? loadRun(saveKey) : null;
  if (saved && saved.n === a.items.length && saved.idx > 0 && saved.idx < a.items.length) {
    root.innerHTML = `<div class="card result"><div class="big">📌</div><h2>Yarım kalan ödevin var!</h2><p><b>${esc(a.title)}</b><br>${saved.idx}/${a.items.length} soruya kadar gelmiştin.</p>
      <div class="row" style="justify-content:center;gap:8px;margin-top:12px"><button class="btn ghost" id="rsNew">Baştan başla</button><button class="btn gold" id="rsGo">Kaldığım yerden devam →</button></div></div>`;
    if (saved.fx && watch) fx = { ...fx, ...saved.fx, out: 0, late: {} };
    root.querySelector("#rsNew").onclick = () => { clearRun(saveKey); if (a.timeLimit) deadline = Date.now() + a.timeLimit * 1000; render(); };
    root.querySelector("#rsGo").onclick = () => {
      saved.answers.forEach((v, i) => (answers[i] = v)); pos = saved.idx;
      if (Array.isArray(saved.ord) && saved.ord.length === ord.length) ord = saved.ord; idx = ord[pos]; hints = saved.hints || {}; fx.late = saved.fx?.late || {};
      if (watch && saved.fx?.out && a.items[idx].type !== "note") renew();   // soru açıkken sayfayı kapatıp dönmüş: soru yine değişsin
      if (saved.deadline) { deadline = saved.deadline; if (deadline <= Date.now()) return onFinish(answers); }
      render();
    };
  } else { if (saved) clearRun(saveKey); render(); }
}
