const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end();
    res.setHeader('Content-Type', ({ '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' })[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : {}) });
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/specialties/p/index.html`);
    await page.evaluate(() => startGame());
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.deepEqual(errors, [], 'highlighted equipment must render without interrupting the frame');

    assert.equal(await page.locator('.p-story-message').innerText(), 'Ой, что-то с серверами, нужно починить! Подойди к заданию «Сервер».');
    assert.equal(await page.evaluate(() => window.isPStoryTarget(2)), true);
    assert.equal(await page.evaluate(() => window.isPStoryStationAvailable(0)), false);
    await page.evaluate(() => openQuestion(crystals.find(station => station.stationType === 0)));
    assert.equal(await page.locator('.p-algorithm-overlay').count(), 0, 'other tasks stay locked during the server outage');

    await page.evaluate(() => openQuestion(crystals.find(station => station.stationType === 2)));
    assert.equal(await page.locator('.p-station-brief .p-sota-face').getAttribute('data-emotion'), 'thinking');
    assert.match(await page.locator('#pStationTask').innerText(), /Давай начнём.*languages/);
    await page.locator('.p-station-brief-avatar').click();
    assert.equal(await page.locator('#pStationTask').isVisible(), false);
    assert.equal(await page.locator('.p-station-brief-dots').innerText(), '...');
    await page.locator('.p-station-brief-avatar').click();
    assert.equal(await page.locator('#pStationTask').isVisible(), true);
    await page.locator('.p-linux-help').click();
    assert(await page.locator('.p-linux-reference-head .p-sota-face[data-emotion="hint"]').isVisible());
    await page.locator('.p-linux-back').click();
    for (const command of ['cd languages', 'rm fr.lang', 'cd ..']) {
      const task = await page.locator('#pStationTask').innerText();
      assert.match(task, command === 'cd languages' ? /Открой папку/ : command === 'rm fr.lang' ? /удали только.*fr.lang/ : /последний шаг/);
      const option = page.locator('.p-server-choice').filter({ hasText: command });
      await option.click();
      await page.locator('.p-server-check').click();
      await page.locator('.p-server-next').click();
    }

    assert.equal(await page.evaluate(() => window.isPStoryActive()), true);
    assert.equal(await page.evaluate(() => window.isPStoryStationAvailable(0)), true);
    assert.equal(await page.evaluate(() => window.isPStoryStationAvailable(1)), false);
    assert.equal(await page.evaluate(() => window.isPStoryTarget(0)), true);
    assert.match(await page.locator('.p-story-message').innerText(), /Сервер снова работает/);
    assert.equal(await page.locator('.p-story-guide').getAttribute('data-emotion'), 'happy');
    assert(await page.locator('.p-story-avatar .p-sota-face').isVisible());
    await page.locator('.p-story-avatar').click();
    assert.equal(await page.locator('.p-story-message').innerText(), '...');
    await page.evaluate(() => openQuestion(crystals.find(station => station.stationType === 0)));
    assert.equal(await page.locator('#pAppTitle').count(), 1, 'other tasks unlock after the server is repaired');
    await page.locator('.p-app-close').click();
    await page.locator('.p-exit-cancel').click();
    assert.equal(await page.locator('.p-story-guide').getAttribute('data-emotion'), 'thinking', 'dismissed exit does not cause sadness');
    await page.locator('.p-app-close').click();
    await page.locator('.p-exit-accept').click();
    assert.equal(await page.locator('.p-story-guide').getAttribute('data-emotion'), 'sad');
    assert.equal(await page.locator('.p-story-avatar .p-sota-face').getAttribute('aria-label'), 'Сота грустит');
    assert.equal(await page.locator('.p-story-avatar').evaluate(node => node.classList.contains('is-celebrating')), false);
    assert.equal(await page.locator('.p-story-message').innerText(), '...');
    await page.locator('.p-story-avatar').click();
    assert.match(await page.locator('.p-story-message').innerText(), /грустно.*Приложения/);
    await page.locator('.p-story-avatar').click();
    assert.equal(await page.evaluate(() => window.isPStoryTarget(0)), true, 'cancellation does not advance the story');
    await page.evaluate(() => openQuestion(crystals.find(station => station.stationType === 0)));
    await page.locator('.p-app-hint summary').click();
    await page.waitForFunction(() => document.querySelector('.p-station-brief .p-sota-face').dataset.emotion === 'hint');
    assert.match(await page.locator('#pStationTask').innerText(), /Давай создадим.*400 × 300/);
    assert.equal(await page.locator('.p-station-brief .p-sota-face').getAttribute('data-emotion'), 'hint');
    assert(await page.locator('.p-app-hint .p-sota-face').isVisible());
    await page.locator('.p-app-hint summary').click();
    await page.waitForFunction(() => document.querySelector('.p-station-brief .p-sota-face').dataset.emotion === 'thinking');
    assert.equal(await page.locator('.p-station-brief .p-sota-face').getAttribute('data-emotion'), 'thinking');
    await page.locator('.p-app-choices label').filter({ hasText: 'frame.setSize(400, 300);' }).click();
    await page.locator('.p-app-run').click();
    await page.locator('.p-app-finish').click();
    assert.equal(await page.locator('.p-story-guide').getAttribute('data-emotion'), 'happy', 'success restores joy');
    assert.equal(await page.locator('.p-story-avatar .p-sota-face').getAttribute('aria-label'), 'Сота радуется');
    assert.equal(await page.locator('.p-story-message').innerText(), '...', 'completion preserves collapsed preference');
    await page.locator('.p-story-avatar').click();
    assert.match(await page.locator('.p-story-message').innerText(), /Сети/);
    assert.equal(await page.evaluate(() => window.isPStoryTarget(1)), true);
    assert.equal(await page.evaluate(() => window.isPStoryStationAvailable(3)), false);
    assert.equal(await page.evaluate(() => window.isPStoryStationAvailable(2)), true, 'completed stations do not become locked');
    await page.evaluate(() => openQuestion(crystals.find(station => station.stationType === 3)));
    assert.equal(await page.locator('.p-algorithm-overlay').count(), 0);
    assert.match(await page.locator('#toast').innerText(), /Сети/);
    await page.evaluate(() => openQuestion(crystals.find(station => station.stationType === 1)));
    assert.match(await page.locator('#pStationTask').innerText(), /Помоги мне подключить три компьютера/);
    for (const [position, device] of [0, 2, 3, 4].entries()) {
      const card = await page.locator(`[data-device="${device}"]`).boundingBox();
      const slot = await page.locator(`[data-position="${position}"]`).boundingBox();
      await page.mouse.move(card.x + card.width / 2, card.y + card.height / 2);
      await page.mouse.down();
      await page.mouse.move(slot.x + slot.width / 2, slot.y + slot.height / 2, { steps: 12 });
      await page.mouse.up();
    }
    await page.locator('.p-network-finish').click();
    assert.match(await page.locator('.p-story-message').innerText(), /Игры/);
    assert.equal(await page.evaluate(() => window.isPStoryTarget(3)), true);
    assert.equal(await page.evaluate(() => window.getPStoryTargetTitle()), 'ИГРА');
    await page.evaluate(() => openQuestion(crystals.find(station => station.stationType === 3)));
    await page.locator('.p-app-choices label').filter({ hasText: 'rb.velocity = new Vector2(speed, rb.velocity.y);' }).click();
    assert.match(await page.locator('#pStationTask').innerText(), /Помоги мне оживить героя/);
    await page.locator('.p-app-run').click();
    await page.locator('.p-app-finish').click();
    assert.equal(await page.evaluate(() => window.isPStoryActive()), false);
    assert.equal(await page.evaluate(() => exitOpen), true);
    assert.match(await page.locator('.p-story-message').innerText(), /Все четыре станции пройдены/);
    assert.equal(await page.locator('.p-story-guide').getAttribute('data-emotion'), 'happy');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await page.locator('.p-story-avatar').evaluate(node => getComputedStyle(node).animationName), 'none');
    await page.setViewportSize({ width: 390, height: 844 });
    const guideBounds = await page.locator('.p-story-guide').boundingBox();
    assert(guideBounds.x >= 0 && guideBounds.x + guideBounds.width <= 390, 'guide fits mobile screen');
    await page.locator('.p-story-avatar').click();
    await page.evaluate(() => startGame());
    assert.equal(await page.evaluate(() => window.isPStoryTarget(2)), true);
    assert.equal(await page.locator('.p-story-avatar').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('.p-story-guide').getAttribute('data-emotion'), 'neutral');
    assert.equal(await page.locator('.p-story-avatar .p-sota-face').getAttribute('data-emotion'), 'neutral');
    assert.match(await page.locator('.p-story-message').innerText(), /Сервер/);
    assert.deepEqual(errors, []);
    await page.close();
    console.log('PASS programmer story: four stations, cancellation, locks, joy, collapse, mobile, reduced motion, and restart');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
