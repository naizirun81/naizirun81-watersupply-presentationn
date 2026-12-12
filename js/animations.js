/* Per-slide animations built with Anime.js v4 (global `anime` from the UMD bundle).
   Each slide has segments: segment 0 plays when the slide opens, segment k when fragment k appears.
   - play(k): animate segment k
   - settle(f): jump to the end state of segments 0..f (used when going back, on rotation, and with reduced motion)
   Everything created for a slide is reverted when the slide is left. */
(function (global) {
  'use strict';
  var A = global.anime;
  var hasAnime = !!(A && A.animate);
  var active = [];      // animations for the current slide
  var currentEl = null;

  function t(k) { return global.I18n ? I18n.t(k) : k; }
  function reduced() { return global.Device ? Device.reducedMotion() : false; }
  function coarse() { return global.Device ? Device.coarse() : false; }

  /* ---------- helpers bound to a context ---------- */
  function makeCtx(el, instant) {
    var ctx = {
      el: el,
      instant: instant || reduced(),
      q: function (sel) { return el.querySelector(sel); },
      qa: function (sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); },
      svg: function () {
        var d = el.querySelector('[data-diagram]');
        return d ? Diagram.visibleSvg(d) : null;
      },
      part: function (name, scope) {
        var root = scope || ctx.svg() || el;
        return Array.prototype.slice.call(root.querySelectorAll('[data-part="' + name + '"]'));
      },
      anim: function (targets, params) {
        if (!hasAnime) return null;
        if (targets && targets.length === 0) return null;
        var a = A.animate(targets, params);
        active.push(a);
        if (ctx.instant) a.complete();
        return a;
      },
      tl: function (params) {
        if (!hasAnime) return null;
        var t = A.createTimeline(params || {});
        active.push(t);
        return t;
      },
      finish: function (t) { if (t && ctx.instant) t.complete(); return t; },
      loop: function (targets, params) {
        if (!hasAnime || reduced()) return null;
        if (targets && targets.length === 0) return null;
        params.loop = true;
        var a = A.animate(targets, params);
        active.push(a);
        return a;
      },
      count: function (nodes, opts) {
        nodes.forEach(function (n) {
          var to = parseFloat(n.getAttribute('data-count-to'));
          var suffix = n.getAttribute('data-suffix') || '';
          var fmt = new Intl.NumberFormat('en-US');
          if (ctx.instant || !hasAnime) { n.textContent = fmt.format(to) + suffix; return; }
          var o = { v: 0 };
          var a = A.animate(o, {
            v: to, duration: (opts && opts.duration) || 1100, delay: (opts && opts.delay) || 0, ease: 'outQuart',
            onUpdate: function () { n.textContent = fmt.format(Math.round(o.v)) + suffix; },
            onComplete: function () { n.textContent = fmt.format(to) + suffix; }
          });
          active.push(a);
        });
      }
    };
    return ctx;
  }

  function resetCounters(el) {
    el.querySelectorAll('[data-count-to]').forEach(function (n) {
      n.textContent = new Intl.NumberFormat('en-US').format(parseFloat(n.getAttribute('data-count-to'))) + (n.getAttribute('data-suffix') || '');
    });
  }

  /* ---------- diagram building blocks ---------- */
  function drawPipe(ctx, name, duration, delay) {
    return ctx.anim(ctx.part(name), { strokeDashoffset: [1, 0], duration: duration || 1100, delay: delay || 0, ease: 'inOutSine' });
  }
  function fillTank(ctx, names, duration, delay) {
    var t = [];
    names.forEach(function (n) { t = t.concat(ctx.part(n).map(function (g) { return g.querySelector('.water-fill'); })); });
    return ctx.anim(t, { scaleY: [0, 1], duration: duration || 900, delay: delay || 0, ease: 'outQuad' });
  }
  function spin(ctx, names) {
    var t = [];
    names.forEach(function (n) { t = t.concat(ctx.part(n).map(function (g) { return g.querySelector('.impeller'); })); });
    ctx.loop(t, { rotate: '1turn', duration: 1000, ease: 'linear' });
  }
  function pulse(ctx, name, delay) {
    if (coarse()) return; // simplified on touch devices
    var p = ctx.part('pulse-' + name);
    ctx.anim(p, { opacity: [0, 0.85], duration: 300, delay: delay || 0 });
    ctx.loop(p, { strokeDashoffset: [0, -0.124], duration: 1600, ease: 'linear' });
  }

  /* ---------- per-slide definitions, keyed by the slide's data-id ---------- */
  var S = {};

  // Cover: the water line climbs the mountain, station by station
  S.cover = {
    seg: [function (ctx) {
      ctx.anim(ctx.qa('.cover-text > *'), { opacity: [0, 1], translateY: ['0.3em', 0], duration: 700, delay: A ? A.stagger(140) : 0, ease: 'outQuad' });
      ctx.anim(ctx.part('cover-flow', ctx.el), { strokeDashoffset: [1, 0], duration: 2400, delay: 300, ease: 'inOutSine' });
      var st = ctx.part('cover-st', ctx.el);
      ctx.anim(st, { opacity: [0, 1], scale: [0.4, 1], duration: 420, delay: A ? A.stagger(1050, { start: 250 }) : 0, ease: 'outBack' });
    }]
  };

  // Title: water climbs the mountain
  S.title = {
    seg: [function (ctx) {
      var title = ctx.qa('.title-hero, .title-sub');
      ctx.anim(title, { opacity: [0, 1], translateY: ['0.3em', 0], duration: 700, delay: A ? A.stagger(120) : 0, ease: 'outQuad' });
      fillTank(ctx, ['tank-src'], 500, 200);
      drawPipe(ctx, 'pipe-1', 1200, 500);
      fillTank(ctx, ['tank-mid-a', 'tank-mid-b'], 700, 1600);
      drawPipe(ctx, 'pipe-2', 1100, 2100);
      fillTank(ctx, ['tank-village'], 800, 3100);
      drawPipe(ctx, 'dist', 600, 3700);
      spin(ctx, ['pump-src', 'pump-mid-1', 'pump-v-1']);
    }]
  };

  // Problem: the drop falls (gravity), the uphill path is crossed out
  S.problem = {
    seg: [null, null, function (ctx) {
      ctx.anim(ctx.part('drop', ctx.el), { opacity: [0, 1, 1, 0], translateY: [0, 120], translateX: [0, -70], duration: 1300, ease: 'inQuad' });
      ctx.anim(ctx.part('cross', ctx.el), { opacity: [0, 1], scale: [0.6, 1], duration: 400, delay: ctx.instant ? 0 : 900, ease: 'outBack' });
    }]
  };

  // Context: bars grow and count up
  S.context = {
    seg: [function (ctx) {
      ctx.anim(ctx.part('bar-urban', ctx.el), { width: ['0%', '91%'], duration: 1100, ease: 'outQuart' });
      ctx.anim(ctx.part('bar-rural', ctx.el), { width: ['0%', '60%'], duration: 1100, delay: ctx.instant ? 0 : 150, ease: 'outQuart' });
      ctx.count(ctx.qa('.bars [data-count-to]'));
    }]
  };

  // Goal: bottles fill (15 L, then +5 L)
  S.goal = {
    seg: [null, function (ctx) {
      var w = ctx.qa('.bottle:not(.extra) .b-water');
      ctx.anim(w, { scaleY: [0, 1], duration: 420, delay: A.stagger(55), ease: 'outQuad' });
    }, function (ctx) {
      var b = ctx.qa('.bottle.extra');
      ctx.anim(b, { opacity: [0, 1], duration: 300, delay: A.stagger(70) });
      ctx.anim(ctx.qa('.bottle.extra .b-water'), { scaleY: [0, 1], duration: 420, delay: A.stagger(70, { start: 200 }), ease: 'outQuad' });
    }]
  };

  // Solution: stage by stage
  function stageActive(ctx, n) {
    ctx.qa('[data-stage]').forEach(function (r) { r.classList.toggle('is-active', r.getAttribute('data-stage') === String(n)); });
    ctx.qa('.d-label').forEach(function (l) { l.classList.remove('is-active'); });
    ctx.qa('.d-label[data-part="label-' + n + '"]').forEach(function (l) { l.classList.add('is-active'); });
  }
  S.solution = {
    seg: [function (ctx) {
      fillTank(ctx, ['tank-src'], 400);
    }, function (ctx) {
      stageActive(ctx, 1);
      spin(ctx, ['pump-src']);
      drawPipe(ctx, 'pipe-1', 1300);
      pulse(ctx, 'pipe-1', 1300);
      fillTank(ctx, ['tank-mid-a', 'tank-mid-b'], 900, ctx.instant ? 0 : 1200);
    }, function (ctx) {
      stageActive(ctx, 2);
      spin(ctx, ['pump-mid-1']);
      drawPipe(ctx, 'pipe-2', 1200);
      pulse(ctx, 'pipe-2', 1200);
      fillTank(ctx, ['tank-village'], 900, ctx.instant ? 0 : 1100);
    }, function (ctx) {
      stageActive(ctx, 3);
      spin(ctx, ['pump-v-1']);
      drawPipe(ctx, 'dist', 800);
      pulse(ctx, 'dist', 800);
    }, function (ctx) {
      stageActive(ctx, 0);
      ctx.count(ctx.qa('.totals [data-count-to]'), { duration: 1200 });
    }],
    reset: function (el) {
      el.querySelectorAll('[data-stage]').forEach(function (r) { r.classList.remove('is-active'); });
      el.querySelectorAll('.d-label').forEach(function (l) { l.classList.remove('is-active'); });
    }
  };

  // Why stages: one big pump becomes three steps
  S.stages = {
    seg: [function (ctx) {
      ctx.anim(ctx.qa('.st-arrow'), { opacity: [0, 1], duration: 500 });
    }, function (ctx) {
      ctx.anim(ctx.part('one-pump', ctx.el), { opacity: [1, 0.22], duration: 500 });
      ctx.anim(ctx.part('steps', ctx.el), { opacity: [0, 1], duration: 300 });
      ctx.anim(ctx.qa('.st-step'), { opacity: [1, 1], strokeDashoffset: [1, 0], duration: 1200, ease: 'inOutSine' });
      ctx.anim(ctx.qa('.st-tank'), { opacity: [0, 1], duration: 350, delay: A.stagger(300, { start: ctx.instant ? 0 : 450 }) });
    }, null, function (ctx) {
      ctx.count(ctx.qa('.case-card [data-count-to]'));
    }]
  };

  // Reliability: float switch stops the pump
  S.reliability = {
    seg: [function () { Widgets.syncPumpSpin(); }, null, null, function (ctx) {
      var status = ctx.q('[data-part="ft-status"]');
      ctx.anim(ctx.part('ft-water', ctx.el), { scaleY: [0.25, 0.83], duration: 1600, ease: 'inOutSine' });
      ctx.anim(ctx.part('ft-float', ctx.el), {
        translateY: [0, -68], duration: 1600, ease: 'inOutSine',
        onComplete: function () { if (status) status.textContent = t('ftStopped'); }
      });
      if (ctx.instant && status) status.textContent = t('ftStopped');
    }],
    reset: function (el) {
      var s = el.querySelector('[data-part="ft-status"]');
      if (s) s.textContent = t('ftRunning');
    },
    leave: function () { setTimeout(function () { Widgets.syncPumpSpin(); }, 0); }
  };

  // Storage: tank fills, person-days count up
  S.storage = {
    seg: [function (ctx) {
      ctx.anim(ctx.part('stk-water', ctx.el), { scaleY: [0, 1], duration: 1200, ease: 'outQuad' });
    }, function (ctx) {
      ctx.count(ctx.qa('[data-fragment="1"] [data-count-to]'));
    }, function (ctx) {
      ctx.count(ctx.qa('[data-fragment="2"] [data-count-to]'));
    }]
  };

  // Formula: highlight each symbol
  function hi(ctx, sym) {
    ctx.qa('.formula .sym').forEach(function (s) { s.classList.toggle('is-hi', s.getAttribute('data-sym') === sym); });
  }
  S.energy = {
    seg: [null,
      function (ctx) { hi(ctx, 'rho'); },
      function (ctx) { hi(ctx, 'g'); },
      function (ctx) { hi(ctx, 'Q'); },
      function (ctx) { hi(ctx, 'H'); },
      function (ctx) { hi(ctx, 'eta'); },
      function (ctx) { hi(ctx, null); }],
    reset: function (el) { el.querySelectorAll('.formula .sym').forEach(function (s) { s.classList.remove('is-hi'); }); }
  };

  // Power: the mountain again; each station's power sources switch on in turn, then night and day
  var pw = {};          // loops of the solar-driven parts, paused at night (fragment 3)
  function chips(ctx, n) {
    ctx.anim(ctx.qa('.power-card[data-station="' + n + '"] .chip'), { opacity: [0, 1], scale: [0.6, 1], duration: 420, delay: A ? A.stagger(140) : 0, ease: 'outBack' });
  }
  function cardActive(ctx, n) {
    ctx.qa('.power-card').forEach(function (c) { c.classList.toggle('is-active', c.getAttribute('data-station') === String(n)); });
  }
  function parts(ctx, names) {
    var t = [];
    names.forEach(function (n) { t = t.concat(ctx.part(n)); });
    return t;
  }
  function pop(ctx, names, delay) {
    ctx.anim(parts(ctx, names), { opacity: [0, 1], scale: [0.5, 1], duration: 480, delay: A ? A.stagger(150, { start: delay || 0 }) : 0, ease: 'outBack' });
  }
  /** Wires appear, then current runs along them; returns the current loops by id. */
  function power(ctx, ids, delay) {
    var out = {};
    ctx.anim(parts(ctx, ids.map(function (i) { return 'wire-' + i; })), { opacity: [0, 1], duration: 300, delay: delay || 0 });
    ctx.anim(parts(ctx, ids.map(function (i) { return 'cur-' + i; })), { opacity: [0, 1], duration: 300, delay: (delay || 0) + 150 });
    ids.forEach(function (i) { out[i] = ctx.loop(ctx.part('cur-' + i), { strokeDashoffset: [0, -0.2], duration: 900, ease: 'linear' }); });
    return out;
  }
  function spinning(ctx, names) {
    var t = [];
    names.forEach(function (n) { t = t.concat(ctx.part(n).map(function (g) { return g.querySelector('.impeller'); })); });
    return ctx.loop(t, { rotate: '1turn', duration: 1000, ease: 'linear' });
  }
  function flowing(ctx, name, delay) {
    if (coarse()) return null;
    var p = ctx.part('pulse-' + name);
    ctx.anim(p, { opacity: [0, 0.85], duration: 300, delay: delay || 0 });
    return ctx.loop(p, { strokeDashoffset: [0, -0.124], duration: 1600, ease: 'linear' });
  }
  function each(list, fn) { list.forEach(function (a) { if (a) fn(a); }); }
  var SOLAR = ['cur-1s', 'cur-2s', 'cur-3s', 'cur-1w', 'cur-2w'];   // sun and wind currents, faded at night
  var PAUSED = ['rays', 'cur2', 'cur2w', 'cur1w', 'blades1', 'blades2', 'mid', 'pulse2'];
  function blades(ctx, name) {
    return ctx.loop(parts(ctx, [name]).map(function (g) { return g.querySelector('.blades'); }), { rotate: '1turn', duration: 2600, ease: 'linear' });
  }
  S.power = {
    seg: [function (ctx) {
      // 1. Water source: EDTL + solar or wind
      cardActive(ctx, 1);
      chips(ctx, 1);
      fillTank(ctx, ['tank-src'], 400);
      pop(ctx, ['badge-1', 'pole-1', 'panel-1', 'turbine-1'], 100);
      ctx.anim(ctx.qa('.pw-or'), { opacity: [0, 1], duration: 300, delay: ctx.instant ? 0 : 700 });
      pw.cur1w = power(ctx, ['1g', '1s', '1w'], 800)['1w'];
      pw.blades1 = blades(ctx, 'turbine-1');
      spinning(ctx, ['pump-src']);
      drawPipe(ctx, 'pipe-1', 1300, 1100);
      flowing(ctx, 'pipe-1', 2400);
      fillTank(ctx, ['tank-mid-a', 'tank-mid-b'], 900, ctx.instant ? 0 : 2300);
    }, function (ctx) {
      // 2. Mid-mountain station: solar + wind, no grid
      cardActive(ctx, 2);
      chips(ctx, 2);
      pop(ctx, ['sun', 'badge-2', 'panel-2', 'turbine-2'], 0);
      pw.rays = ctx.loop(parts(ctx, ['sun']).map(function (g) { return g.querySelector('.rays'); }), { rotate: '1turn', duration: 12000, ease: 'linear' });
      var c2 = power(ctx, ['2s', '2w'], 600);
      pw.cur2 = c2['2s']; pw.cur2w = c2['2w'];
      pw.blades2 = blades(ctx, 'turbine-2');
      pw.mid = spinning(ctx, ['pump-mid-1', 'pump-mid-2']);
      drawPipe(ctx, 'pipe-2', 1200, 900);
      pw.pulse2 = flowing(ctx, 'pipe-2', 2100);
      fillTank(ctx, ['tank-village'], 900, ctx.instant ? 0 : 2000);
    }, function (ctx) {
      // 3. Village at the top: EDTL + solar
      cardActive(ctx, 3);
      chips(ctx, 3);
      pop(ctx, ['badge-3', 'pole-3', 'panel-3'], 0);
      power(ctx, ['3g', '3s'], 600);
      spinning(ctx, ['pump-v-1', 'pump-v-2', 'pump-v-3']);
      drawPipe(ctx, 'dist', 800, 900);
      flowing(ctx, 'dist', 1700);
    }, function (ctx) {
      // Night with no wind: the mid-mountain station stops; the grid keeps stations 1 and 3 going and the tanks carry the water
      cardActive(ctx, 0);
      ctx.anim(ctx.part('night'), { opacity: [0, 0.3], duration: 900, ease: 'inOutSine' });
      ctx.anim(ctx.part('sun'), { opacity: [1, 0], duration: 600 });
      ctx.anim(ctx.part('moon'), { opacity: [0, 1], duration: 700, delay: ctx.instant ? 0 : 400 });
      ctx.anim(parts(ctx, SOLAR), { opacity: [1, 0.12], duration: 600 });
      ctx.anim(parts(ctx, ['pulse-pipe-2']), { opacity: 0, duration: 400 });
      each(PAUSED.map(function (k) { return pw[k]; }), function (a) { a.pause(); });
      ctx.anim(ctx.part('tank-village').map(function (g) { return g.querySelector('.water-fill'); }), { scaleY: [1, 0.7], duration: 2000, ease: 'inOutSine' });
    }, function (ctx) {
      // Day again; the open choice at the water source: solar or wind?
      cardActive(ctx, 1);
      ctx.anim(ctx.part('night'), { opacity: [0.3, 0], duration: 900, ease: 'inOutSine' });
      ctx.anim(ctx.part('moon'), { opacity: [1, 0], duration: 500 });
      ctx.anim(ctx.part('sun'), { opacity: [0, 1], duration: 700, delay: ctx.instant ? 0 : 300 });
      ctx.anim(parts(ctx, SOLAR), { opacity: [0.12, 1], duration: 600, delay: ctx.instant ? 0 : 400 });
      if (!coarse()) ctx.anim(parts(ctx, ['pulse-pipe-2']), { opacity: 0.85, duration: 400, delay: ctx.instant ? 0 : 400 });
      each(PAUSED.map(function (k) { return pw[k]; }), function (a) { if (a.resume) a.resume(); else a.play(); });
      ctx.anim(ctx.part('tank-village').map(function (g) { return g.querySelector('.water-fill'); }), { scaleY: [0.7, 1], duration: 1400, ease: 'inOutSine' });
      ctx.anim(ctx.part('choice'), { opacity: [0, 1], duration: 400, delay: ctx.instant ? 0 : 600 });
      ctx.loop(parts(ctx, ['choice']).map(function (g) { return g.querySelector('.choice-ring'); }), { strokeDashoffset: [0, -24], duration: 1200, ease: 'linear' });
    }],
    reset: function (el) {
      pw = {};
      el.querySelectorAll('.power-card').forEach(function (c) { c.classList.remove('is-active'); });
    }
  };

  // Funding: contributions flow from Korea to the village
  S.funding = {
    seg: [function (ctx) {
      var path = ctx.q('[data-part="ff-path"]');
      var dots = ctx.qa('.ff-dot');
      if (!path || !dots.length || !hasAnime || reduced()) return;
      var n = coarse() ? 3 : dots.length;
      dots.slice(0, n).forEach(function (d, i) {
        var mp = A.svg.createMotionPath(path);
        ctx.loop(d, { translateX: mp.translateX, translateY: mp.translateY, opacity: [0, 1, 1, 0], duration: 2800, delay: i * (2800 / n), ease: 'inOutSine' });
      });
    }]
  };

  // Impact: items appear in turn
  S.impact = {
    seg: [function (ctx) {
      ctx.anim(ctx.qa('.impact > li'), { opacity: [0, 1], scale: [0.94, 1], duration: 500, delay: A.stagger(160), ease: 'outBack' });
    }]
  };

  // Closing: steps appear, then the water climbs
  S.closing = {
    seg: [function (ctx) {
      ctx.anim(ctx.qa('.timeline > li'), { opacity: [0, 1], translateX: ['-0.4em', 0], duration: 450, delay: A.stagger(110), ease: 'outQuad' });
    }, function (ctx) {
      var flow = ctx.q('[data-part="climb-flow"]');
      var drop = ctx.q('[data-part="climb-drop"]');
      ctx.anim(flow, { strokeDashoffset: [1, 0], duration: 1800, ease: 'inOutSine' });
      if (drop && hasAnime) {
        var mp = A.svg.createMotionPath(flow);
        ctx.anim(drop, { translateX: mp.translateX, translateY: mp.translateY, duration: 1800, ease: 'inOutSine' });
      }
    }]
  };

  /* ---------- lifecycle (called by engine.js) ---------- */
  function revertAll(el) {
    active.forEach(function (a) { try { a.revert(); } catch (e) { /* already reverted */ } });
    active = [];
    if (el) {
      resetCounters(el);
      var def = S[el.getAttribute('data-id')];
      if (def && def.reset) def.reset(el);
    }
  }

  function defFor(el) { return S[el.getAttribute('data-id')]; }

  function run(el, k, instant) {
    var def = defFor(el);
    if (!def || !def.seg[k]) return;
    try { def.seg[k](makeCtx(el, instant)); } catch (e) { if (global.console) console.warn('animation', e); }
  }

  function settle(el, f) {
    for (var k = 0; k <= f; k++) run(el, k, true);
  }

  var Anims = {
    /** Slide opened at fragment f. Animate segment 0 when arriving fresh, otherwise jump to the end state. */
    enter: function (el, f) {
      currentEl = el;
      revertAll(el);
      if (f === 0 && !reduced()) run(el, 0, false);
      else settle(el, f);
    },
    fragment: function (el, f, dir) {
      if (dir > 0 && !reduced()) run(el, f, false);
      else { revertAll(el); settle(el, f); }
    },
    leave: function (el) {
      revertAll(el);
      var def = defFor(el);
      if (def && def.leave) def.leave(el);
      currentEl = null;
    },
    /** Layout changed (rotation, projector mode): rebuild for the new layout at the current fragment, without replaying. */
    resync: function (el, f) {
      revertAll(el);
      settle(el, f);
    },
    setStorageLevel: function () { /* the tank graphic on the storage slide always shows a full 15,000 L tank */ }
  };

  /* Build repeated graphics once */
  function buildBottles() {
    var host = document.querySelector('[data-part="bottles"]');
    if (!host) return;
    var svg = '<svg viewBox="0 0 20 42" aria-hidden="true"><path class="b-shell" d="M7 1h6v5l3 4v29a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10l3-4z"/>' +
      '<path class="b-water" d="M5.2 14h9.6v24.6a1.4 1.4 0 0 1-1.4 1.4H6.6a1.4 1.4 0 0 1-1.4-1.4z"/></svg>';
    var html = '';
    for (var i = 0; i < 20; i++) html += '<div class="bottle' + (i >= 15 ? ' extra' : '') + '">' + svg + '</div>';
    host.innerHTML = html;
  }
  function buildDots() {
    var g = document.querySelector('[data-part="ff-dots"]');
    if (!g) return;
    var html = '';
    for (var i = 0; i < 5; i++) html += '<circle class="ff-dot" r="7" cx="0" cy="0" opacity="0"/>';
    g.innerHTML = html;
  }
  Anims.build = function () { buildBottles(); buildDots(); };

  global.Anims = Anims;
})(window);
