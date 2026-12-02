const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.AUDIT_OUTPUT || path.join(os.tmpdir(), 'prof-sota-responsive-audit');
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
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const results = [];
  try {
    for (const viewport of [{ width: 1366, height: 900 }, { width: 1024, height: 768 }, { width: 390, height: 844 }, { width: 320, height: 667 }, { width: 844, height: 390 }]) {
      if (process.env.AUDIT_WIDTHS && !process.env.AUDIT_WIDTHS.split(',').includes(String(viewport.width))) continue;
      const page = await browser.newPage({ viewport, hasTouch: viewport.width < 600, isMobile: viewport.width < 600 });
      let errors = [];
      page.on('pageerror', e => errors.push(e.message));
      async function inspect(name) {
        await page.waitForTimeout(300);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const issues = await page.evaluate(() => {
          const issues = [];
          if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('page overflow');
          const selectors = '.screen:not(.hidden) > .card, dialog[open], [role="dialog"], .tg-scroll, .calib-shell, .pipe-shell, .p-linux-main';
          for (const node of document.querySelectorAll(selectors)) {
            if (!node.checkVisibility() || node.getBoundingClientRect().width === 0) continue;
            if (node.scrollWidth > node.clientWidth + 2) issues.push(`${node.id || node.className}: horizontal ${node.scrollWidth}/${node.clientWidth}`);
            const r = node.getBoundingClientRect();
            if (r.left < -2 || r.right > innerWidth + 2) issues.push(`${node.id || node.className}: outside viewport`);
          }
          for (const node of document.querySelectorAll('p, h1, h2, h3, button, summary')) {
            if (!node.checkVisibility({ checkOpacity: true }) || node.closest('.hidden, [hidden]') || !node.clientWidth) continue;
            // These buttons deliberately anchor labels outside the interactive shape.
            if (node.matches('.assembly-board button, .sd-slot, .pipe-tile')) continue;
            if (node.scrollWidth > node.clientWidth + 3) issues.push(`${node.id || node.className || node.tagName}: text overflow ${node.scrollWidth}/${node.clientWidth}`);
          }
          const network = document.querySelector('.ksk-network[open]');
          if (network) {
            const map = network.querySelector('.nw-viewport').getBoundingClientRect();
            const hint = network.querySelector('.nw-hint').getBoundingClientRect();
            const footer = network.querySelector('.nw-footer').getBoundingClientRect();
            if (map.height < 80 || map.width < 200) issues.push('network map collapsed');
            if (footer.top < hint.bottom - 1) issues.push('network tools overlap instructions');
            if (footer.top < map.bottom - 1) issues.push(`network tools overlap map: ${JSON.stringify({ footerTop: footer.top, mapBottom: map.bottom, rows: getComputedStyle(network).gridTemplateRows, layoutRows: getComputedStyle(network.querySelector('.nw-layout')).gridTemplateRows })}`);
          }
          return issues;
        });
        const item = { name, width: viewport.width, issues, errors: [...errors] };
        results.push(item);
        if (issues.length || errors.length || process.env.AUDIT_SCREENSHOTS) await page.screenshot({ path: path.join(output, `${name}-${viewport.width}.png`) });
        if (issues.length || errors.length) console.log(JSON.stringify(item));
        errors = [];
      }
      await page.goto(`http://127.0.0.1:${server.address().port}/menu.html`);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await inspect('menu');
      for (const spec of (process.env.AUDIT_SPECS || 'kip,ts,ksk,p,e,reu').split(',')) {
        const url = `http://127.0.0.1:${server.address().port}/specialties/${spec}/index.html`;
        await page.goto(url);
        await inspect(`${spec}-start`);
        await page.evaluate(() => startGame());
        await inspect(`${spec}-room`);
        const types = await page.evaluate(() => crystals.map(c => c.stationType));
        for (const type of types) {
          await page.goto(url);
          await page.evaluate(type => {
            startGame();
            if (currentSpec === 'p') pStoryStep = P_STORY_ORDER.indexOf(type);
            else crystals.filter(c => c.stationType < type).forEach(c => c.done = true);
            interactStation(crystals.find(c => c.stationType === type));
          }, type);
          await inspect(`${spec}-station-${type}`);
          if (spec === 'kip' || spec === 'ts') {
            const start = page.locator('.screen:not(.hidden) button[id$="StartBtn"]:visible');
            if (await start.count()) {
              await start.first().click();
              await inspect(`${spec}-active-${type}`);
            }
          }
        }
        await page.goto(url);
        await page.evaluate(() => { startGame(); victory(); });
        await inspect(`${spec}-end`);
        console.log(`Checked ${spec} at ${viewport.width}px`);
      }
      await page.close();
    }
    fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(results, null, 2));
    console.log(`Checked ${results.length} screens. Report: ${output}`);
    if (!process.env.AUDIT_REPORT_ONLY) assert.deepEqual(results.filter(item => item.issues.length || item.errors.length), []);
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
