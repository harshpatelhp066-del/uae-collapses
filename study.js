/* The experiments. Uses the same scoring code as the Red Flags calculator. */
(function (root) {
  "use strict";
  const node = typeof module !== "undefined";
  const S = node ? require("./scores.js") : root.Scores, D = node ? require("./data.js") : root.Data;

  /* 1. As published */
  function published(key) {
    const cur = D.year(key, 0), pri = D.year(key, 1);
    return { z: S.altman(cur, "other"), m: S.beneish(cur, pri), f: S.piotroski(cur, pri), zPrior: S.altman(pri, "other") };
  }

  /* 2. Every sensible reading of the NMC 2018 accounts. Each choice lists [this year, last year] changes. */
  const v = (id, a, b) => ({ [id]: [a, b] });
  const CHOICES = [
    { name: "Net profit", options: [["Whole group", {}], ["Parent's share only", { ...v("ni", 248653, 185970), ...v("ico", 248653, 185970) }]] },
    { name: "Trade receivables", options: [["Customers only", {}], ["Customers and related parties", v("ar", 549567, 441922)], ["All receivables and prepayments", v("ar", 639124, 518842)]] },
    { name: "Selling and admin costs", options: [["As reported", {}], ["Less supplier repayments", v("sga", 387657, 288062)]] },
    { name: "Depreciation", options: [["Depreciation only", {}], ["With amortisation", v("dep", 100363, 70883)]] },
    { name: "Operating profit", options: [["As reported", {}], ["Before deal costs and impairment", v("ebit", 387009, 282504)], ["Without other income", v("ebit", 290608, 220322)]] },
    { name: "Long-term debt", options: [["Loans, bonds and leases", {}], ["Loans and bonds only", v("ltd", 1443844, 987840)], ["With option redemption payable", v("ltd", 1467018, 1000568)]] },
    { name: "Operating cash", options: [["After tax and staff benefits", {}], ["Before them", v("cfo", 398275, 285337)], ["After interest paid", v("cfo", 295000, 223385)]] },
    { name: "Asset held for sale", options: [["Outside current assets", {}], ["Inside current assets", v("ca", 1391492, 1128504)]] },
  ];
  function everyReading() {
    let combos = [[]];
    for (const c of CHOICES) combos = combos.flatMap(k => c.options.map((_, i) => [...k, i]));
    return combos.map(pick => {
      const cur = D.year("nmc2018", 0), pri = D.year("nmc2018", 1);
      pick.forEach((o, c) => { for (const [id, [a, b]] of Object.entries(CHOICES[c].options[o][1])) { cur[id] = a; pri[id] = b; } });
      return { pick, z: S.altman(cur, "other"), m: S.beneish(cur, pri), f: S.piotroski(cur, pri) };
    });
  }

  /* 3. NMC 2018 with the debt the regulator says was really there.
     soonShare: how much of the hidden term loans fell due within a year (not published).
     share: how much of the hidden debt to add, from 0 to 1.
     backed: how much of the hidden borrowing was matched by real assets missing from the accounts (not known). */
  function honest(soonShare, backed, share = 1) {
    const cur = D.year("nmc2018", 0), t = D.TRUE_DEBT;
    const loans = (t.termLoans.found - t.termLoans.reported) * share, short = (t.shortTerm.found - t.shortTerm.reported) * share, all = loans + short;
    cur.cl += short + loans * soonShare;
    cur.ltd += loans * (1 - soonShare);
    cur.tl += all;
    cur.ta += all * backed;          // counted as long-lived assets, not cash
    cur.re -= all * (1 - backed);    // the rest is a loss that was never shown
    return { cur, z: S.altman(cur, "other"), hidden: all };
  }

  /* 4. Arabtec 2017 if the losses it cleared by cancelling shares had stayed on the books */
  function lossesKept() {
    const cur = D.year("arabtec2017", 0);
    cur.re -= D.ARABTEC_LOSSES_CLEARED;
    return S.altman(cur, "other");
  }

  const api = { lossesKept, published, everyReading, CHOICES, honest };
  if (node) module.exports = api; else root.Study = api;
})(this);
