/* Speaker notes window (PC only). Opens notes.html and keeps it in step with postMessage,
   which also works when the deck is opened from file://. */
(function (global) {
  'use strict';
  var win = null;
  var last = null;

  function open() {
    if (win && !win.closed) { win.focus(); send(last); return true; }
    win = global.open('notes.html', 'water-deck-notes', 'width=900,height=700');
    if (!win) return false;
    // notes.html asks for the state with {type:'hello'} once loaded
    return true;
  }

  function send(state) {
    if (state) last = state;
    if (win && !win.closed && last) {
      try { win.postMessage({ type: 'deck-state', state: last }, '*'); } catch (e) { /* window closed */ }
    }
  }

  global.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.type === 'notes-hello') send(last);
    if (d.type === 'notes-nav' && global.Deck) {
      if (d.dir === 'next') Deck.next();
      else if (d.dir === 'prev') Deck.prev();
    }
  });

  global.NotesSync = { open: open, send: send, isOpen: function () { return !!(win && !win.closed); } };
})(window);
