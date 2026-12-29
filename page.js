(function () {
  "use strict";
  const { COMPANIES, TRUE_DEBT: T } = Data, $ = id => document.getElementById(id);
  const make = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
  const num = (x, d = 2) => x.toFixed(d).replace("-", "\u2212");
  const mil = x => Math.round(x / 1000).toLocaleString("en-GB");
  const WORD = { flag: "Red flag", watch: "Caution", clear: "No flag" };
  const say = (node, value, band) => { node.textContent = num(value); node.className = "big " + band; };

  /* Ledger */
  for (const [label, d] of [["Term loans", T.termLoans], ["Short-term borrowing", T.shortTerm], ["Bond and sukuk", T.bonds], ["Total", T.total]]) {
    const tr = make("tr"), th = make("th", label); th.scope = "row";
    const td = make("td"), c = make("span", mil(d.found - d.reported), "cover"); c.setAttribute("aria-hidden", "true");
    td.append(c); tr.append(th, make("td", mil(d.reported)), td); $("debt").append(tr);
  }
  const best = Study.honest(0, 1).z, pub = Study.published("nmc2018");
  let shown = false;
  function hero() {
    $("debt").classList.toggle("shown", shown);
    document.querySelectorAll(".cover").forEach(c => c.setAttribute("aria-hidden", String(!shown)));
    const z = shown ? best : pub.z;
    say($("hero-score"), z.value, z.band);
    $("hero-note").textContent = shown ? "Red flag. This is the most generous of the versions tested below; most score far lower." : "Caution, but no red flag. That line is at 1.1.";
    $("reveal").textContent = shown ? "Cover it again" : "Show the hidden debt";
    $("reveal").setAttribute("aria-pressed", String(shown));
  }
  $("reveal").addEventListener("click", () => { shown = !shown; hero(); });
  hero();

  /* Scores */
  function scoreRow(key, body, label) {
    const c = COMPANIES[key], s = Study.published(key), tr = make("tr", undefined, c.role), th = make("th", label ? c.year : c.name + " ");
    th.scope = "row"; if (!label) th.append(make("small", `${c.year}, ${c.role}`)); tr.append(th);
    for (const [r, d] of [[s.z, 2], [s.m, 2], [s.f, 0]]) {
      const td = make("td", r.value === null ? "No score" : num(r.value, d));
      if (r.value !== null) td.append(make("span", WORD[r.band], "tag " + r.band));
      tr.append(td);
    }
    tr.append(make("td", c.opinion)); body.append(tr); return s;
  }
  const row = {};
  for (const key of ["nmc2018", "mediclinic", "aster", "arabtec2018", "orascom"]) row[key] = scoreRow(key, $("scores"));
  for (const key of ["arabtec2017", "arabtec2018", "arabtec2019"]) row[key] = scoreRow(key, $("arabtec"), true);
  const z = k => num(row[k].z.value), f = k => row[k].f.value;
  for (const t of [
    `Hospitals: NMC raised no red flag. It did look weaker than Mediclinic, but the bankruptcy score rated Aster, which survived, as riskier than NMC (${z("aster")} against ${z("nmc2018")}).`,
    `Builders: the healthy company and the failing one got almost the same bankruptcy score (${z("orascom")} and ${z("arabtec2018")}), and the failing one won on financial health, ${f("arabtec2018")} to ${f("orascom")}.`,
    "Beneish flagged nobody."]) $("twist").append(make("li", t));
  $("oc-z").textContent = z("orascom"); $("ar-z").textContent = z("arabtec2018"); $("ar-2017").textContent = z("arabtec2017");
  $("ar-undone").textContent = num(Study.lossesKept().value);

  /* Every reading */
  const all = Study.everyReading();
  $("n-combos").textContent = all.length.toLocaleString("en-GB");
  $("n-choices").textContent = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][Study.CHOICES.length];
  const NS = "http://www.w3.org/2000/svg";
  function strip(title, values, lo, hi, cut, flagBelow) {
    const box = make("div", undefined, "strip"), min = Math.min(...values), max = Math.max(...values);
    box.append(make("p", title));
    const W = Math.max(300, Math.min(952, $("strips").clientWidth || 952)), x = v => 8 + (v - lo) / (hi - lo) * (W - 16);
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", `0 0 ${W} 74`); svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `${title}: every version falls between ${num(min)} and ${num(max)}. The red flag line is ${num(cut)}.`);
    const add = (tag, at, text) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); if (text) n.textContent = text; svg.append(n); };
    const [z0, z1] = flagBelow ? [lo, cut] : [cut, hi];
    add("rect", { x: x(z0), y: 24, width: x(z1) - x(z0), height: 26, class: "zone" });
    add("line", { x1: 8, x2: W - 8, y1: 50, y2: 50, class: "axis" });
    add("line", { x1: x(cut), x2: x(cut), y1: 20, y2: 54, class: "cut" });
    add("text", { x: x(cut), y: 70, "text-anchor": "middle", class: "cutlabel" }, `Red flag line ${num(cut)}`);
    add("rect", { x: x(min), y: 28, width: Math.max(4, x(max) - x(min)), height: 18, class: "range" });
    add("text", { x: x((min + max) / 2), y: 18, "text-anchor": "middle" }, `${num(min)} to ${num(max)}`);
    box.append(svg); return box;
  }
  function strips() {
    $("strips").replaceChildren(
      strip("Altman Z, all versions", all.map(r => r.z.value), 0, 3.5, 1.1, true),
      strip("Beneish M, all versions", all.map(r => r.m.value), -3, -1.2, Scores.M_CUT, false));
  }
  strips();
  let width = innerWidth; addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; strips(); } });
  for (const c of Study.CHOICES) { const tr = make("tr"), th = make("th", c.name); th.scope = "row"; tr.append(th, make("td", c.options.map(o => o[0]).join("; "))); $("choices").tBodies[0].append(tr); }

  /* Try it */
  function run() {
    const share = $("s-debt").value / 100, left = $("s-left").value / 100, soon = $("s-soon").value / 100;
    const r = Study.honest(soon, left, share);
    $("o-debt").textContent = `$${(r.hidden / 1e6).toFixed(2)}bn`; $("o-left").textContent = Math.round(left * 100) + "%"; $("o-soon").textContent = Math.round(soon * 100) + "%";
    say($("try-score"), r.z.value, r.z.band);
    $("try-note").textContent = { flag: "Red flag: below 1.1.", watch: "Caution: between 1.1 and 2.6.", clear: "No flag: above 2.6." }[r.z.band];
  }
  for (const id of ["s-debt", "s-left", "s-soon"]) $(id).addEventListener("input", run);
  run();

  /* Figures */
  const label = Object.fromEntries(Scores.FIELDS.map(f => [f.id, f.label]));
  for (const c of Object.values(COMPANIES)) {
    const d = make("details"), p = make("p"), link = make("a", c.source), t = make("table", undefined, "num"), w = make("div", undefined, "scroll");
    d.append(make("summary", `${c.name}, ${c.year}`)); link.href = c.url; p.append("Source: ", link, `. Figures in ${c.unit}${c.unit.endsWith("'000") ? ", shares in thousands" : ", shares in millions"}.` + (c.note ? " " + c.note : ""));
    const head = make("tr"); for (const h of ["Figure", "This year", "Last year", "Page"]) { const x = make("th", h); x.scope = "col"; head.append(x); }
    const th = make("thead"), tb = make("tbody"); th.append(head);
    for (const [id, [x, y, page]] of Object.entries(c.f)) {
      const tr = make("tr"), h = make("th", label[id]); h.scope = "row"; tr.append(h);
      for (const v of [x, y]) tr.append(make("td", v.toLocaleString("en-GB", { maximumFractionDigits: 2 }).replace("-", "\u2212")));
      tr.append(make("td", String(page))); tb.append(tr);
    }
    t.append(th, tb); w.append(t); d.append(p, w); $("figures").append(d);
  }
})();
