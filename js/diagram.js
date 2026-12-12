/* System diagram: one horizontal SVG (landscape screens) and one vertical SVG
   (portrait screens) with identical data-part names, so animations work on both.
   Mount with <div class="diagram" data-diagram="system" data-state="empty|filled"></div>. */
(function (global) {
  'use strict';

  function t(k) { return global.I18n ? I18n.t(k) : k; }
  function esc(str) { return String(str).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function pump(part, x, y, r) {
    var a = Math.round(r * 0.6);
    return '<g class="pump" data-part="' + part + '" transform="translate(' + x + ' ' + y + ')">' +
      '<circle class="pump-body" r="' + r + '"/>' +
      '<g class="impeller"><circle r="' + (r * 0.9) + '" fill="transparent" stroke="none"/>' +
      '<path d="M-' + a + ' 0H' + a + 'M0 -' + a + 'V' + a + '"/></g></g>';
  }

  function tank(part, x, y, w, h) {
    return '<g class="tank" data-part="' + part + '">' +
      '<rect class="tank-shell" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' +
      '<rect class="water-fill" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' +
      '<rect class="tank-outline" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></g>';
  }

  function pipe(part, d) {
    return '<path class="pipe" d="' + d + '"/>' +
      '<path class="flow" data-part="' + part + '" pathLength="1" d="' + d + '"/>' +
      '<path class="pulse" data-part="pulse-' + part + '" pathLength="1" d="' + d + '"/>';
  }

  /** key: a UI text key in js/i18n.js; the label is re-translated in place by relabel(). */
  function text(cls, x, y, key, anchor) {
    return '<text class="' + cls + '" x="' + x + '" y="' + y + '" data-t="' + key + '"' +
      (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + esc(t(key)) + '</text>';
  }

  function legend(x, y, vertical) {
    var dy = vertical ? 20 : 0, dx = vertical ? 0 : 1;
    var items = [
      '<rect class="tank-shell legend-tank" x="0" y="-11" width="13" height="13"/>' + text('d-legend', 20, 0, 'dgTank'),
      '<circle class="pump-body" cx="6" cy="-4.5" r="6.5"/>' + text('d-legend', 20, 0, 'dgPump'),
      '<path class="pipe" d="M0 -4.5H16"/>' + text('d-legend', 22, 0, 'dgPipe')
    ];
    var out = '<g class="legend" transform="translate(' + x + ' ' + y + ')">';
    var widths = [112, 120, 90];
    var off = 0;
    items.forEach(function (it, i) {
      out += '<g transform="translate(' + (dx ? off : 0) + ' ' + (i * dy) + ')">' + it + '</g>';
      off += widths[i];
    });
    return out + '</g>';
  }

  function horizontal() {
    return '<svg class="diagram-svg diagram-h" viewBox="0 0 920 460" role="img" data-aria="dgAria" aria-label="' + esc(t('dgAria')) + '" preserveAspectRatio="xMidYMid meet">' +
      '<path class="ground" data-part="ground" d="M0 400H195L200 412H280L285 400H300L420 335L500 255H620L760 110H900L920 140V460H0Z"/>' +
      '<rect class="river" data-part="river" x="197" y="400" width="86" height="12"/>' +
      text('d-river', 240, 432, 'dgRiver', 'middle') +
      pipe('pipe-1', 'M100 390H285L300 388L420 323L500 243H508') +
      pipe('pipe-2', 'M548 245H622L762 98H772') +
      pipe('dist', 'M822 100H904L914 128V172') +
      tank('tank-src', 34, 370, 40, 30) +
      tank('tank-mid-a', 508, 225, 18, 30) +
      tank('tank-mid-b', 530, 225, 18, 30) +
      tank('tank-village', 772, 76, 50, 34) +
      pump('pump-src', 90, 390, 10) +
      pump('pump-mid-1', 572, 245, 10) +
      pump('pump-mid-2', 598, 245, 10) +
      pump('pump-v-1', 838, 100, 10) +
      pump('pump-v-2', 860, 100, 10) +
      pump('pump-v-3', 882, 100, 10) +
      '<g class="d-label" data-part="label-1">' + text('d-title', 16, 326, 'dgT1') + text('d-sub', 16, 348, 'dgS1') + '</g>' +
      '<g class="d-label" data-part="label-2">' + text('d-title', 330, 178, 'dgT2') + text('d-sub', 330, 200, 'dgS2') + '</g>' +
      '<g class="d-label" data-part="label-3">' + text('d-title', 640, 40, 'dgT3') + text('d-sub', 640, 62, 'dgS3') + '</g>' +
      '<g data-part="stage-label-1">' + text('d-stage', 440, 392, 'dgSt1') + '</g>' +
      '<g data-part="stage-label-2">' + text('d-stage', 690, 250, 'dgSt2') + '</g>' +
      '<g data-part="dist-label">' + text('d-stage', 905, 194, 'dgD1', 'end') + text('d-stage', 905, 212, 'dgD2', 'end') + '</g>' +
      legend(16, 28, false) +
      text('d-note', 908, 450, 'dgNote', 'end') +
      '</svg>';
  }

  function vertical() {
    return '<svg class="diagram-svg diagram-v" viewBox="0 0 400 480" role="img" data-aria="dgAria" aria-label="' + esc(t('dgAria')) + '" preserveAspectRatio="xMidYMid meet">' +
      '<path class="ground" data-part="ground" d="M0 480V432H50L55 442H105L110 432H120L150 352L170 280H245L275 160L292 96H392L400 104V480Z"/>' +
      '<rect class="river" data-part="river" x="52" y="432" width="56" height="10"/>' +
      text('d-river', 80, 464, 'dgRiver', 'middle') +
      pipe('pipe-1', 'M48 424H112L122 422L148 346L166 272H174') +
      pipe('pipe-2', 'M203 272H247L273 152L289 88H296') +
      pipe('dist', 'M328 88H392L397 108V146') +
      tank('tank-src', 4, 410, 28, 22) +
      tank('tank-mid-a', 174, 256, 13, 24) +
      tank('tank-mid-b', 190, 256, 13, 24) +
      tank('tank-village', 296, 70, 32, 26) +
      pump('pump-src', 40, 424, 8) +
      pump('pump-mid-1', 215, 272, 8) +
      pump('pump-mid-2', 235, 272, 8) +
      pump('pump-v-1', 340, 88, 8) +
      pump('pump-v-2', 358, 88, 8) +
      pump('pump-v-3', 376, 88, 8) +
      '<g class="d-label" data-part="label-3">' + text('d-title', 10, 34, 'dgT3') + text('d-sub', 10, 54, 'dgS3a') + text('d-sub', 10, 72, 'dgS3b') + '</g>' +
      '<g class="d-label" data-part="label-2">' + text('d-title', 10, 196, 'dgT2') + text('d-sub', 10, 216, 'dgS2a') + text('d-sub', 10, 234, 'dgS2b') + '</g>' +
      '<g class="d-label" data-part="label-1">' + text('d-title', 10, 316, 'dgT1') + text('d-sub', 10, 336, 'dgS1a') + text('d-sub', 10, 354, 'dgS1b') + '</g>' +
      '<g data-part="stage-label-1">' + text('d-stage', 392, 380, 'dgSt1a', 'end') + text('d-stage', 392, 398, 'dgSt1b', 'end') + '</g>' +
      '<g data-part="stage-label-2">' + text('d-stage', 392, 236, 'dgSt2a', 'end') + text('d-stage', 392, 254, 'dgSt2b', 'end') + '</g>' +
      '<g data-part="dist-label">' + text('d-stage', 394, 166, 'dgD1', 'end') + text('d-stage', 394, 184, 'dgD2', 'end') + '</g>' +
      legend(10, 108, true) +
      text('d-note', 396, 16, 'dgNote', 'end') +
      '</svg>';
  }

  /* ---------- Power diagram: the same mountain, with each station's power sources ----------
     Parts with class pw-part stay hidden until animations.js shows them (S.power). */
  var H = {
    ground: 'M0 400H195L200 412H280L285 400H300L420 335L500 255H620L760 110H900L920 140V460H0Z',
    river: [197, 400, 86, 12], riverText: [240, 432],
    pipes: ['M100 390H285L300 388L420 323L500 243H508', 'M548 245H622L762 98H772', 'M822 100H904L914 128V172'],
    tanks: [[34, 370, 40, 30], [508, 225, 18, 30], [530, 225, 18, 30], [772, 76, 50, 34]],
    pumps: [[90, 390], [572, 245], [598, 245], [838, 100], [860, 100], [882, 100]], r: 10
  };
  var V = {
    ground: 'M0 480V432H50L55 442H105L110 432H120L150 352L170 280H245L275 160L292 96H392L400 104V480Z',
    river: [52, 432, 56, 10], riverText: [80, 464],
    pipes: ['M48 424H112L122 422L148 346L166 272H174', 'M203 272H247L273 152L289 88H296', 'M328 88H392L397 108V146'],
    tanks: [[4, 410, 28, 22], [174, 256, 13, 24], [190, 256, 13, 24], [296, 70, 32, 26]],
    pumps: [[40, 424], [215, 272], [235, 272], [340, 88], [358, 88], [376, 88]], r: 8
  };
  var TANKS = ['tank-src', 'tank-mid-a', 'tank-mid-b', 'tank-village'];
  var PUMPS = ['pump-src', 'pump-mid-1', 'pump-mid-2', 'pump-v-1', 'pump-v-2', 'pump-v-3'];
  var PIPES = ['pipe-1', 'pipe-2', 'dist'];

  /** Ground, river, pipes, tanks and pumps: shared by both diagrams' geometry. */
  function base(g) {
    var out = '<path class="ground" data-part="ground" d="' + g.ground + '"/>' +
      '<rect class="river" data-part="river" x="' + g.river[0] + '" y="' + g.river[1] + '" width="' + g.river[2] + '" height="' + g.river[3] + '"/>' +
      text('d-river', g.riverText[0], g.riverText[1], 'dgRiver', 'middle');
    g.pipes.forEach(function (d, i) { out += pipe(PIPES[i], d); });
    g.tanks.forEach(function (tk, i) { out += tank(TANKS[i], tk[0], tk[1], tk[2], tk[3]); });
    return out;
  }
  function pumps(g) {
    var out = '';
    g.pumps.forEach(function (p, i) { out += pump(PUMPS[i], p[0], p[1], g.r); });
    return out;
  }

  /** EDTL pole: post from the ground, crossarm, and a grid line running off towards the national grid. */
  function pole(part, x, yG, yT, line, label, lx, ly, anchor) {
    return '<g class="pw-part pw-pop" data-part="' + part + '">' +
      '<path class="grid-line" d="' + line + '"/>' +
      '<path class="pole-post" d="M' + x + ' ' + yG + 'V' + yT + '"/>' +
      '<path class="pole-arm" d="M' + (x - 11) + ' ' + (yT + 5) + 'H' + (x + 11) + '"/>' +
      '<circle class="pole-ins" cx="' + (x - 8) + '" cy="' + (yT + 2) + '" r="2.4"/><circle class="pole-ins" cx="' + (x + 8) + '" cy="' + (yT + 2) + '" r="2.4"/>' +
      text('pw-lbl', lx, ly, label, anchor) + '</g>';
  }
  /** Solar panel on two legs. */
  function panel(part, x, y, w, yG, lx, ly, anchor) {
    var h = Math.round(w * 0.3);
    var d = 'M' + x + ' ' + (y + h) + 'H' + (x + w) + 'L' + (x + w - 7) + ' ' + y + 'H' + (x + 7) + 'Z';
    var lines = '';
    for (var i = 1; i < 4; i++) {
      var bx = x + (w * i) / 4, tx = x + 7 + ((w - 14) * i) / 4;
      lines += 'M' + bx + ' ' + (y + h) + 'L' + tx + ' ' + y;
    }
    lines += 'M' + (x + 3.5) + ' ' + (y + h / 2) + 'H' + (x + w - 3.5);
    return '<g class="pw-part pw-pop" data-part="' + part + '">' +
      '<path class="panel-leg" d="M' + (x + 8) + ' ' + (y + h) + 'V' + yG + 'M' + (x + w - 8) + ' ' + (y + h) + 'V' + yG + '"/>' +
      '<path class="panel-face" d="' + d + '"/><path class="panel-grid" d="' + lines + '"/>' +
      text('pw-lbl', lx, ly, 'pwSolar', anchor) + '</g>';
  }
  /** Wind turbine: mast and three blades that spin. */
  function turbine(part, x, yG, yH, r, lx, ly, anchor) {
    var blade = 'M0 0C' + (r * 0.12) + ' -' + (r * 0.3) + ' ' + (r * 0.1) + ' -' + (r * 0.8) + ' 0 -' + r + 'C-' + (r * 0.1) + ' -' + (r * 0.8) + ' -' + (r * 0.14) + ' -' + (r * 0.3) + ' 0 0Z';
    return '<g class="pw-part pw-pop" data-part="' + part + '">' +
      '<path class="mast" d="M' + (x - 2.5) + ' ' + yG + 'L' + (x - 1) + ' ' + yH + 'H' + (x + 1) + 'L' + (x + 2.5) + ' ' + yG + 'Z"/>' +
      '<g transform="translate(' + x + ' ' + yH + ')"><g class="blades"><circle r="' + r + '" fill="transparent" stroke="none"/>' +
      '<path class="blade" d="' + blade + '"/><path class="blade" transform="rotate(120)" d="' + blade + '"/><path class="blade" transform="rotate(240)" d="' + blade + '"/>' +
      '<circle class="hub" r="3.2"/></g></g>' +
      text('pw-lbl', lx, ly, 'pwWind', anchor) + '</g>';
  }
  /** Power cable: a dark wire with an amber current running along it. */
  function cable(id, d) {
    return '<path class="wire pw-part" data-part="wire-' + id + '" d="' + d + '"/>' +
      '<path class="current pw-part" data-part="cur-' + id + '" pathLength="1" d="' + d + '"/>';
  }
  function badge(n, x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="pw-part pw-pop pw-badge" data-part="badge-' + n + '">' +
      '<circle r="12"/><text y="5" text-anchor="middle">' + n + '</text></g></g>';
  }
  function sky(cx, cy) {
    var rays = '';
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a);
      rays += 'M' + (c * 22).toFixed(1) + ' ' + (s * 22).toFixed(1) + 'L' + (c * 31).toFixed(1) + ' ' + (s * 31).toFixed(1);
    }
    return '<g transform="translate(' + cx + ' ' + cy + ')">' +
      '<g class="pw-part pw-pop sun" data-part="sun"><g class="rays"><circle r="31" fill="transparent" stroke="none"/><path d="' + rays + '"/></g><circle class="sun-disc" r="16"/></g>' +
      '<g class="moon" data-part="moon"><path class="moon-disc" d="M4 -17A17 17 0 1 0 17 4A13 13 0 1 1 4 -17Z"/>' + text('pw-night', 0, 40, 'pwNight', 'middle') + '</g></g>';
  }
  function veil(x, y, w, h) {
    return '<rect class="night-veil" data-part="night" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="16"/>';
  }
  function choice(cx, cy, rx, ry, qx, qy) {
    return '<g class="pw-part choice" data-part="choice"><ellipse class="choice-ring" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/>' +
      '<g transform="translate(' + qx + ' ' + qy + ')"><circle class="choice-q-bg" r="12"/><text class="choice-q" y="5.5" text-anchor="middle">?</text></g></g>';
  }

  function powerH() {
    return '<svg class="diagram-svg diagram-h power-svg" viewBox="0 -40 920 500" role="img" data-aria="pwAria" aria-label="' + esc(t('pwAria')) + '" preserveAspectRatio="xMidYMid meet">' +
      base(H) +
      // 1. water source: EDTL pole, solar panel, wind turbine
      pole('pole-1', 16, 400, 250, 'M16 252C10 244 4 240 -4 236', 'pwEdtl', 6, 230) +
      panel('panel-1', 96, 318, 68, 400, 130, 306, 'middle') +
      turbine('turbine-1', 190, 400, 266, 44, 190, 210, 'middle') +
      text('pw-or', 112, 270, 'pwOr', 'middle') +
      // 2. mid-mountain station: solar + wind
      panel('panel-2', 548, 176, 76, 255, 586, 164, 'middle') +
      turbine('turbine-2', 476, 279, 150, 40, 476, 98, 'middle') +
      // 3. village at the top: EDTL pole and solar panel
      pole('pole-3', 758, 110, -10, 'M758 -8C730 4 700 6 668 0', 'pwEdtl', 662, -4, 'end') +
      panel('panel-3', 832, 30, 64, 110, 864, 18, 'middle') +
      veil(0, -40, 920, 500) +
      cable('1g', 'M16 300V382H80') +
      cable('1s', 'M130 338V372H96V380') +
      cable('1w', 'M190 356V372H96') +
      cable('2s', 'M586 199V235') +
      cable('2w', 'M476 250V266H572V255') +
      cable('3g', 'M758 64H838V90') +
      cable('3s', 'M882 49V90') +
      pumps(H) +
      sky(400, 12) +
      choice(150, 292, 80, 94, 236, 212) +
      badge(1, 54, 350) + badge(2, 520, 202) + badge(3, 797, 40) +
      text('d-note', 908, 450, 'dgNote', 'end') +
      '</svg>';
  }

  function powerV() {
    return '<svg class="diagram-svg diagram-v power-svg" viewBox="0 -24 400 504" role="img" data-aria="pwAria" aria-label="' + esc(t('pwAria')) + '" preserveAspectRatio="xMidYMid meet">' +
      base(V) +
      pole('pole-1', 10, 432, 330, 'M10 332C8 324 4 321 -2 318', 'pwEdtl', 4, 314) +
      panel('panel-1', 40, 366, 44, 432, 62, 356, 'middle') +
      turbine('turbine-1', 116, 432, 344, 30, 116, 302, 'middle') +
      text('pw-or', 70, 330, 'pwOr', 'middle') +
      panel('panel-2', 202, 216, 48, 280, 226, 206, 'middle') +
      turbine('turbine-2', 262, 212, 160, 24, 262, 126, 'middle') +
      pole('pole-3', 292, 96, 0, 'M292 2C272 12 252 14 234 8', 'pwEdtl', 230, 2, 'end') +
      panel('panel-3', 336, 36, 48, 96, 360, 26, 'middle') +
      veil(0, -24, 400, 504) +
      cable('1g', 'M10 362V404H40V416') +
      cable('1s', 'M62 379V398H44V416') +
      cable('1w', 'M116 390V402H48V416') +
      cable('2s', 'M226 230V264') +
      cable('2w', 'M262 196V252H235V264') +
      cable('3g', 'M292 56H340V80') +
      cable('3s', 'M376 50V80') +
      pumps(V) +
      sky(140, 150) +
      choice(80, 372, 60, 66, 136, 314) +
      badge(1, 24, 392) + badge(2, 160, 238) + badge(3, 312, 40) +
      text('d-note', 396, -8, 'dgNote', 'end') +
      '</svg>';
  }

  function mountAll(scope) {
    (scope || document).querySelectorAll('[data-diagram]').forEach(function (el) {
      if (el.getAttribute('data-mounted')) return;
      el.innerHTML = el.getAttribute('data-diagram') === 'power' ? powerH() + powerV() : horizontal() + vertical();
      el.setAttribute('data-mounted', '1');
    });
  }

  /** The SVG currently displayed inside a container (horizontal or vertical). */
  function visibleSvg(container) {
    var svgs = container.querySelectorAll('.diagram-svg');
    for (var i = 0; i < svgs.length; i++) {
      if (global.getComputedStyle(svgs[i]).display !== 'none') return svgs[i];
    }
    return svgs[0] || null;
  }

  /** Language changed: swap the labels in place, so animation state is kept. */
  function relabel(scope) {
    (scope || document).querySelectorAll('.diagram-svg').forEach(function (svg) {
      svg.setAttribute('aria-label', t(svg.getAttribute('data-aria') || 'dgAria'));
      svg.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    });
  }

  global.Diagram = { mountAll: mountAll, visibleSvg: visibleSvg, relabel: relabel };
})(window);
