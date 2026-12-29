/* Financial Forensics Toolkit: the three scores.
   Nothing here touches the page, so the tests can run it directly.
   A missing figure is null and is never treated as zero. */
(function (root) {
  "use strict";

  const FIELDS = [
    { group: "Income statement", id: "sales", label: "Revenue" },
    { group: "Income statement", id: "cogs", label: "Cost of goods sold", hint: "Enter as a positive number" },
    { group: "Income statement", id: "sga", label: "Selling, general and admin costs", hint: "Enter as a positive number" },
    { group: "Income statement", id: "dep", label: "Depreciation", hint: "Often in the notes or the cash flow statement" },
    { group: "Income statement", id: "ebit", label: "Operating profit (EBIT)", hint: "Before interest and tax" },
    { group: "Income statement", id: "ico", label: "Profit from continuing operations", hint: "Same as net profit if not shown separately" },
    { group: "Income statement", id: "ni", label: "Net profit" },
    { group: "Balance sheet", id: "ar", label: "Trade receivables" },
    { group: "Balance sheet", id: "ca", label: "Total current assets" },
    { group: "Balance sheet", id: "ppe", label: "Property, plant and equipment", hint: "After depreciation" },
    { group: "Balance sheet", id: "ta", label: "Total assets" },
    { group: "Balance sheet", id: "cl", label: "Total current liabilities" },
    { group: "Balance sheet", id: "ltd", label: "Long-term debt" },
    { group: "Balance sheet", id: "tl", label: "Total liabilities" },
    { group: "Balance sheet", id: "re", label: "Retained earnings" },
    { group: "Cash flow and shares", id: "cfo", label: "Cash from operating activities" },
    { group: "Cash flow and shares", id: "shares", label: "Number of shares", hint: "Any unit, the same for both years" },
    { group: "Cash flow and shares", id: "mve", label: "Market value of shares", hint: "Share price × number of shares, in the same units as the rest" },
  ];
  const LABEL = Object.fromEntries(FIELDS.map(f => [f.id, f.label]));

  const Z_MODELS = {
    maker: { name: "Listed manufacturer", weights: [1.2, 1.4, 3.3, 0.6, 1.0], low: 1.81, high: 2.99, equity: "market" },
    private: { name: "Private manufacturer", weights: [0.717, 0.847, 3.107, 0.42, 0.998], low: 1.23, high: 2.9, equity: "book" },
    other: { name: "Any other business", weights: [6.56, 3.26, 6.72, 1.05, 0], low: 1.1, high: 2.6, equity: "book" },
  };

  const M_CUT = -1.78;
  const M_PARTS = [
    { id: "DSRI", weight: 0.92, neutral: 1, label: "Receivables against sales", up: "Customers owe more relative to sales. Sales may be booked too early." },
    { id: "GMI", weight: 0.528, neutral: 1, label: "Gross margin slipping", up: "Margins got worse, which adds pressure to flatter the results." },
    { id: "AQI", weight: 0.404, neutral: 1, label: "Hard-to-value assets", up: "More of the assets are intangible or deferred. Costs may be parked there." },
    { id: "SGI", weight: 0.892, neutral: 1, label: "Sales growth", up: "Fast growth isn't wrong, but it creates pressure to keep it going." },
    { id: "DEPI", weight: 0.115, neutral: 1, label: "Slower depreciation", up: "Assets are being written off more slowly, which lifts profit." },
    { id: "SGAI", weight: -0.172, neutral: 1, label: "Overheads against sales", up: "Overheads fell relative to sales." },
    { id: "LVGI", weight: -0.327, neutral: 1, label: "Borrowing", up: "Borrowing fell relative to assets." },
    { id: "TATA", weight: 4.679, neutral: 0, label: "Profit not backed by cash", up: "Profit is higher than the cash coming in." },
  ];

  const has = (...v) => v.every(x => typeof x === "number" && Number.isFinite(x));
  const missing = (cur, pri, ids, both = true) => {
    const out = [];
    for (const id of ids) {
      if (!has(cur[id])) out.push(LABEL[id] + ", this year");
      if (both && !has(pri[id])) out.push(LABEL[id] + ", last year");
    }
    return out;
  };
  const per = (a, b) => (b > 0 ? a / b : NaN);

  /* This year's rate against last year's. Nothing in both years means no change. */
  function index(top, bottom) {
    if (!has(top, bottom)) return null;
    if (Math.abs(top) < 1e-9 && Math.abs(bottom) < 1e-9) return 1;
    return bottom <= 1e-9 || top < -1e-9 ? null : top / bottom;
  }

  function altman(cur, type) {
    const model = Z_MODELS[type];
    const need = ["ca", "cl", "ta", "re", "ebit", "tl"];
    if (model.weights[4]) need.push("sales");
    if (model.equity === "market") need.push("mve");
    const gaps = missing(cur, {}, need, false);
    if (gaps.length) return { value: null, gaps, parts: [] };
    if (cur.ta <= 0 || cur.tl <= 0) return { value: null, gaps, parts: [], why: "Total assets and total liabilities must both be above zero." };
    const equity = model.equity === "market" ? cur.mve : cur.ta - cur.tl;
    const parts = [
      { label: "Working capital ÷ total assets", value: (cur.ca - cur.cl) / cur.ta },
      { label: "Retained earnings ÷ total assets", value: cur.re / cur.ta },
      { label: "Operating profit ÷ total assets", value: cur.ebit / cur.ta },
      { label: (model.equity === "market" ? "Market" : "Book") + " value of equity ÷ total liabilities", value: equity / cur.tl },
      { label: "Revenue ÷ total assets", value: model.weights[4] ? cur.sales / cur.ta : 0 },
    ].map((p, i) => ({ ...p, weight: model.weights[i], points: p.value * model.weights[i] })).filter(p => p.weight);
    const value = parts.reduce((s, p) => s + p.points, 0);
    return { value, gaps, parts, band: value < model.low ? "flag" : value > model.high ? "clear" : "watch" };
  }

  function beneish(cur, pri) {
    const gaps = missing(cur, pri, ["ar", "sales", "cogs", "ca", "ppe", "ta", "dep", "sga", "cl", "ltd"])
      .concat(missing(cur, pri, ["ico", "cfo"], false));
    if (gaps.length) return { value: null, gaps, parts: [] };
    const margin = y => per(y.sales - y.cogs, y.sales);
    const soft = y => 1 - per(y.ca + y.ppe, y.ta);
    const rate = y => (y.dep === 0 ? 0 : per(y.dep, y.ppe + y.dep));
    const debt = y => per(y.cl + y.ltd, y.ta);
    const v = {
      DSRI: index(per(cur.ar, cur.sales), per(pri.ar, pri.sales)),
      GMI: margin(cur) > 0 && margin(pri) > 0 ? margin(pri) / margin(cur) : null,
      AQI: index(soft(cur), soft(pri)),
      SGI: pri.sales > 0 && cur.sales > 0 ? cur.sales / pri.sales : null,
      DEPI: index(rate(pri), rate(cur)),
      SGAI: index(per(cur.sga, cur.sales), per(pri.sga, pri.sales)),
      LVGI: index(debt(cur), debt(pri)),
      TATA: cur.ta > 0 ? (cur.ico - cur.cfo) / cur.ta : null,
    };
    const parts = M_PARTS.map(p => ({ ...p, value: v[p.id], push: v[p.id] === null ? null : p.weight * (v[p.id] - p.neutral) }));
    const stuck = parts.filter(p => p.value === null);
    if (stuck.length) return { value: null, gaps, parts, why: "These figures don't give a usable ratio for: " + stuck.map(p => p.label.toLowerCase()).join(", ") + "." };
    const value = parts.reduce((s, p) => s + p.weight * p.value, -4.84);
    return { value, gaps, parts, band: value > M_CUT ? "flag" : "clear" };
  }

  function piotroski(cur, pri) {
    const test = (label, now, before, pass) => ({ label, pass: has(now, before) ? pass(now, before) : null });
    const more = (a, b) => a > b, less = (a, b) => a < b;
    const ratio = (y, a, b) => (has(y[a], y[b]) ? per(y[a], y[b]) : NaN);
    const margin = y => (has(y.sales, y.cogs) ? per(y.sales - y.cogs, y.sales) : NaN);
    const checks = [
      test("Made a profit", ratio(cur, "ni", "ta"), 0, more),
      test("Operations brought in cash", cur.cfo, 0, more),
      test("Return on assets went up", ratio(cur, "ni", "ta"), ratio(pri, "ni", "ta"), more),
      test("Cash was higher than profit", cur.cfo, cur.ni, more),
      test("Long-term debt fell relative to assets", ratio(cur, "ltd", "ta"), ratio(pri, "ltd", "ta"), less),
      test("Short-term bills are better covered", ratio(cur, "ca", "cl"), ratio(pri, "ca", "cl"), more),
      test("No new shares issued", cur.shares, pri.shares, (a, b) => a <= b),
      test("Gross margin went up", margin(cur), margin(pri), more),
      test("More sales from each unit of assets", ratio(cur, "sales", "ta"), ratio(pri, "sales", "ta"), more),
    ];
    const gaps = missing(cur, pri, ["ni", "ta", "ltd", "ca", "cl", "shares", "sales", "cogs"]).concat(missing(cur, pri, ["cfo"], false));
    const passed = checks.filter(c => c.pass).length, done = checks.filter(c => c.pass !== null).length;
    if (done < 9) return { value: null, gaps, checks, passed, done, why: gaps.length ? "" : "Some totals are zero, so not every check can be done." };
    return { value: passed, gaps, checks, passed, done, band: passed <= 2 ? "flag" : passed >= 8 ? "clear" : "watch" };
  }

  /* Figures that can't all be right, usually a typing slip or mixed-up units. */
  function slips(cur, pri) {
    const out = [];
    for (const [y, when] of [[cur, "this year"], [pri, "last year"]]) {
      const over = (parts, total, text) => {
        if (has(...parts.map(p => y[p]), y[total]) && parts.reduce((s, p) => s + y[p], 0) > y[total] * 1.0001) out.push(`${text} (${when})`);
      };
      over(["ca", "ppe"], "ta", "Current assets plus property come to more than total assets");
      over(["cl", "ltd"], "tl", "Current liabilities plus long-term debt come to more than total liabilities");
      over(["ar"], "ca", "Trade receivables are more than total current assets");
      for (const id of ["sales", "cogs", "sga", "dep", "ar", "ca", "ppe", "ta", "cl", "ltd", "tl", "shares", "mve"])
        if (has(y[id]) && y[id] < 0) out.push(`${LABEL[id]} is negative (${when}). Enter it as a positive number`);
    }
    return out;
  }

  /* Reads "1,234", "(1,234)", "AED 1 234.5" and "-". Returns null for blank, undefined if it isn't a number. */
  function readNumber(text) {
    let t = String(text).replace(/[\u2212\u2013\u2014]/g, "-").replace(/[\s\u00a0']/g, "");
    if (t === "") return null;
    if (t === "-") return 0;
    t = t.replace(/^(\(?-?)(?:[A-Z]{3}|[$£€])/i, "$1");
    const bracket = /^\((.+)\)$/.exec(t);
    if (bracket) t = "-" + bracket[1];
    if (/^-?\d{1,3}(,\d{2,3})*,\d{3}(\.\d+)?$/.test(t)) t = t.replace(/,/g, "");  // but not 1.234,5
    return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : undefined;
  }

  const api = { FIELDS, Z_MODELS, M_CUT, altman, beneish, piotroski, slips, readNumber };
  if (typeof module !== "undefined") module.exports = api;
  else root.Scores = api;
})(this);
