/* =====================================================================
   DATA FILE: the only file you need to edit to fill in missing values.
   ---------------------------------------------------------------------
   - Unknown values are `null`. They show on the slides as [ ] (amber in
     draft mode; press D to switch between draft and final).
   - Numbers: write them without quotes or thousands separators, e.g. 1250.
   - Text: write it in quotes, e.g. "Ermera".
   - Save the file and reload the presentation. Totals, storage days and
     months needed are calculated automatically.
   ===================================================================== */
window.DATA = {
  meta: {
    presenter: "Ray Silva",   // shown on the cover slide
    date: null,               // null = today's date, shown automatically in the chosen language; or write a fixed date, e.g. "14 March 2027"
    currency: null            // e.g. "USD" or "KRW" (used in the budget tables)
  },

  location: {
    village: "Omelai",        // Village name
    suco: "Molop",            // Suco name (the funders in Korea come from this suco)
    municipality: "Bobonaro", // Municipality name
    country: "Timor-Leste"
  },

  village: {
    population: null,         // N: number of people (slide 9)
    currentWaterAccess: null, // slide 3: how families get water now, and how long it takes
    walkingTimeDistance: null,// slide 15: current walking time / distance
    whoCarriesWater: null     // slide 15: who carries the water today
  },

  system: {
    stage1: { pumps: 1, liftM: null, pipeLengthM: null },                    // water source -> mid-mountain station
    stage2: { pumps: 2, tanks: [5000, 5000], liftM: null, pipeLengthM: null },// mid-mountain station -> village
    stage3: { pumps: 3, tanks: [15000] },                                    // village at the top
    midPumpMode: null,        // slide 8: a short sentence, e.g. "They alternate every week."
    sourceRenewable: null,    // slide 11: at the water source, next to the EDTL grid: "solar" or "wind" (still to decide)
    sourceFlowRate: null      // e.g. "1.5 L/s" (open question)
  },

  // Sphere humanitarian standard (source [4])
  standard: { minLpd: 15, targetLpd: 20 },

  // World Bank 2018 water-sector assessment (source [1])
  context: { urbanAccessPct: 91, ruralAccessPct: 60, sourceYear: 2018 },

  // Used on slide 9 only while village.population is still null.
  example: { population: 300 },

  budget: {
    // Slide 12. Quantities come from the plan; prices must come from real supplier quotations.
    // qty: null = still to be decided. unitPrice: null = no quotation yet.
    // Item 6 (pipes): if qty is null, it is calculated from stage1 + stage2 pipeLengthM.
    investment: [
      { no: 1,  group: "A", item: "Motor pump: Stage 1 (water source)",              qty: 1,    unit: "",  unitPrice: null },
      { no: 2,  group: "A", item: "Motor pump: Stage 2 (mid-mountain)",              qty: 2,    unit: "",  unitPrice: null },
      { no: 3,  group: "A", item: "Motor pump: village distribution",                qty: 3,    unit: "",  unitPrice: null },
      { no: 4,  group: "A", item: "Water tank 5,000 L",                              qty: 2,    unit: "",  unitPrice: null },
      { no: 5,  group: "A", item: "Water tank 15,000 L",                             qty: 1,    unit: "",  unitPrice: null },
      { no: 6,  group: "A", item: "Pipes: source → mid-station → village",           qty: null, unit: "m", unitPrice: null, qtyFrom: "pipeLength" },
      { no: 7,  group: "A", item: "Valves, check valves, fittings",                  qty: null, unit: "",  unitPrice: null },
      { no: 8,  group: "A", item: "Float switches / level control",                  qty: null, unit: "",  unitPrice: null },
      { no: 9,  group: "A", item: "Cables, switches, control panels",                qty: null, unit: "",  unitPrice: null },
      { no: 10, group: "A", item: "EDTL grid connection (water source, village)",    qty: 2,    unit: "",  unitPrice: null },
      { no: 11, group: "A", item: "Solar power system (mid-station, village)",       qty: 2,    unit: "",  unitPrice: null },
      { no: 12, group: "A", item: "Wind power system at the mid-station",           qty: 1,    unit: "",  unitPrice: null },
      { no: 13, group: "A", item: "Solar or wind power system at the water source",  qty: 1,    unit: "",  unitPrice: null },
      { no: 14, group: "B", item: "Pump houses / shelters (source, mid-station, village)", qty: 3, unit: "", unitPrice: null },
      { no: 15, group: "B", item: "Tank foundations / stands",                       qty: null, unit: "",  unitPrice: null },
      { no: 16, group: "B", item: "Pipe crossing over the river",                    qty: 1,    unit: "",  unitPrice: null },
      { no: 17, group: "B", item: "Village distribution pipes and tap points",       qty: null, unit: "",  unitPrice: null },
      { no: 18, group: "C", item: "Transport of materials up the mountain",          qty: null, unit: "",  unitPrice: null },
      { no: 19, group: "C", item: "Labour and installation",                         qty: null, unit: "",  unitPrice: null }
    ],
    // Last row (20): contingency (unexpected costs) as % of A+B+C, e.g. 10
    contingencyPct: null,

    // Slide 13: monthly operating cost, per month in the currency above.
    operating: [
      { no: 1, item: "EDTL electricity (water source and village)", how: "pump power (kW) × grid hours per day × 30 × EDTL price per kWh (solar and wind hours have no energy bill)", howIsPrompt: false, monthly: null },
      { no: 2, item: "Maintenance and spare parts",            how: "from supplier / mechanic estimate", howIsPrompt: true, monthly: null },
      { no: 3, item: "Operator allowance",                     how: "agreed by the village",             howIsPrompt: true, monthly: null },
      { no: 4, item: "Savings for future pump replacement",    how: "amount set aside each month",       howIsPrompt: true, monthly: null }
    ]
  },

  funding: {
    workers: null,              // W: number of people from the suco (Molop), working in South Korea, who contribute
    contributionPerMonth: null, // C: contribution per person per month (same currency as the budget)
    donor: null,                // name of the donor(s), the second source of funding (1. people from the suco in Korea, 2. donors, 3. Government of Timor-Leste (BTL))
    operatingPaidBy: null       // slide 14: "people from the suco working in Korea", "household fees in the village" or "both"
  },

  ui: {
    draftMode: true             // true = highlight missing values in amber. Press D to toggle live.
  }
};
