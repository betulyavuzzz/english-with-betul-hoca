// Evcil hayvan çizimi (SVG): tür + aşama + ruh hali
// mood: "happy" | "hungry" | "sad"   stage: 0 yumurta … 5 efsane
export const PET_TYPES = {
  "🐱": { n: "Kedi", body: "#f6a04d", belly: "#ffe3c2", ear: "#f6a04d", inner: "#ffb3a7", kind: "cat" },
  "🐶": { n: "Köpek", body: "#d9a066", belly: "#fff0dc", ear: "#8b5a2b", inner: "#8b5a2b", kind: "dog" },
  "🐰": { n: "Tavşan", body: "#f4f1f6", belly: "#ffffff", ear: "#f4f1f6", inner: "#ffc0d0", kind: "bunny" },
  "🦊": { n: "Tilki", body: "#f08a3c", belly: "#fff6ec", ear: "#f08a3c", inner: "#5a2e14", kind: "fox" },
  "🐼": { n: "Panda", body: "#fbfbfb", belly: "#ffffff", ear: "#2a2a35", inner: "#2a2a35", kind: "panda" },
  "🐲": { n: "Ejderha", body: "#5cc46b", belly: "#dff7b0", ear: "#5cc46b", inner: "#3e9a4c", kind: "dragon" },
  "🦄": { n: "Unicorn", body: "#fff7fb", belly: "#ffffff", ear: "#fff7fb", inner: "#ffc6e6", kind: "unicorn" },
  "🐧": { n: "Penguen", body: "#2f3d5c", belly: "#ffffff", ear: "#2f3d5c", inner: "#2f3d5c", kind: "penguin" },
  "🐢": { n: "Kaplumbağa", body: "#9fd77f", belly: "#e8f7c8", ear: "#9fd77f", inner: "#9fd77f", kind: "turtle" },
  "🦖": { n: "Dinozor", body: "#7cc6a4", belly: "#e3f8ec", ear: "#7cc6a4", inner: "#7cc6a4", kind: "dino" },
  "🐨": { n: "Koala", body: "#aab4c3", belly: "#e7ebf1", ear: "#aab4c3", inner: "#f5c6d6", kind: "koala" },
  "🐯": { n: "Kaplan", body: "#f7a531", belly: "#fff4df", ear: "#f7a531", inner: "#ffd0a0", kind: "tiger" },
  "🐻": { n: "Ayı", body: "#a8744f", belly: "#e8c9a6", ear: "#a8744f", inner: "#e8c9a6", kind: "bear" },
  "🐻‍❄️": { n: "Kutup ayısı", body: "#f3f6fa", belly: "#ffffff", ear: "#f3f6fa", inner: "#dbe4ee", kind: "bear" },
  "🐷": { n: "Domuz", body: "#ffb6c8", belly: "#ffe1ea", ear: "#f78fab", inner: "#f78fab", kind: "pig" },
  "🐸": { n: "Kurbağa", body: "#7ed957", belly: "#dcf7b8", ear: "#7ed957", inner: "#7ed957", kind: "frog" },
  "🐵": { n: "Maymun", body: "#9c6b45", belly: "#f3d2a8", ear: "#9c6b45", inner: "#f3d2a8", kind: "monkey" },
  "🦁": { n: "Aslan", body: "#f7c548", belly: "#fff1c9", ear: "#f7c548", inner: "#e0952b", kind: "lion" },
  "🐮": { n: "İnek", body: "#fbfbfb", belly: "#ffffff", ear: "#fbfbfb", inner: "#ffc2cf", kind: "cow" },
  "🐹": { n: "Hamster", body: "#f6c68b", belly: "#fff5e6", ear: "#f6c68b", inner: "#ffc2cf", kind: "hamster" },
  "🐭": { n: "Fare", body: "#b9bfcb", belly: "#eceff4", ear: "#b9bfcb", inner: "#ffc2cf", kind: "mouse" },
  "🦉": { n: "Baykuş", body: "#9a6f4e", belly: "#e9d2b4", ear: "#7a5238", inner: "#7a5238", kind: "owl" },
  "🐥": { n: "Civciv", body: "#ffd93d", belly: "#fff3a8", ear: "#ffd93d", inner: "#ffd93d", kind: "chick", feet: "#f59e2b" },
  "🐙": { n: "Ahtapot", body: "#b17ce8", belly: "#e3ccff", ear: "#b17ce8", inner: "#b17ce8", kind: "octopus", feet: "none", arms: "none" },
  "🐳": { n: "Balina", body: "#5aa9e6", belly: "#d6ecff", ear: "#5aa9e6", inner: "#5aa9e6", kind: "whale", feet: "none" },
  "🐝": { n: "Arı", body: "#ffcf33", belly: "#fff0a8", ear: "#ffcf33", inner: "#ffcf33", kind: "bee" },
  "🐞": { n: "Uğur böceği", body: "#e63946", belly: "#ffd6da", ear: "#e63946", inner: "#e63946", kind: "ladybug" },
  "🦋": { n: "Kelebek", body: "#8e7cc3", belly: "#d9d0f5", ear: "#8e7cc3", inner: "#8e7cc3", kind: "butterfly" },
  "🐺": { n: "Kurt", body: "#9aa3b2", belly: "#eef1f5", ear: "#9aa3b2", inner: "#4a5060", kind: "wolf" },
  "🦝": { n: "Rakun", body: "#a4a9b3", belly: "#eceef2", ear: "#a4a9b3", inner: "#3b3f4a", kind: "raccoon" },
  "🦔": { n: "Kirpi", body: "#c89a74", belly: "#f6e3cf", ear: "#c89a74", inner: "#f6e3cf", kind: "hedgehog" },
  "🐿️": { n: "Sincap", body: "#d0743c", belly: "#fbe3cc", ear: "#d0743c", inner: "#fbe3cc", kind: "squirrel" },
  "🦌": { n: "Geyik", body: "#b57a4a", belly: "#f3dcc2", ear: "#b57a4a", inner: "#f3dcc2", kind: "deer" },
  "🦒": { n: "Zürafa", body: "#f6c453", belly: "#fff0c2", ear: "#f6c453", inner: "#e0a030", kind: "giraffe" },
  "🐘": { n: "Fil", body: "#a7b3c4", belly: "#dde3ec", ear: "#98a5b8", inner: "#f2c6d3", kind: "elephant" },
  "🦦": { n: "Su samuru", body: "#8d6346", belly: "#e8cfb4", ear: "#8d6346", inner: "#e8cfb4", kind: "otter" },
  "🐑": { n: "Kuzu", body: "#f4e6d2", belly: "#fffaf0", ear: "#5b4a3e", inner: "#5b4a3e", kind: "sheep" },
  "🦜": { n: "Papağan", body: "#3cc46a", belly: "#bff0cf", ear: "#3cc46a", inner: "#3cc46a", kind: "parrot" }
};
const INK = "#2a2438";

function backParts(t) {
  const { kind, ear, inner } = t;
  switch (kind) {
    case "cat": case "tiger": return `<path d="M52 72 L62 22 L92 52 Z" fill="${ear}"/><path d="M148 72 L138 22 L108 52 Z" fill="${ear}"/><path d="M60 62 L65 34 L83 52 Z" fill="${inner}"/><path d="M140 62 L135 34 L117 52 Z" fill="${inner}"/>`;
    case "fox": return `<path d="M48 76 L56 14 L94 50 Z" fill="${ear}"/><path d="M152 76 L144 14 L106 50 Z" fill="${ear}"/><path d="M58 64 L61 30 L82 50 Z" fill="${inner}"/><path d="M142 64 L139 30 L118 50 Z" fill="${inner}"/>`;
    case "bunny": return `<ellipse cx="78" cy="30" rx="15" ry="40" fill="${ear}" transform="rotate(-10 78 30)"/><ellipse cx="122" cy="30" rx="15" ry="40" fill="${ear}" transform="rotate(10 122 30)"/><ellipse cx="78" cy="32" rx="7" ry="28" fill="${inner}" transform="rotate(-10 78 32)"/><ellipse cx="122" cy="32" rx="7" ry="28" fill="${inner}" transform="rotate(10 122 32)"/>`;
    case "panda": return `<circle cx="56" cy="50" r="20" fill="${ear}"/><circle cx="144" cy="50" r="20" fill="${ear}"/>`;
    case "koala": return `<circle cx="50" cy="62" r="28" fill="${ear}"/><circle cx="150" cy="62" r="28" fill="${ear}"/><circle cx="52" cy="64" r="16" fill="${inner}"/><circle cx="148" cy="64" r="16" fill="${inner}"/>`;
    case "dragon": return `<path d="M40 150 C10 120 18 96 30 92 C40 112 52 118 60 128 Z" fill="#8f6ad8"/><path d="M160 150 C190 120 182 96 170 92 C160 112 148 118 140 128 Z" fill="#8f6ad8"/><path d="M70 50 L66 18 L86 44 Z" fill="#ffd166"/><path d="M130 50 L134 18 L114 44 Z" fill="#ffd166"/>`;
    case "unicorn": return `<path d="M100 8 L88 50 L112 50 Z" fill="#ffd166"/><path d="M92 40 L108 34 M90 30 L106 24" stroke="#f0a500" stroke-width="3"/><path d="M60 64 L66 30 L88 52 Z" fill="${ear}"/><path d="M140 64 L134 30 L112 52 Z" fill="${ear}"/>`;
    case "turtle": return `<ellipse cx="100" cy="150" rx="70" ry="46" fill="#6b9a3a"/><path d="M60 140 L80 122 L120 122 L140 140 L120 160 L80 160 Z" fill="#82b44a" stroke="#56802b" stroke-width="3"/>`;
    case "dino": return `<path d="M56 70 L44 56 L62 58 L58 40 L74 50 L78 32 L90 46 L98 28 L104 46" fill="#f59e2b"/>`;
    case "bear": case "hamster": case "otter": case "raccoon": return `<circle cx="58" cy="54" r="${kind === "hamster" || kind === "otter" ? 14 : 18}" fill="${ear}"/><circle cx="142" cy="54" r="${kind === "hamster" || kind === "otter" ? 14 : 18}" fill="${ear}"/><circle cx="58" cy="54" r="${kind === "hamster" || kind === "otter" ? 7 : 9}" fill="${inner}"/><circle cx="142" cy="54" r="${kind === "hamster" || kind === "otter" ? 7 : 9}" fill="${inner}"/>`;
    case "mouse": return `<circle cx="50" cy="52" r="30" fill="${ear}"/><circle cx="150" cy="52" r="30" fill="${ear}"/><circle cx="50" cy="52" r="18" fill="${inner}"/><circle cx="150" cy="52" r="18" fill="${inner}"/>`;
    case "pig": return `<path d="M54 70 L58 30 L90 52 Z" fill="${ear}"/><path d="M146 70 L142 30 L110 52 Z" fill="${ear}"/>`;
    case "frog": return `<circle cx="72" cy="56" r="24" fill="${t.body}"/><circle cx="128" cy="56" r="24" fill="${t.body}"/>`;
    case "monkey": return `<circle cx="40" cy="102" r="17" fill="${ear}"/><circle cx="160" cy="102" r="17" fill="${ear}"/><circle cx="40" cy="102" r="9" fill="${inner}"/><circle cx="160" cy="102" r="9" fill="${inner}"/>`;
    case "lion": return Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return `<circle cx="${100 + Math.cos(a) * 62}" cy="${102 + Math.sin(a) * 62}" r="22" fill="${i % 2 ? "#e0952b" : "#c9761f"}"/>`; }).join("") + `<circle cx="64" cy="56" r="12" fill="${ear}"/><circle cx="136" cy="56" r="12" fill="${ear}"/>`;
    case "cow": return `<path d="M64 52 Q50 26 64 18 Q62 36 76 48 Z" fill="#f5e6c8"/><path d="M136 52 Q150 26 136 18 Q138 36 124 48 Z" fill="#f5e6c8"/><ellipse cx="44" cy="78" rx="18" ry="10" fill="${ear}" stroke="#ddd" transform="rotate(-20 44 78)"/><ellipse cx="156" cy="78" rx="18" ry="10" fill="${ear}" stroke="#ddd" transform="rotate(20 156 78)"/>`;
    case "owl": return `<path d="M56 60 L58 26 L84 48 Z" fill="${ear}"/><path d="M144 60 L142 26 L116 48 Z" fill="${ear}"/>`;
    case "chick": return `<path d="M100 44 Q92 24 100 20 Q104 32 100 44 Z M100 44 Q108 26 116 26 Q110 38 100 44 Z" fill="#ffb703"/>`;
    case "whale": return `<path d="M100 42 Q96 22 86 14 M100 42 Q100 20 100 10 M100 42 Q104 22 114 14" stroke="#7fd3ff" stroke-width="5" fill="none" stroke-linecap="round"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></path>`;
    case "bee": return `<ellipse cx="54" cy="128" rx="26" ry="18" fill="#cfeeff" opacity=".9" transform="rotate(-25 54 128)"/><ellipse cx="146" cy="128" rx="26" ry="18" fill="#cfeeff" opacity=".9" transform="rotate(25 146 128)"/><path d="M84 48 Q76 22 66 18 M116 48 Q124 22 134 18" stroke="${INK}" stroke-width="4" fill="none"/><circle cx="66" cy="18" r="6" fill="${INK}"/><circle cx="134" cy="18" r="6" fill="${INK}"/>`;
    case "ladybug": return `<path d="M84 48 Q76 22 66 18 M116 48 Q124 22 134 18" stroke="${INK}" stroke-width="4" fill="none"/><circle cx="66" cy="18" r="6" fill="${INK}"/><circle cx="134" cy="18" r="6" fill="${INK}"/>`;
    case "butterfly": return `<path d="M100 150 C40 90 10 120 26 160 C36 186 80 180 100 160 Z" fill="#ff8fab"/><path d="M100 150 C160 90 190 120 174 160 C164 186 120 180 100 160 Z" fill="#7fd3ff"/><circle cx="44" cy="146" r="10" fill="#ffd166"/><circle cx="156" cy="146" r="10" fill="#ffd166"/><path d="M86 48 Q78 20 68 16 M114 48 Q122 20 132 16" stroke="${INK}" stroke-width="4" fill="none"/><circle cx="68" cy="16" r="6" fill="#ff5d8f"/><circle cx="132" cy="16" r="6" fill="#ff5d8f"/>`;
    case "wolf": return `<path d="M50 74 L56 16 L94 50 Z" fill="${ear}"/><path d="M150 74 L144 16 L106 50 Z" fill="${ear}"/><path d="M60 62 L62 32 L82 50 Z" fill="${inner}"/><path d="M140 62 L138 32 L118 50 Z" fill="${inner}"/>`;
    case "hedgehog": return Array.from({ length: 11 }, (_, i) => { const a = Math.PI + (i / 10) * Math.PI; const x = 100 + Math.cos(a) * 58, y = 100 + Math.sin(a) * 58, x2 = 100 + Math.cos(a) * 86, y2 = 100 + Math.sin(a) * 86; return `<path d="M${x - 10} ${y + 4} L${x2} ${y2} L${x + 10} ${y - 4} Z" fill="#7a5238"/>`; }).join("");
    case "squirrel": return `<path d="M60 62 L64 26 L86 50 Z" fill="${ear}"/><path d="M140 62 L136 26 L114 50 Z" fill="${ear}"/>`;
    case "deer": return `<path d="M76 50 L70 24 L58 14 M70 24 L80 12 M70 30 L60 28" stroke="#7a4b2a" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M124 50 L130 24 L142 14 M130 24 L120 12 M130 30 L140 28" stroke="#7a4b2a" stroke-width="6" stroke-linecap="round" fill="none"/><ellipse cx="44" cy="80" rx="18" ry="9" fill="${ear}" transform="rotate(-25 44 80)"/><ellipse cx="156" cy="80" rx="18" ry="9" fill="${ear}" transform="rotate(25 156 80)"/>`;
    case "giraffe": return `<path d="M80 50 L78 22" stroke="${t.body}" stroke-width="8" stroke-linecap="round"/><circle cx="78" cy="20" r="8" fill="#9b5f22"/><path d="M120 50 L122 22" stroke="${t.body}" stroke-width="8" stroke-linecap="round"/><circle cx="122" cy="20" r="8" fill="#9b5f22"/><ellipse cx="46" cy="78" rx="16" ry="8" fill="${ear}" transform="rotate(-25 46 78)"/><ellipse cx="154" cy="78" rx="16" ry="8" fill="${ear}" transform="rotate(25 154 78)"/>`;
    case "elephant": return `<ellipse cx="38" cy="100" rx="32" ry="42" fill="${ear}"/><ellipse cx="162" cy="100" rx="32" ry="42" fill="${ear}"/><ellipse cx="40" cy="100" rx="20" ry="28" fill="${inner}"/><ellipse cx="160" cy="100" rx="20" ry="28" fill="${inner}"/>`;
    case "sheep": return Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<circle cx="${100 + Math.cos(a) * 54}" cy="${96 + Math.sin(a) * 50}" r="20" fill="#ffffff" stroke="#e4d8c4" stroke-width="2"/>`; }).join("") + `<ellipse cx="38" cy="96" rx="18" ry="9" fill="${ear}" transform="rotate(-20 38 96)"/><ellipse cx="162" cy="96" rx="18" ry="9" fill="${ear}" transform="rotate(20 162 96)"/>`;
    case "parrot": return `<path d="M100 44 Q84 18 92 6 Q100 24 100 44 Z" fill="#e63946"/><path d="M100 44 Q108 14 122 10 Q112 28 100 44 Z" fill="#ffd166"/>`;
    default: return "";
  }
}
function frontParts(t) {
  const { kind, ear } = t;
  switch (kind) {
    case "dog": return `<ellipse cx="50" cy="92" rx="16" ry="32" fill="${ear}" transform="rotate(18 50 92)"/><ellipse cx="150" cy="92" rx="16" ry="32" fill="${ear}" transform="rotate(-18 150 92)"/>`;
    case "panda": return `<ellipse cx="76" cy="96" rx="15" ry="18" fill="#2a2a35" transform="rotate(-20 76 96)"/><ellipse cx="124" cy="96" rx="15" ry="18" fill="#2a2a35" transform="rotate(20 124 96)"/><circle cx="78" cy="98" r="12" fill="#fff"/><circle cx="122" cy="98" r="12" fill="#fff"/>`;
    case "tiger": return `<path d="M92 46 l8 14 l8 -14 M70 56 l10 10 M130 56 l-10 10" stroke="#5a3200" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    case "fox": return `<path d="M58 104 Q100 150 142 104 Q130 132 100 136 Q70 132 58 104 Z" fill="#fff6ec"/>`;
    case "koala": return `<ellipse cx="100" cy="112" rx="11" ry="14" fill="#3b3550"/>`;
    case "penguin": return `<path d="M60 92 Q100 40 140 92 Q140 132 100 140 Q60 132 60 92 Z" fill="#fff"/><path d="M93 112 L107 112 L100 121 Z" fill="#f59e2b"/>`;
    case "unicorn": return `<path d="M58 70 Q40 90 52 112 Q48 92 64 84 Q56 100 66 112 Q66 92 76 82" fill="#c58cff"/><path d="M62 60 Q56 74 66 80" stroke="#7fd3ff" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case "bear": case "otter": case "hamster": return `<ellipse cx="100" cy="118" rx="24" ry="16" fill="${t.belly}"/><ellipse cx="100" cy="110" rx="8" ry="6" fill="#3b3550"/>${kind === "hamster" ? `<circle cx="60" cy="116" r="16" fill="${t.belly}"/><circle cx="140" cy="116" r="16" fill="${t.belly}"/>` : ""}${kind === "otter" ? `<path d="M76 114 L52 108 M76 120 L52 122 M124 114 L148 108 M124 120 L148 122" stroke="#5a3a24" stroke-width="2"/>` : ""}`;
    case "mouse": return `<circle cx="100" cy="112" r="6" fill="#ff8fab"/><path d="M78 114 L50 108 M78 120 L50 124 M122 114 L150 108 M122 120 L150 124" stroke="#6b7280" stroke-width="2"/>`;
    case "pig": return `<ellipse cx="100" cy="112" rx="18" ry="12" fill="#f78fab"/><ellipse cx="94" cy="112" rx="3" ry="4" fill="#b5476a"/><ellipse cx="106" cy="112" rx="3" ry="4" fill="#b5476a"/>`;
    case "frog": return `<circle cx="72" cy="56" r="13" fill="#fff"/><circle cx="128" cy="56" r="13" fill="#fff"/><circle cx="72" cy="58" r="6" fill="${INK}"/><circle cx="128" cy="58" r="6" fill="${INK}"/>`;
    case "monkey": return `<path d="M60 96 Q60 64 100 70 Q140 64 140 96 Q146 140 100 142 Q54 140 60 96 Z" fill="${t.belly}"/>`;
    case "lion": return `<ellipse cx="100" cy="116" rx="22" ry="15" fill="${t.belly}"/><path d="M93 108 L107 108 L100 116 Z" fill="#7a4b2a"/>`;
    case "cow": return `<ellipse cx="74" cy="66" rx="14" ry="10" fill="${INK}" opacity=".85"/><ellipse cx="132" cy="80" rx="9" ry="7" fill="${INK}" opacity=".85"/><ellipse cx="100" cy="124" rx="28" ry="16" fill="#ffc2cf"/><ellipse cx="90" cy="122" rx="3" ry="4" fill="#b5476a"/><ellipse cx="110" cy="122" rx="3" ry="4" fill="#b5476a"/>`;
    case "owl": return `<circle cx="78" cy="98" r="20" fill="#f5e6c8"/><circle cx="122" cy="98" r="20" fill="#f5e6c8"/><path d="M92 112 L108 112 L100 124 Z" fill="#f59e2b"/>`;
    case "chick": return `<path d="M92 112 L108 112 L100 122 Z" fill="#f59e2b"/>`;
    case "parrot": return `<path d="M88 108 Q100 100 112 108 Q112 126 100 130 Q106 118 88 108 Z" fill="#ffb703"/>`;
    case "wolf": return `<path d="M58 104 Q100 150 142 104 Q130 132 100 136 Q70 132 58 104 Z" fill="${t.belly}"/><ellipse cx="100" cy="110" rx="8" ry="6" fill="#3b3550"/>`;
    case "raccoon": return `<path d="M54 92 Q78 78 100 96 Q122 78 146 92 Q140 112 120 110 Q100 104 80 110 Q60 112 54 92 Z" fill="#3b3f4a"/><circle cx="78" cy="98" r="13" fill="#fff"/><circle cx="122" cy="98" r="13" fill="#fff"/><ellipse cx="100" cy="116" rx="7" ry="5" fill="#1f2330"/>`;
    case "hedgehog": return `<ellipse cx="100" cy="112" rx="30" ry="22" fill="${t.belly}"/><circle cx="100" cy="108" r="6" fill="#3b3550"/>`;
    case "squirrel": return `<ellipse cx="100" cy="118" rx="22" ry="14" fill="${t.belly}"/>`;
    case "deer": return `<ellipse cx="100" cy="118" rx="22" ry="14" fill="${t.belly}"/><ellipse cx="100" cy="110" rx="7" ry="5" fill="#3b3550"/>`;
    case "giraffe": return `<circle cx="70" cy="70" r="7" fill="#c47a2c"/><circle cx="132" cy="66" r="6" fill="#c47a2c"/><circle cx="140" cy="94" r="5" fill="#c47a2c"/><circle cx="62" cy="96" r="5" fill="#c47a2c"/><ellipse cx="100" cy="120" rx="22" ry="14" fill="${t.belly}"/>`;
    case "elephant": return `<path d="M100 104 Q90 128 96 150 Q100 164 114 160" stroke="${t.body}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
    case "sheep": return Array.from({ length: 5 }, (_, i) => `<circle cx="${76 + i * 12}" cy="${48 + (i % 2) * 4}" r="12" fill="#ffffff" stroke="#e4d8c4" stroke-width="2"/>`).join("");
    default: return "";
  }
}
function face(mood, kind, big = false) {
  const e = big ? 1.15 : 1, ey = 98;
  const blush = `<ellipse cx="66" cy="114" rx="10" ry="6" fill="#ff8fab" opacity=".55"/><ellipse cx="134" cy="114" rx="10" ry="6" fill="#ff8fab" opacity=".55"/>`;
  const dark = kind === "panda";
  const eyeHi = dark ? "#fff" : "#fff";
  if (mood === "happy") {
    return blush + `<g class="eyes"><circle cx="78" cy="${ey}" r="${9 * e}" fill="${INK}"/><circle cx="122" cy="${ey}" r="${9 * e}" fill="${INK}"/><circle cx="81" cy="${ey - 3}" r="${3.4 * e}" fill="${eyeHi}"/><circle cx="125" cy="${ey - 3}" r="${3.4 * e}" fill="${eyeHi}"/><circle cx="75" cy="${ey + 3}" r="1.6" fill="${eyeHi}"/><circle cx="119" cy="${ey + 3}" r="1.6" fill="${eyeHi}"/></g>`
      + (kind === "penguin" ? `<path d="M88 124 Q100 136 112 124" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<path d="M86 116 Q100 136 114 116 Z" fill="#7a2335"/><path d="M92 124 Q100 132 108 124 Q100 128 92 124 Z" fill="#ff7a8a"/>`);
  }
  if (mood === "hungry") {
    return `<ellipse cx="66" cy="114" rx="9" ry="5" fill="#ff8fab" opacity=".3"/><ellipse cx="134" cy="114" rx="9" ry="5" fill="#ff8fab" opacity=".3"/>`
      + `<g class="eyes"><circle cx="78" cy="${ey}" r="${8 * e}" fill="${INK}"/><circle cx="122" cy="${ey}" r="${8 * e}" fill="${INK}"/><circle cx="81" cy="${ey - 4}" r="3" fill="${eyeHi}"/><circle cx="125" cy="${ey - 4}" r="3" fill="${eyeHi}"/></g>`
      + `<path d="M68 84 L88 88 M132 84 L112 88" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
      + `<path d="M86 124 q7 -6 14 0 q7 6 14 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`
      + `<path d="M150 70 q8 12 0 18 q-8 -6 0 -18 Z" fill="#7fd3ff"><animateTransform attributeName="transform" type="translate" values="0 0;0 5;0 0" dur="1.6s" repeatCount="indefinite"/></path>`;
  }
  // sad
  return `<path d="M68 90 Q78 84 88 92 M112 92 Q122 84 132 90" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<path d="M70 100 Q78 94 86 100" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M114 100 Q122 94 130 100" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<path d="M86 128 Q100 116 114 128" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    + [[76, 0], [124, .7]].map(([x, d]) => `<path d="M${x} 104 q-5 9 0 13 q5 -4 0 -13 Z" fill="#5ab8ff"><animateTransform attributeName="transform" type="translate" values="0 0;0 26" dur="1.4s" begin="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1.4s" begin="${d}s" repeatCount="indefinite"/></path>`).join("");
}
function extras(mood) {
  if (mood === "happy") return [[30, 0], [168, 1]].map(([x, d]) => `<path d="M${x} 60 c-6 -8 -16 -2 -10 6 l10 10 l10 -10 c6 -8 -4 -14 -10 -6 Z" fill="#ff5d8f"><animateTransform attributeName="transform" type="translate" values="0 10;0 -26" dur="2.2s" begin="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.2s" begin="${d}s" repeatCount="indefinite"/></path>`).join("");
  if (mood === "hungry") return `<g><circle cx="166" cy="40" r="22" fill="#fff" stroke="#e2dccb" stroke-width="2"/><circle cx="146" cy="68" r="5" fill="#fff" stroke="#e2dccb" stroke-width="2"/><circle cx="138" cy="80" r="3" fill="#fff" stroke="#e2dccb" stroke-width="2"/><circle cx="166" cy="44" r="11" fill="#e63946"/><path d="M166 33 q4 -6 9 -5 q-2 5 -9 5 Z" fill="#43aa8b"/><path d="M166 33 v-5" stroke="#7a4b2a" stroke-width="2"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="2s" repeatCount="indefinite"/></g>`;
  return `<g><ellipse cx="40" cy="30" rx="26" ry="14" fill="#9aa5b8"/><circle cx="28" cy="26" r="12" fill="#9aa5b8"/><circle cx="50" cy="22" r="14" fill="#9aa5b8"/>${[24, 40, 56].map((x, i) => `<path d="M${x} 46 l-3 8" stroke="#5ab8ff" stroke-width="3" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 0;-3 14" dur="0.9s" begin="${i * 0.3}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="0.9s" begin="${i * 0.3}s" repeatCount="indefinite"/></path>`).join("")}</g>`;
}
function stageGear(stage) {
  if (stage === 1) return `<path d="M100 40 q-14 -10 -4 -22 q4 10 4 22" fill="#ffb703"/>`;                                  // bebek perçemi
  if (stage === 3) return `<path d="M58 140 Q100 158 142 140 L142 152 Q100 170 58 152 Z" fill="#e63946"/><path d="M128 150 l14 26 l-14 -4 z" fill="#c1121f"/>`; // atkı
  if (stage === 4) return `<path d="M54 52 L100 34 L146 52 L100 70 Z" fill="${INK}"/><rect x="80" y="54" width="40" height="14" rx="4" fill="${INK}"/><path d="M146 52 v22" stroke="#ffd166" stroke-width="3"/><circle cx="146" cy="76" r="4" fill="#ffd166"/>`; // kep
  if (stage === 5) return `<path d="M64 46 L74 16 L88 36 L100 10 L112 36 L126 16 L136 46 Z" fill="#ffd166" stroke="#e0a800" stroke-width="3"/><circle cx="100" cy="22" r="4" fill="#e63946"/><circle cx="76" cy="30" r="3" fill="#4cc9f0"/><circle cx="124" cy="30" r="3" fill="#4cc9f0"/>`; // taç
  return "";
}
function aura() {
  return `<circle cx="100" cy="120" r="96" fill="#ffd166" opacity=".18"><animate attributeName="r" values="90;100;90" dur="2.4s" repeatCount="indefinite"/></circle>`
    + [[24, 100], [176, 90], [40, 190], [164, 186]].map(([x, y], i) => `<path d="M${x} ${y - 8} L${x + 3} ${y - 2} L${x + 9} ${y} L${x + 3} ${y + 2} L${x} ${y + 8} L${x - 3} ${y + 2} L${x - 9} ${y} L${x - 3} ${y - 2} Z" fill="#ffd166"><animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="${i * 0.45}s" repeatCount="indefinite"/></path>`).join("");
}
function egg(t, mood) {
  const sad = mood === "sad";
  return `<g class="egg-wob"><path d="M100 30 C140 30 160 100 160 140 C160 180 134 200 100 200 C66 200 40 180 40 140 C40 100 60 30 100 30 Z" fill="#fff6e3" stroke="#e7d7b4" stroke-width="3"/>
    <circle cx="74" cy="90" r="9" fill="${t.body}" opacity=".7"/><circle cx="130" cy="120" r="12" fill="${t.body}" opacity=".7"/><circle cx="84" cy="168" r="8" fill="${t.body}" opacity=".7"/><circle cx="128" cy="70" r="6" fill="${t.body}" opacity=".7"/>
    <path d="M62 110 l12 -8 l10 10 l12 -10 l12 10 l12 -10 l12 8" stroke="#d9c49a" stroke-width="3" fill="none"/>
    <g transform="translate(0 32)">${face(mood, "egg")}</g>${sad ? "" : ""}</g>`;
}
// Ana fonksiyon
function bodyExtra(t) {
  switch (t.kind) {
    case "bee": return `<path d="M60 140 Q100 132 140 140 L146 152 Q100 144 54 152 Z M54 168 Q100 160 146 168 L142 180 Q100 172 58 180 Z" fill="${INK}"/>`;
    case "ladybug": return `<path d="M100 118 V202" stroke="${INK}" stroke-width="3"/><circle cx="76" cy="150" r="8" fill="${INK}"/><circle cx="126" cy="146" r="7" fill="${INK}"/><circle cx="84" cy="182" r="7" fill="${INK}"/><circle cx="120" cy="178" r="8" fill="${INK}"/>`;
    case "cow": return `<ellipse cx="72" cy="150" rx="12" ry="9" fill="${INK}" opacity=".85"/><ellipse cx="130" cy="176" rx="10" ry="8" fill="${INK}" opacity=".85"/>`;
    case "giraffe": return `<circle cx="70" cy="146" r="7" fill="#c47a2c"/><circle cx="132" cy="150" r="8" fill="#c47a2c"/><circle cx="80" cy="182" r="6" fill="#c47a2c"/><circle cx="124" cy="186" r="6" fill="#c47a2c"/>`;
    case "sheep": return Array.from({ length: 9 }, (_, i) => `<circle cx="${58 + i * 10.5}" cy="${132 + (i % 2) * 6}" r="11" fill="#ffffff" stroke="#e4d8c4" stroke-width="2"/>`).join("");
    case "owl": return `<path d="M84 160 q6 6 12 0 M104 160 q6 6 12 0 M94 174 q6 6 12 0" stroke="#b08860" stroke-width="2.5" fill="none"/>`;
    default: return "";
  }
}
function tailOf(t) {
  const c = t.body;
  switch (t.kind) {
    case "fox": return `<path d="M150 180 C196 170 196 120 170 118 C176 140 160 160 140 170 Z" fill="${c}"/><path d="M178 122 C188 128 186 142 180 150 C178 138 172 128 170 118 Z" fill="#fff"/>`;
    case "wolf": return `<path d="M150 180 C196 172 196 124 172 120 C176 142 160 160 140 170 Z" fill="${c}"/><path d="M180 124 C190 132 188 146 182 152 C180 140 174 130 172 120 Z" fill="#eef1f5"/>`;
    case "cat": case "tiger": case "lion": return `<path d="M148 186 C190 186 186 140 168 136" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/>${t.kind === "lion" ? `<circle cx="168" cy="134" r="10" fill="#c9761f"/>` : ""}`;
    case "dino": case "dragon": return `<path d="M146 176 C186 182 194 150 186 140 C178 160 164 164 146 160 Z" fill="${c}"/>`;
    case "monkey": return `<path d="M148 184 C196 190 190 130 166 140 C150 146 162 162 172 154" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    case "mouse": return `<path d="M148 188 C190 194 196 150 176 146" stroke="#ff9fb5" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case "pig": return `<path d="M152 178 q12 -6 8 -14 q-8 -4 -6 6 q4 8 12 2" stroke="#f78fab" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case "raccoon": return `<path d="M146 180 C192 184 196 136 176 128" stroke="${c}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M168 176 l10 -6 M182 162 l10 -2 M186 146 l10 2" stroke="#3b3f4a" stroke-width="7" stroke-linecap="round"/>`;
    case "squirrel": return `<path d="M140 190 C210 196 206 96 160 86 C140 82 140 110 160 112 C186 116 178 172 142 170 Z" fill="${c}"/>`;
    case "whale": return `<path d="M150 170 Q182 166 190 140 Q196 150 204 146 Q196 168 172 176 Q196 186 200 202 Q186 194 178 196 Q166 180 150 184 Z" fill="${c}"/>`;
    case "deer": case "bunny": case "sheep": case "bear": case "hamster": return `<circle cx="152" cy="180" r="10" fill="${t.kind === "deer" || t.kind === "bunny" || t.kind === "sheep" ? "#fff" : c}"/>`;
    case "otter": return `<path d="M146 184 C186 192 196 170 192 158" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    case "elephant": return `<path d="M152 176 q14 4 16 18" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case "parrot": case "owl": case "chick": return `<path d="M144 176 L176 196 L156 168 Z" fill="${t.kind === "parrot" ? "#2b62c4" : c}"/>`;
    default: return "";
  }
}
// ---- Hayvan eşyaları (altınla alınır, hayvana takılır)
export const PET_ITEMS = [
  { id: "h_top", slot: "hat", e: "🎩", n: "Silindir şapka", price: 20 }, { id: "h_cap", slot: "hat", e: "🧢", n: "Kep", price: 15 },
  { id: "h_straw", slot: "hat", e: "👒", n: "Hasır şapka", price: 20 }, { id: "h_bow", slot: "hat", e: "🎀", n: "Fiyonk", price: 10 },
  { id: "h_flower", slot: "hat", e: "🌸", n: "Çiçek", price: 10 }, { id: "h_feather", slot: "hat", e: "🪶", n: "Tüy", price: 15 },
  { id: "h_party", slot: "hat", e: "🎉", n: "Parti süsü", price: 25 }, { id: "h_crown", slot: "hat", e: "👑", n: "Altın taç", price: 80 },
  { id: "h_grad", slot: "hat", e: "🎓", n: "Mezuniyet kepi", price: 0, grad: true },
  { id: "f_glasses", slot: "face", e: "👓", n: "Gözlük", price: 15 }, { id: "f_sun", slot: "face", e: "🕶️", n: "Güneş gözlüğü", price: 25 },
  { id: "n_scarf", slot: "neck", e: "🧣", n: "Atkı", price: 15 }, { id: "n_neck", slot: "neck", e: "📿", n: "Kolye", price: 20 },
  { id: "n_medal", slot: "neck", e: "🏅", n: "Madalya", price: 40 }, { id: "n_bell", slot: "neck", e: "🔔", n: "Çan", price: 15 },
  { id: "n_heart", slot: "neck", e: "💝", n: "Kalp kolye", price: 30 },
  { id: "t_ball", slot: "toy", e: "⚽", n: "Top", price: 10 }, { id: "t_teddy", slot: "toy", e: "🧸", n: "Ayıcık", price: 20 },
  { id: "t_yoyo", slot: "toy", e: "🪀", n: "Yoyo", price: 10 }, { id: "t_balloon", slot: "toy", e: "🎈", n: "Balon", price: 10 },
  { id: "t_kite", slot: "toy", e: "🪁", n: "Uçurtma", price: 20 }, { id: "t_bone", slot: "toy", e: "🦴", n: "Kemik", price: 10 },
  { id: "t_yarn", slot: "toy", e: "🧶", n: "Yün yumağı", price: 10 }, { id: "t_guitar", slot: "toy", e: "🎸", n: "Gitar", price: 35 },
  { id: "t_book", slot: "toy", e: "📚", n: "Kitaplar", price: 15 }, { id: "t_gift", slot: "toy", e: "🎁", n: "Hediye kutusu", price: 25 },
  { id: "t_tree", slot: "toy", e: "🎄", n: "Yılbaşı ağacı", price: 30 },
  { id: "b_home", slot: "bg", e: "🏠", n: "Sıcak yuva", price: 30, c: ["#fff1e0", "#ffd8a8"] }, { id: "b_beach", slot: "bg", e: "🏖️", n: "Plaj", price: 40, c: ["#bfe9ff", "#ffe6a8"] },
  { id: "b_forest", slot: "bg", e: "🌲", n: "Orman", price: 40, c: ["#d9f5d0", "#8fd18a"] }, { id: "b_snow", slot: "bg", e: "❄️", n: "Karlı dağ", price: 40, c: ["#eef6ff", "#cfe3ff"] },
  { id: "b_space", slot: "bg", e: "🚀", n: "Uzay", price: 60, c: ["#1d1b4b", "#4b3f9e"] }, { id: "b_castle", slot: "bg", e: "🏰", n: "Şato", price: 80, c: ["#ffe1f0", "#d9c2ff"] }
];
export const PET_ITEM = Object.fromEntries(PET_ITEMS.map((x) => [x.id, x]));
export const PET_SLOTS = [["hat", "🎩 Başlık"], ["face", "👓 Gözlük"], ["neck", "🧣 Boyun"], ["toy", "🧸 Oyuncak"], ["bg", "🏠 Yuva"]];
export const petBg = (gear) => { const b = PET_ITEM[gear?.bg]; return b ? `background:linear-gradient(180deg,${b.c[0]},${b.c[1]})` : ""; };
function gearSVG(gear, where) {
  const g = (id) => PET_ITEM[gear?.[id]];
  const t = (x, y, size, it, extra = "") => it ? `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="middle" ${extra}>${it.e}</text>` : "";
  if (where === "head") return t(100, 40, 46, g("hat")) + t(100, 100, 58, g("face")) ;
  if (where === "neck") return t(100, 148, 30, g("neck"));
  if (where === "toy") return t(184, 200, 38, g("toy"), 'class="pet-toy"') + (g("bg") ? t(20, 34, 30, g("bg"), 'opacity=".9"') : "");
  return "";
}
export function petSVG(sp, stage = 2, mood = "happy", px = 160, gear = null) {
  const t = PET_TYPES[sp] || PET_TYPES["🐱"];
  const cls = `pet-svg ${mood}`;
  if (stage === 0) return `<svg class="${cls}" viewBox="-10 0 220 230" width="${px}" height="${px * 1.05}" aria-label="yumurta">${extras(mood)}${egg(t, mood)}${gearSVG(gear, "toy")}</svg>`;
  const sc = [1, .78, .86, .93, 1, 1][stage];
  const feetC = t.feet || (t.kind === "penguin" ? "#f59e2b" : t.body), armC = t.arms || (t.kind === "panda" ? "#2a2a35" : t.body);
  const tent = t.kind === "octopus" ? [46, 66, 86, 114, 134, 154].map((x, i) => `<path d="M${x} 186 q${i < 3 ? -12 : 12} 14 ${i < 3 ? -4 : 4} 26" stroke="${t.body}" stroke-width="14" fill="none" stroke-linecap="round"/>`).join("") : "";
  const body = `${tent}<ellipse cx="100" cy="160" rx="54" ry="44" fill="${t.body}"/><ellipse cx="100" cy="168" rx="34" ry="28" fill="${t.belly}"/>${bodyExtra(t)}
    ${feetC === "none" ? "" : `<ellipse cx="66" cy="196" rx="16" ry="10" fill="${feetC}"/><ellipse cx="134" cy="196" rx="16" ry="10" fill="${feetC}"/>`}
    ${armC === "none" ? "" : `<ellipse cx="54" cy="156" rx="11" ry="18" fill="${armC}" transform="rotate(${mood === "sad" ? 10 : -25} 54 156)"/><ellipse cx="146" cy="156" rx="11" ry="18" fill="${armC}" transform="rotate(${mood === "sad" ? -10 : 25} 146 156)"/>`}`;
  const tail = tailOf(t);
  const head = `<circle cx="100" cy="100" r="58" fill="${t.body}"/>`;
  return `<svg class="${cls}" viewBox="-10 -6 220 236" width="${px}" height="${px * 1.07}" aria-label="${t.n}">
    ${stage === 5 ? aura() : ""}${extras(mood)}
    <g transform="translate(100 210) scale(${sc}) translate(-100 -210)"><g class="breath"><g class="tail">${tail}</g><g class="ears">${backParts(t)}</g>${body}<g class="headg">${head}${frontParts(t)}${face(mood, t.kind, stage === 1)}${gear?.hat && (stage === 4 || stage === 5) ? "" : stageGear(stage)}${gearSVG(gear, "neck")}${gearSVG(gear, "head")}</g></g></g>${gearSVG(gear, "toy")}</svg>`;
}

// Bahçe sahnesi (öğrenci sayfası): list = [{ uid, name, petName, sp, stage, mood, me }]
const escH = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function gardenHtml(list, title, stageNames = []) {
  const n = list.length, cols = Math.max(3, Math.ceil(Math.sqrt(n * 1.8))), rws = Math.max(1, Math.ceil(n / cols));
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const cnt = (k) => list.filter((x) => x.mood === k).length;
  const order = [...list].sort((a, b) => a.stage - b.stage);
  return `<div class="zoo zoo-s" id="zoo"><div class="zoo-top"><b>${escH(title)}</b><span>😊 ${cnt("happy")} · 😐 ${cnt("hungry")} · 😢 ${cnt("sad")}</span></div>
    <div class="zoo-sun">☀️</div><div class="zoo-cloud c1"></div><div class="zoo-cloud c2"></div>
    <div class="zoo-deco">${Array.from({ length: 12 }, (_, i) => `<span style="left:${(i * 8.3 + rnd() * 4) % 98}%;bottom:${rnd() * 60}%;font-size:${16 + rnd() * 14}px">${["🌷", "🌼", "🌳", "🍄", "🌻", "🌿"][i % 6]}</span>`).join("")}</div>
    ${order.map((x, i) => { const c = i % cols, rw = Math.floor(i / cols);
      const l = ((c + 0.5) / cols) * 100 + (rnd() - 0.5) * (60 / cols), t = 52 + ((rw + 0.5) / rws) * 44 + (rnd() - 0.5) * 4, d = 6 + rnd() * 6;
      return `<div class="zpet ${x.me ? "me" : ""}" data-g="${escH(x.uid)}" style="left:${l}%;top:${t}%;z-index:${Math.round(t)};--d:${d}s;--dx:${20 + rnd() * 34}px;animation-delay:-${rnd() * d}s">
        <div class="pet-stage pet-${x.mood}">${petSVG(x.sp, x.stage, x.mood, Math.round((70 + x.stage * 10) * (n > 24 ? 0.78 : n > 14 ? 0.9 : 1)), x.gear)}</div>
        <div class="zname">${x.me ? "⭐ " : ""}${escH(x.name)}<small>${escH(x.petName)}</small></div></div>`; }).join("")}
    ${!n ? `<div class="zoo-empty">Bahçe henüz boş 🥚<br><small>Hayvanını seç, bahçeye ilk sen gel!</small></div>` : ""}</div>`;
}
