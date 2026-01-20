let CLAUSES = [];

function norm(s) {
return (s || "")
.toLowerCase()
.replace(/[^a-z0-9\s./-]/g, " ")
.replace(/\s+/g, " ")
.trim();
}

function scoreClause(query, c) {
const q = norm(query);
if (!q) return 0;

const hay = norm([
c.standard,
c.clause,
c.title,
(c.keywords || []).join(" "),
c.summary
].join(" "));

const qWords = q.split(" ").filter(w => w.length >= 3);
let score = 0;

for (const w of qWords) {
if (hay.includes(w)) score += 2;
}

for (const kw of (c.keywords || [])) {
const k = norm(kw);
if (k && q.includes(k)) score += 6;
}

if (q.includes(norm(c.standard))) score += 8;
if (q.includes(norm(c.clause))) score += 8;

return score;
}

function renderResults(query, results) {
const out = document.getElementById("out");
if (!results.length) {
out.innerHTML = `<p>No matches found. Try different wording or add keywords (e.g. "RCD", "MEN", "earthing").</p>`;
return;
}

const top = results.slice(0, 6);
const cards = top.map(r => {
const c = r.clause;
return `
<div class="card">
<div>
<div class="badges">
<span class="badge">📘 ${c.standard}</span>
<span class="badge">§ ${c.clause}</span>
</div>
</div>
<h3 style="margin:10px 0 6px;">${c.title || "Relevant clause"}</h3>
<div>${c.summary || ""}</div>
<div class="meta">Match score: ${r.score}${(c.keywords && c.keywords.length) ? ` • Keywords: ${c.keywords.join(", ")}` : ""}</div>
</div>
`;
}).join("");

out.innerHTML = `
<h2>Results</h2>
<p><strong>Question:</strong> ${query}</p>
${cards}
`;
}

async function loadClauses() {
const res = await fetch("clauses.json", { cache: "no-store" });
if (!res.ok) throw new Error("Could not load clauses.json");
CLAUSES = await res.json();
}

document.getElementById("btn").addEventListener("click", async () => {
const q = document.getElementById("q").value;
if (!q.trim()) return;

try {
if (!CLAUSES.length) await loadClauses();
const ranked = CLAUSES
.map(c => ({ clause: c, score: scoreClause(q, c) }))
.filter(x => x.score > 0)
.sort((a, b) => b.score - a.score);

renderResults(q, ranked);
} catch (e) {
document.getElementById("out").innerHTML = `<p>Error: ${e.message}</p>`;
}
});
