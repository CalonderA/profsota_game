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
    for (const width of [1280, 1024, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/menu.html`);
      await page.waitForFunction(() => document.getElementById('sotaGuide').dataset.stage === 'choosing');
      assert(await page.locator('body').evaluate(el => el.classList.contains('sota-choosing')));
      assert(await page.locator('.sota-character').evaluate(img => img.complete && img.naturalWidth > 0));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal overflow');
      if (process.env.SOTA_SCREENSHOT_DIR) await page.screenshot({ path: path.join(process.env.SOTA_SCREENSHOT_DIR, `sota-${width}.png`), fullPage: true });
      assert.equal(await page.locator('.schematic-svg').getAttribute('viewBox'), '-155 -68 575 460');
      for (const branch of await page.locator('.leader-line').all()) assert(await branch.isVisible());
      const choice = page.locator('#nodeKsk');
      await choice.focus();
      await page.keyboard.press('Enter');
      assert.match(await page.locator('#sotaMessage').innerText(), /КСК/);
      assert.equal(await page.locator('#panelActions a').getAttribute('href'), 'specialties/ksk/index.html');
      assert(!(await page.locator('body').evaluate(el => el.classList.contains('sota-choosing'))));
      await page.locator('.sota-avatar').click();
      assert(await page.locator('.sota-dialogue').isVisible());
      assert.equal(await page.locator('#sotaMessage').innerText(), '...');
      assert(!(await page.locator('.sota-next').isVisible()));
      assert.equal(await page.locator('.sota-avatar').getAttribute('aria-expanded'), 'false');
      await page.locator('.sota-avatar').click();
      assert(await page.locator('.sota-dialogue').isVisible());
      assert.equal(await page.locator('.sota-avatar').getAttribute('aria-expanded'), 'true');
      assert.match(await page.locator('#sotaMessage').innerText(), /КСК/);
      await page.locator('.sota-next').click();
      assert(await page.locator('#panelActions a').evaluate(el => el === document.activeElement));
      // Selecting during materialization must cancel both pending introductory messages.
      await page.reload();
      await page.evaluate(() => selectSpec('reu'));
      await page.waitForTimeout(6500);
      assert.match(await page.locator('#sotaMessage').innerText(), /РЭУ/);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.reload();
      assert.equal(await page.locator('.sota-character').evaluate(el => getComputedStyle(el).animationName), 'none');
      assert.deepEqual(errors, []);
      await page.close();
      console.log(`PASS Sota: ${width}px, selection, keyboard, dismiss, restore, early selection, reduced motion`);
    }
  } finally { await browser?.close(); server.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
