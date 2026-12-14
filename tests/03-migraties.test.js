/* Eenmalige overzettingen bij updates: bestaande gegevens worden goed omgezet en een tweede keer starten verandert niets. */
const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./helpers');

test('status «Data opgevraagd» wordt «Plannen afgerond» (7.4) en blijft daarna gelijk', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.evaluate(() => { DB.controls[0].status = 'Data opgevraagd'; delete DB.updStep74; persist(); });
    await page.reload(); await page.waitForTimeout(800);
    assert.strictEqual(await page.evaluate(() => DB.controls[0].status), 'Plannen afgerond');
    assert.ok(await page.evaluate(() => DB.log.some(l => /Data opgevraagd/.test(l.act))), 'logregel van de omzetting');
    const n = await page.evaluate(() => DB.log.length);
    await page.reload(); await page.waitForTimeout(800);
    assert.strictEqual(await page.evaluate(() => DB.log.length), n, 'tweede start: geen nieuwe omzetting');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('casusbijlagen worden één keer toegevoegd en nooit dubbel', { skip: false }, async () => {
  const { browser, page } = await openApp();
  try {
    const has = await page.evaluate(() => typeof casusBijlagenMigrate === 'function');
    if (!has) return; // voorstel 3 niet opgenomen
    const n1 = await page.evaluate(() => DB.sources.length);
    await page.evaluate(() => { DB.updBijl75 = 0; casusBijlagenMigrate(); });
    assert.strictEqual(await page.evaluate(() => DB.sources.length), n1);
    const st = await page.evaluate(() => DB.sources.filter(s => /bijlage A[13456]\b/i.test(s.locator || '')).map(s => ({b:s.bstatus, note:s.recvNote || ''})));
    /* 7.8.1: bijlage A1 staat in het casusdossier en is daarom «Ontvangen», met een notitie waarom; de rest blijft Gepland */
    assert.strictEqual(st.length, 5); assert.ok(st.every(s => s.b === 'Gepland' || (s.b === 'Ontvangen' && /casusdossier/.test(s.note))), 'status Gepland, of ontvangen met verwijzing naar het casusdossier; geen verzonnen ontvangst');
  } finally { await browser.close(); }
});

test('audit trail: hashketen klopt na gewone wijzigingen', async () => {
  const { browser, page } = await openApp();
  try {
    const v = await page.evaluate(() => { log('test', 'dossier', 'x'); persist(); return trailVerify(); });
    assert.strictEqual(v.bad, null);
  } finally { await browser.close(); }
});
