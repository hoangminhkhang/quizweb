const puppeteer = require('puppeteer-core');
const path = require('path');
const URL = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, cond, extra) => results.push((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' | ' + extra : ''));

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--force-device-scale-factor=1'] });
  const errors = [];
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await sleep(1200);

  // 1. nav tab exists + setup renders
  await page.click('[data-nav="flash"]');
  await sleep(600);
  let s = await page.evaluate(() => ({
    view: document.querySelector('.view.active').id,
    navActive: document.querySelector('.nav-link.active').dataset.nav,
    stats: document.getElementById('fcStats').textContent.replace(/\s+/g, ' ').trim(),
    rows: document.querySelectorAll('.fc-set').length,
    allBtn: !!document.querySelector('[data-fcset="all"]')
  }));
  ok('setup renders', s.view === 'view-flash' && s.navActive === 'flash' && s.rows >= 2 && s.allBtn, JSON.stringify(s));
  await page.screenshot();

  // 2. start deck on seed set
  await page.evaluate(() => { document.querySelector('.fc-set:not(.all) [data-fcset]').click(); });
  await sleep(600);
  s = await page.evaluate(() => ({
    deckHidden: document.getElementById('fcDeck').hidden,
    count: document.getElementById('fcCount').textContent,
    tabs: [...document.querySelectorAll('#fcTabs .bt-tab')].map(t => t.textContent.replace(/\s+/g, ' ').trim()),
    front: document.getElementById('fcFront').textContent.replace(/\s+/g, ' ').trim().slice(0, 80),
    flipped: document.getElementById('fcCard').classList.contains('flipped'),
    n: flash.cards.length
  }));
  ok('deck starts', !s.deckHidden && s.n === 14 && !s.flipped && s.tabs.length === 4, JSON.stringify(s));
  await page.screenshot();

  // 3. click flips
  await page.click('#fcCard');
  await sleep(700);
  s = await page.evaluate(() => ({
    flipped: document.getElementById('fcCard').classList.contains('flipped'),
    back: document.getElementById('fcBack').textContent.replace(/\s+/g, ' ').trim().slice(0, 90)
  }));
  ok('click flips to answer', s.flipped && /Đáp án/.test(s.back), JSON.stringify(s));
  await page.screenshot();

  // 4. Space flips back
  await page.keyboard.press('Space');
  await sleep(700);
  s = await page.evaluate(() => document.getElementById('fcCard').classList.contains('flipped'));
  ok('Space flips back', s === false);

  // 5. mark known via button
  await page.click('#fcKnownBtn');
  await sleep(600);
  s = await page.evaluate(() => ({
    idx: flash.idx, known: flash.known,
    chip: document.getElementById('fcSession').textContent.replace(/\s+/g, ' ').trim(),
    marks: Object.values(db.sets.find(x => x.id === flash.scope).flash).filter(v => v === 1).length,
    count: document.getElementById('fcCount').textContent
  }));
  ok('mark known advances + persists', s.idx === 1 && s.known === 1 && s.marks === 1, JSON.stringify(s));

  // 6. mark unknown via key 1
  await page.keyboard.press('1');
  await sleep(600);
  s = await page.evaluate(() => ({ idx: flash.idx, unknown: flash.unknown, marks0: Object.values(db.sets.find(x => x.id === flash.scope).flash).filter(v => v === 0).length }));
  ok('key 1 marks unknown', s.idx === 2 && s.unknown === 1 && s.marks0 === 1, JSON.stringify(s));

  // 7. arrows browse
  await page.keyboard.press('ArrowLeft');
  await sleep(300);
  const idxBack = await page.evaluate(() => flash.idx);
  await page.keyboard.press('ArrowRight');
  await sleep(300);
  const idxFwd = await page.evaluate(() => flash.idx);
  ok('arrow browse', idxBack === 1 && idxFwd === 2, idxBack + '->' + idxFwd);

  // 8. type tab tf
  await page.evaluate(() => { document.querySelector('#fcTabs [data-fctab="ds"]').click(); });
  await sleep(400);
  s = await page.evaluate(() => ({ n: flash.cards.length, types: [...new Set(flash.cards.map(c => c.q.type))].sort().join(','), idx: flash.idx }));
  ok('II tab filters to every true/false form', s.n === 3 && s.types === 'tf,tfm' && s.idx === 0, JSON.stringify(s));

  // 9. tfm tab + back shows judgments
  await page.evaluate(() => { flash.type = 'tfm'; fcRebuild(); renderFcDeck(); });
  await sleep(400);
  await page.click('#fcCard');
  await sleep(700);
  s = await page.evaluate(() => ({
    n: flash.cards.length,
    badges: [...document.querySelectorAll('#fcBack .jbadge')].map(b => b.textContent.trim()),
    judge: JSON.stringify(flash.cards[0].q.judge)
  }));
  ok('tfm back judgments', s.n === 1 && s.badges.join(',') === 'Đúng,Sai,Đúng,Sai' && s.judge === '[0,1,0,1]', JSON.stringify(s));

  // 10. onlyUnknown toggle in deck
  await page.evaluate(() => { document.querySelector('#fcTabs [data-fctab="all"]').click(); });
  await sleep(300);
  const before = await page.evaluate(() => flash.cards.length);
  await page.evaluate(() => document.getElementById('fcOnlyUnknownDeck').closest('label').click());
  await sleep(400);
  s = await page.evaluate(() => ({ n: flash.cards.length, only: flash.onlyUnknown, allKnown: flash.cards.every(c => (c.s.flash || {})[c.q.id] !== 1) }));
  ok('onlyUnknown filters', s.n === before - 1 && s.only === true && s.allKnown, JSON.stringify(s) + ' before=' + before);
  await page.evaluate(() => document.getElementById('fcOnlyUnknownDeck').closest('label').click());
  await sleep(400);

  // 11. shuffle
  await page.click('#fcShuffleBtn');
  await sleep(400);
  s = await page.evaluate(() => ({ idx: flash.idx, toast: document.querySelector('.toast') ? document.querySelector('.toast').textContent : '' }));
  ok('shuffle resets + toast', s.idx === 0 && /trộn/i.test(s.toast), JSON.stringify(s));

  // 12. finish early -> done panel
  await page.click('#fcFinishBtn');
  await sleep(700);
  s = await page.evaluate(() => ({
    doneHidden: document.getElementById('fcDone').hidden,
    stageHidden: document.getElementById('fcStage').hidden,
    txt: document.getElementById('fcDone').textContent.replace(/\s+/g, ' ').trim().slice(0, 140),
    retry: !!document.getElementById('fcRetryUnknown')
  }));
  ok('summary panel', !s.doneHidden && s.stageHidden && s.retry, JSON.stringify(s));
  await page.screenshot();

  // 13. retry unknown
  await page.click('#fcRetryUnknown');
  await sleep(500);
  s = await page.evaluate(() => ({ finished: flash.finished, only: flash.onlyUnknown, n: flash.cards.length, allUn: flash.cards.every(c => (c.s.flash || {})[c.q.id] !== 1) }));
  ok('retry unknown deck', s.finished === false && s.only === true && s.allUn && s.n === 13, JSON.stringify(s));

  // 14. full loop: mark all remaining known -> auto finish
  await page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 13; i++) { document.getElementById('fcKnownBtn').click(); await sleep(420); }
  });
  await sleep(800);
  s = await page.evaluate(() => ({ finished: flash.finished, known: flash.known, pct: document.querySelector('.fc-done-pct').textContent, retryDis: document.getElementById('fcRetryUnknown').disabled }));
  ok('auto finish at last card', s.finished === true && s.known === 13 && s.pct === '100%' && s.retryDis === true, JSON.stringify(s));

  // 15. change set -> setup progress
  await page.click('#fcChangeBtn');
  await sleep(500);
  s = await page.evaluate(() => ({
    setupHidden: document.getElementById('fcSetup').hidden,
    pct: document.querySelector('.fc-set:not(.all) .fc-set-pct').textContent,
    stats: document.getElementById('fcStats').textContent.replace(/\s+/g, ' ').trim()
  }));
  ok('setup shows progress', !s.setupHidden && s.pct === '100%', JSON.stringify(s));

  // 16. reset marks via modal
  await page.evaluate(() => { const c = document.getElementById('fcOnlyUnknown'); if (c.checked) c.closest('label').click(); });
  await sleep(300);
  await page.evaluate(() => { document.querySelector('.fc-set:not(.all) [data-fcset]').click(); });
  await sleep(400);
  await page.click('#fcResetBtn');
  await sleep(300);
  await page.click('#modalOk');
  await sleep(500);
  s = await page.evaluate(() => ({ marks: Object.keys(db.sets.find(x => x.id === flash.scope).flash || {}).length, n: flash.cards.length }));
  ok('reset marks', s.marks === 0 && s.n === 14, JSON.stringify(s));

  // 17. bank flash button
  await page.evaluate(() => { openBank(db.sets[0].id); });
  await sleep(400);
  await page.click('#bankFlashBtn');
  await sleep(500);
  s = await page.evaluate(() => ({ view: document.querySelector('.view.active').id, scope: flash.scope, setId: db.sets[0].id, n: flash.cards.length }));
  ok('bank flash button', s.view === 'view-flash' && s.scope === s.setId && s.n === 14, JSON.stringify(s));

  // 18. resume after nav away
  await page.click('[data-nav="home"]');
  await sleep(400);
  await page.click('[data-nav="flash"]');
  await sleep(400);
  s = await page.evaluate(() => ({ deck: !document.getElementById('fcDeck').hidden, n: flash.cards.length }));
  ok('session resumes', s.deck === true && s.n === 14, JSON.stringify(s));

  const overflowD = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok('desktop no overflow', overflowD === 0, String(overflowD));
  await page.close();

  // ---- mobile ----
  const m = await browser.newPage();
  m.on('pageerror', e => errors.push('m pageerror: ' + e.message));
  m.on('console', c => { if (c.type() === 'error') errors.push('m console: ' + c.text()); });
  await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await m.goto(URL, { waitUntil: 'networkidle0' });
  await sleep(1200);
  s = await m.evaluate(() => ({
    navVisible: getComputedStyle(document.querySelector('.nav-links')).display !== 'none',
    icons: [...document.querySelectorAll('.nl-ic')].filter(i => getComputedStyle(i).display !== 'none').length,
    txtShown: [...document.querySelectorAll('.nl-txt')].filter(t => getComputedStyle(t).display !== 'none').length,
    atBottom: document.querySelector('.nav-links').getBoundingClientRect().bottom >= window.innerHeight - 1
  }));
  ok('mobile nav: bottom tab bar, 4 tabs with icon + label', s.navVisible && s.icons === 4 && s.txtShown === 4 && s.atBottom, JSON.stringify(s));
  await m.tap('[data-nav="flash"]');
  await sleep(600);
  await m.screenshot();
  await m.evaluate(() => { document.querySelector('.fc-set:not(.all) [data-fcset]').click(); });
  await sleep(600);
  await m.screenshot();
  await m.tap('#fcCard');
  await sleep(700);
  await m.screenshot();
  // swipe left -> next
  const idx0 = await m.evaluate(() => flash.idx);
  const box = await (await m.$('#fcStage')).boundingBox();
  await m.touchscreen.touchStart(box.x + box.width - 30, box.y + 120);
  await m.touchscreen.touchMove(box.x + 60, box.y + 120);
  await m.touchscreen.touchEnd();
  await sleep(500);
  const idx1 = await m.evaluate(() => flash.idx);
  ok('mobile swipe next', idx1 === idx0 + 1, idx0 + '->' + idx1);
  // mark via tap
  await m.tap('#fcKnownBtn');
  await sleep(600);
  s = await m.evaluate(() => ({ known: flash.known, idx: flash.idx }));
  ok('mobile mark known', s.known === 1, JSON.stringify(s));
  const overflowM = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok('mobile no overflow', overflowM === 0, String(overflowM));
  // 320px narrow
  await m.setViewport({ width: 320, height: 700, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await sleep(500);
  const overflow320 = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok('320px no overflow', overflow320 === 0, String(overflow320));
  await m.screenshot();
  await m.close();

  console.log(results.join('\n'));
  console.log('ERRORS:', errors.length ? errors : 'none');
  await browser.close();
})();