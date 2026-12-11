// UI audit for index.html — text contrast in both themes, horizontal overflow at several widths, icons, small tap targets.
// usage: PP=<puppeteer-core> node audit.js <index.html> [theme]   (theme: dark | light | both)
const puppeteer = require(process.env.PP);
const path = require('path');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'file:///' + path.resolve(process.argv[2]).replace(/\\/g, '/');
const WHICH = process.argv[3] || 'both';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];

// runs inside the page: measure every visible text run
const auditFn = () => {
  const parse = c => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const bgOf = el => {
    let acc = [0, 0, 0, 0];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c[3] > 0) { const a = c[3]; acc = [c[0] * a + acc[0] * (1 - a), c[1] * a + acc[1] * (1 - a), c[2] * a + acc[2] * (1 - a), a + acc[3] * (1 - a)]; if (acc[3] >= 0.995) break; }
    }
    if (acc[3] < 0.995) { const base = parse(getComputedStyle(document.body).backgroundColor) || [0, 0, 0, 1]; acc = [acc[0] + base[0] * (1 - acc[3]), acc[1] + base[1] * (1 - acc[3]), acc[2] + base[2] * (1 - acc[3]), 1]; }
    return acc.slice(0, 3);
  };
  const over = (el, innerW) => { // visible element poking past the viewport's right edge, not inside its own scroller
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.right <= innerW + 1) return false;
    for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const o = getComputedStyle(e).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return false; }
    return true;
  };
  const out = { texts: 0, fails: [], overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, pokers: [], icons: { total: 0, missing: 0, unsized: 0 }, small: [] };
  const seen = new Set();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walk.nextNode())) {
    const t = n.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue;
    const el = n.parentElement; if (!el) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility !== 'visible' || cs.display === 'none' || !el.getClientRects().length) continue;
    if (el.closest('script, style, .sprite, #confetti, option, [disabled], .disabled, [aria-hidden="true"]')) continue;
    const key = el.tagName + '.' + el.className; if (seen.has(key + '|' + t)) continue; seen.add(key + '|' + t);
    out.texts++;
    const b = bgOf(el), f = parse(cs.color) || [255, 255, 255, 1];
    let op = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity);
    const eff = [0, 1, 2].map(i => f[i] * f[3] * op + b[i] * (1 - f[3] * op));
    const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700, large = size >= 24 || (size >= 18.66 && bold);
    const r = (Math.max(lum(eff), lum(b)) + 0.05) / (Math.min(lum(eff), lum(b)) + 0.05);
    if (r < (large ? 3 : 4.5)) out.fails.push({ t: t.slice(0, 44), r: Math.round(r * 100) / 100, path: key, size, op: Math.round(op * 100) / 100, eff: eff.map(Math.round).join(','), b: b.map(Math.round).join(',') });
  }
  const innerW = window.innerWidth;
  for (const el of document.querySelectorAll('main *, nav *, #toasts *, .modal *')) if (el.getClientRects().length && over(el, innerW)) out.pokers.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + String(el.className).slice(0, 30));
  for (const u of document.querySelectorAll('svg.i use')) {
    out.icons.total++;
    if (!document.getElementById((u.getAttribute('href') || '').slice(1))) out.icons.missing++;
    const r = u.getBoundingClientRect(); if (u.getClientRects().length && (r.width < 5 || r.width > 60)) out.icons.unsized++;
  }
  for (const el of document.querySelectorAll('button, a, input, select, textarea, [role="button"], .bt-tab, .pal-btn')) {
    if (el.disabled || el.closest('[hidden]')) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (Math.min(r.width, r.height) < 24) out.small.push((el.id || el.className || el.tagName) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  out.fails.sort((a, b) => a.r - b.r);
  return out;
};

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--force-device-scale-factor=1'] });
  const themes = WHICH === 'both' ? ['dark', 'light'] : [WHICH];
  const answerAll = () => {
    startQuiz(db.sets[0].id, 'practice', null);
    for (let i = 0; i < 13; i++) {
      const it = quiz.items[quiz.idx], q = it.q;
      if (q.type === 'tfm') q.judge.forEach((v, k) => document.querySelector('#qOpts .tfb[data-s="' + k + '"][data-v="' + (i === 3 ? 1 - v : v) + '"]').click());
      else document.querySelector('#qOpts .opt[data-i="' + (i % 4 === 1 ? (it.order.indexOf(q.answer) + 1) % q.options.length : it.order.indexOf(q.answer)) + '"]').click();
      if (i < 12) document.getElementById('nextBtn').click();
    }
    finishQuiz();
  };
  const steps = [
    ['intro', () => { document.querySelector('[data-nav="intro"]').click(); }],
    ['home', () => { document.querySelector('[data-nav="home"]').click(); }],
    ['quiz import + errors', () => { document.getElementById('pasteBox').value = 'xyz ???\n???'; runParse(); }],
    ['quiz import + preview', () => { document.getElementById('pasteBox').value = 'Câu 1: 1 byte bằng bao nhiêu bit?\nA. 4\nB. 8\nĐáp án: B\nGiải thích: 1 byte = 8 bit.'; runParse(); }],
    ['bank detail', () => { document.getElementById('pasteBox').value = ''; runParse(); openBank(db.sets[0].id); }],
    ['quiz: wrong answer shown', () => { startQuiz(db.sets[0].id, 'practice', null); let g = 0; while (quiz.items[quiz.idx].q.type !== 'mc' && g++ < 20) { quiz.idx++; renderQuestion(false); } const it = quiz.items[quiz.idx]; document.querySelector('#qOpts .opt[data-i="' + ((it.order.indexOf(it.q.answer) + 1) % it.q.options.length) + '"]').click(); }],
    ['quiz: typed question', () => { startVocabQuiz(db.vocabs[0], 'practice', 'spell'); }],
    ['quiz: typed answered wrong', () => { document.getElementById('tyInput').value = 'zzz'; document.getElementById('tyCheckBtn').click(); }],
    ['quiz: multi-statement judged', () => { startQuiz(db.sets[0].id, 'practice', null); let g = 0; while (quiz.items[quiz.idx].q.type !== 'tfm' && g++ < 20) { quiz.idx++; renderQuestion(false); } const q = quiz.items[quiz.idx].q; q.judge.forEach((v, k) => document.querySelector('#qOpts .tfb[data-s="' + k + '"][data-v="' + (k ? v : 1 - v) + '"]').click()); document.getElementById('nextBtn').click(); }],
    ['exam', () => { startQuiz(db.sets[0].id, 'exam', null); }],
    ['result + review', answerAll],
    ['flash setup', () => { document.querySelector('[data-nav="flash"]').click(); }],
    ['flash deck front', () => { startFlash(db.sets[0].id); }],
    ['flash deck back', () => { fcFlip(); }],
    ['vocab deck back', () => { startFlash('v:' + db.vocabs[0].id); fcFlip(); }],
    ['flash summary', () => { fcFinish(); }],
    ['vocab home', () => { document.querySelector('[data-nav="vocab"]').click(); }],
    ['vocab import + errors', () => { document.getElementById('vcPaste').value = 'xyz\napple: quả táo\ncat'; vcImportUI.run(); }],
    ['vocab detail', () => { document.querySelector('#vcSets .set-card [data-vact="view"]').click(); }],
    ['vocab inline edit', () => { document.querySelector('#vcWords .vc-word [data-vw="edit"]').click(); }],
    ['dialog', () => { document.querySelector('#vcWords [data-vw="cancel"]').click(); document.getElementById('vcAddBtn').click(); document.getElementById('fcResetBtn'); showModal('Xoá trạng thái nhớ?', 'Toàn bộ đánh dấu nhớ / chưa nhớ sẽ trở về chưa nhớ.', 'Xoá nhớ', () => {}); }],
    ['toast + undo', () => { hideModal(); toast('Đã xoá từ "apple".', { icon: '<svg class="i" aria-hidden="true"><use href="#i-trash"></use></svg>', undo() {} }); }],
  ];
  const report = { contrast: {}, overflow: [], small: {} };
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
    for (const theme of themes) {
      const ctx = await browser.createBrowserContext();
      const p = await ctx.newPage();
      p.on('pageerror', e => errors.push('pageerror: ' + e.message));
      p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
      await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
      await p.evaluateOnNewDocument(t => { try { localStorage.setItem('quizlab.theme', t); } catch (e) {} }, theme);
      await p.goto(URL, { waitUntil: 'load' }); await sleep(600);
      await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' }); // measure final states, not mid-fade
      let texts = 0; const fails = new Map(); let pokers = [], small = new Set();
      for (const [name, fn] of steps) {
        await p.evaluate(fn); await sleep(140);
        await p.evaluate(() => window.scrollTo(0, 0)); await sleep(40);
        const r = await p.evaluate(auditFn);
        texts += r.texts;
        r.fails.forEach(f => { const k = f.path + ' | ' + f.t; if (!fails.has(k)) fails.set(k, Object.assign({ where: name }, f)); });
        if (r.overflow) report.overflow.push(w + 'px ' + theme + ' ' + name + ': +' + r.overflow + 'px');
        r.pokers.forEach(x => pokers.push(name + ': ' + x));
        r.icons.missing && report.overflow.push(w + 'px ' + theme + ' ' + name + ': missing icons ' + r.icons.missing);
        r.icons.unsized && report.overflow.push(w + 'px ' + theme + ' ' + name + ': unsized icons ' + r.icons.unsized);
        if (mobile) r.small.forEach(x => small.add(x));
      }
      report.contrast[w + 'px ' + theme] = { texts, fails: [...fails.values()] };
      if (pokers.length) report.overflow.push(w + 'px ' + theme + ': ' + [...new Set(pokers)].slice(0, 8).join(' ; '));
      if (mobile) report.small[theme] = [...small];
      await p.close();
    }
  }
  // other widths: overflow only, dark theme
  for (const w of [320, 360, 430, 768, 1024]) {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push('pageerror: ' + e.message));
    await p.setViewport({ width: w, height: w < 500 ? 700 : 900, isMobile: w < 500, hasTouch: w < 500, deviceScaleFactor: 1 });
    await p.goto(URL, { waitUntil: 'load' }); await sleep(500);
    for (const [name, fn] of steps) {
      await p.evaluate(fn); await sleep(80);
      const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (o) report.overflow.push(w + 'px ' + name + ': +' + o + 'px');
    }
    await p.close();
  }
  await browser.close();
  for (const k of Object.keys(report.contrast)) {
    const c = report.contrast[k];
    console.log('== ' + k + ': ' + c.texts + ' text runs, ' + c.fails.length + ' below 4.5:1' + (c.fails.length ? '\n   ' + c.fails.slice(0, 14).map(f => f.where + ' | ' + f.path + ' | "' + f.t + '" ' + f.r + ':1 ' + f.size + 'px op' + f.op + ' fg ' + f.eff + ' on ' + f.b).join('\n   ') : ''));
  }
  console.log('== overflow / icons: ' + (report.overflow.length ? '\n   ' + report.overflow.join('\n   ') : 'none'));
  for (const k of Object.keys(report.small)) console.log('== tap targets under 24px (' + k + '): ' + (report.small[k].length ? report.small[k].join(' ; ') : 'none'));
  console.log('ERRORS: ' + (errors.length ? [...new Set(errors)].join(' | ') : 'none'));
})().catch(e => { console.log('CRASH', e.stack); process.exit(1); });
