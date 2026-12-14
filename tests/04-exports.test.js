/* Exports: het Word-rapport en (indien aanwezig) de normenmapping en de handleiding worden gemaakt uit de dossiergegevens. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { openApp, login, company } = require('./helpers');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fwd-export-'));
async function grab(page, act, name) {
  const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(a => ACT[a]({}), act)]);
  const f = path.join(tmp, name); await d.saveAs(f); return f;
}

test('rapport naar Word bevat alle controls van de audit', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp({ downloads: true });
  try {
    await login(page); await company(page, 'forward');
    await page.evaluate(() => ACT.tab({ tab: 'report' })); await page.waitForTimeout(600);
    const f = await grab(page, 'rpt-word', 'rapport.doc');
    const mht = fs.readFileSync(f, 'latin1');
    assert.ok(mht.startsWith('MIME-Version: 1.0'), 'MHTML-document');
    const html = Buffer.from(mht.split('\r\n\r\n')[2].split('\r\n--')[0].replace(/\r\n/g, ''), 'base64').toString('utf8');
    const ids = await page.evaluate(() => DB.controls.filter(c => c.auditId === 'AUD-001').map(c => c.id));
    for (const id of ids) assert.ok(html.includes(id), `${id} staat in het rapport`);
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('normenmapping naar Excel is een geldig .xlsx-bestand', { timeout: 120000 }, async () => {
  const { browser, page } = await openApp({ downloads: true });
  try {
    await login(page); await company(page, 'forward');
    if (!(await page.evaluate(() => !!ACT['nmap-xlsx']))) return; // voorstel 4 niet opgenomen
    const f = await grab(page, 'nmap-xlsx', 'mapping.xlsx');
    const b = fs.readFileSync(f);
    assert.strictEqual(b.readUInt32LE(0), 0x04034b50, 'zip-handtekening');
    const s = b.toString('latin1');
    for (const part of ['[Content_Types].xml', 'xl/workbook.xml', 'xl/worksheets/sheet1.xml', 'xl/worksheets/sheet2.xml', 'xl/styles.xml']) assert.ok(s.includes(part), part);
    const n = await page.evaluate(() => nmapRows(cAudits()).length);
    assert.ok(n > 0, 'minstens één Annex A-regel');
    const w = await grab(page, 'nmap-word', 'mapping.doc');
    assert.ok(fs.readFileSync(w, 'utf8').includes('Normenmapping'), 'Word-versie');
  } finally { await browser.close(); }
});

test('handleiding naar Word bevat alle hoofdstukken', { timeout: 120000 }, async () => {
  const { browser, page } = await openApp({ downloads: true });
  try {
    await login(page); await company(page, 'forward');
    if (!(await page.evaluate(() => !!ACT['man-word']))) return; // voorstel 1 niet opgenomen
    const f = await grab(page, 'man-word', 'handleiding.doc');
    const t = fs.readFileSync(f, 'utf8');
    const titles = await page.evaluate(() => MAN.map(m => m.t));
    for (const h of titles) assert.ok(t.includes(h.replace(/&/g, '&amp;')), h);
  } finally { await browser.close(); }
});
