const puppeteer = require('puppeteer-core');
const path = require('path');
const URL = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
  const m = await browser.newPage();
  await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await m.goto(URL, { waitUntil: 'networkidle0' });
  await sleep(1000);
  await m.evaluate(() => {
    window.evts = [];
    const st = document.getElementById('fcStage');
    ['pointerdown', 'pointerup', 'pointercancel', 'touchstart', 'touchmove', 'touchend'].forEach(t =>
      st.addEventListener(t, e => window.evts.push(t + '@' + Math.round(e.clientX || (e.changedTouches && e.changedTouches[0].clientX) || -1)), true));
    document.querySelector('[data-nav="flash"]').click();
  });
  await sleep(400);
  await m.evaluate(() => { document.querySelector('.fc-set:not(.all) [data-fcset]').click(); });
  await sleep(500);
  const box = await (await m.$('#fcStage')).boundingBox();
  console.log('box', JSON.stringify(box));
  await m.touchscreen.touchStart(box.x + box.width - 30, box.y + 120);
  await sleep(60);
  await m.touchscreen.touchMove(box.x + 150, box.y + 122);
  await sleep(60);
  await m.touchscreen.touchMove(box.x + 60, box.y + 124);
  await sleep(60);
  await m.touchscreen.touchEnd();
  await sleep(500);
  console.log(await m.evaluate(() => ({ evts: window.evts, idx: flash.idx, swipe: typeof fcSwipe })));
  await browser.close();
})();