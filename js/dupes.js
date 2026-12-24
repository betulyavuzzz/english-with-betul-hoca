// Aynı seri + adımın birden fazla kopyası (eski, yarım kalan JSON yüklemeleri) → tek adım.
// Kopyalardaki öğrenci ilerlemesi birleştirilir; hiçbir şey silinmez.
// mergedFrom: bu kaydın içine zaten katılmış kopya id'leri (iki kez sayılmasın diye).
// Kopyalarda kazanılan XP ve altın kaybolmasın: birleşen kayda "taşınan" fark eklenir
const fx = (s) => 10 + Math.round((s.best ?? s.percent ?? 0) / 5) + Math.min(s.passes || 0, 2) * 15 + Math.min(s.dbl || 0, 2) * 15 - Math.min(s.late || 0, 2) * 8;
const fg = (s) => Math.min(s.passes || 0, 2) * 5 + Math.min(s.dbl || 0, 2) * 5 - Math.min(s.late || 0, 2) * 3;
export function mergeSeriesDupes(assignments, subsList) {
  const groups = {};
  // Aynı başlıklı akademi adımları (seri adı ya da adım numarası farklı kaydedilmiş olsa bile) tek adımdır
  const norm = (t) => String(t || "").toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]+/gu, "");
  const keyOf = (a) => a.title ? `t:${a.grade}|${a.bonus ? "b" : ""}|${norm(a.title)}` : `s:${a.series}#${a.step}`;
  assignments.forEach((a) => { if (a.series && (a.title || a.step != null)) { const k = keyOf(a); (groups[k] = groups[k] || []).push(a); } });
  const drop = new Map();
  const cnt = (a) => subsList.filter((s) => s.assignmentId === a.id).length;
  for (const g of Object.values(groups)) if (g.length > 1) {
    const canon = g.slice().sort((x, y) => cnt(y) - cnt(x) || (y.items?.length || 0) - (x.items?.length || 0) || (y.createdAt || 0) - (x.createdAt || 0))[0];
    g.forEach((a) => { if (a !== canon) drop.set(a.id, canon.id); });
  }
  if (!drop.size) return { assignments, subs: subsList };
  const bucket = {};
  subsList.forEach((s) => { const aid = drop.get(s.assignmentId) || s.assignmentId; (bucket[aid + "\u0000" + s.uid] = bucket[aid + "\u0000" + s.uid] || []).push(s); });
  const out = [];
  for (const [key, docs] of Object.entries(bucket)) {
    const canonId = key.split("\u0000")[0];
    const base = docs.find((d) => d.assignmentId === canonId) || docs[0];
    const m = { ...base, assignmentId: canonId }, absorbed = new Set(base.mergedFrom || []);
    if (base.assignmentId !== canonId) absorbed.add(base.assignmentId);
    for (const d of docs) {
      if (d === base || absorbed.has(d.assignmentId)) continue;
      absorbed.add(d.assignmentId);
      m.passes = (m.passes || 0) + (d.passes || 0); m.attempts = (m.attempts || 0) + (d.attempts || 0); m.dbl = (m.dbl || 0) + (d.dbl || 0);
      m.best = Math.max(m.best ?? m.percent ?? 0, d.best ?? d.percent ?? 0);
      if ((d.submittedAt || 0) > (m.submittedAt || 0)) { m.percent = d.percent; m.submittedAt = d.submittedAt; }
    }
    if (absorbed.size) m.mergedFrom = [...absorbed];
    if (docs.length > 1) {
      m.xpCarry = Math.max(0, docs.reduce((t, d) => t + fx(d), 0) - fx(m));
      m.goldCarry = Math.max(0, docs.reduce((t, d) => t + fg(d), 0) - fg(m));
    }
    out.push(m);
  }
  return { assignments: assignments.filter((a) => !drop.has(a.id)), subs: out };
}
