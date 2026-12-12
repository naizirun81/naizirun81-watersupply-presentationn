/* Pure calculation functions. Each returns null when an input is missing or invalid,
   so the slides show [ ] instead of NaN, Infinity or a wrong number. */
(function (global) {
  'use strict';

  /** Returns a finite number, or null. Accepts numeric strings ("300"), rejects "", "abc", NaN, Infinity. */
  function num(x) {
    if (typeof x === 'number') return Number.isFinite(x) ? x : null;
    if (typeof x === 'string' && x.trim() !== '') {
      var n = Number(x.trim());
      return Number.isFinite(n) ? n : null;
    }
    return null;
  }
  function pos(x) { var n = num(x); return n !== null && n > 0 ? n : null; }
  function nonNeg(x) { var n = num(x); return n !== null && n >= 0 ? n : null; }

  function getData(d) { return d || global.DATA; }

  /** Total storage in litres: all tanks at the mid-mountain station and the village. */
  function totalStorage(data) {
    var s = getData(data).system;
    var tanks = [].concat(s.stage2.tanks || [], s.stage3.tanks || []);
    var sum = 0;
    for (var i = 0; i < tanks.length; i++) {
      var t = pos(tanks[i]);
      if (t === null) return null;
      sum += t;
    }
    return sum;
  }

  /** Person-days of water in a volume at a daily allowance (L/person/day). */
  function personDays(volumeL, litresPerPersonDay) {
    var v = pos(volumeL), l = pos(litresPerPersonDay);
    return v === null || l === null ? null : v / l;
  }

  /** Days a full tank lasts for N people at L litres each per day: volume ÷ (N × L). */
  function storageDays(volumeL, people, litresPerPersonDay) {
    var v = pos(volumeL), n = pos(people), l = pos(litresPerPersonDay);
    if (v === null || n === null || l === null) return null;
    return v / (n * l);
  }

  /** Daily need in litres: N × L. */
  function dailyNeed(people, litresPerPersonDay) {
    var n = pos(people), l = pos(litresPerPersonDay);
    return n === null || l === null ? null : n * l;
  }

  /** Pump power in watts: P = ρ · g · Q · H / η (Q in m³/s, H in m, η as 0–1). */
  function pumpPowerW(rho, g, q, h, eta) {
    var r = pos(rho), gg = pos(g), qq = nonNeg(q), hh = nonNeg(h), e = pos(eta);
    if (r === null || gg === null || qq === null || hh === null || e === null || e > 1) return null;
    return r * gg * qq * hh / e;
  }

  /** qty × unit price. */
  function subtotal(qty, unitPrice) {
    var q = nonNeg(qty), p = nonNeg(unitPrice);
    return q === null || p === null ? null : q * p;
  }

  /** Quantity of a budget item, resolving calculated quantities (item 6: total pipe length). */
  function itemQty(item, data) {
    if (num(item.qty) !== null) return num(item.qty);
    if (item.qtyFrom === 'pipeLength') {
      var s = getData(data).system;
      var a = pos(s.stage1.pipeLengthM), b = pos(s.stage2.pipeLengthM);
      return a === null || b === null ? null : a + b;
    }
    return null;
  }

  /** Sum of subtotals; null if any item is incomplete. */
  function groupTotal(items, data) {
    if (!items || !items.length) return null;
    var sum = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var q = ('qtyFrom' in it) ? itemQty(it, data) : it.qty;
      var s = subtotal(q, it.unitPrice);
      if (s === null) return null;
      sum += s;
    }
    return sum;
  }

  function itemsInGroup(group, data) {
    return getData(data).budget.investment.filter(function (it) { return it.group === group; });
  }

  /** Contingency amount: pct % of A+B+C. */
  function contingencyAmount(data) {
    var d = getData(data);
    var base = groupTotal(d.budget.investment, d);
    var pct = nonNeg(d.budget.contingencyPct);
    return base === null || pct === null ? null : base * pct / 100;
  }

  /** Total investment = A+B+C + contingency. Null until every item and the contingency % are filled. */
  function investmentTotal(data) {
    var d = getData(data);
    var base = groupTotal(d.budget.investment, d);
    var c = contingencyAmount(d);
    return base === null || c === null ? null : base + c;
  }

  /** Number of investment rows that are complete: every item, plus the contingency % as the last row. */
  function investmentRowsComplete(data) {
    var d = getData(data);
    var n = 0;
    d.budget.investment.forEach(function (it) {
      if (subtotal(itemQty(it, d), it.unitPrice) !== null) n++;
    });
    if (nonNeg(d.budget.contingencyPct) !== null) n++;
    return n;
  }

  /** Monthly operating total; null if any month value is missing. */
  function operatingTotal(data) {
    var rows = getData(data).budget.operating;
    var sum = 0;
    for (var i = 0; i < rows.length; i++) {
      var m = nonNeg(rows[i].monthly);
      if (m === null) return null;
      sum += m;
    }
    return sum;
  }

  /** Money collected per month: W × C. */
  function monthlyCollection(workers, contribution) {
    var w = nonNeg(workers), c = nonNeg(contribution);
    return w === null || c === null ? null : w * c;
  }

  /** Months needed = total investment ÷ (W × C). Null if anything is missing or W × C = 0. */
  function monthsNeeded(total, workers, contribution) {
    var t = nonNeg(total), m = monthlyCollection(workers, contribution);
    if (t === null || m === null || m === 0) return null;
    return t / m;
  }

  /** Read a dotted path such as "location.village" or "budget.investment.3.unitPrice". */
  function get(path, data) {
    var parts = String(path).split('.');
    var v = getData(data);
    for (var i = 0; i < parts.length; i++) {
      if (v === null || v === undefined) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  function isMissing(v) {
    return v === null || v === undefined || (typeof v === 'string' && v.trim() === '') ||
      (typeof v === 'number' && !Number.isFinite(v));
  }

  /** Every data path that is still empty. */
  function missingFields(data) {
    var d = getData(data);
    var paths = [
      'meta.presenter', 'meta.currency',
      'location.village', 'location.suco', 'location.municipality',
      'village.population', 'village.currentWaterAccess', 'village.walkingTimeDistance', 'village.whoCarriesWater',
      'system.stage1.liftM', 'system.stage1.pipeLengthM', 'system.stage2.liftM', 'system.stage2.pipeLengthM',
      'system.midPumpMode', 'system.sourceRenewable', 'system.sourceFlowRate',
      'budget.contingencyPct',
      'funding.workers', 'funding.contributionPerMonth', 'funding.operatingPaidBy'
    ];
    var out = paths.filter(function (p) { return isMissing(get(p, d)); });
    d.budget.investment.forEach(function (it, i) {
      if (itemQty(it, d) === null && !it.qtyFrom) out.push('budget.investment.' + i + '.qty');
      if (isMissing(it.unitPrice)) out.push('budget.investment.' + i + '.unitPrice');
    });
    d.budget.operating.forEach(function (row, i) {
      if (isMissing(row.monthly)) out.push('budget.operating.' + i + '.monthly');
    });
    return out;
  }

  global.Calc = {
    num: num, totalStorage: totalStorage, personDays: personDays, storageDays: storageDays,
    dailyNeed: dailyNeed, pumpPowerW: pumpPowerW, subtotal: subtotal, itemQty: itemQty,
    groupTotal: groupTotal, itemsInGroup: itemsInGroup, contingencyAmount: contingencyAmount,
    investmentTotal: investmentTotal, investmentRowsComplete: investmentRowsComplete,
    operatingTotal: operatingTotal, monthlyCollection: monthlyCollection, monthsNeeded: monthsNeeded,
    get: get, isMissing: isMissing, missingFields: missingFields
  };
})(window);
