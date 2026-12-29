const test = require("node:test"), assert = require("node:assert");
const D = require("./data.js"), S = require("./scores.js"), T = require("./study.js");
test("every balance sheet balances, both years", () => {
  for (const [k, c] of Object.entries(D.COMPANIES)) for (const i of [0, 1]) {
    const y = D.year(k, i);
    assert.ok(Math.abs(y.ta - y.tl - c.equity[i]) < 0.02, `${k} ${i}`);
    assert.deepEqual(S.slips(y, y), [], k);
  }
});
test("operating profit can be rebuilt from the lines above it", () => {
  assert.equal(2057253 - 1216126 - 442966 + 89211 - 4976 - 81569 - 18794 - 2214, 379819);
  assert.equal(1603396 - 968044 - 335168 + 53203 - 5969 - 58107 - 12776 - 3010, 273525);
  assert.equal(550878 - 365336 - 119562 + 26960 - 9663 - 210, 83067);
  assert.equal(490053 - 329800 - 105055 + 24421 - 7038, 72581);
  assert.ok(Math.abs(1758.34 + 1846.42 - 3604.76) < 0.001 && Math.abs(-3073.08 + 3535.99 - 462.91) < 0.001);
});
test("regulator's table adds up and matches the published accounts", () => {
  const t = D.TRUE_DEBT;
  for (const c of ["reported", "found"]) assert.equal(t.termLoans[c] + t.shortTerm[c] + t.bonds[c], t.total[c]);
  assert.equal(660835 + 379919, t.termLoans.reported);
});
test("honest version still balances", () => {
  const eq = (y, i) => y.ta - y.tl;
  for (const s of [0, .5, 1]) for (const b of [0, .5, 1]) {
    const { cur, hidden } = T.honest(s, b);
    assert.ok(Math.abs(eq(cur) - (1356763 - hidden * (1 - b))) < 1);
  }
});
test("page 150 clue is explained by the bond and leases", () => {
  assert.equal(Math.round((1191994 + 207034 - 185611) / 100), 12134);
  assert.equal(Math.round((1992713 + 4679 - 167156) / 100), 18302);
});
test("claims made on the page", () => {
  for (const r of T.everyReading()) for (const s of [r.z, r.m, r.f]) assert.notEqual(s.band, "flag");
  assert.equal(T.everyReading().length, 1296);
  for (let s = 0; s <= 100; s += 5) for (let b = 0; b <= 100; b += 5) assert.equal(T.honest(s / 100, b / 100).z.band, "flag");
  assert.equal(T.honest(.4, .5, 0).z.value, T.published("nmc2018").z.value);
  const asCash = k => { const { cur, hidden } = T.honest(0, 1); cur.ca += hidden * k; return S.altman(cur, "other").band; };
  assert.equal(asCash(.25), "flag"); assert.equal(asCash(1 / 3), "watch");
  const c = D.year("nmc2018", 0), p = D.year("nmc2018", 1); c.cl += 1e6;
  assert.equal(S.beneish(c, p).value.toFixed(2), "-2.61");
  assert.equal((95017 / ((1209704 + 1399028) / 2) * 100).toFixed(1), "7.3");
  assert.equal((12788 / ((161845 + 88355 + 82238 + 118428 + 104540 + 80668) / 2) * 100).toFixed(1), "4.0");
  assert.ok(D.TRUE_DEBT.total.reported / D.TRUE_DEBT.total.found < 0.34);
});
test("Arabtec and Orascom claims", () => {
  const p = k => T.published(k), D9 = D.COMPANIES;
  assert.equal(-331053 + 6912 - 374749 + 97406, D9.arabtec2019.f.ebit[0]);
  assert.equal(635235 + 4080 - 298634 + 14945, D9.arabtec2018.f.ebit[0]);
  assert.equal(p("arabtec2018").f.value, 9); assert.equal(p("orascom").f.value, 6);
  for (const k of ["arabtec2017", "arabtec2018", "arabtec2019", "orascom"]) assert.equal(p(k).z.band, "flag");
  for (const k of Object.keys(D9)) assert.notEqual(p(k).m.band, "flag");
  assert.equal(p("arabtec2017").m.value, null); assert.equal(p("arabtec2019").m.value, null);
  assert.ok(T.lossesKept().value < p("arabtec2017").z.value);
  assert.equal(-4645248 + 132455 + 4645250 - 12305, D9.arabtec2017.f.re[0]);
  assert.ok(D9.arabtec2018.f.ca[0] < D9.arabtec2018.f.cl[0]);
  for (const i of [1]) for (const id of Object.keys(D9.arabtec2018.f)) {
    assert.equal(D9.arabtec2018.f[id][i], D9.arabtec2017.f[id][0], id);
    assert.equal(D9.arabtec2019.f[id][i], D9.arabtec2018.f[id][0], id);
  }
});
