/* Binds values from DATA into the page.
   <span data-bind="location.village" data-ph="name"></span>  -> value, or "[name]"
   data-ph omitted -> "[ ]". data-fmt: text (default) | number | money | litres | date
   data-fmt="date": an empty value shows today's date in the chosen language.
   Placeholder prompts are shown in the chosen language (I18n.ph).
   Draft mode (key D) highlights placeholders in amber. */
(function (global) {
  'use strict';
  var root = document.documentElement;
  var nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  var nf1 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

  function tr(text) { return global.I18n ? I18n.ph(text) : text; }

  function placeholder(text) {
    var s = document.createElement('span');
    s.className = 'ph';
    s.textContent = '[' + (text ? tr(text) : ' ') + ']';
    return s;
  }

  function currency() {
    var c = global.DATA.meta.currency;
    return Calc.isMissing(c) ? '' : String(c);
  }

  function format(value, fmt) {
    switch (fmt) {
      case 'number': return nf.format(value);
      case 'number1': return nf1.format(value);
      case 'money': {
        var c = currency();
        return (c ? c + ' ' : '') + nf.format(Math.round(value * 100) / 100);
      }
      case 'litres': return nf.format(value) + ' L';
      default: return String(value);
    }
  }

  /** Fill an element with a formatted value, or a placeholder when the value is missing. */
  function fill(el, value, fmt, ph) {
    el.textContent = '';
    if (fmt === 'date') {
      el.textContent = Calc.isMissing(value) ? (global.I18n ? I18n.formatDate(new Date()) : new Date().toDateString()) : String(value);
      el.removeAttribute('data-missing');
      return;
    }
    var missing = Calc.isMissing(value) || ((fmt && fmt !== 'text') && Calc.num(value) === null);
    var isSvg = el.namespaceURI === 'http://www.w3.org/2000/svg';
    if (missing && isSvg) {
      el.textContent = '[' + (ph ? tr(ph) : ' ') + ']';
      el.setAttribute('data-missing', '');
    } else if (missing) {
      el.appendChild(placeholder(ph));
      el.setAttribute('data-missing', '');
    } else {
      el.textContent = format(fmt && fmt !== 'text' ? Calc.num(value) : value, fmt);
      el.removeAttribute('data-missing');
    }
  }

  function refresh(scope) {
    (scope || document).querySelectorAll('[data-bind]').forEach(function (el) {
      fill(el, Calc.get(el.getAttribute('data-bind')), el.getAttribute('data-fmt'), el.getAttribute('data-ph'));
    });
    // Elements shown only while something is still missing (e.g. draft notes)
    (scope || document).querySelectorAll('[data-show-if-missing]').forEach(function (el) {
      el.hidden = !Calc.isMissing(Calc.get(el.getAttribute('data-show-if-missing')));
    });
  }

  function setDraft(on) {
    root.setAttribute('data-draft', on ? 'true' : 'false');
    global.DATA.ui.draftMode = !!on;
  }
  function toggleDraft() { setDraft(root.getAttribute('data-draft') !== 'true'); return root.getAttribute('data-draft') === 'true'; }

  setDraft(global.DATA.ui.draftMode !== false);

  global.Bind = {
    refresh: refresh, fill: fill, format: format, placeholder: placeholder, currency: currency,
    setDraft: setDraft, toggleDraft: toggleDraft,
    isDraft: function () { return root.getAttribute('data-draft') === 'true'; }
  };
})(window);
