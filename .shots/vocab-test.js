// E2E: vocab tab — paste → auto recognition → flashcards + shuffled quiz (every kind) → results → persistence
// Run: node vocab-test.js   (headless Chrome through puppeteer-core, same setup as fc-test.js)
const puppeteer = require('puppeteer-core');
const path = require('path');
const URL = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, cond, extra) => results.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' | ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : ''));
const shot = (page, name) => page.screenshot(); // captured in memory only — nothing is written to disk
const T = (p, sel) => p.evaluate(s => (document.querySelector(s) || { textContent: '<missing>' }).textContent.replace(/\s+/g, ' ').trim(), sel);
const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--force-device-scale-factor=1', '--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  const watch = p => { p.on('pageerror', e => errors.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); }); };
  const page = await browser.newPage();
  watch(page);
  // record what the app asks the browser to pronounce instead of actually speaking
  await page.evaluateOnNewDocument(() => { window.__spoken = []; document.addEventListener('DOMContentLoaded', () => { speechSynthesis.speak = u => { window.__spoken.push(u.text); }; }); });
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(URL, { waitUntil: 'load' });
  await sleep(700);
  let s;
  const set = (p, id, val) => p.evaluate((i, v) => { const el = document.getElementById(i); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, id, val);

  // answer the current question. mode: 'ok' | 'wrong' | 'near' (typed: two letters swapped) | 'skip' (typed: "Chịu")
  const answer = async (p, mode) => {
    const info = await p.evaluate(() => { const it = quiz.items[quiz.idx]; return { kind: it.q.kind, type: it.q.type, term: it.q.w.term, wid: it.q.id, disp: it.q.type === 'ty' ? -1 : it.order.indexOf(it.q.answer), n: it.q.options.length }; });
    if (info.type === 'ty') {
      await sleep(140);
      const w = info.term; // near miss = two *different* neighbouring letters swapped ("happy" → "hapyp")
      let k = 2; while (k < w.length - 2 && w[k] === w[k + 1]) k++;
      const val = mode === 'near' ? w.slice(0, k) + w[k + 1] + w[k] + w.slice(k + 2) : w;
      await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'tyInput', { timeout: 1500 }).catch(() => {});
      await set(p, 'tyInput', val);
      await p.keyboard.press('Enter');
      if (!(await p.evaluate(() => quiz.locked[quiz.idx]))) { info.viaBtn = true; await p.evaluate(() => document.getElementById('tyCheckBtn').click()); } // keyboard path lost → use the button
    } else {
      const disp = mode === 'wrong' ? (info.disp + 1) % info.n : info.disp;
      await p.evaluate(d => document.querySelector('#qOpts .opt[data-i="' + d + '"]').click(), disp);
    }
    await sleep(220);
    info.locked = await p.evaluate(() => quiz.locked[quiz.idx]);
    info.idx = await p.evaluate(() => quiz.idx);
    return info;
  };
  const next = async p => { await p.evaluate(() => { window.__spoken = []; }); await p.evaluate(() => document.getElementById('nextBtn').click()); await sleep(200); };

  // ---- 1. tab + seeded sample ----
  await page.click('[data-nav="vocab"]'); await sleep(500);
  s = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, nav: document.querySelector('.nav-link.active').dataset.nav, words: document.getElementById('vcStatWords').textContent, rows: document.querySelectorAll('#vcSets .set-card').length }));
  ok('vocab tab opens with the sample set', s.view === 'view-vocab' && s.nav === 'vocab' && s.words === '16' && s.rows === 1, s);
  await shot(page, 'd-vocab-home.png');

  // ---- 2. recognition of the user's format: "english: vietnamese" ----
  await set(page, 'vcPaste', 'apple: quả táo\nrun: chạy\nbeautiful: xinh đẹp\ndog: con chó\ncat: con mèo\nhouse: ngôi nhà');
  await sleep(450);
  s = await page.evaluate(() => ({ chips: document.getElementById('vcChips').textContent.replace(/\s+/g, ' ').trim(), pv: document.querySelectorAll('#vcPreview .pp-item.vc-pp').length, dis: document.getElementById('vcImportBtn').disabled, pairs: vcImportUI.state.words.map(w => w.term + '=' + w.meaning).join(',') }));
  ok('recognizes a plain "từ tiếng Anh: nghĩa" block', !s.dis && s.pv === 6 && s.pairs === 'apple=quả táo,run=chạy,beautiful=xinh đẹp,dog=con chó,cat=con mèo,house=ngôi nhà' && /Nhận diện 6 từ/.test(s.chips), s);

  // ---- 3. mixed demo list, reverse toggle, per-row swap ----
  await page.click('#vcDemoBtn'); await sleep(450);
  s = await page.evaluate(() => ({ n: vcImportUI.state.words.length, err: vcImportUI.state.errors.length, chips: document.getElementById('vcChips').textContent.replace(/\s+/g, ' ').trim(), book: (vcImportUI.state.words.find(w => w.term === 'book') || {}).meaning }));
  ok('mixed demo list: every line recognized, reversed line auto-flipped', s.n === 14 && s.err === 0 && s.book === 'quyển sách' && /1 dòng đảo chiều/.test(s.chips), s);
  await shot(page, 'd-vocab-import.png');
  await page.click('#vcFlipBtn'); await sleep(250);
  s = await page.evaluate(() => ({ a: vcImportUI.state.words[0].term + '=' + vcImportUI.state.words[0].meaning, b: vcImportUI.state.words.find(w => w.src === 'quyển sách - book').term + '=' + vcImportUI.state.words.find(w => w.src === 'quyển sách - book').meaning, chips: document.getElementById('vcChips').textContent.replace(/\s+/g, ' ').trim() }));
  ok('"Đảo chiều cả danh sách" flips forward lines, keeps auto-reversed ones', s.a === 'quả táo=apple' && s.b === 'book=quyển sách' && /14 dòng đảo chiều/.test(s.chips), s);
  await page.click('#vcFlipBtn'); await sleep(250);
  await page.evaluate(() => document.querySelector('#vcPreview .pp-swap').click()); await sleep(200);
  await page.evaluate(() => { const ta = document.getElementById('vcPaste'); ta.value += '\nbird: con chim'; ta.dispatchEvent(new Event('input', { bubbles: true })); }); await sleep(400);
  s = await page.evaluate(() => ({ a: vcImportUI.state.words[0].term + '=' + vcImportUI.state.words[0].meaning, n: vcImportUI.state.words.length }));
  ok('per-row swap survives further typing', s.a === 'quả táo=apple' && s.n === 15, s);
  await page.evaluate(() => document.querySelector('#vcPreview .pp-swap').click()); await sleep(200);

  // ---- 4. import → detail ----
  await page.type('#vcName', 'Unit 1'); await page.click('#vcImportBtn'); await sleep(700);
  s = await page.evaluate(() => ({ sec: !document.getElementById('vcDetailSec').hidden, title: document.getElementById('vcTitle').textContent, rows: document.querySelectorAll('#vcWords .vc-word').length, sets: db.vocabs.length, v: db.vocabs[0].name, leak: db.vocabs[0].words.some(w => 'src' in w || 'flip' in w), kinds: [...document.querySelectorAll('#vcKindTabs [data-vkind]')].map(b => b.dataset.vkind).join(','), paste: document.getElementById('vcPaste').value }));
  ok('import creates the set and opens its word list', s.sec && s.title === 'Unit 1' && s.rows === 15 && s.sets === 2 && s.v === 'Unit 1' && !s.leak && s.paste === '' && s.kinds === 'mix,e2v,v2e,spell,listen,dict,cloze,tf', s);
  await shot(page, 'd-vocab-detail.png');
  await set(page, 'vcSearch', 'dog'); await sleep(150);
  const searchN = await page.evaluate(() => document.querySelectorAll('#vcWords .vc-word').length);
  await set(page, 'vcSearch', ''); await sleep(150);
  ok('search narrows the list', searchN === 1, searchN);
  await page.evaluate(() => document.querySelector('#vcTabs [data-vtab="u"]').click()); await sleep(150);
  await page.evaluate(() => document.querySelector('#vcWords .vc-word [data-vw="memo"]').click()); await sleep(150);
  await page.evaluate(() => document.querySelector('#vcTabs [data-vtab="k"]').click()); await sleep(150);
  s = await page.evaluate(() => ({ k: document.querySelectorAll('#vcWords .vc-word').length, mark: Object.values(db.vocabs[0].flash).filter(x => x === 1).length }));
  ok('memory tabs + manual memo toggle', s.k === 1 && s.mark === 1, s);
  await page.evaluate(() => document.querySelector('#vcTabs [data-vtab="all"]').click()); await sleep(150);
  await set(page, 'vcSearch', 'dog'); await sleep(150);
  await page.evaluate(() => document.querySelector('#vcWords .vc-word [data-vw="edit"]').click()); await sleep(150);
  await shot(page, 'd-vocab-edit.png');
  await page.evaluate(() => { const i = document.querySelector('#vcWords .vc-word.editing [data-f="meaning"]'); i.value = 'con chó, chú chó'; });
  await page.keyboard.press('Enter'); await sleep(200);
  s = await page.evaluate(() => ({ m: db.vocabs[0].words.find(w => w.term === 'dog').meaning, editing: document.querySelectorAll('#vcWords .vc-word.editing').length }));
  ok('inline edit saves with Enter', s.m === 'con chó, chú chó' && s.editing === 0, s);
  await set(page, 'vcSearch', 'bird'); await sleep(150);
  await page.evaluate(() => document.querySelector('#vcWords .vc-word [data-vw="del"]').click()); await sleep(200);
  const afterDel = await page.evaluate(() => db.vocabs[0].words.length);
  await page.evaluate(() => document.querySelector('.toast .undo').click()); await sleep(250);
  s = await page.evaluate(() => ({ n: db.vocabs[0].words.length, rows: document.querySelectorAll('#vcWords .vc-word').length }));
  ok('delete word + undo', afterDel === 14 && s.n === 15 && s.rows === 1, s);
  await set(page, 'vcSearch', ''); await sleep(150);
  await page.click('#vcAddBtn'); await sleep(200);
  await set(page, 'vcAddPaste', 'as a matter of fact: thực ra, trên thực tế là. Ví dụ: As a matter of fact, I have never been to Hanoi before. (Thực ra, tôi chưa từng đến Hà Nội bao giờ.)\ncat: con mèo');
  await sleep(400);
  s = await page.evaluate(() => ({ label: document.getElementById('vcAddImportBtn').textContent, add: vcAddUI.state.words.map(w => w.term + '=' + w.meaning), cats: db.vocabs[0].words.filter(w => w.term === 'cat').map(w => w.term + '=' + w.meaning) }));
  await page.click('#vcAddImportBtn'); await sleep(400);
  const s3 = await page.evaluate(() => ({ n: db.vocabs[0].words.length, toast: [...document.querySelectorAll('.toast .tmsg')].pop().textContent, cats: db.vocabs[0].words.filter(w => w.term === 'cat').length, long: db.vocabs[0].words.find(w => w.term === 'as a matter of fact') }));
  ok('"Thêm từ" adds new words, skips duplicates', s.label === 'Thêm 2 từ' && s3.n === 16 && s3.cats === 1 && /bỏ qua 1 từ trùng/.test(s3.toast) && s3.long && s3.long.exVi.length > 10, { label: s.label, n: s3.n, cats: s3.cats, toast: s3.toast });

  // ---- 5. flashcards from the set ----
  await shot(page, 'd-vocab-detail-full.png');
  await page.click('#vcFlashBtn'); await sleep(700);
  s = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, vocab: flash.vocab, n: flash.cards.length, tabs: [...document.querySelectorAll('#fcTabs .bt-tab')].map(t => t.dataset.fcdir).join(','), hasWord: !!document.querySelector('#fcFront .fc-word'), hasMean: !!document.querySelector('#fcFront .fc-mean'), say: document.querySelectorAll('#fcFront .say').length, name: document.getElementById('fcName').textContent, speakWrap: !document.getElementById('fcSpeakWrap').hidden, front: document.getElementById('fcFront').textContent.replace(/\s+/g, ' ').trim() }));
  ok('vocab flashcards start Anh → Việt', s.view === 'view-flash' && s.vocab && s.n === 16 && s.tabs === 'e2v,v2e,mix' && s.hasWord && !s.hasMean && s.say === 1 && s.name === 'Unit 1' && s.speakWrap && /Chạm thẻ/.test(s.front), s);
  await shot(page, 'd-vocab-flash-front.png');
  await page.click('#fcCard', { offset: { x: 40, y: 40 } }); await sleep(700); // away from the centre: the middle of the face may hold the speaker button
  s = await page.evaluate(() => ({ flipped: flash.flipped, mean: document.querySelectorAll('#fcBack .fc-mean').length, word: document.querySelectorAll('#fcBack .fc-word').length }));
  ok('flip shows the meaning', s.flipped && s.mean === 1 && s.word === 0, s);
  await shot(page, 'd-vocab-flash-back.png');
  const fcWid = await page.evaluate(() => flash.cards[flash.idx].q.id);
  await page.click('#fcKnownBtn'); await sleep(600);
  s = await page.evaluate(wid => ({ idx: flash.idx, known: flash.known, mark: db.vocabs[0].flash[wid] }), fcWid);
  ok('"Nhớ rồi" advances and persists on the vocab set', s.idx === 1 && s.known === 1 && s.mark === 1, s);
  await page.evaluate(() => document.querySelector('#fcTabs [data-fcdir="v2e"]').click()); await sleep(400);
  s = await page.evaluate(() => ({ dir: flash.dir, mean: document.querySelectorAll('#fcFront .fc-mean').length, word: document.querySelectorAll('#fcFront .fc-word').length, pref: db.prefs.vcDir }));
  ok('direction tab Việt → Anh: meaning on the front', s.dir === 'v2e' && s.mean === 1 && s.word === 0 && s.pref === 'v2e', s);
  await shot(page, 'd-vocab-flash-v2e.png');
  await page.click('#fcCard'); await sleep(700);
  s = await page.evaluate(() => ({ word: document.querySelectorAll('#fcBack .fc-word').length, spoken: window.__spoken.slice(-1)[0], term: flash.cards[flash.idx].q.w.term }));
  ok('back reveals the word and reads it aloud', s.word === 1 && s.spoken === s.term, s);
  await page.evaluate(() => document.querySelector('#fcTabs [data-fcdir="mix"]').click()); await sleep(400);
  s = await page.evaluate(() => { const f = document.getElementById('fcFront'); return { hasWord: !!f.querySelector('.fc-word'), hasMean: !!f.querySelector('.fc-mean') }; });
  ok('direction "cả hai chiều" renders a valid face', s.hasWord !== s.hasMean, s);
  await page.click('#fcBackBtn'); await sleep(500);
  s = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, sec: !document.getElementById('vcDetailSec').hidden, flash: flash }));
  ok('"Đổi bộ" returns to the vocab set', s.view === 'view-vocab' && s.sec && s.flash === null, s);

  // ---- 6. mixed shuffled quiz over every kind ----
  await page.click('#vcQuizBtn'); await sleep(700);
  s = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, vocab: !!quiz.vocab, n: quiz.items.length, kinds: [...new Set(quiz.items.map(i => i.q.kind))].sort().join(','), tag: document.getElementById('quizModeTag').textContent, x: !document.getElementById('qX').hidden, ids: new Set(quiz.items.map(i => i.q.id)).size }));
  ok('mixed quiz starts with one question per word', s.view === 'view-quiz' && s.vocab && s.n === 16 && s.ids === 16 && s.x, s);
  ok('mix deals every question kind', s.kinds === 'cloze,dict,e2v,listen,spell,tf,v2e', s.kinds);
  const kindStats = {}, detail = []; let optCounts = true, tyUi = true;
  await page.evaluate(() => { window.__spoken = []; });
  for (let i = 0; i < 16; i++) {
    const before = await page.evaluate(() => { const it = quiz.items[quiz.idx]; return { kind: it.q.kind, type: it.q.type, term: it.q.w.term, n: it.q.options.length, text: document.getElementById('qText').textContent, spoken: window.__spoken.slice() }; });
    kindStats[before.kind] = (kindStats[before.kind] || 0) + 1;
    if (kindStats[before.kind] === 1) await shot(page, 'd-vocab-q-' + before.kind + '.png');
    // the word is read aloud when the question shows English (prompt), or when a Việt → Anh question is answered
    const promptKind = ['e2v', 'listen', 'dict', 'tf'].includes(before.kind), answerKind = ['v2e', 'spell', 'cloze'].includes(before.kind);
    if (promptKind ? before.spoken[0] !== before.term : before.spoken.length !== 0) detail.push({ kind: before.kind, atPrompt: before.spoken, term: before.term });
    if (before.kind === 'cloze' && (!/_{4,}/.test(before.text) || before.text.includes(before.term))) optCounts = false;
    if (['e2v', 'v2e', 'listen', 'cloze'].includes(before.kind) && before.n !== 4) optCounts = false;
    if (before.type === 'ty' && !(await page.evaluate(() => !!document.getElementById('tyInput') && !!document.getElementById('tyHintBtn')))) tyUi = false;
    const info = await answer(page, 'ok');
    const after = await page.evaluate(wid => ({ fb: document.getElementById('qFeedback').textContent.replace(/\s+/g, ' ').trim(), cls: document.getElementById('qFeedback').className, mark: db.vocabs[0].flash[wid], spoken: window.__spoken.slice() }), info.wid);
    if (answerKind ? after.spoken[after.spoken.length - 1] !== before.term : after.spoken.length !== before.spoken.length) detail.push({ kind: before.kind, afterAnswer: after.spoken, term: before.term });
    if (!/Chính xác/.test(after.fb) || !/good/.test(after.cls) || after.mark !== 1) detail.push({ kind: before.kind, fb: after.fb, cls: after.cls, mark: after.mark, term: before.term });
    await next(page);
  }
  ok('every mixed question answered right → positive feedback + word marked "đã nhớ" at once', !detail.some(d => 'fb' in d), detail.filter(d => 'fb' in d).slice(0, 3));
  ok('4 options per multiple-choice kind, cloze hides the word', optCounts);
  ok('typed-answer questions render input + hint', tyUi);
  ok('pronunciation plays when the English side appears / is revealed, not before', !detail.some(d => 'promptSpeech' in d || 'speechAfter' in d), detail.filter(d => !('fb' in d)).slice(0, 4));
  await sleep(1300); // result ring count-up
  s = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, sub: document.getElementById('ringSub').textContent, lbl: document.getElementById('rsLblG').textContent + '/' + document.getElementById('rsLblR').textContent, pct: document.getElementById('ringPct').textContent, home: document.getElementById('resultHomeBtn').textContent, wrongBtn: document.getElementById('reviewWrongBtn').textContent, rows: document.querySelectorAll('#reviewList .rv-item').length, typed: document.querySelectorAll('#reviewList .ty-ans').length, plays: db.vocabs[0].stats.plays, best: db.vocabs[0].stats.best, wrong: db.vocabs[0].wrong.length, head: document.querySelector('.review-head').textContent, verdict: document.getElementById('resultSub').textContent }));
  ok('result screen speaks in "từ", not "câu"', s.view === 'view-result' && s.sub === '16/16 từ đúng' && s.lbl === 'từ đúng/từ sai' && s.pct === '100%' && /bộ từ/.test(s.home) && /từ sai/.test(s.wrongBtn) && s.rows === 16 && s.typed === kindStats.spell + kindStats.dict && /từng từ/.test(s.head) && !/câu/.test(s.verdict) && s.plays === 1 && s.best === 100 && s.wrong === 0, s);
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
  await shot(page, 'd-vocab-result.png');
  await page.click('#resultHomeBtn'); await sleep(500);
  s = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, sec: !document.getElementById('vcDetailSec').hidden, meta: document.getElementById('vcMeta').textContent.replace(/\s+/g, ' ').trim(), known: document.querySelectorAll('#vcWords .vc-memo.k').length }));
  ok('back to the set: stats + "đã nhớ" updated', s.view === 'view-vocab' && s.sec && /16 đã nhớ/.test(s.meta) && /Kỷ lục 100%/.test(s.meta) && s.known === 16, s);

  // ---- 6b. generator invariants: balanced mix, no second right answer ----
  s = await page.evaluate(() => {
    const v = db.vocabs[0], kinds = vcKinds(v), low = {}, high = {};
    let missing = 0, badQ = 0, decks = 40;
    for (let n = 0; n < decks; n++) {
      const qs = vcBuildQuestions(v, v.words, 'mix'), c = {};
      qs.forEach(q => { c[q.kind] = (c[q.kind] || 0) + 1; });
      kinds.forEach(k => { const x = c[k] || 0; if (!x) missing++; low[k] = Math.min(low[k] ?? 99, x); high[k] = Math.max(high[k] ?? 0, x); });
    }
    const counts = Object.keys(low).map(k => low[k] + '–' + high[k]);
    return { kinds, counts, missing };
  });
  ok('mixed decks: every kind in every deck, counts differ by at most 1', s.missing === 0 && s.counts.every(c => { const [a, b] = c.split('–').map(Number); return a >= 1 && b - a <= 1; }), s);
  s = await page.evaluate(() => {
    const norm = x => stripDiacritics(String(x || '')).toLowerCase().trim();
    const mk = (term, meaning, ex) => ({ id: uid(), term, meaning, ipa: '', pos: '', ex: ex || '', exVi: '' });
    // same word twice with two meanings, and two words with one meaning — both used to produce a second right answer
    const t = vcNorm({ id: 'tmp-dup', name: 't', created: 0, words: [mk('big', 'to'), mk('large', 'to'), mk('bank', 'ngân hàng'), mk('bank', 'bờ sông'), mk('cat', 'con mèo'), mk('dog', 'con chó'), mk('bird', 'con chim'), mk('friend', 'người bạn', 'A friend in need is a friend indeed.')] });
    let questions = 0, dupOpts = 0, secondRight = 0, tfWrong = 0, kinds = {};
    for (let n = 0; n < 200; n++) ['e2v', 'v2e', 'listen', 'cloze', 'tf'].forEach(k => t.words.forEach(w => {
      const q = vcQuestion(t, w, k); if (!q) return;
      questions++; kinds[k] = (kinds[k] || 0) + 1;
      if (q.type === 'tf') {
        const m = q.text.match(/“(.+?)” nghĩa là “(.+?)”/);
        if ((q.answer === 0) !== (norm(m[2]) === norm(w.meaning))) tfWrong++; // "Sai" must never be the key for the word's own meaning
        return;
      }
      const opts = q.options.map(norm);
      if (new Set(opts).size !== opts.length) dupOpts++;
      q.options.forEach((o, i) => {
        if (i === q.answer) return;
        const twin = t.words.find(x => x !== w && norm(k === 'e2v' ? x.meaning : x.term) === norm(o));
        if (twin && (norm(twin.term) === norm(w.term) || norm(twin.meaning) === norm(w.meaning))) secondRight++;
      });
    }));
    return { questions, dupOpts, secondRight, tfWrong, kinds, words: t.words.length };
  });
  ok('synonyms / one word with two meanings: never a second right answer', s.questions > 5000 && s.dupOpts === 0 && s.secondRight === 0 && s.tfWrong === 0, s);

  // ---- 7. wrong answer → "Ôn từ sai" ----
  await page.evaluate(() => document.querySelector('#vcKindTabs [data-vkind="e2v"]').click()); await sleep(150);
  await page.click('#vcQuizBtn'); await sleep(600);
  const q1 = await page.evaluate(() => [...new Set(quiz.items.map(i => i.q.kind))].join(','));
  const w1 = await answer(page, 'wrong');
  s = await page.evaluate(wid => ({ fb: document.getElementById('qFeedback').textContent.replace(/\s+/g, ' ').trim(), cls: document.getElementById('qFeedback').className, mark: db.vocabs[0].flash[wid] }), w1.wid);
  ok('wrong pick → red feedback with the right answer, word marked "chưa nhớ"', q1 === 'e2v' && /Chưa đúng — đáp án là [A-D]\. /.test(s.fb) && /bad/.test(s.cls) && s.mark === 0, { kinds: q1, fb: s.fb.slice(0, 90) });
  await shot(page, 'd-vocab-q-wrong.png');
  await next(page);
  for (let i = 1; i < 16; i++) { await answer(page, 'ok'); await next(page); }
  await sleep(1300);
  s = await page.evaluate(wid => ({ view: document.querySelector('.view.active').id, sub: document.getElementById('ringSub').textContent, wrong: db.vocabs[0].wrong.slice(), dis: document.getElementById('reviewWrongBtn').disabled, txt: document.getElementById('reviewWrongBtn').textContent, mark: db.vocabs[0].flash[wid] }), w1.wid);
  ok('wrong word is stored on the set', s.view === 'view-result' && s.sub === '15/16 từ đúng' && s.wrong.length === 1 && s.wrong[0] === w1.wid && !s.dis && /từ sai/.test(s.txt) && s.mark === 0, s);
  await page.click('#reviewWrongBtn'); await sleep(600);
  s = await page.evaluate(() => ({ mode: quiz.mode, n: quiz.items.length, kind: [...new Set(quiz.items.map(i => i.q.kind))].join(','), tag: document.getElementById('quizModeTag').textContent }));
  ok('"Ôn từ sai" drills only the missed words', s.mode === 'wrong' && s.n === 1 && s.kind === 'e2v' && /Ôn từ sai/.test(s.tag), s);
  await answer(page, 'ok'); await next(page); await sleep(200);
  s = await page.evaluate(() => ({ wrong: db.vocabs[0].wrong.length, sub: document.getElementById('ringSub').textContent }));
  ok('getting it right clears the word from the wrong list', s.wrong === 0 && s.sub === '1/1 từ đúng', s);
  await page.click('#resultHomeBtn'); await sleep(400);

  // ---- 8. typed answers: near miss, give up, hint, correct ----
  await page.evaluate(() => document.querySelector('#vcKindTabs [data-vkind="spell"]').click()); await sleep(150);
  await page.click('#vcQuizBtn'); await sleep(700);
  let done = 0; // typed questions answered correctly before the near-miss probe (a plain 5+ letter word)
  const lost = [];
  while (done < 16 && !(await page.evaluate(() => /^[a-z]{5,}$/i.test(quiz.items[quiz.idx].q.w.term)))) { const r = await answer(page, 'ok'); if (!r.locked) lost.push({ term: r.term, idx: r.idx, active: await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.tagName)) }); await next(page); done++; }
  const t1 = await page.evaluate(() => ({ type: quiz.items[quiz.idx].q.type, focused: document.activeElement && document.activeElement.id, nextDisabled: document.getElementById('nextBtn').disabled }));
  await page.evaluate(() => document.getElementById('tyCheckBtn').click()); await sleep(100);
  const emptyToast = await page.evaluate(() => { const t = [...document.querySelectorAll('.toast .tmsg')].map(x => x.textContent).join(' | '); return t; });
  ok('"Gõ từ": input focused, "Câu tiếp" locked until checked, empty answer rejected', t1.type === 'ty' && t1.focused === 'tyInput' && t1.nextDisabled && /Gõ từ tiếng Anh trước/.test(emptyToast), { t1, emptyToast });
  const near = await answer(page, 'near');
  s = await page.evaluate(wid => ({ fb: document.getElementById('qFeedback').textContent.replace(/\s+/g, ' ').trim(), mark: db.vocabs[0].flash[wid], cls: document.querySelector('.ty-input').className }), near.wid);
  ok('near miss is still wrong, with a friendly note and the right spelling', /Suýt đúng/.test(s.fb) && s.fb.includes(near.term) && s.mark === 0 && /no/.test(s.cls), { term: near.term, fb: s.fb });
  await shot(page, 'd-vocab-q-ty-near.png');
  await next(page);
  await page.evaluate(() => document.getElementById('tyHintBtn').click()); await sleep(120);
  const hint1 = await T(page, '#tyHint');
  await page.evaluate(() => document.getElementById('tyHintBtn').click()); await sleep(120);
  const hint2 = await page.evaluate(() => ({ txt: document.getElementById('tyHint').textContent, val: document.getElementById('tyInput').value }));
  const skipTerm = await page.evaluate(() => quiz.items[quiz.idx].q.w.term);
  await page.evaluate(() => document.getElementById('tySkipBtn').click()); await sleep(250);
  s = await page.evaluate(() => ({ fb: document.getElementById('qFeedback').textContent.replace(/\s+/g, ' ').trim(), dis: document.getElementById('tyInput').disabled, next: document.getElementById('nextBtn').disabled }));
  ok('hint reveals letters one by one, "Chịu" reveals the answer and counts as skipped', hint1[0] === skipTerm[0] && /_/.test(hint1) && hint2.txt.split('_').length < hint1.split('_').length && hint2.val === '' && /Đã bỏ qua/.test(s.fb) && s.fb.includes(skipTerm) && s.dis && !s.next, { term: skipTerm, hint1, hint2: hint2.txt, fb: s.fb });
  await shot(page, 'd-vocab-q-ty-skip.png');
  await next(page);
  const stuck = []; // every remaining typed question must accept keyboard input + Enter and advance
  for (let g = 0; g < 20 && !(await page.evaluate(() => quiz.finished)); g++) {
    const at = await page.evaluate(() => quiz.idx);
    const r = await answer(page, 'ok');
    if (r.viaBtn || !r.locked) stuck.push({ at, term: r.term, locked: r.locked, viaBtn: !!r.viaBtn });
    await next(page);
  }
  await sleep(300);
  const diag = await page.evaluate(() => ({ idx: quiz.idx, finished: quiz.finished, locked: quiz.locked.filter(Boolean).length, unanswered: quiz.locked.map((l, k) => l ? null : k).filter(k => k !== null) }));
  s = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, sub: document.getElementById('ringSub').textContent, skip: document.getElementById('rsSkip').textContent, wrong: db.vocabs[0].wrong.length }));
  ok('misspelled + skipped words land in "từ sai"; the rest finish by keyboard', s.view === 'view-result' && s.sub === '14/16 từ đúng' && s.skip === '1' && s.wrong === 2 && diag.finished && !lost.length && !stuck.length, Object.assign({ done, lost, stuck }, s, diag));

  // ---- 9. exam mode + exit confirm ----
  await page.click('#resultHomeBtn'); await sleep(400);
  await page.evaluate(() => document.querySelector('#vcKindTabs [data-vkind="mix"]').click()); await sleep(100);
  await page.click('#vcExamBtn'); await sleep(600);
  const ex0 = await page.evaluate(() => ({ mode: quiz.mode, tag: document.getElementById('quizModeTag').textContent, timer: !document.getElementById('quizTimer').hidden, submit: !document.getElementById('submitExamBtn').hidden }));
  for (let g = 0; g < 20 && (await page.evaluate(() => quiz.items[quiz.idx].q.type !== 'ty')); g++) { await page.evaluate(() => { quiz.idx++; renderQuestion(false); }); await sleep(60); }
  s = await page.evaluate(() => ({ type: quiz.items[quiz.idx].q.type, hint: !!document.getElementById('tyHintBtn'), skip: !!document.getElementById('tySkipBtn'), check: (document.getElementById('tyCheckBtn') || {}).textContent }));
  ok('"Thi thử" is timed; typed questions offer no hint and no "Chịu"', ex0.mode === 'exam' && /Thi từ vựng/.test(ex0.tag) && ex0.timer && ex0.submit && s.type === 'ty' && !s.hint && !s.skip && /Lưu/.test(s.check), { ex0, s });
  await set(page, 'tyInput', 'x');
  await page.evaluate(() => document.getElementById('tyCheckBtn').click()); await sleep(150);
  s = await page.evaluate(() => ({ ans: quiz.answers[quiz.idx], locked: quiz.locked[quiz.idx], fb: document.getElementById('qFeedback').className, nextDisabled: document.getElementById('nextBtn').disabled }));
  ok('an exam typed answer is stored, not judged on the spot', s.ans === 'x' && !s.locked && !/show/.test(s.fb) && !s.nextDisabled, s);
  await page.click('#quizExitBtn'); await sleep(300);
  const modal = await page.evaluate(() => document.getElementById('modalScrim').classList.contains('show'));
  await page.click('#modalOk'); await sleep(400);
  const s2 = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, sec: !document.getElementById('vcDetailSec').hidden, quiz: quiz }));
  ok('leaving mid-exam asks first, then returns to the set', modal && s2.view === 'view-vocab' && s2.sec && s2.quiz === null, { modal, s2 });

  // ---- 10. home list + kind chips + quiz-set regression ----
  await page.click('#vcBackBtn'); await sleep(400);
  s = await page.evaluate(() => ({ rows: document.querySelectorAll('#vcSets .set-card').length, chips: [...document.querySelectorAll('#vcSets .set-card [data-kind]')].map(b => b.dataset.kind).join(',') }));
  ok('home list shows the new set with a chip per kind', s.rows === 2 && /^mix,e2v,v2e,spell,listen,dict,cloze,tf,/.test(s.chips + ','), s);
  await shot(page, 'd-vocab-home-2sets.png');
  const sampleId = await page.evaluate(() => db.vocabs.find(v => v.name === 'Từ vựng mẫu · Đời thường').id);
  await page.evaluate(id => document.querySelector('#vcSets .set-card[data-vid="' + id + '"] [data-vact="kind"][data-kind="listen"]').click(), sampleId); await sleep(600);
  s = await page.evaluate(id => ({ kinds: [...new Set(quiz.items.map(i => i.q.kind))].join(','), n: quiz.items.length, vocab: !!quiz.vocab, setId: quiz.set.id, want: 'v:' + id, card: quiz.vocab.id, newest: db.vocabs[0].name }), sampleId);
  ok('kind chip on a card starts that single kind (newest set listed first)', s.kinds === 'listen' && s.n === 16 && s.vocab && s.setId === s.want && s.card === sampleId && s.newest === 'Unit 1', s);
  await page.evaluate(() => { quiz.finished = true; renderHome(); showView('home'); }); await sleep(200);
  await page.evaluate(() => startQuiz(db.sets[0].id, 'practice', null)); await sleep(500);
  s = await page.evaluate(() => ({ vocab: quiz.vocab, n: quiz.items.length, tag: document.getElementById('quizModeTag').textContent, x: document.getElementById('qX').hidden, txt: document.getElementById('qText').textContent.length > 0 }));
  ok('normal quiz sets still run as before (no vocab extras)', s.vocab === null && s.n === 14 && /Luyện tập/.test(s.tag) && s.x && s.txt, s);
  for (let i = 0; i < 14; i++) {
    await page.evaluate(() => { const it = quiz.items[quiz.idx], q = it.q; if (q.type === 'tfm') q.judge.forEach((v, k) => document.querySelector('#qOpts .tfb[data-s="' + k + '"][data-v="' + v + '"]').click()); else if (q.type === 'sa') { document.getElementById('tyInput').value = q.options[0]; document.getElementById('tyCheckBtn').click(); } else document.querySelector('#qOpts .opt[data-i="' + it.order.indexOf(q.answer) + '"]').click(); }); await sleep(120);
    for (let g = 0; g < 3 && (await page.evaluate(i => quiz && quiz.idx === i && !quiz.finished, i)); g++) { await page.evaluate(() => document.getElementById('nextBtn').click()); await sleep(120); }
  }
  await sleep(300);
  s = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, sub: document.getElementById('ringSub').textContent, lbl: document.getElementById('rsLblG').textContent, home: document.getElementById('resultHomeBtn').textContent }));
  ok('quiz-set result unchanged ("câu đúng")', s.view === 'view-result' && s.sub === '14/14 câu đúng' && s.lbl === 'câu đúng' && /ngân hàng đề/.test(s.home), s);
  await page.click('#resultHomeBtn'); await sleep(400);
  s = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, vplays: db.vocabs[0].stats.plays }));
  ok('quiz-set run leaves vocab stats alone', s.view === 'view-home' && s.vplays === 4, s);
  await page.evaluate(() => { document.getElementById('pasteBox').value = 'apple: quả táo\ncat: con mèo\ndog: con chó\nbird: con chim'; runParse(); }); await sleep(200);
  s = await page.evaluate(() => ({ hint: document.querySelector('#parseErrors [data-govocab]') ? document.querySelector('#parseErrors').textContent.replace(/\s+/g, ' ').trim() : '' }));
  ok('pasting vocab into the quiz box points to the vocab tab', /4 từ/.test(s.hint), s);

  // ---- 11. persistence across reload ----
  await page.reload({ waitUntil: 'load' }); await sleep(600);
  s = await page.evaluate(() => ({ sets: db.vocabs.length, name: db.vocabs[0].name, words: db.vocabs[0].words.length, marks: Object.keys(db.vocabs[0].flash).length, plays: db.vocabs[0].stats.plays, best: db.vocabs[0].stats.best, dir: db.prefs.vcDir }));
  ok('vocab sets, memory marks and stats survive a reload', s.sets === 2 && s.name === 'Unit 1' && s.words === 16 && s.marks === 16 && s.plays === 4 && s.best === 100 && s.dir === 'mix', s);
  await page.click('[data-nav="vocab"]'); await sleep(400);
  ok('desktop: vocab tab has no horizontal overflow', (await overflow(page)) === 0, await overflow(page));
  await page.close();

  // ---- mobile ----
  const m = await browser.newPage();
  watch(m);
  await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await m.goto(URL, { waitUntil: 'load' }); await sleep(900);
  s = await m.evaluate(() => ({ nav: getComputedStyle(document.querySelector('.nav-links')).display !== 'none', icons: [...document.querySelectorAll('.nl-ic')].filter(i => getComputedStyle(i).display !== 'none').length, txt: [...document.querySelectorAll('.nl-txt')].filter(t => getComputedStyle(t).display !== 'none').length }));
  ok('mobile nav is a bottom bar: 4 tabs with icon + label', s.nav && s.icons === 4 && s.txt === 4, s);
  await m.tap('[data-nav="vocab"]'); await sleep(700);
  await shot(m, 'm-vocab-home.png');
  ok('mobile: vocab home no overflow', (await overflow(m)) === 0, await overflow(m));
  await m.evaluate(() => document.querySelector('#vcSets .set-card [data-vact="view"]').click()); await sleep(500);
  await shot(m, 'm-vocab-detail.png');
  ok('mobile: vocab detail no overflow', (await overflow(m)) === 0, await overflow(m));
  await m.evaluate(() => { vcDetail = db.vocabs.find(v => v.name === 'Từ vựng mẫu · Đời thường').id; renderVocab(); }); await sleep(300);
  await m.evaluate(() => document.querySelector('#vcWords .vc-word [data-vw="edit"]').click()); await sleep(300);
  await shot(m, 'm-vocab-edit.png');
  ok('mobile: inline edit no overflow', (await overflow(m)) === 0, await overflow(m));
  await m.evaluate(() => document.getElementById('vcBackBtn').click()); await sleep(300);
  await m.evaluate(() => { vcDetail = db.vocabs.find(v => v.name === 'Từ vựng mẫu · Đời thường').id; renderVocab(); }); await sleep(300);
  await m.tap('#vcFlashBtn'); await sleep(800); // a real tap on the set's Flashcard button
  s = await m.evaluate(() => { const f = document.getElementById('fcFront'), b = document.getElementById('fcBack'); return { fits: f.scrollHeight <= f.clientHeight + 1 && b.scrollHeight <= b.clientHeight + 1, fh: f.scrollHeight, bh: b.scrollHeight, ch: f.clientHeight }; });
  ok('mobile: vocab card fits without overflow', s.fits, s);
  await shot(m, 'm-vocab-flash-front.png');
  const box = await (await m.$('#fcStage')).boundingBox();
  const idx0 = await m.evaluate(() => flash.idx);
  await m.touchscreen.touchStart(box.x + box.width - 30, box.y + 120);
  await sleep(50); await m.touchscreen.touchMove(box.x + box.width - 130, box.y + 122);
  await sleep(50); await m.touchscreen.touchMove(box.x + 40, box.y + 124);
  await sleep(50); await m.touchscreen.touchEnd();
  await sleep(500);
  const idx1 = await m.evaluate(() => flash.idx);
  ok('mobile: swipe left moves to the next vocab card', idx1 === idx0 + 1, idx0 + '->' + idx1);
  await m.tap('#fcCard'); await sleep(800);
  await shot(m, 'm-vocab-flash-back.png');
  ok('mobile: flipped card, page no overflow', (await overflow(m)) === 0, await overflow(m));
  await m.tap('#fcKnownBtn'); await sleep(700);
  s = await m.evaluate(() => ({ known: flash.known, idx: flash.idx }));
  ok('mobile: tapping "Nhớ rồi" just above the tab bar counts', s.known === 1 && s.idx === 2, s);
  // a fast flick must not be read by the browser as a scroll — the tap right after it still has to land
  const box2 = await (await m.$('#fcStage')).boundingBox();
  await m.touchscreen.touchStart(box2.x + box2.width - 30, box2.y + 120);
  await m.touchscreen.touchMove(box2.x + 40, box2.y + 120);
  await m.touchscreen.touchEnd();
  await sleep(250);
  const idx2 = await m.evaluate(() => flash.idx);
  await m.tap('#fcUnknownBtn'); await sleep(600);
  s = await m.evaluate(() => ({ idx: flash.idx, unknown: flash.unknown }));
  ok('mobile: a fast flick advances and the tap right after it still counts', idx2 === 3 && s.unknown === 1 && s.idx === 4, { idx2, s });
  await m.evaluate(() => { vcDetail = db.vocabs[0].id; startVocabQuiz(db.vocabs[0], 'practice', 'mix'); }); await sleep(700);
  await shot(m, 'm-vocab-quiz.png');
  ok('mobile: quiz no overflow', (await overflow(m)) === 0, await overflow(m));
  for (let i = 0; i < 16 && (await m.evaluate(() => quiz.items[quiz.idx].q.type !== 'ty')); i++) { await m.evaluate(() => { quiz.idx++; renderQuestion(false); }); await sleep(120); }
  await sleep(300);
  await shot(m, 'm-vocab-quiz-ty.png');
  ok('mobile: typed-answer question no overflow', (await overflow(m)) === 0, await overflow(m));
  await m.evaluate(() => { quiz.finished = true; showView('vocab'); renderVocab(); }); await sleep(200);
  await m.setViewport({ width: 320, height: 700, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await sleep(500);
  ok('320px: vocab home no overflow', (await overflow(m)) === 0, await overflow(m));
  await shot(m, 'm320-vocab-home.png');
  await m.evaluate(() => { vcDetail = db.vocabs[0].id; renderVocab(); }); await sleep(300);
  ok('320px: vocab detail no overflow', (await overflow(m)) === 0, await overflow(m));
  await shot(m, 'm320-vocab-detail.png');
  await m.evaluate(() => startFlash('v:' + db.vocabs[0].id)); await sleep(600);
  await shot(m, 'm320-vocab-flash.png');
  s = await m.evaluate(() => { const f = document.getElementById('fcFront'), b = document.getElementById('fcBack'); return { fits: f.scrollHeight <= f.clientHeight + 1 && b.scrollHeight <= b.clientHeight + 1, fh: f.scrollHeight, bh: b.scrollHeight, ch: f.clientHeight }; });
  ok('320px: flashcard no overflow, faces fit', (await overflow(m)) === 0 && s.fits, s);
  await m.close();

  // ---- 12. restyled shell: theme toggle, line icons, no emoji left in the chrome ----
  const d = await browser.newPage();
  watch(d);
  await d.setViewport({ width: 1440, height: 900 });
  await d.goto(URL, { waitUntil: 'load' }); await sleep(700);
  s = await d.evaluate(() => ({ view: document.querySelector('.view.active').id, nav: document.querySelector('.nav-link.active').dataset.nav }));
  ok('first load opens on the introduce landing', s.view === 'view-intro' && s.nav === 'intro', s);
  s = await d.evaluate(() => { document.getElementById('themeBtn').click(); return { theme: document.documentElement.dataset.theme, stored: localStorage.getItem('quizlab.theme'), title: document.getElementById('themeBtn').title, icon: !!document.querySelector('#themeBtn svg.i use'), soundIcon: !!document.querySelector('#soundBtn svg.i use'), webFont: [...document.querySelectorAll('link')].some(l => /fonts\.g/.test(l.href)) }; });
  ok('theme button switches to ink mode; nav buttons show line icons; editorial fonts are linked', s.theme === 'dark' && s.stored === 'dark' && s.icon && s.soundIcon && /sáng/.test(s.title) && s.webFont, s);
  await d.reload({ waitUntil: 'load' }); await sleep(600);
  s = await d.evaluate(() => {
    const emoji = new Set(), bad = [];
    const scan = () => {
      for (const ch of document.body.innerText) if (/\p{Extended_Pictographic}/u.test(ch) && ch !== '©') emoji.add(ch); // © in the copyright footer is fine
      for (const u of document.querySelectorAll('svg.i use')) if (!document.getElementById((u.getAttribute('href') || '').slice(1))) bad.push(u.getAttribute('href'));
      if (/<svg|use href/i.test(document.body.innerText)) bad.push('raw markup in text');
    };
    scan(); ['intro', 'vocab', 'flash', 'home'].forEach(n => { document.querySelector('[data-nav="' + n + '"]').click(); scan(); });
    openBank(db.sets[0].id); scan(); startQuiz(db.sets[0].id, 'exam', null); scan(); quiz.finished = true;
    startFlash(db.sets[0].id); scan(); fcFlip(); scan(); fcFinish(); scan(); toast('thử'); scan();
    document.getElementById('soundBtn').click();
    const nav = [...document.querySelectorAll('.nav-links .nav-link')].map(b => b.textContent.trim() + ':' + getComputedStyle(b.querySelector('.nl-ic')).display);
    document.getElementById('themeBtn').click();
    return { emoji: [...emoji].join(''), bad, theme: document.documentElement.dataset.theme, stored: localStorage.getItem('quizlab.theme'), sound: db.prefs.sound, nav };
  });
  ok('ink choice survives a reload; switching back to paper is kept too', !s.theme && s.stored === 'light', s);
  ok('no emoji and no unresolved icons anywhere in the interface', s.emoji === '' && !s.bad.length, s);
  ok('desktop nav: text tabs with hidden icons; sound button still toggles', s.nav.join('|') === 'Giới thiệu:none|Ngân hàng đề:none|Flashcard:none|Từ vựng:none' && s.sound === false, s);
  s = await d.evaluate(() => { document.querySelector('[data-nav="intro"]').click(); return { view: document.querySelector('.view.active').id, title: document.querySelector('.in-title').textContent.replace(/\s+/g, ' ').trim(), stats: document.querySelectorAll('.in-stat').length, curve: !!document.querySelector('.in-curve .tan'), chapters: document.querySelectorAll('.in-chapter').length, final: document.querySelector('.in-final h2').textContent }; });
  ok('introduce tab: editorial landing with hero, 4 stats, 4 chapters, curve and final call', s.view === 'view-intro' && /Dán đề thô vào/.test(s.title) && s.stats === 4 && s.chapters === 4 && s.curve && /Sẵn sàng/.test(s.final), s);
  await d.close();

  console.log(results.join('\n'));
  console.log('kinds dealt:', JSON.stringify(kindStats));
  console.log('ERRORS:', errors.length ? errors : 'none');
  await browser.close();
  process.exit(results.some(r => r.startsWith('FAIL')) || errors.length ? 1 : 0);
})().catch(e => { console.log(results.join('\n')); console.log('CRASH: ' + (e && e.stack ? e.stack.split('\n').slice(0, 4).join(' / ') : e)); process.exit(2); });
