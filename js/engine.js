/* Presentation engine: navigation (keys, clicker, mouse, swipe, buttons), fragments, URL hash,
   progress, fullscreen, projector/draft toggles, overview, speaker notes, fit-to-screen. */
(function (global) {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  var slides = Array.prototype.slice.call(doc.querySelectorAll('.slide'));
  var total = slides.length;
  // Slides are numbered by their order on the page; links between slides use data-id.
  slides.forEach(function (s, i) { s.setAttribute('data-slide', String(i + 1)); });
  var idx = 1, frag = 0;
  var fragMax = [];
  var pendingFlash = null;
  var lastPointer = 'mouse';

  var progressFill = doc.querySelector('.progress-fill');
  var counter = doc.querySelector('.counter');
  var btnPrev = doc.querySelector('[data-action="prev"]');
  var btnNext = doc.querySelector('[data-action="next"]');
  var btnFs = doc.querySelector('[data-action="fullscreen"]');
  var btnOv = doc.querySelector('[data-action="overview"]');
  var overview = doc.querySelector('.overview');
  var toastEl = doc.querySelector('.toast');
  var btnLang = doc.querySelector('[data-action="lang"]');

  /* ---------- helpers ---------- */
  function slideEl(n) { return slides[n - 1]; }
  function t(key, vars) { return I18n.t(key, vars); }
  function titleOf(s) { return I18n.title(s.getAttribute('data-id')); }
  function slideNo(id) {
    for (var i = 0; i < slides.length; i++) if (slides[i].getAttribute('data-id') === id) return i + 1;
    return null;
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function icon(name) {
    var inner = (global.ICONS && global.ICONS[name]) || '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }
  function mountIcons(scope) {
    (scope || doc).querySelectorAll('[data-icon]').forEach(function (el) {
      el.innerHTML = icon(el.getAttribute('data-icon'));
      el.classList.add('icon');
    });
  }

  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1600);
  }

  function computeFragments() {
    fragMax = slides.map(function (s) {
      var m = 0;
      s.querySelectorAll('[data-fragment]').forEach(function (f) { m = Math.max(m, parseInt(f.getAttribute('data-fragment'), 10) || 0); });
      return m;
    });
  }

  function applyFragments(s, f) {
    s.setAttribute('data-frag', String(f));
    s.querySelectorAll('[data-fragment]').forEach(function (el) {
      var k = parseInt(el.getAttribute('data-fragment'), 10) || 0;
      el.classList.toggle('is-visible', k <= f);
      el.classList.toggle('is-current', k === f);
      if (el.classList.contains('fragment')) el.setAttribute('aria-hidden', k <= f ? 'false' : 'true');
    });
  }

  function scroller(s) { return s.querySelector('.slide-inner'); }

  function revealCurrent(s, f) {
    // On phones a long slide scrolls: keep the newest fragment in view.
    if (root.getAttribute('data-device') !== 'mobile') return;
    var sc = scroller(s);
    if (!sc || sc.scrollHeight <= sc.clientHeight + 1) return;
    var cur = s.querySelector('.fragment.is-current');
    if (!cur) return;
    var r = cur.getBoundingClientRect(), b = sc.getBoundingClientRect();
    if (r.height > b.height) sc.scrollTop += r.top - b.top - 8;   // taller than the screen: show its start
    else if (r.bottom > b.bottom) sc.scrollTop += r.bottom - b.bottom + 8;
    else if (r.top < b.top) sc.scrollTop -= b.top - r.top + 8;
  }

  /* ---------- fit to screen ---------- */
  function bodyPx() { return parseFloat(getComputedStyle(slides[0]).getPropertyValue('font-size')) || 16; }
  function fitSlide(s) {
    var device = root.getAttribute('data-device');
    var isFitTable = s.hasAttribute('data-fit');
    s.style.setProperty('--fit', '1');
    if (device === 'mobile' && s.hasAttribute('data-scroll')) return;
    var inner = scroller(s);
    if (!inner) return;
    var base = bodyPx();
    var floor;
    if (device === 'mobile') floor = 16;
    else if (Math.min(global.innerWidth, global.innerHeight) >= 1080 || root.getAttribute('data-mode') === 'projector') floor = 24;
    else floor = 15;
    var minFit = isFitTable ? 0.5 : Math.min(1, Math.max(0.6, floor / base));
    var fit = 1;
    var guard = 0;
    while (inner.scrollHeight > inner.clientHeight + 1 && fit > minFit && guard++ < 20) {
      fit = Math.max(minFit, fit - 0.04);
      s.style.setProperty('--fit', fit.toFixed(2));
    }
  }
  function fitAll() { slides.forEach(fitSlide); }

  /* ---------- state output ---------- */
  function updateChrome() {
    if (progressFill) progressFill.style.height = (idx / total * 100) + '%';
    if (counter) counter.textContent = idx + ' / ' + total;
    if (btnPrev) btnPrev.disabled = idx === 1 && frag === 0;
    if (btnNext) btnNext.disabled = idx === total && frag === fragMax[idx - 1];
    var hash = '#' + idx;
    if (global.location.hash !== hash) {
      try { history.replaceState(null, '', hash); } catch (e) { global.location.hash = hash; }
    }
    if (global.NotesSync) {
      var s = slideEl(idx), nx = slideEl(idx + 1);
      var notesEl = s.querySelector('.notes');
      var ko = I18n.lang() === 'ko';
      var enDiv = doc.createElement('div');
      if (notesEl) enDiv.innerHTML = I18n.english(notesEl);
      NotesSync.send({
        slide: idx, total: total, frag: frag, fragMax: fragMax[idx - 1], lang: I18n.lang(),
        title: titleOf(s),
        notes: notesEl ? notesEl.textContent.trim() : '',
        notesEn: ko && notesEl ? enDiv.textContent.trim() : '',
        nextTitle: nx ? titleOf(nx) : null
      });
    }
  }

  /* ---------- navigation ---------- */
  function show(n, f) {
    n = clamp(n, 1, total);
    var prev = slideEl(idx);
    var next = slideEl(n);
    f = clamp(f || 0, 0, fragMax[n - 1]);
    if (prev !== next && prev.classList.contains('is-active')) {
      prev.classList.remove('is-active');
      prev.setAttribute('aria-hidden', 'true');
      Anims.leave(prev);
    }
    idx = n; frag = f;
    next.classList.add('is-active');
    next.removeAttribute('aria-hidden');
    applyFragments(next, f);
    fitSlide(next);
    var sc = scroller(next);
    if (sc) sc.scrollTop = 0;
    Anims.enter(next, f);
    if (next.getAttribute('data-id') === 'reliability' || prev.getAttribute('data-id') === 'reliability') Widgets.syncPumpSpin();
    if (next.getAttribute('data-id') === 'sources' && pendingFlash) flashSource(pendingFlash);
    pendingFlash = null;
    if (f > 0) revealCurrent(next, f);
    updateChrome();
  }

  function next() {
    var s = slideEl(idx);
    if (frag < fragMax[idx - 1]) {
      frag++;
      applyFragments(s, frag);
      fitSlide(s);
      Anims.fragment(s, frag, 1);
      revealCurrent(s, frag);
      updateChrome();
    } else if (idx < total) {
      show(idx + 1, 0);
    }
  }
  function prev() {
    var s = slideEl(idx);
    if (frag > 0) {
      frag--;
      applyFragments(s, frag);
      fitSlide(s);
      Anims.fragment(s, frag, -1);
      revealCurrent(s, frag);
      updateChrome();
    } else if (idx > 1) {
      show(idx - 1, fragMax[idx - 2]);
    }
  }

  function flashSource(n) {
    var li = doc.getElementById('src-' + n);
    if (!li) return;
    li.classList.add('is-flash');
    setTimeout(function () { li.classList.remove('is-flash'); }, 1800);
  }

  function readHash() {
    var m = /^#(\d+)$/.exec(global.location.hash || '');
    return m ? clamp(parseInt(m[1], 10), 1, total) : null;
  }

  /* ---------- toggles ---------- */
  var fsEnabled = !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
  function isFs() { return !!(doc.fullscreenElement || doc.webkitFullscreenElement); }
  function toggleFullscreen() {
    if (!fsEnabled) return;
    try {
      if (isFs()) (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
      else {
        var p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
        if (p && p.catch) p.catch(function () { toast(t('tFs')); });
      }
    } catch (e) { toast(t('tFs')); }
  }
  function syncFsButton() {
    if (!btnFs) return;
    btnFs.hidden = !fsEnabled;
    btnFs.innerHTML = '<span class="icon">' + icon(isFs() ? 'minimize' : 'maximize') + '</span>';
    btnFs.setAttribute('aria-label', isFs() ? t('fsOff') : t('fsOn'));
  }

  function toggleProjector() {
    var on = Device.toggleProjector();
    toast(on ? t('tProjOn') : t('tProjOff'));
  }
  function toggleDraft() {
    var on = Bind.toggleDraft();
    toast(on ? t('tDraftOn') : t('tDraftOff'));
  }
  function openNotes() {
    if (!Device.isDesktop()) { toast(t('tNotesPc')); return; }
    if (!NotesSync.open()) toast(t('tPopup'));
  }
  function toggleLang() {
    I18n.toggle();          // fires 'langchange', handled by onLang()
    toast(t('tLang'));
  }

  /* ---------- language-dependent text owned by the engine ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /** Citation links point at the Sources slide; slide references show "Slide n" for their target id. */
  function renderRefs() {
    var src = slideNo('sources');
    doc.querySelectorAll('a.cite[data-src]').forEach(function (a) { if (src) a.setAttribute('href', '#' + src); });
    doc.querySelectorAll('a[data-ref]').forEach(function (a) {
      var n = slideNo(a.getAttribute('data-ref'));
      if (!n) return;
      a.setAttribute('href', '#' + n);
      a.textContent = t('slide') + ' ' + n;
    });
  }
  function labelSlides() {
    slides.forEach(function (s, i) { s.setAttribute('aria-label', t('slide') + ' ' + (i + 1) + ': ' + titleOf(s)); });
  }
  function setUiText() {
    doc.querySelectorAll('[data-ui]').forEach(function (el) { el.textContent = t(el.getAttribute('data-ui')); });
    if (btnPrev) btnPrev.setAttribute('aria-label', t('prev'));
    if (btnNext) btnNext.setAttribute('aria-label', t('next'));
    if (btnOv) btnOv.setAttribute('aria-label', t('overview'));
    if (btnLang) btnLang.setAttribute('aria-label', t('langBtn'));
    var nav = doc.querySelector('.controls');
    if (nav) nav.setAttribute('aria-label', t('deckLabel'));
    if (overview) overview.setAttribute('aria-label', t('ovHead'));
    syncFsButton();
    var hero = doc.querySelector('[data-id="cover"] .title-hero');
    if (hero) doc.title = hero.textContent;
  }

  /* ---------- overview ---------- */
  function renderOverview() {
    var list = overview.querySelector('.overview-grid');
    list.innerHTML = slides.map(function (s, i) {
      return '<li><button type="button" data-goto="' + (i + 1) + '"><span class="ov-n">' + (i + 1) + '</span><span>' + esc(titleOf(s)) + '</span></button></li>';
    }).join('');
  }
  function buildOverview() {
    var list = overview.querySelector('.overview-grid');
    renderOverview();
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-goto]');
      if (!b) return;
      closeOverview();
      show(parseInt(b.getAttribute('data-goto'), 10), 0);
    });
  }
  function isOverviewOpen() { return overview.classList.contains('is-open'); }
  function openOverview() {
    if (!Device.isDesktop()) return;
    overview.querySelectorAll('[data-goto]').forEach(function (b) {
      b.setAttribute('aria-current', b.getAttribute('data-goto') === String(idx) ? 'true' : 'false');
    });
    overview.classList.add('is-open');
    var cur = overview.querySelector('[aria-current="true"]');
    if (cur) cur.focus();
  }
  function closeOverview() {
    overview.classList.remove('is-open');
    if (btnOv && doc.activeElement && overview.contains(doc.activeElement)) btnOv.focus();
  }

  /* ---------- input routing ---------- */
  function isEditable(t) {
    return !!(t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]'));
  }
  function inHorizontalScroller(t) {
    for (var el = t; el && el !== doc.body; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 2) {
        var ox = getComputedStyle(el).overflowX;
        if (ox === 'auto' || ox === 'scroll') return true;
      }
    }
    return false;
  }

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isEditable(e.target)) {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    var k = e.key;
    if (isOverviewOpen()) {
      if (k === 'Escape' || k === 'o' || k === 'O') { e.preventDefault(); closeOverview(); }
      return;
    }
    switch (k) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Spacebar':
        e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp':
        e.preventDefault(); prev(); break;
      case 'Home': e.preventDefault(); show(1, 0); break;
      case 'End': e.preventDefault(); show(total, 0); break;
      case 'f': case 'F': e.preventDefault(); toggleFullscreen(); break;
      case 'd': case 'D': e.preventDefault(); toggleDraft(); break;
      case 'p': case 'P': e.preventDefault(); toggleProjector(); break;
      case 's': case 'S': e.preventDefault(); openNotes(); break;
      case 'o': case 'O': e.preventDefault(); openOverview(); break;
      case 'l': case 'L': e.preventDefault(); toggleLang(); break;
      default: break;
    }
  }

  function onClick(e) {
    if (lastPointer !== 'mouse') return;   // touch uses swipe and the buttons
    if (e.button !== 0) return;
    if (e.target.closest('a, button, input, label, select, textarea, [data-tap], .controls, .overview, .pump-demo')) return;
    var sel = global.getSelection && global.getSelection();
    if (sel && String(sel).length > 0) return;
    next();
  }

  var touch = null;
  function onTouchStart(e) {
    if (e.touches.length !== 1) { touch = null; return; }
    var t = e.target;
    if (isEditable(t) || t.closest('button, a, table, [data-noswipe], .overview') || inHorizontalScroller(t)) { touch = null; return; }
    touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
  function onTouchEnd(e) {
    if (!touch) return;
    var p = e.changedTouches[0];
    var dx = p.clientX - touch.x, dy = p.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) next(); else prev();
    }
  }

  /* ---------- init ---------- */
  /** Language switched (button, L key or I18n.set): re-render text, keep the slide and step. */
  function onLang() {
    var cur = slideEl(idx);
    mountIcons(doc.getElementById('deck'));
    Diagram.relabel();
    Widgets.refreshLang();
    Bind.refresh();
    renderRefs();
    computeFragments();
    frag = clamp(frag, 0, fragMax[idx - 1]);
    slides.forEach(function (s) { applyFragments(s, s === cur ? frag : 0); });
    labelSlides();
    renderOverview();
    setUiText();
    fitAll();
    Anims.resync(cur, frag);
    Widgets.syncPumpSpin();
    updateChrome();
  }

  function init() {
    I18n.init();            // remembers the English text, then shows the chosen language
    mountIcons();
    Diagram.mountAll();
    Anims.build();
    Widgets.init();
    Bind.refresh();
    renderRefs();
    computeFragments();
    buildOverview();
    setUiText();
    slides.forEach(function (s) { s.setAttribute('aria-hidden', 'true'); s.setAttribute('role', 'region'); });
    labelSlides();
    if (btnLang) btnLang.addEventListener('click', function (e) { e.stopPropagation(); toggleLang(); });
    global.addEventListener('langchange', onLang);

    doc.addEventListener('keydown', onKey);
    doc.addEventListener('pointerdown', function (e) { lastPointer = e.pointerType || 'mouse'; }, true);
    doc.getElementById('deck').addEventListener('click', onClick);
    doc.addEventListener('touchstart', onTouchStart, { passive: true });
    doc.addEventListener('touchend', onTouchEnd, { passive: true });
    if (btnPrev) btnPrev.addEventListener('click', function (e) { e.stopPropagation(); prev(); });
    if (btnNext) btnNext.addEventListener('click', function (e) { e.stopPropagation(); next(); });
    if (btnFs) btnFs.addEventListener('click', function (e) { e.stopPropagation(); toggleFullscreen(); });
    if (btnOv) btnOv.addEventListener('click', function (e) { e.stopPropagation(); openOverview(); });
    doc.addEventListener('fullscreenchange', syncFsButton);
    doc.addEventListener('webkitfullscreenchange', syncFsButton);

    doc.addEventListener('click', function (e) {
      var c = e.target.closest('.cite[data-src]');
      if (c) pendingFlash = c.getAttribute('data-src');
    }, true);
    global.addEventListener('hashchange', function () {
      var n = readHash();
      if (n && n !== idx) show(n, 0);
    });

    global.addEventListener('devicechange', function () {
      fitAll();
      fitSlide(slideEl(idx));
      var s = slideEl(idx);
      Anims.resync(s, frag);
      Widgets.syncPumpSpin();
      revealCurrent(s, frag);
    });
    global.addEventListener('beforeprint', function () { slides.forEach(function (s) { applyFragments(s, fragMax[slides.indexOf(s)]); }); });
    global.addEventListener('afterprint', function () {
      slides.forEach(function (s, i) { if (i + 1 !== idx) applyFragments(s, 0); });
      applyFragments(slideEl(idx), frag);
    });

    fitAll();
    var start = readHash() || 1;
    idx = start;
    show(start, 0);
    // Fonts can settle after first layout
    setTimeout(fitAll, 300);
    root.setAttribute('data-ready', 'true');
  }

  global.Deck = {
    next: next, prev: prev, go: show,
    state: function () { return { slide: idx, frag: frag, fragMax: fragMax[idx - 1], total: total, id: slideEl(idx).getAttribute('data-id'), lang: I18n.lang() }; },
    slideNo: slideNo,
    fitAll: fitAll, toast: toast
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(window);
