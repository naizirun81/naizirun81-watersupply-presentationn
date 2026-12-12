/* Interactive widgets: budget tables (table on wider containers, cards on phones),
   storage calculator, funding calculator, pump-failure demo, missing-data checklist.
   All generated text goes through I18n (English / Korean). */
(function (global) {
  'use strict';
  var D = global.DATA;
  var nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  var nf1 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

  function t(key, vars) { return global.I18n ? I18n.t(key, vars) : key; }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function ph(text) { return '<span class="ph">[' + (text ? esc(global.I18n ? I18n.ph(text) : text) : ' ') + ']</span>'; }
  function money(v) {
    if (v === null || v === undefined) return ph();
    var c = Bind.currency();
    return esc((c ? c + ' ' : '') + nf.format(Math.round(v * 100) / 100));
  }
  function qtyText(it) {
    var q = Calc.itemQty(it, D);
    var unit = it.unit ? ' ' + esc(it.unit) : '';
    return q === null ? ph() + unit : esc(nf.format(q)) + unit;
  }
  function priceText(it) {
    var p = Calc.num(it.unitPrice);
    var per = it.unit ? ' ' + esc(t('perUnit', { u: it.unit })) : '';
    return p === null ? ph() + per : money(p) + per;
  }
  function itemName(it) { return esc(global.I18n ? I18n.item(it.no, it.item) : it.item); }
  function currencyHead() {
    var c = Bind.currency();
    return c ? esc(c) : ph('currency');
  }
  function setOut(scope, name, html) {
    scope.querySelectorAll('[data-out="' + name + '"]').forEach(function (el) { el.innerHTML = html; });
  }
  /** Slide number of a slide id, from its position in the page. */
  function slideNo(id) {
    var all = Array.prototype.slice.call(document.querySelectorAll('.slide'));
    for (var i = 0; i < all.length; i++) if (all[i].getAttribute('data-id') === id) return i + 1;
    return '?';
  }

  /* ---------------- Investment budget ---------------- */
  var GROUPS = [
    { key: 'A', name: 'grpA', frag: 1 },
    { key: 'B', name: 'grpB', frag: 2 },
    { key: 'C', name: 'grpC', frag: 3 }
  ];

  function renderInvestment() {
    var host = document.querySelector('[data-widget="budget-investment"]');
    if (!host) return;
    var items = D.budget.investment;
    var pct = Calc.num(D.budget.contingencyPct);
    var cont = Calc.contingencyAmount(D);
    var total = Calc.investmentTotal(D);

    // Tables: one table from 42rem, two side-by-side tables from 70rem (see css: .budget-single / .budget-split)
    function head() {
      return '<thead><tr><th>' + t('thNo') + '</th><th>' + t('thItem') + '</th><th>' + t('thQty') + '</th>' +
        '<th class="r">' + t('thUnit') + ' [' + currencyHead() + ']</th><th class="r">' + t('thSub') + '</th></tr></thead>';
    }
    function groupRows(keys) {
      var r = '';
      GROUPS.filter(function (g) { return keys.indexOf(g.key) >= 0; }).forEach(function (g) {
        r += '<tr class="grp fragment" data-fragment="' + g.frag + '"><td colspan="5">' + t(g.name) + '</td></tr>';
        items.filter(function (it) { return it.group === g.key; }).forEach(function (it) {
          r += '<tr class="fragment" data-fragment="' + g.frag + '"><td class="no">' + it.no + '</td><td>' + itemName(it) + '</td>' +
            '<td>' + qtyText(it) + '</td><td class="r">' + priceText(it) + '</td>' +
            '<td class="r">' + money(Calc.subtotal(Calc.itemQty(it, D), it.unitPrice)) + '</td></tr>';
        });
      });
      return r;
    }
    var lastNo = items.length + 1;   // contingency is the row after the items
    var endRows = '<tr class="fragment" data-fragment="3"><td class="no">' + lastNo + '</td><td>' + t('contingency') + '</td>' +
      '<td>' + (pct === null ? ph() : esc(nf.format(pct))) + ' ' + t('pctOf') + '</td><td></td><td class="r">' + money(cont) + '</td></tr>' +
      '<tr class="tot fragment" data-fragment="3"><td></td><td>' + t('totalInv') + '</td><td></td><td></td><td class="r">' + money(total) + '</td></tr>';
    var tbl = '<table class="tbl budget-single">' + head() + '<tbody>' + groupRows(['A', 'B', 'C']) + endRows + '</tbody></table>' +
      '<div class="budget-split">' +
      '<table class="tbl">' + head() + '<tbody>' + groupRows(['A']) + '</tbody></table>' +
      '<table class="tbl">' + head() + '<tbody>' + groupRows(['B', 'C']) + endRows + '</tbody></table></div>';

    // Cards (phones)
    var c = '<ul class="bcards budget-cards">';
    GROUPS.forEach(function (g) {
      c += '<li class="bcard-group fragment" data-fragment="' + g.frag + '">' + t(g.name) + '</li>';
      items.filter(function (it) { return it.group === g.key; }).forEach(function (it) {
        c += '<li class="bcard fragment" data-fragment="' + g.frag + '"><span class="bc-name">' + it.no + '. ' + itemName(it) + '</span>' +
          '<span class="bc-k">' + t('thQty') + '</span><span class="bc-v">' + qtyText(it) + '</span>' +
          '<span class="bc-k">' + t('thUnit') + '</span><span class="bc-v">' + priceText(it) + '</span>' +
          '<span class="bc-k">' + t('thSub') + '</span><span class="bc-v">' + money(Calc.subtotal(Calc.itemQty(it, D), it.unitPrice)) + '</span></li>';
      });
    });
    c += '<li class="bcard fragment" data-fragment="3"><span class="bc-name">' + lastNo + '. ' + t('contingency') + '</span>' +
      '<span class="bc-k">' + t('pctOf') + '</span><span class="bc-v">' + (pct === null ? ph() : esc(nf.format(pct)) + ' %') + '</span>' +
      '<span class="bc-k">' + t('thSub') + '</span><span class="bc-v">' + money(cont) + '</span></li>';
    c += '<li class="bcard bcard-total fragment" data-fragment="3"><span class="bc-k">' + t('totalInvCard') + '</span><span class="bc-v">' + money(total) + '</span></li>';
    c += '</ul>';

    host.innerHTML = tbl + c;
    var slide = host.closest('.slide');
    var done = Calc.investmentRowsComplete(D);
    setOut(slide, 'priced', esc(t('complete', { n: done, total: lastNo })));
  }

  /* ---------------- Monthly operating budget ---------------- */
  function renderOperating() {
    var host = document.querySelector('[data-widget="budget-operating"]');
    if (!host) return;
    var rows = D.budget.operating;
    var total = Calc.operatingTotal(D);
    function text(r) { return global.I18n ? I18n.operating(r.no, r.item, r.how) : { item: r.item, how: r.how }; }
    function how(r) { var h = text(r).how; return r.howIsPrompt ? ph(h) : esc(h); }

    var tbl = '<table class="tbl hidden @2xl:table"><thead><tr><th>' + t('thNo') + '</th><th>' + t('thItem') + '</th><th>' + t('thHow') + '</th><th class="r">' + t('thMonth') + '</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      tbl += '<tr' + (r.no === 1 ? ' data-part="row-energy"' : '') + '><td class="no">' + r.no + '</td><td>' + esc(text(r).item) + '</td><td>' + how(r) + '</td><td class="r">' + money(Calc.num(r.monthly)) + '</td></tr>';
    });
    tbl += '<tr class="tot"><td></td><td>' + t('totalMonth') + '</td><td></td><td class="r">' + money(total) + '</td></tr></tbody></table>';

    var c = '<ul class="bcards @2xl:hidden">';
    rows.forEach(function (r) {
      c += '<li class="bcard"><span class="bc-name">' + r.no + '. ' + esc(text(r).item) + '</span>' +
        '<span class="bc-k" style="grid-column:1/-1">' + how(r) + '</span>' +
        '<span class="bc-k">' + t('thMonth') + '</span><span class="bc-v">' + money(Calc.num(r.monthly)) + '</span></li>';
    });
    c += '<li class="bcard bcard-total"><span class="bc-k">' + t('totalMonthCard') + '</span><span class="bc-v">' + money(total) + '</span></li></ul>';
    host.innerHTML = tbl + c;
  }

  /* ---------------- Pump energy: values still to be measured ---------------- */
  function renderMeasured() {
    var s = D.system;
    document.querySelectorAll('[data-calc="stageHeights"]').forEach(function (el) {
      var a = Calc.num(s.stage1.liftM), b = Calc.num(s.stage2.liftM);
      el.innerHTML = a === null || b === null ? ph('height of each stage in metres')
        : esc(t('stageHeights', { a: nf.format(a), b: nf.format(b) }));
    });
    document.querySelectorAll('[data-calc="pipeLengths"]').forEach(function (el) {
      var a = Calc.num(s.stage1.pipeLengthM), b = Calc.num(s.stage2.pipeLengthM);
      el.innerHTML = a === null || b === null ? ph('pipe length of each stage')
        : esc(t('pipeLengths', { a: nf.format(a), b: nf.format(b) }));
    });
  }

  /* ---------------- Storage calculator ---------------- */
  var storageUpdate = function () {};
  function initStorage() {
    var host = document.querySelector('[data-widget="storage"]');
    if (!host) return;
    var input = host.querySelector('[data-input="n"]');
    var range = host.querySelector('[data-input="n-range"]');
    var real = Calc.num(D.village.population);
    var start = real !== null && real > 0 ? real : D.example.population;
    input.value = start;
    if (range) range.value = start;

    function update() {
      var n = Calc.num(input.value);
      var volume = D.system.stage3.tanks[0];
      var lpd = D.standard.targetLpd;
      var daily = Calc.dailyNeed(n, lpd);
      var days = Calc.storageDays(volume, n, lpd);
      setOut(host, 'n', n !== null && n > 0 ? esc(nf.format(n)) : ph());
      setOut(host, 'daily', daily === null ? ph() : esc(nf.format(daily)));
      setOut(host, 'days', days === null ? ph() : esc(nf1.format(days)));
      var realN = Calc.num(D.village.population);
      var isExample = realN === null || n !== realN;
      var badge = host.querySelector('[data-part="example-badge"]');
      if (badge) badge.hidden = !isExample;
      var label = host.querySelector('[data-part="example-label"]');
      if (label) label.textContent = isExample ? t('exExample') : t('exOurs');
      host.setAttribute('data-days', days === null ? '' : String(days));
      if (global.Anims && Anims.setStorageLevel) Anims.setStorageLevel(days);
    }
    input.addEventListener('input', function () {
      if (range && Calc.num(input.value) !== null) range.value = input.value;
      update();
    });
    if (range) range.addEventListener('input', function () { input.value = range.value; update(); });
    storageUpdate = update;
    update();
  }

  /* ---------------- Funding calculator ---------------- */
  var fundingUpdate = function () {};
  function initFunding() {
    var host = document.querySelector('[data-widget="funding"]');
    if (!host) return;
    var w = host.querySelector('[data-input="w"]');
    var c = host.querySelector('[data-input="c"]');
    if (Calc.num(D.funding.workers) !== null) w.value = D.funding.workers;
    if (Calc.num(D.funding.contributionPerMonth) !== null) c.value = D.funding.contributionPerMonth;
    function update() {
      var W = Calc.num(w.value), C = Calc.num(c.value);
      if (W !== null && W < 0) W = null;
      if (C !== null && C < 0) C = null;
      var wc = Calc.monthlyCollection(W, C);
      var total = Calc.investmentTotal(D);
      var months = Calc.monthsNeeded(total, W, C);
      setOut(host, 'wc', wc === null ? ph() : money(wc));
      setOut(host, 'total', money(total));
      setOut(host, 'months', months === null ? ph() : esc(nf1.format(months) + ' ' + t('months')));
    }
    w.addEventListener('input', update);
    c.addEventListener('input', update);
    fundingUpdate = update;
    update();
  }

  /* ---------------- Pump failure demo ---------------- */
  var IMP = '<svg viewBox="0 0 24 24" aria-hidden="true"><g class="imp"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/></g></svg>' +
    '<svg class="pb-x" viewBox="0 0 24 24" aria-hidden="true"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>';
  var spins = new Map();
  var STATE_KEY = { running: 'pumpRunning', standby: 'pumpStandby', failed: 'pumpFailed' };

  function initPumps() {
    var host = document.querySelector('[data-widget="pump-demo"]');
    if (!host) return;
    var counts = { mid: D.system.stage2.pumps, village: D.system.stage3.pumps };
    host.querySelectorAll('.station').forEach(function (st) {
      var key = st.getAttribute('data-station');
      var row = st.querySelector('.pump-row');
      var html = '';
      for (var i = 0; i < counts[key]; i++) {
        html += '<button type="button" class="pump-btn" data-tap data-state="' + (i === 0 ? 'running' : 'standby') + '">' + IMP + '</button>';
      }
      row.innerHTML = html;
      row.addEventListener('click', function (e) {
        var btn = e.target.closest('.pump-btn');
        if (!btn) return;
        e.stopPropagation();
        var state = btn.getAttribute('data-state');
        if (state === 'running') {
          btn.setAttribute('data-state', 'failed');
          var next = row.querySelector('.pump-btn[data-state="standby"]');
          if (next) next.setAttribute('data-state', 'running');
        } else if (state === 'failed') {
          btn.setAttribute('data-state', row.querySelector('.pump-btn[data-state="running"]') ? 'standby' : 'running');
        } else if (state === 'standby' && !row.querySelector('.pump-btn[data-state="running"]')) {
          btn.setAttribute('data-state', 'running');
        }
        updatePumps(host);
      });
    });
    updatePumps(host);
  }

  function updatePumps(host) {
    host = host || document.querySelector('[data-widget="pump-demo"]');
    if (!host) return;
    host.querySelectorAll('.station').forEach(function (st) {
      var btns = Array.prototype.slice.call(st.querySelectorAll('.pump-btn'));
      var n = { running: 0, standby: 0, failed: 0 };
      btns.forEach(function (b, i) {
        var s = b.getAttribute('data-state');
        n[s]++;
        b.setAttribute('aria-label', t('pumpN', { n: i + 1, s: t(STATE_KEY[s]) }));
      });
      st.querySelector('.station-status').textContent =
        t('status', { r: n.running, s: n.standby }) + (n.failed ? t('statusFailed', { f: n.failed }) : '');
    });
    syncPumpSpin(host);
  }

  /** Spin impellers of running pumps (only while the reliability slide is on screen and motion is allowed). */
  function syncPumpSpin(host) {
    host = host || document.querySelector('[data-widget="pump-demo"]');
    if (!host || !global.anime) return;
    var active = host.closest('.slide').classList.contains('is-active');
    var allowMotion = !(global.Device && Device.reducedMotion());
    host.querySelectorAll('.pump-btn').forEach(function (b) {
      var imp = b.querySelector('.imp');
      var shouldSpin = active && allowMotion && b.getAttribute('data-state') === 'running';
      var anim = spins.get(imp);
      if (shouldSpin && !anim) {
        spins.set(imp, anime.animate(imp, { rotate: '1turn', duration: 1100, ease: 'linear', loop: true }));
      } else if (!shouldSpin && anim) {
        anim.revert();
        spins.delete(imp);
      }
    });
  }

  /* ---------------- Missing-data checklist ---------------- */
  // `on` lists the slides (by data-id) where each value is used; the numbers shown follow the page order.
  var CHECKS = [
    { item: 'Village / suco / municipality name', on: ['title', 'problem', 'community'], paths: ['location.village', 'location.suco', 'location.municipality'] },
    { item: 'Population (N)', on: ['storage'], paths: ['village.population'] },
    { item: 'Current way of getting water + time', on: ['problem', 'impact'], paths: ['village.currentWaterAccess', 'village.walkingTimeDistance'] },
    { item: 'Height of each stage (m)', on: ['energy'], paths: ['system.stage1.liftM', 'system.stage2.liftM'] },
    { item: 'Pipe length of each stage (m)', on: ['energy', 'budget-investment'], paths: ['system.stage1.pipeLengthM', 'system.stage2.pipeLengthM'] },
    { item: 'Source flow rate', on: ['questions'], paths: ['system.sourceFlowRate'] },
    { item: 'Solar or wind at the water source', on: ['power', 'budget-investment'], paths: ['system.sourceRenewable'] },
    { item: 'Supplier prices', on: ['budget-investment', 'budget-operating'], prices: true },
    { item: 'Number of people from the suco in Korea contributing (W) and contribution (C)', on: ['funding'], paths: ['funding.workers', 'funding.contributionPerMonth'] }
  ];

  function renderChecklist() {
    var host = document.querySelector('[data-widget="checklist"]');
    if (!host) return;
    var rows = CHECKS.map(function (c, i) {
      var value, done;
      if (c.prices) {
        var all = D.budget.investment.map(function (it) { return it.unitPrice; })
          .concat(D.budget.operating.map(function (r) { return r.monthly; }));
        var have = all.filter(function (v) { return !Calc.isMissing(v); }).length;
        done = have === all.length;
        value = t('entered', { a: have, b: all.length });
      } else {
        var vals = c.paths.map(function (p) { return Calc.get(p, D); });
        done = vals.every(function (v) { return !Calc.isMissing(v); });
        value = vals.filter(function (v) { return !Calc.isMissing(v); }).map(function (v) { return typeof v === 'number' ? nf.format(v) : v; }).join(' · ');
      }
      var name = global.I18n ? I18n.check(i, c.item) : c.item;
      return { name: name, slides: c.on.map(slideNo).join(', '), done: done, value: value };
    });
    var tbl = '<table class="tbl hidden @xs:table"><thead><tr><th>' + t('chkItem') + '</th><th>' + t('chkSlide') + '</th><th>' + t('chkValue') + '</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      tbl += '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.slides) + '</td><td>' +
        (r.done ? '<span class="check-ok" aria-label="' + esc(t('filled')) + '">✓</span> ' + esc(r.value) : (r.value ? esc(r.value) + ' ' : '') + ph()) + '</td></tr>';
    });
    tbl += '</tbody></table>';
    var c = '<ul class="bcards @xs:hidden">';
    rows.forEach(function (r) {
      c += '<li class="bcard"><span class="bc-name">' + esc(r.name) + '</span><span class="bc-k">' + esc(t('chkUsed', { s: r.slides })) + '</span>' +
        '<span class="bc-v">' + (r.done ? '<span class="check-ok">✓</span> ' + esc(r.value) : ph()) + '</span></li>';
    });
    host.innerHTML = tbl + c + '</ul>';
  }

  function renderAll() {
    renderInvestment();
    renderOperating();
    renderMeasured();
    renderChecklist();
  }

  /** Language changed: rebuild generated text; inputs keep their values. */
  function refreshLang() {
    renderAll();
    storageUpdate();
    fundingUpdate();
    updatePumps();
  }

  function init() {
    renderAll();
    initStorage();
    initFunding();
    initPumps();
  }

  global.Widgets = { init: init, renderAll: renderAll, refreshLang: refreshLang, syncPumpSpin: syncPumpSpin, updatePumps: updatePumps };
})(window);
