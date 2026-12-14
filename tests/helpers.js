/* Gedeelde hulpfuncties voor de tests: start de app in Chromium (Playwright) met een lege opslag en log in als teamleider. */
const path = require('path');
const { chromium } = require('playwright');

const APP = 'file://' + path.resolve(__dirname, '..', 'app', 'index.html');
const PW = 'Welkom12345';

async function openApp({ downloads = false } = {}) {
  const opts = { args: ['--no-sandbox'] };
  if (process.env.CHROME_PATH) opts.executablePath = process.env.CHROME_PATH;
  const browser = await chromium.launch(opts);
  const ctx = await browser.newContext({ acceptDownloads: downloads, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  page.on('dialog', d => d.dismiss());
  await page.goto(APP);
  await page.waitForTimeout(800);
  return { browser, page, errors };
}

async function login(page) {
  await page.fill('#setup-pw1', PW);
  await page.fill('#setup-pw2', PW);
  await page.click('[data-act=setup]');
  await page.waitForTimeout(800);
  const done = page.locator('[data-act=rec-done]');
  if (await done.count()) {
    const chk = page.locator('text=Ik heb de herstelcode veilig bewaard');
    if (await chk.count()) await chk.click();
    await done.first().click();
  }
  await page.waitForTimeout(300);
}

async function company(page, id) {
  await page.evaluate(i => ACT.company({ id: i }), id);
  await page.waitForTimeout(300);
}

module.exports = { openApp, login, company, APP };
