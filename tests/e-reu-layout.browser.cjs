const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end();
    res.setHeader('Content-Type', ({ '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' })[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    for (const viewport of [{ width: 1366, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 667 }, { width: 844, height: 390 }]) {
      for (const spec of ['e', 'reu']) {
        const page = await browser.newPage({ viewport });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.goto(`http://127.0.0.1:${server.address().port}/specialties/${spec}/index.html`);
        await page.evaluate(() => startGame());
        for (let type = 0; type < 5; type++) {
          await page.evaluate(({ spec, type }) => {
            window.stationPoints = null;
            window[spec === 'e' ? 'startEStation' : 'startReuStation'](type, 0, points => window.stationPoints = points, () => {});
            WorkshopGuide.station(crystals[type], document.querySelector('.tg-play .tg-scroll'));
          }, { spec, type });
          await page.waitForTimeout(100);
          const sizes = await page.locator('.tg-scroll').evaluate(el => ({ width: el.clientWidth, content: el.scrollWidth }));
          console.log(`${spec}/${type} ${viewport.width}x${viewport.height}: ${JSON.stringify(sizes)}`);
          if (sizes.content > sizes.width + 1) console.log(await page.locator('.tg-scroll').evaluate(el => [...el.querySelectorAll('*')].filter(n => n.getBoundingClientRect().right > el.getBoundingClientRect().right + 1).map(n => ({ tag: n.tagName, cls: n.className, width: n.getBoundingClientRect().width, text: n.textContent.slice(0, 60) }))));
          assert(await page.locator('.tg-exit').isVisible());
          if (spec === 'e' && type === 2) {
            await page.locator('[data-mode="v"]').click();
            for (const id of ['av', 'r1', 'r2', 'lamp']) {
              await page.locator(`[data-pad="${id}"]`).click();
              assert(await page.locator(`[data-pad="${id}"]`).evaluate(el => el.classList.contains('probed')), 'measurement point is reachable');
            }
          }
          if (process.env.LAYOUT_SCREENSHOTS) {
            fs.mkdirSync(process.env.LAYOUT_SCREENSHOTS, { recursive: true });
            await page.screenshot({ path: path.join(process.env.LAYOUT_SCREENSHOTS, `${spec}-${type}-${viewport.width}.png`) });
          }
          if (!process.env.LAYOUT_REPORT_ONLY) assert(sizes.content <= sizes.width + 1, 'horizontal overflow');
          await page.locator('.tg-memo-btn').click();
          assert(await page.locator('.tg-memo').isVisible());
          await page.locator('.tg-memo-back').click();
          if (type === 0) {
            const parts = spec === 'e' ? ['c40', 'uzo', 'c16', 'c10'] : ['R1', 'C1', 'D1', 'U1'];
            const partSelector = part => spec === 'e' ? `[data-part="${part}"]` : `[data-comp="${part}"]`;
            const slotSelector = index => spec === 'e' ? `[data-slot="${index}"]` : `[data-pad="${parts[index]}"]`;
            await page.locator(partSelector(parts[0])).click();
            await page.locator(slotSelector(1)).click();
            assert(await page.locator('.tg-feedback.bad').isVisible(), 'incorrect placement feedback');
            for (let index = 0; index < parts.length; index++) {
              await page.locator(partSelector(parts[index])).click();
              await page.locator(slotSelector(index)).click();
              assert(await page.locator(slotSelector(index)).isDisabled(), 'component installed');
            }
            assert.equal(await page.locator('.tg-progress').innerText(), 'Готово: 4 / 4');
            await page.locator(spec === 'e' ? '#epMain' : '#pbPower').click();
            await page.waitForFunction(() => window.stationPoints !== null);
            assert.equal(await page.evaluate(() => window.stationPoints), 175);
            assert.equal(await page.locator('.tg-overlay').count(), 0);
            continue;
          }
          await page.locator('.tg-exit').click();
          await page.locator('.tg-accept').click();
          assert.equal(await page.locator('.tg-overlay').count(), 0);
        }
        assert.deepEqual(errors, []);
        await page.close();
      }
    }
  } finally { await browser?.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
