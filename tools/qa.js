// Automated QA in headless Microsoft Edge (playwright-core, channel "msedge").
// Usage: node qa.js [all|tests|matrix|scenarios] [--shots <dir>] [--only D1,D12] [--lang en|ko]
// The matrix runs in English and Korean unless --lang is given.
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const INDEX = pathToFileURL(path.join(ROOT, 'index.html')).href;
const TESTS = pathToFileURL(path.join(ROOT, 'tests.html')).href;
const args = process.argv.slice(2);
const mode = args[0] && !args[0].startsWith('--') ? args[0] : 'all';
const shotsDir = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
// Slides that may scroll on phones (long tables and lists), by data-id
const SCROLL_OK = ['power', 'budget-investment', 'budget-operating', 'questions', 'sources'];
const LANGS = args.includes('--lang') ? [args[args.indexOf('--lang') + 1]] : ['en', 'ko'];

const MATRIX = [
  { id: 'D1', w: 360, h: 800, touch: true },
  { id: 'D2', w: 390, h: 844, touch: true },
  { id: 'D3', w: 430, h: 932, touch: true },
  { id: 'D4', w: 844, h: 390, touch: true },
  { id: 'D5', w: 768, h: 1024, touch: true },
  { id: 'D6', w: 820, h: 1180, touch: true },
  { id: 'D7', w: 1180, h: 820, touch: true },
  { id: 'D8', w: 1024, h: 1366, touch: true },
  { id: 'D9', w: 1280, h: 720 },
  { id: 'D10', w: 1366, h: 768 },
  { id: 'D11', w: 1536, h: 864 },
  { id: 'D12', w: 1920, h: 1080 },
  { id: 'D13', w: 2560, h: 1440 },
  { id: 'D14', w: 3840, h: 2160 },
  { id: 'D15', w: 3440, h: 1440 },
  { id: 'D16', w: 1024, h: 768, projector: true },
  { id: 'D17', w: 1280, h: 800, projector: true },
  { id: 'D18', w: 1920, h: 1080, projector: true }
];

let failures = 0;
const report = [];
function check(name, ok, detail) {
  report.push((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  ' + detail : ''));
  if (!ok) failures++;
}

async function newPage(browser, opts = {}) {
  const ctx = await browser.newContext({
    viewport: { width: opts.w || 1280, height: opts.h || 720 },
    deviceScaleFactor: 1,
    hasTouch: !!opts.touch,
    isMobile: !!opts.touch,
    reducedMotion: opts.reduced ? 'reduce' : 'no-preference'
  });
  // Offline proof: abort every network request that is not a local file
  let netRequests = 0;
  await ctx.route(/^https?:/, route => { netRequests++; route.abort(); });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  return { ctx, page, errors, net: () => netRequests };
}

async function open(page, query = '', hash = '') {
  await page.goto(INDEX + query + hash);
  await page.waitForSelector('html[data-ready="true"]', { timeout: 10000 });
}

async function runTests(browser) {
  const { ctx, page, errors } = await newPage(browser);
  await page.goto(TESTS);
  const res = await page.getAttribute('html', 'data-result');
  const passed = await page.getAttribute('html', 'data-passed');
  check('tests.html all calculation tests', res === 'pass', passed);
  if (res !== 'pass') {
    const fails = await page.$$eval('tr', trs => trs.filter(t => t.textContent.includes('FAIL')).map(t => t.textContent));
    fails.forEach(f => report.push('      ' + f));
  }
  check('tests.html no console errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

async function slideMetrics(page, scrollOk) {
  return page.evaluate((scrollOk) => {
    const s = document.querySelector('.slide.is-active');
    const inner = s.querySelector('.slide-inner');
    const title = s.querySelector('.s-title, .title-hero');
    const tr = title.getBoundingClientRect();
    const ir = inner.getBoundingClientRect();
    const n = +s.dataset.slide;
    const id = s.dataset.id;
    const overflowX = document.documentElement.scrollWidth > window.innerWidth;
    const fits = inner.scrollHeight <= inner.clientHeight + 2;
    const titleVisible = tr.top >= ir.top - 1 && tr.bottom <= Math.min(ir.bottom, window.innerHeight) + 1 && tr.height > 0;
    const cur = s.querySelector('.fragment.is-current');
    let fragVisible = true;
    if (cur) {
      const r = cur.getBoundingClientRect();
      const tallOk = r.height > ir.height && scrollOk.includes(id);
        if (r.height > 0) fragVisible = tallOk ? (r.top >= ir.top - 2 && r.top < ir.bottom) : (r.top >= ir.top - 2 && r.bottom <= Math.min(ir.bottom, window.innerHeight) + 2);
    }
    // text overflowing its slide horizontally
    const wide = [...s.querySelectorAll('p, li, h1, h2, h3, td, th, span, strong')].filter(e => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1);
    }).length;
    const body = parseFloat(getComputedStyle(s).fontSize);
    const bodyText = s.querySelector('.bullets li, .s-lead, .qlist li, .timeline li, .impact li');
    const bodyPx = bodyText ? parseFloat(getComputedStyle(bodyText).fontSize) : body;
    return { n, id, overflowX, fits, titleVisible, fragVisible, wide, bodyPx, fit: s.style.getPropertyValue('--fit') || '1', scrollOk: scrollOk.includes(id) };
  }, scrollOk);
}

async function runMatrix(browser) {
  for (const lang of LANGS) for (const d of MATRIX) {
    if (only && !only.includes(d.id)) continue;
    const { ctx, page, errors } = await newPage(browser, { ...d, reduced: true });
    await open(page, '?lang=' + lang + (d.projector ? '&mode=projector' : ''));
    const total = await page.evaluate(() => Deck.state().total);
    const tag = d.id + ' ' + lang;
    const device = await page.getAttribute('html', 'data-device');
    const problems = [];
    let minBody = 999;
    for (let n = 1; n <= total; n++) {
      await page.evaluate(n => Deck.go(n, 0), n);
      // step through every fragment, checking the current one is visible
      for (;;) {
        const st = await page.evaluate(() => Deck.state());
        const m = await slideMetrics(page, SCROLL_OK);
        const mobileScroll = device === 'mobile' && m.scrollOk;
        if (!m.fragVisible) problems.push(`s${n}f${st.frag}: current fragment not visible`);
        if (st.frag >= st.fragMax) break;
        await page.evaluate(() => Deck.next());
      }
      const m = await slideMetrics(page, SCROLL_OK);
      const mobileScroll = device === 'mobile' && m.scrollOk;
      if (m.overflowX) problems.push(`s${n}: horizontal overflow`);
      if (!m.titleVisible && !mobileScroll) problems.push(`s${n}: title not visible`);
      if (!m.fits && !mobileScroll) problems.push(`s${n}: content taller than screen (fit ${m.fit})`);
      if (m.wide) problems.push(`s${n}: ${m.wide} text elements outside the viewport`);
      if (!m.id.startsWith('budget-')) minBody = Math.min(minBody, m.bodyPx);
      if (shotsDir) await page.screenshot({ path: path.join(shotsDir, `${d.id}-${lang}-s${String(n).padStart(2, '0')}.png`) });
    }
    const floor = device === 'mobile' ? 16 : (d.projector || (d.w >= 1920 && d.h >= 1080) ? 24 : 0);
    check(`${tag} ${d.w}x${d.h}${d.projector ? ' projector' : ''} [${device}] layout`, problems.length === 0, problems.join('; '));
    if (floor) check(`${tag} body text >= ${floor}px`, minBody >= floor - 0.5, `min ${minBody.toFixed(1)}px`);
    check(`${tag} no console errors`, errors.length === 0, errors.slice(0, 3).join(' | '));

    if (d.id === 'D1' || d.id === 'D5') {
      const small = await page.evaluate(() => [...document.querySelectorAll('button, a, input, [data-tap]')]
        .filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.width < 44 || r.height < 44); })
        .map(e => (e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)));
      check(`${tag} touch targets >= 44px`, small.length === 0, small.slice(0, 6).join(', '));
    }
    if (d.id === 'D1' && lang === LANGS[0]) {
      // vertical scroll on the investment budget slide must not change slide
      const nb = await page.evaluate(() => Deck.slideNo('budget-investment'));
      await page.evaluate(n => Deck.go(n, 0), nb);
      const box = await page.evaluate(() => { const r = document.querySelector('.slide.is-active .slide-inner').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * 0.7 }; });
      await swipe(page, box.x, box.y, box.x + 10, box.y - 250);
      const s1 = await page.evaluate(() => Deck.state().slide);
      check('D1 vertical scroll on the budget slide keeps slide', s1 === nb, 'slide ' + s1);
      const nc = await page.evaluate(() => Deck.slideNo('context'));
      await page.evaluate(n => Deck.go(n, 0), nc);
      await swipe(page, 300, 400, 80, 410);
      const s2 = await page.evaluate(() => Deck.state());
      check('D1 swipe left advances', s2.slide === nc && s2.frag === 1 || s2.slide === nc + 1, JSON.stringify(s2));
    }
    await ctx.close();
  }
}

async function swipe(page, x1, y1, x2, y2) {
  const cdp = await page.context().newCDPSession(page);
  const steps = 8;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * i / steps, y: y1 + (y2 - y1) * i / steps }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(150);
}

async function runScenarios(browser) {
  const no = (page, id) => page.evaluate(id => Deck.slideNo(id), id);

  // H1: the controls sit at the bottom edge on every kind of screen (no lift for a host badge, even with ?badge=1)
  for (const d of [{ id: 'D1', w: 360, h: 800, touch: true }, { id: 'D9', w: 1280, h: 720 }, { id: 'D12', w: 1920, h: 1080 }]) {
    const { ctx, page } = await newPage(browser, d);
    await open(page, '?badge=1');
    const r = await page.evaluate(() => ({ attr: document.documentElement.hasAttribute('data-badge'), gap: Math.round(window.innerHeight - document.querySelector('.controls').getBoundingClientRect().bottom) }));
    check(`H1 ${d.id} ${d.w}x${d.h} controls at the bottom edge`, !r.attr && r.gap >= 0 && r.gap <= 12, JSON.stringify(r));
    await ctx.close();
  }

  // T1, T2: full forward and backward run with motion on
  {
    const { ctx, page, errors, net } = await newPage(browser);
    await open(page);
    const s = await page.evaluate(() => Deck.state());
    const TOTAL = s.total;
    check('T1 opens on slide 1 (cover)', s.slide === 1 && s.frag === 0 && s.id === 'cover', JSON.stringify(s));
    check('T1 deck has 19 slides', TOTAL === 19, String(TOTAL));
    const seen = [];
    let steps = 0;
    for (;;) {
      const st = await page.evaluate(() => Deck.state());
      seen.push(st.slide + '.' + st.frag);
      if (st.slide === TOTAL && st.frag === st.fragMax) break;
      await page.keyboard.press(steps % 3 === 0 ? 'ArrowRight' : steps % 3 === 1 ? 'Space' : 'PageDown');
      await page.waitForTimeout(60);
      if (++steps > 220) break;
    }
    let back = 0;
    for (;;) {
      const st = await page.evaluate(() => Deck.state());
      if (st.slide === 1 && st.frag === 0) break;
      await page.keyboard.press(back % 2 ? 'ArrowLeft' : 'PageUp');
      await page.waitForTimeout(40);
      if (++back > 220) break;
    }
    const end = await page.evaluate(() => Deck.state());
    check(`T2 forward run reaches slide ${TOTAL} in order`, seen[seen.length - 1].startsWith(TOTAL + '.') && seen.length === steps + 1, `${steps} steps`);
    check('T2 backward run returns to slide 1', end.slide === 1 && end.frag === 0, `${back} steps`);
    check('T2 no console errors through full run', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('T14 no network requests (offline)', net() === 0, net() + ' requests');
    // No wrap-around
    await page.keyboard.press('ArrowLeft');
    check('FR-1 no wrap-around at start', (await page.evaluate(() => Deck.state().slide)) === 1);
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowRight');
    const last = await page.evaluate(() => Deck.state());
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    check('FR-1 no wrap-around at end', (await page.evaluate(() => Deck.state().slide)) === TOTAL, JSON.stringify(last));

    // T3 hash
    await page.goto(INDEX + '#8');
    await page.waitForSelector('html[data-ready="true"]');
    await page.reload();
    await page.waitForSelector('html[data-ready="true"]');
    check('T3 reload on #8 opens slide 8', (await page.evaluate(() => Deck.state().slide)) === 8);

    // Cover: presenter, place and today's date; no event line
    const cover = await page.evaluate(() => {
      const c = document.querySelector('.slide[data-id="cover"]');
      return { text: c.textContent.replace(/\s+/g, ' '), date: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()) };
    });
    check('C1 cover shows Ray Silva, South Korea and today\'s date', cover.text.includes('Ray Silva') && cover.text.includes('South Korea, ' + cover.date), cover.text.trim());
    check('P2 cover names the funders: People from Suco Molop', cover.text.includes('Funded by People from Suco Molop Working in South Korea'), cover.text.trim());
    const loc = await page.evaluate(() => document.querySelector('.slide[data-id="title"] [data-i18n="title.loc"]').textContent.replace(/\s+/g, ' ').trim());
    check('P2 location line shows Omelai, Molop, Bobonaro', loc === 'Village: Omelai · Suco: Molop · Municipality: Bobonaro, Timor-Leste', loc);
    // P1 power slide: three stations with the right power chips
    const pw = await page.evaluate(() => {
      Deck.go(Deck.slideNo('power'), 0);
      const c = n => [...document.querySelectorAll('.power-card[data-station="' + n + '"] .chip')].map(x => x.className.replace('chip ', '')).join('+');
      return { no: Deck.slideNo('power'), after: Deck.slideNo('energy'), s1: c(1), s2: c(2), s3: c(3), fragMax: Deck.state().fragMax };
    });
    check('P1 power slide follows Pump Energy with EDTL+solar/wind, solar+wind, EDTL+solar', pw.no === pw.after + 1 && pw.s1 === 'chip-grid+chip-sun+chip-wind' && pw.s2 === 'chip-sun+chip-wind' && pw.s3 === 'chip-grid+chip-sun' && pw.fragMax === 4, JSON.stringify(pw));
    // P3 power diagram: the mountain with each station's sources; night at step 3, day and the open choice at step 4
    const p3 = await page.evaluate(async () => {
      const n = Deck.slideNo('power');
      const slide = document.querySelector('.slide[data-id="power"]');
      const svgs = [...slide.querySelectorAll('.power-svg')];
      const need = ['pole-1', 'panel-1', 'turbine-1', 'panel-2', 'turbine-2', 'pole-3', 'panel-3', 'cur-1g', 'cur-2s', 'cur-2w', 'cur-3s', 'night', 'choice'];
      const all = svgs.every(svg => need.every(p => svg.querySelector('[data-part="' + p + '"]')));
      const noPole2 = svgs.every(svg => !svg.querySelector('[data-part="pole-2"]'));
      const op = p => parseFloat(getComputedStyle(Diagram.visibleSvg(slide.querySelector('[data-diagram]')).querySelector('[data-part="' + p + '"]')).opacity);
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Deck.go(n, 3); await wait(2500);
      const night3 = op('night'), sun3 = op('sun'), wind3 = op('cur-2w');
      Deck.go(n, 4); await wait(2500);
      return { svgs: svgs.length, all, noPole2, night3, sun3, wind3, night4: op('night'), choice4: op('choice'), wind4: op('cur-2w') };
    });
    check('P3 power diagram: EDTL+solar+wind, solar+wind (no grid), EDTL+solar; night with no wind at step 3; day and the open choice at step 4',
      p3.svgs === 2 && p3.all && p3.noPole2 && p3.night3 > 0.2 && p3.sun3 < 0.1 && p3.wind3 < 0.3 && p3.night4 < 0.05 && p3.choice4 > 0.9 && p3.wind4 > 0.9, JSON.stringify(p3));
    check('C1 no "Event" anywhere on the slides', !(await page.evaluate(() => /\bEvent\b/.test(document.getElementById('deck').innerText))));

    // T4 draft toggle
    const d0 = await page.getAttribute('html', 'data-draft');
    await page.keyboard.press('d');
    const d1 = await page.getAttribute('html', 'data-draft');
    await page.keyboard.press('d');
    const d2 = await page.getAttribute('html', 'data-draft');
    check('T4 D toggles draft off then on', d0 === 'true' && d1 === 'false' && d2 === 'true', [d0, d1, d2].join('→'));

    // T5, T6 storage
    await page.evaluate(n => Deck.go(n, 3), await no(page, 'storage'));
    const days = async v => { await page.fill('#in-n', String(v)); return page.textContent('[data-out="days"]'); };
    const r300 = await days(300);
    check('T5 N = 300 → 2.5 days', r300.trim() === '2.5', r300);
    const bad = [];
    for (const v of ['0', '', '-5']) bad.push((await days(v)).trim());
    check('T6 N = 0 / empty / -5 → [ ]', bad.every(b => b === '[ ]'), bad.join(', '));
    const anyBadText = await page.evaluate(() => /NaN|Infinity|undefined/.test(document.body.innerText));
    check('T6 never shows NaN, Infinity or undefined', !anyBadText);

    // T7 arrow keys inside an input
    await page.fill('#in-n', '300');
    await page.focus('#in-n');
    const before = await page.evaluate(() => Deck.state());
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    await page.keyboard.press('l');
    const after = await page.evaluate(() => Deck.state());
    check('T7 keys inside input do not change slide or language', before.slide === after.slide && before.frag === after.frag && after.lang === 'en');
    await page.evaluate(() => document.activeElement.blur());

    // T8 funding with incomplete budget
    await page.evaluate(n => Deck.go(n, 1), await no(page, 'funding'));
    await page.fill('#in-w', '4');
    await page.fill('#in-c', '100');
    const months = (await page.textContent('[data-out="months"]')).trim();
    check('T8 months needed = [ ] while budget incomplete', months === '[ ]', months);

    // T10 pump failure
    const nr = await no(page, 'reliability');
    await page.evaluate(n => Deck.go(n, 0), nr);
    const pumps = page.locator('[data-station="mid"] .pump-btn');
    await pumps.nth(0).click();
    const states = [await pumps.nth(0).getAttribute('data-state'), await pumps.nth(1).getAttribute('data-state')];
    check('T10 clicking running pump fails it and starts standby', states[0] === 'failed' && states[1] === 'running', states.join(','));
    check('T10 click on pump does not advance slide', (await page.evaluate(() => Deck.state().slide)) === nr);

    // X1 "see Slide 9" on the reliability slide opens the storage slide
    await page.evaluate(n => Deck.go(n, 2), nr);
    const refText = (await page.textContent('.slide.is-active [data-ref="storage"]')).trim();
    await page.click('.slide.is-active [data-ref="storage"]');
    await page.waitForTimeout(100);
    const atStorage = await page.evaluate(() => Deck.state().id);
    check('X1 "see Slide 9" link opens the storage slide', refText === 'Slide 9' && atStorage === 'storage', refText + ' → ' + atStorage);

    // T11 projector mode remembered
    await page.keyboard.press('p');
    const pm = await page.getAttribute('html', 'data-mode');
    await page.reload(); await page.waitForSelector('html[data-ready="true"]');
    const pm2 = await page.getAttribute('html', 'data-mode');
    const ctlHidden = await page.evaluate(() => getComputedStyle(document.querySelector('.controls')).display === 'none');
    await page.keyboard.press('p');
    const pm3 = await page.getAttribute('html', 'data-mode');
    check('T11 P turns projector on, remembered, P turns off', pm === 'projector' && pm2 === 'projector' && pm3 === 'normal' && ctlHidden, [pm, pm2, pm3, 'controls hidden=' + ctlHidden].join(' '));

    // FR-4 fullscreen button visibility follows support
    const fsInfo = await page.evaluate(() => ({ en: !!document.fullscreenEnabled, hidden: document.querySelector('[data-action="fullscreen"]').hidden }));
    check('FR-4 fullscreen button shown only when supported', fsInfo.en === !fsInfo.hidden, JSON.stringify(fsInfo));

    // Citation link goes to Sources
    await page.evaluate(n => Deck.go(n, 0), await no(page, 'context'));
    await page.click('.slide.is-active .cite >> nth=0');
    await page.waitForTimeout(100);
    const atSrc = await page.evaluate(() => Deck.state());
    check(`FR-21 citation [1] opens Sources (slide ${atSrc.total})`, atSrc.id === 'sources' && atSrc.slide === atSrc.total);

    // T13 notes window
    await page.evaluate(n => Deck.go(n, 0), await no(page, 'goal'));
    const [popup] = await Promise.all([page.waitForEvent('popup', { timeout: 5000 }).catch(() => null), page.keyboard.press('s')]);
    if (popup) {
      await popup.waitForLoadState();
      await popup.waitForTimeout(300);
      await page.bringToFront();
      await page.evaluate(n => Deck.go(n, 0), await no(page, 'solution'));
      await popup.waitForTimeout(600);
      const t = await popup.textContent('#title');
      check('T13 notes window follows the slide within 1 s', t.includes('The Solution'), t);
      const nt = await popup.textContent('#notes');
      check('T13 notes window shows speaker note', nt.includes('core slide'), nt.slice(0, 50));
      // L5 Korean: Korean note with the English original underneath
      await page.keyboard.press('l');
      await popup.waitForTimeout(600);
      const k = await popup.evaluate(() => ({ title: document.getElementById('title').textContent, notes: document.getElementById('notes').textContent, enShown: !document.getElementById('notes-en').hidden, en: document.getElementById('notes-en-text').textContent, lang: document.documentElement.lang }));
      check('L5 notes window in Korean shows Korean note + English original', k.lang === 'ko' && /[가-힣]/.test(k.notes) && /[가-힣]/.test(k.title) && k.enShown && k.en.includes('core slide'), JSON.stringify(k).slice(0, 160));
      await page.keyboard.press('l');
      await popup.waitForTimeout(400);
      const e2 = await popup.evaluate(() => ({ hidden: document.getElementById('notes-en').hidden, notes: document.getElementById('notes').textContent }));
      check('L5 back in English the original block is hidden', e2.hidden && e2.notes.includes('core slide'), JSON.stringify(e2).slice(0, 120));
      await popup.close();
    } else check('T13 notes window opens', false, 'no popup');

    // Overview
    await page.keyboard.press('o');
    const ovOpen = await page.evaluate(() => document.querySelector('.overview').classList.contains('is-open'));
    await page.click('[data-goto="12"]');
    check('FR-22 overview opens and jumps', ovOpen && (await page.evaluate(() => Deck.state().slide)) === 12);

    // T15 print
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    if (shotsDir) fs.writeFileSync(path.join(shotsDir, 'deck.pdf'), pdf);
    check('T15 print gives 19 pages', pages === 19, pages + ' pages');
    check('Scenario run no console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }

  // Language switch: L keeps the place, values survive, choice is remembered, ?lang= wins
  {
    const { ctx, page, errors } = await newPage(browser);
    await open(page);
    check('L0 default language is English', (await page.getAttribute('html', 'lang')) === 'en');
    const ns = await no(page, 'solution');
    await page.evaluate(n => { Deck.go(n, 0); Deck.next(); Deck.next(); }, ns);
    await page.waitForTimeout(200);
    await page.keyboard.press('l');
    await page.waitForTimeout(200);
    const k = await page.evaluate(() => {
      const s = document.querySelector('.slide.is-active');
      const svg = Diagram.visibleSvg(s.querySelector('[data-diagram]'));
      return {
        lang: document.documentElement.lang, st: Deck.state(), title: s.querySelector('.s-title').textContent,
        dg: svg.querySelector('[data-t="dgT1"]').textContent,
        pipe2: getComputedStyle(svg.querySelector('[data-part="pipe-2"]')).strokeDashoffset,
        toggle: getComputedStyle(document.querySelector('.ctl-lang [data-l="ko"]')).backgroundColor
      };
    });
    check('L1 L switches to Korean and keeps slide and step', k.lang === 'ko' && k.st.slide === ns && k.st.frag === 2, JSON.stringify(k.st));
    check('L1 slide text and diagram labels are Korean', /[가-힣]/.test(k.title) && /[가-힣]/.test(k.dg), k.title + ' | ' + k.dg);
    check('L1 diagram keeps its animation state after the switch', parseFloat(k.pipe2) === 0, k.pipe2);
    // Values after switching: budget badge, table, placeholders, funding inputs
    const nb = await no(page, 'budget-investment');
    await page.evaluate(n => Deck.go(n, 3), nb);
    const b = await page.evaluate(() => {
      const s = document.querySelector('.slide.is-active');
      return { badge: s.querySelector('[data-out="priced"]').textContent, rows: s.querySelectorAll('.budget-single tbody tr').length, item1: s.querySelector('.budget-single tbody tr:nth-child(2) td:nth-child(2)').textContent, ph: s.querySelectorAll('.ph').length };
    });
    check('L4 Korean budget table renders with values and placeholders', b.badge === '20개 중 0개 완료' && b.rows === 24 && /[가-힣]/.test(b.item1) && b.ph > 10, JSON.stringify(b));
    const pwAria = await page.evaluate(() => document.querySelector('.slide[data-id="power"] .power-svg').getAttribute('aria-label'));
    check('L4 power diagram description is Korean', /[가-힣]/.test(pwAria) && pwAria.includes('풍력'), pwAria.slice(0, 60));
    const nf = await no(page, 'funding');
    await page.evaluate(n => Deck.go(n, 1), nf);
    await page.fill('#in-w', '4');
    await page.keyboard.press('Escape');
    await page.keyboard.press('l');
    await page.keyboard.press('l');
    const f = await page.evaluate(() => ({ w: document.getElementById('in-w').value, months: document.querySelector('[data-out="months"]').textContent.trim(), label: document.querySelector('label[for="in-w"]').textContent, ref: document.querySelector('.slide.is-active [data-ref="budget-investment"]').textContent }));
    check('L4 funding inputs keep values across switches', f.w === '4' && f.months === '[ ]' && /[가-힣]/.test(f.label) && f.ref === '슬라이드 12', JSON.stringify(f));
    const ph = await page.evaluate(n => { Deck.go(n, 3); return document.querySelector('.slide.is-active [data-bind="village.currentWaterAccess"]').textContent; }, await no(page, 'problem'));
    check('L4 placeholders are translated', /^\[.*[가-힣].*\]$/.test(ph.trim()), ph);
    const anyBad = await page.evaluate(() => /NaN|Infinity|undefined/.test(document.getElementById('deck').innerText));
    check('L4 Korean deck never shows NaN, Infinity or undefined', !anyBad);
    // Persistence
    await page.reload(); await page.waitForSelector('html[data-ready="true"]');
    check('L2 Korean is remembered after reload', (await page.getAttribute('html', 'lang')) === 'ko');
    await page.click('[data-action="lang"]');
    check('L2 the EN | 한국어 button switches back to English', (await page.getAttribute('html', 'lang')) === 'en');
    await page.reload(); await page.waitForSelector('html[data-ready="true"]');
    check('L2 English is remembered after reload', (await page.getAttribute('html', 'lang')) === 'en');
    // ?lang=ko wins over the stored choice
    await page.goto(INDEX + '?lang=ko'); await page.waitForSelector('html[data-ready="true"]');
    const c = await page.evaluate(() => ({ lang: document.documentElement.lang, cover: document.querySelector('.slide[data-id="cover"]').innerText, today: new Intl.DateTimeFormat('ko-KR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()), missing: I18n.missing() }));
    check('L3 ?lang=ko opens in Korean with the Korean date on the cover', c.lang === 'ko' && c.cover.includes('Ray Silva') && c.cover.includes('대한민국, ' + c.today), c.cover.replace(/\n+/g, ' / '));
    check('L6 every translatable element has Korean text', c.missing.length === 0, c.missing.join(', '));
    const pk = await page.evaluate(() => { Deck.go(Deck.slideNo('power'), 4); const s = document.querySelector('.slide.is-active'); return { h: s.querySelector('.s-title').textContent, chip: s.querySelector('.chip-wind').textContent, ph: s.querySelector('[data-bind="system.sourceRenewable"]').textContent }; });
    check('P1 power slide in Korean', /[가-힣]/.test(pk.h) && pk.chip.includes('풍력') && pk.ph.includes('태양광 또는 풍력'), JSON.stringify(pk));
    check('L no console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }

  // T9 filled data → totals match a hand calculation
  {
    const { ctx, page, errors } = await newPage(browser);
    await open(page);
    const r = await page.evaluate(() => {
      const D = window.DATA;
      D.meta.currency = 'USD';
      D.system.stage1.pipeLengthM = 400; D.system.stage2.pipeLengthM = 600;
      D.budget.investment.forEach((it, i) => { if (it.qty === null && !it.qtyFrom) it.qty = 2; it.unitPrice = 10 * (i + 1); });
      D.budget.contingencyPct = 10;
      Widgets.renderAll();
      Bind.refresh();
      Deck.go(Deck.slideNo('funding'), 1);
      const w = document.getElementById('in-w'), c = document.getElementById('in-c');
      w.value = '20'; w.dispatchEvent(new Event('input')); c.value = '50'; c.dispatchEvent(new Event('input'));
      // hand calculation
      let base = 0;
      D.budget.investment.forEach((it, i) => { const q = it.qtyFrom ? 1000 : it.qty; base += q * 10 * (i + 1); });
      const total = base * 1.1;
      return {
        expectTotal: 'USD ' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Math.round(total * 100) / 100),
        expectMonths: new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(total / 1000) + ' months',
        shownTotal: document.querySelector('.slide[data-id="budget-investment"] .tot td.r').textContent.trim(),
        shownMonths: document.querySelector('[data-out="months"]').textContent.trim(),
        badge: document.querySelector('[data-out="priced"]').textContent.trim()
      };
    });
    check('T9 investment total matches hand calculation', r.shownTotal === r.expectTotal, r.shownTotal + ' vs ' + r.expectTotal);
    check('T9 funding months matches hand calculation', r.shownMonths === r.expectMonths, r.shownMonths + ' vs ' + r.expectMonths);
    check('T9 badge shows 20 of 20 complete', r.badge === '20 of 20 complete', r.badge);
    check('T9 no console errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // T12 reduced motion → end states without animation
  {
    const { ctx, page, errors } = await newPage(browser, { reduced: true });
    await open(page);
    await page.evaluate(() => { Deck.go(Deck.slideNo('solution'), 0); Deck.next(); Deck.next(); });
    const t = await page.evaluate(() => {
      const svg = Diagram.visibleSvg(document.querySelector('.slide[data-id="solution"] [data-diagram]'));
      const f = svg.querySelector('[data-part="tank-village"] .water-fill');
      return getComputedStyle(f).transform;
    });
    check('T12 reduced motion shows end state immediately', t === 'matrix(1, 0, 0, 1, 0, 0)' || t === 'none', t);
    check('T12 no console errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // D19 rotation keeps place
  {
    const { ctx, page, errors } = await newPage(browser, { w: 768, h: 1024, touch: true });
    await open(page);
    const ns = await no(page, 'solution');
    await page.evaluate(n => { Deck.go(n, 0); Deck.next(); Deck.next(); }, ns);
    await page.waitForTimeout(300);
    const before = await page.evaluate(() => ({ st: Deck.state(), o: document.documentElement.dataset.orientation }));
    await page.setViewportSize({ width: 1180, height: 820 });
    await page.waitForTimeout(500);
    const after = await page.evaluate(() => {
      const svg = Diagram.visibleSvg(document.querySelector('.slide[data-id="solution"] [data-diagram]'));
      return {
        st: Deck.state(), o: document.documentElement.dataset.orientation, h: svg.classList.contains('diagram-h'),
        p2: getComputedStyle(svg.querySelector('[data-part="pipe-2"]')).strokeDashoffset
      };
    });
    check('D19 rotation keeps the solution slide at F2', after.st.slide === ns && after.st.frag === 2 && before.st.frag === 2, JSON.stringify(after.st));
    check('D19 diagram switches to horizontal and shows stage 2 end state', before.o === 'portrait' && after.o === 'landscape' && after.h && parseFloat(after.p2) === 0, JSON.stringify(after));
    check('D19 no console errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }
}

(async () => {
  if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    if (mode === 'all' || mode === 'tests') await runTests(browser);
    if (mode === 'all' || mode === 'scenarios') await runScenarios(browser);
    if (mode === 'all' || mode === 'matrix') await runMatrix(browser);
  } catch (e) {
    check('QA script crashed', false, e.stack);
  } finally {
    await browser.close();
  }
  console.log(report.join('\n'));
  console.log(`\n${failures === 0 ? 'ALL PASSED' : failures + ' FAILED'} (${report.filter(r => r.startsWith('PASS')).length} passed)`);
  process.exit(failures ? 1 : 0);
})();
