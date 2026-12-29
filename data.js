/* Every figure used in the study, exactly as printed in the source named, with its page.
   Each entry is [this year, last year, printed page]. */
(function (root) {
  "use strict";
  const COMPANIES = {
    nmc2018: {
      name: "NMC Health", year: "2018", unit: "US$'000", role: "collapsed", opinion: "Clean",
      source: "Annual Report 2018", url: "https://www.annualreports.com/HostedData/AnnualReports/PDF/LSE_NMC_2018.pdf",
      f: {
        sales: [2057253, 1603396, 96], cogs: [1216126, 968044, 96], sga: [442966, 335168, 96], dep: [81569, 58107, 96],
        ebit: [379819, 273525, 96], ico: [251909, 209181, 96], ni: [251909, 209181, 96], ar: [542221, 440146, 140],
        ca: [1391492, 1124811, 98], ppe: [829900, 607092, 98], ta: [3872415, 2939008, 98], cl: [960063, 703763, 98],
        ltd: [1446839, 987840, 98], tl: [2515652, 1794382, 98], re: [626015, 603240, 98], cfo: [387820, 277511, 101],
        shares: [208237, 204423, 142],
      },
      equity: [1356763, 1144626],
    },
    nmc2013: {
      name: "NMC Health", year: "2013", unit: "US$'000", role: "collapsed",
      source: "Full-year results, 25 February 2014 (pages of the PDF)", url: "https://web.archive.org/web/20201024171612/https://nmc.ae/finance/news/Full%20Year%20Results%202013%20-%20NMC%20Health%20plc%2025-FEB-2014.pdf",
      f: {
        sales: [550878, 490053, 16], cogs: [365336, 329800, 16], sga: [119562, 105055, 16], dep: [9663, 7038, 16],
        ebit: [83067, 72581, 16], ico: [69143, 59766, 16], ni: [69143, 59766, 16], ar: [145993, 158463, 43],
        ca: [540454, 512911, 17], ppe: [273792, 201653, 17], ta: [815262, 715580, 17], cl: [253822, 255690, 17],
        ltd: [161845, 118428, 17], tl: [426111, 383977, 17], re: [187519, 130952, 17], cfo: [85071, 35267, 19],
        shares: [185714, 185714, 46],
      },
      equity: [389151, 331603],
    },
    arabtec2017: {
      name: "Arabtec", year: "2017", unit: "AED'000", role: "collapsed", opinion: "Qualified",
      source: "2017 financial statements", url: "https://feeds.dfm.ae/documents/2018/Mar/15/9784131d-116e-48c1-a0b4-28e7db0b3ba4/ARTC_ANN_FS_E_15_03_2018.pdf",
      f: {
        sales: [9141137, 8185816, 11], cogs: [8681417, 9100656, 11], sga: [319314, 472209, 11], dep: [174872, 250821, 15],
        ebit: [170776, -3394800, 11], ico: [96921, -3511227, 11], ni: [96921, -3511227, 11], ar: [5288516, 4285974, 10],
        ca: [9039364, 7094327, 10], ppe: [754393, 847586, 10], ta: [11942911, 9923503, 10], cl: [9225097, 9264367, 10],
        ltd: [790338, 317724, 10], tl: [10602413, 10174196, 10], re: [120152, -4645248, 10], cfo: [-1336917, 23459, 15],
        shares: [1500000, 4615065, 73],
      },
      equity: [1340498, -250693],
    },
    arabtec2018: {
      name: "Arabtec", year: "2018", unit: "AED'000", role: "collapsed", opinion: "Qualified",
      source: "2019 financial statements (2018 columns)", url: "https://feeds.dfm.ae/documents/2020/Jun/14/46f335ce-c87a-4644-91e4-52457cdc6cd1/ARTC_FS_ANN_E_14_06_2020.pdf",
      note: "Last year's figures are from the 2017 financial statements, so pages are for 2018 only.",
      f: {
        sales: [9852989, 9141137, 14], cogs: [9217754, 8681417, 14], sga: [298634, 319314, 14], dep: [168560, 174872, 17],
        ebit: [355626, 170776, 14], ico: [256616, 96921, 14], ni: [256616, 96921, 14], ar: [5037753, 5288516, 12],
        ca: [8487039, 9039364, 12], ppe: [638874, 754393, 12], ta: [11035107, 11942911, 12], cl: [8495659, 9225097, 13],
        ltd: [559911, 790338, 13], tl: [9632849, 10602413, 13], re: [189793, 120152, 13], cfo: [923845, -1336917, 17],
        shares: [1500000, 1500000, 13],
      },
      equity: [1402258, 1340498],
    },
    arabtec2019: {
      name: "Arabtec", year: "2019", unit: "AED'000", role: "collapsed", opinion: "Qualified, with a warning about survival",
      source: "2019 financial statements", url: "https://feeds.dfm.ae/documents/2020/Jun/14/46f335ce-c87a-4644-91e4-52457cdc6cd1/ARTC_FS_ANN_E_14_06_2020.pdf",
      f: {
        sales: [7786067, 9852989, 14], cogs: [8117120, 9217754, 14], sga: [374749, 298634, 14], dep: [160129, 168560, 17],
        ebit: [-601484, 355626, 14], ico: [-848729, 256616, 14], ni: [-848729, 256616, 14], ar: [4577426, 5037753, 12],
        ca: [7872418, 8487039, 12], ppe: [512196, 638874, 12], ta: [10251612, 11035107, 12], cl: [8877113, 8495659, 13],
        ltd: [277110, 559911, 13], tl: [9807694, 9632849, 13], re: [-671251, 189793, 13], cfo: [-39681, 923845, 17],
        shares: [1500000, 1500000, 13],
      },
      equity: [443918, 1402258],
    },
    mediclinic: {
      name: "Mediclinic", year: "to March 2017", unit: "£m", role: "survived", opinion: "Clean",
      source: "Annual Report 2017", url: "https://examples.integratedreporting.ifrs.org/wp-content/uploads/2022/07/Mediclinic_Annual-Report_2017.pdf",
      f: {
        sales: [2749, 2107, 144], cogs: [1696, 1264, 144], sga: [689, 554, 144], dep: [119, 84, 198],
        ebit: [362, 288, 144], ico: [243, 190, 144], ni: [243, 190, 144], ar: [425, 380, 179],
        ca: [1069, 931, 143], ppe: [3703, 3199, 143], ta: [7422, 6549, 143], cl: [590, 787, 143],
        ltd: [1961, 1524, 143], tl: [3258, 2979, 143], re: [5525, 5320, 143], cfo: [394, 320, 148],
        shares: [737.243810, 737.243810, 181],
      },
      equity: [4164, 3570],
    },
    aster: {
      name: "Aster DM Healthcare", year: "to March 2018", unit: "₹m", role: "survived", opinion: "Clean",
      source: "Annual Report 2017-18", url: "https://bseindia.com/bseplus/AnnualReport/540975/5409750318.pdf",
      f: {
        sales: [67211.61, 59312.87, 165], cogs: [20589.44, 18873.27, 165], sga: [40494.32, 37118.40, 165], dep: [2806.66, 3104.15, 197],
        ebit: [3604.76, 462.91, 165], ico: [2816.81, 975.32, 165], ni: [2816.81, 975.32, 165], ar: [15463.93, 12876.18, 164],
        ca: [28689.83, 24724.56, 164], ppe: [33672.23, 30565.69, 164], ta: [74842.38, 68072.77, 164], cl: [22234.85, 22012.24, 164],
        ltd: [15778.52, 18905.06, 164], tl: [42942.06, 45566.00, 164], re: [-5408.54, -8103.82, 167], cfo: [5373.52, 3607.91, 169],
        shares: [505.23, 403.22, 166],
      },
      equity: [31900.32, 22506.77],
    },
    orascom: {
      name: "Orascom Construction", year: "2018", unit: "US$m", role: "survived", opinion: "Clean",
      source: "2018 audited financial statements", url: "https://orascom.com/wp-content/uploads/FY-2018-Audited-Financial-Statements.pdf",
      f: {
        sales: [3013.5, 3678.7, 10], cogs: [2673.4, 3354.0, 10], sga: [181.3, 153.9, 10], dep: [40.0, 37.2, 12],
        ebit: [167.1, 175.7, 10], ico: [154.7, 85.1, 10], ni: [154.7, 85.1, 10], ar: [1340.7, 1279.4, "34, 9"],
        ca: [2455.7, 2305.1, 9], ppe: [159.3, 155.4, 9], ta: [3099.4, 2946.4, 9], cl: [2579.3, 2482.8, 9],
        ltd: [2.3, 11.3, 9], tl: [2627.9, 2543.9, 9], re: [170.5, -201.6, 9], cfo: [-53.9, 1.3, 12],
        shares: [116.761379, 116.761379, 38],
      },
      equity: [471.5, 402.5],
    },
  };

  /* FCA Final Notice, NMC Health plc, 30 August 2023, Table A, page 10. US$'000 at 31 December 2018. */
  const TRUE_DEBT = {
    url: "https://www.fca.org.uk/publication/final-notices/nmc-health-plc-2023.pdf",
    termLoans: { reported: 1040754, found: 3709382 },
    shortTerm: { reported: 168950, found: 1414342 },
    bonds: { reported: 783009, found: 783009 },
    total: { reported: 1992713, found: 5906733 },
  };

  /* Arabtec cancelled shares in 2017 to clear these losses (2017 statements, page 13). AED'000. */
  const ARABTEC_LOSSES_CLEARED = 4645250;

  const year = (key, i) => Object.fromEntries(Object.entries(COMPANIES[key].f).map(([k, v]) => [k, v[i]]));
  const api = { COMPANIES, TRUE_DEBT, ARABTEC_LOSSES_CLEARED, year };
  if (typeof module !== "undefined") module.exports = api; else root.Data = api;
})(this);
