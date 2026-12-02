const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const mobile of [false, true]) {
      const page = await browser.newPage({ viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 }, hasTouch: mobile, isMobile: mobile });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><body></body>');
      await page.addStyleTag({ content: fs.readFileSync(path.join(root, 'shared/css/task-game.css'), 'utf8') });
      await page.addScriptTag({ content: fs.readFileSync(path.join(root, 'shared/js/task-game.js'), 'utf8') });
      await page.addScriptTag({ content: fs.readFileSync(path.join(root, 'specialties/e/e.js'), 'utf8') });
      await page.evaluate(() => openEPanel(score => window.result = score, () => {}));
      const session = mobile ? await page.context().newCDPSession(page) : null;
      async function drag(part, slot, cancel = false) {
        const card = page.locator(`[data-part="${part}"]`);
        await card.scrollIntoViewIfNeeded();
        const from = await card.boundingBox();
        const to = await page.locator(`[data-slot="${slot}"]`).boundingBox();
        const x = from.x + from.width / 2, y = from.y + from.height / 2;
        const tx = to.x + to.width / 2, ty = to.y + to.height / 2;
        if (mobile) {
          await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
          for (let i = 1; i <= 12; i++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (tx - x) * i / 12, y: y + (ty - y) * i / 12 }] });
        } else {
          await page.mouse.move(x, y); await page.mouse.down();
          await page.mouse.move(tx, ty, { steps: 12 });
        }
        assert.equal(await page.locator('.tg-drag-preview').count(), 1, 'preview follows mouse or finger');
        if (mobile) await session.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
        else await page.mouse.up();
        assert.equal(await page.locator('.tg-drag-preview').count(), 0, 'preview cleaned up');
      }
      await drag('c40', '1');
      assert.equal(await page.locator('[data-part="c40"]').isDisabled(), false, 'wrong slot rejected');
      if (mobile) {
        await drag('c40', '0', true);
        assert.equal(await page.locator('[data-part="c40"]').isDisabled(), false, 'cancel does not install');
      }
      for (const [part, slot] of [['c40', '0'], ['uzo', '1'], ['c16', '2'], ['c10', '3']]) {
        await drag(part, slot);
        assert(await page.locator(`[data-slot="${slot}"]`).isDisabled(), part + ' installed');
      }
      assert.equal(await page.locator('.tg-progress').innerText(), '\u0413\u043e\u0442\u043e\u0432\u043e: 4 / 4');
      await page.locator('#epMain').click();
      await page.waitForFunction(() => window.result !== undefined);
      assert.equal(await page.evaluate(() => window.result), 175);
      assert.deepEqual(errors, []);
      console.log(`PASS electrical panel drag: ${mobile ? 'touch' : 'mouse'}, wrong slot, completion${mobile ? ', cancellation' : ''}`);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
