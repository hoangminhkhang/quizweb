// True/false + short-answer format cases for parseQuestions (the real file, loaded headless).
// usage: PP=<puppeteer-core> node quiz-parse-test.js <index.html> <quiz-cases.js>
const puppeteer = require(process.env.PP);
const fs = require('fs'), path = require('path');
const URL = 'file:///' + path.resolve(process.argv[2]).replace(/\\/g, '/');
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL, { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 500));
  const out = await page.evaluate(cases => {
    const T = []; new Function('Q', cases)((input, exp, note) => T.push({ input, exp, note }));
    let pass = 0; const bad = [];
    for (const c of T) {
      const r = parseQuestions(c.input), e = c.exp;
      const q = r.questions[0];
      let got, ok;
      if (e.err) { got = 'error:' + (r.errors[0] || {}).reason; ok = r.questions.length === 0 && r.errors.length === 1; }
      else if (e.count !== undefined) { got = 'count:' + r.questions.length + ' err:' + r.errors.length; ok = r.questions.length === e.count && r.errors.length === 0; }
      else if (!q) { got = 'none; errors=' + JSON.stringify(r.errors.map(x => x.reason)); ok = false; }
      else {
        got = JSON.stringify({ type: q.type, answer: q.answer, judge: q.judge, options: q.options, text: q.text, explain: q.explain });
        ok = q.type === e.type
          && (e.answer === undefined || q.answer === e.answer)
          && (e.judge === undefined || JSON.stringify(q.judge) === JSON.stringify(e.judge))
          && (e.n === undefined || q.options.length === e.n)
          && (e.options === undefined || JSON.stringify(q.options) === JSON.stringify(e.options))
          && (e.text === undefined || q.text.includes(e.text))
          && (!e.notText || !q.text.includes(e.notText))
          && (e.explain === undefined || (q.explain || '').includes(e.explain))
          && (!e.noExplain || !q.explain)
          && r.questions.length === 1 && r.errors.length === 0;
      }
      if (ok) pass++; else bad.push((c.note ? '[' + c.note + '] ' : '') + JSON.stringify(c.input).slice(0, 150) + '\n       exp ' + JSON.stringify(e) + '\n       got ' + got);
    }
    return { pass, total: T.length, bad };
  }, fs.readFileSync(process.argv[3], 'utf8'));
  console.log('quiz formats (real file): ' + out.pass + '/' + out.total);
  out.bad.forEach(b => console.log('  FAIL ' + b));
  console.log('ERRORS: ' + (errors.length ? errors.join(' | ') : 'none'));
  await browser.close();
  process.exit(out.pass === out.total && !errors.length ? 0 : 1);
})().catch(e => { console.log('CRASH ' + e.stack.split('\n').slice(0, 3).join(' / ')); process.exit(2); });
