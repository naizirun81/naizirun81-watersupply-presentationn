/* Device class, orientation, pointer type and projector mode.
   Writes data attributes on <html> and fires a debounced `devicechange` event on window. */
(function (global) {
  'use strict';
  var root = document.documentElement;
  var STORAGE_KEY = 'water-deck-mode';
  var state = {};

  function mq(q) { return global.matchMedia ? global.matchMedia(q).matches : false; }

  function classify() {
    var w = global.innerWidth, h = global.innerHeight;
    var landscape = w >= h;
    var device;
    if (w < 640 || (landscape && h < 500 && w < 1024)) device = 'mobile';
    else if (w < 1024) device = 'tablet';
    else if (w < 1920) device = 'pc';
    else if (w < 2560) device = 'large';
    else device = 'xl';
    return {
      device: device,
      orientation: landscape ? 'landscape' : 'portrait',
      pointer: mq('(pointer: coarse)') ? 'coarse' : 'fine',
      short: h < 500,
      reducedMotion: mq('(prefers-reduced-motion: reduce)')
    };
  }

  function apply(next) {
    root.setAttribute('data-device', next.device);
    root.setAttribute('data-orientation', next.orientation);
    root.setAttribute('data-pointer', next.pointer);
    root.toggleAttribute('data-short', next.short);
    root.toggleAttribute('data-reduced-motion', next.reducedMotion);
  }

  function update(fire) {
    var prev = state;
    var next = classify();
    apply(next);
    state = next;
    var changed = prev.device !== next.device || prev.orientation !== next.orientation ||
      prev.pointer !== next.pointer || prev.short !== next.short;
    if (fire && changed) {
      global.dispatchEvent(new CustomEvent('devicechange', {
        detail: { prev: prev, next: next, orientationChanged: prev.orientation !== next.orientation }
      }));
    }
  }

  /* ---------- Projector mode ---------- */
  function readStored() {
    try { return global.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function store(mode) {
    try { global.localStorage.setItem(STORAGE_KEY, mode); } catch (e) { /* storage blocked: ignore */ }
  }
  function setMode(mode, persist) {
    root.setAttribute('data-mode', mode);
    if (persist !== false) store(mode);
    global.dispatchEvent(new CustomEvent('modechange', { detail: { mode: mode } }));
    global.dispatchEvent(new CustomEvent('devicechange', { detail: { prev: state, next: state, modeChanged: true } }));
  }
  function isProjector() { return root.getAttribute('data-mode') === 'projector'; }
  function toggleProjector() { setMode(isProjector() ? 'normal' : 'projector'); return isProjector(); }

  function initMode() {
    var param = null;
    try { param = new URLSearchParams(global.location.search).get('mode'); } catch (e) { /* old browser */ }
    if (param === 'projector' || param === 'normal') { setModeSilently(param); store(param); return; }
    var stored = readStored();
    setModeSilently(stored === 'projector' ? 'projector' : 'normal');
  }
  function setModeSilently(mode) { root.setAttribute('data-mode', mode); }

  /* ---------- Init ---------- */
  initMode();
  update(false);

  var timer = null;
  function onResize() {
    clearTimeout(timer);
    timer = setTimeout(function () { update(true); }, 150);
  }
  global.addEventListener('resize', onResize);
  global.addEventListener('orientationchange', onResize);
  ['(pointer: coarse)', '(prefers-reduced-motion: reduce)'].forEach(function (q) {
    if (!global.matchMedia) return;
    var m = global.matchMedia(q);
    var fn = function () { update(true); };
    if (m.addEventListener) m.addEventListener('change', fn); else if (m.addListener) m.addListener(fn);
  });

  global.Device = {
    get: function () { return Object.assign({}, state, { mode: root.getAttribute('data-mode') }); },
    isProjector: isProjector,
    toggleProjector: toggleProjector,
    setMode: setMode,
    reducedMotion: function () { return state.reducedMotion; },
    coarse: function () { return state.pointer === 'coarse'; },
    isDesktop: function () { return state.device === 'pc' || state.device === 'large' || state.device === 'xl'; },
    refresh: function () { update(true); }
  };
})(window);
