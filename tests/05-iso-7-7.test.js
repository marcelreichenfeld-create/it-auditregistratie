/* 7.7.0: Controls & tests ISO-gebaseerd. Richtlijnpunten uit ISO/IEC 27002, concept invullen (alleen lege velden),
   kernvragen 1, 2 en 4 automatisch, toetsingsniveau bepaalt welke niveaus verplicht zijn, eenmalige overzetting. */
const test = require('node:test');
const assert = require('node:assert');
const { openApp, login, company } = require('./helpers');

test('richtlijn uit ISO/IEC 27002 voor alle 93 maatregelen', async () => {
  const { browser, page } = await openApp();
  try {
    const r = await page.evaluate(() => ({ n: Object.keys(ISO27002_RL).length, pts: rlItems({ annex: ['A.5.15'] }).length, two: rlItems({ annex: ['A.5.15', 'A.8.5'] }).length }));
    assert.strictEqual(r.n, 93);
    assert.ok(r.pts > 5, 'A.5.15 heeft aanvinkbare richtlijnpunten');
    assert.ok(r.two > r.pts, 'tweede maatregel voegt punten toe');
  } finally { await browser.close(); }
});

test('nieuwe control: richtlijn verschijnt na Annex-keuze en «Concept invullen» vult alleen lege velden', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    await page.evaluate(() => ACT.edit({ ent: 'control' })); await page.waitForTimeout(500);
    await page.selectOption('[data-f="annex"] select[data-add="annex"]', 'A.5.15'); await page.waitForTimeout(400);
    const n = await page.locator('[data-f="rlPts"] .rl-pt input').count();
    assert.ok(n > 5, `richtlijnpunten getoond (${n})`);
    await page.locator('[data-f="rlPts"] .rl-pt input').nth(0).check();
    await page.locator('[data-f="rlPts"] .rl-pt input').nth(1).check();
    await page.fill('[data-f="criterion"] [name="criterion"]', 'EIGEN TEKST');
    await page.evaluate(() => { const b = document.querySelector('[data-act="rl-fill"]'); ACT['rl-fill'](b.dataset, b); });
    const v = await page.evaluate(() => Object.fromEntries(['criterion', 'ruleYes', 'ruleInsuf', 'evNeeded', 'steps'].map(k => [k, document.querySelector(`[data-f="${k}"] [name="${k}"]`)?.value || ''])));
    assert.strictEqual(v.criterion, 'EIGEN TEKST', 'ingevuld veld niet overschreven');
    for (const k of ['ruleYes', 'ruleInsuf', 'evNeeded', 'steps']) assert.ok(v[k].length > 20, `${k} als concept ingevuld`);
    assert.match(v.steps, /populatie volledig/);
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('toetsingsniveau: alleen opzet en bestaan → werking niet verplicht, eindoordeel noemt de reikwijdte', async () => {
  const { browser, page } = await openApp();
  try {
    const r = await page.evaluate(() => {
      const k = d => check('control', { id: 'X', status: 'Uitgevoerd', ...d }).keys;
      const c = { oordeel: 'Effectief', level: ['O', 'B'], concO: 'Effectief', concB: 'Effectief' };
      return { ob: k({ level: ['O', 'B'] }), all: k({}), sc: oordScope(c) };
    });
    assert.ok(r.ob.includes('concO') && r.ob.includes('concB') && !r.ob.includes('concW'));
    assert.ok(['concO', 'concB', 'concW'].every(x => r.all.includes(x)), 'zonder toetsingsniveau: alle drie');
    assert.match(r.sc, /opzet en bestaan.*werking niet getoetst/);
  } finally { await browser.close(); }
});

test('kernvragen: 1, 2 en 4 in de goedkeuringstoets, 3 handmatig', async () => {
  const { browser, page } = await openApp();
  try {
    const r = await page.evaluate(() => {
      const c = DB.controls.find(x => (x.evidence || []).length) || DB.controls[0];
      const A = approval({ ...c, kq3: '' }, DB).map(a => a.k);
      return { A, ruleNoGone: !check('control', { id: 'X', status: 'Gereviewd' }).keys.includes('ruleNo') };
    });
    assert.ok(r.A.includes('answered') && r.A.includes('kq3'));
    assert.ok(r.ruleNoGone, 'beslisregel «niet effectief» niet meer verplicht');
  } finally { await browser.close(); }
});

test('overzetting 7.7.0: uitvoerder wordt een persoon, overdracht → vervolgstap, één keer', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.evaluate(() => { const c = DB.controls.find(x => !x.ctlSign && x.status !== 'Gereviewd');
      c.executedBy = 'Voorbeelddossier bouwopdracht 1 (concept)'; c.handover = 'Overdrachttekst'; c.resFollow = 'Bestaand'; window.__id = c.id;
      localStorage.setItem('__id', c.id); delete DB.upd77; persist(); });
    await page.reload(); await page.waitForTimeout(900);
    const r = await page.evaluate(() => { const c = DB.controls.find(x => x.id === localStorage.getItem('__id')); return { by: c.executedBy, h: c.handover, f: c.resFollow, n: DB.log.length }; });
    assert.notStrictEqual(r.by, 'Voorbeelddossier bouwopdracht 1 (concept)');
    assert.strictEqual(r.h, '');
    assert.match(r.f, /Bestaand\nOverdracht: Overdrachttekst/);
    await page.reload(); await page.waitForTimeout(900);
    assert.strictEqual(await page.evaluate(() => DB.log.length), r.n, 'tweede start: geen nieuwe overzetting');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('steekproef: tabel 11 en integraal', async () => {
  const { browser, page } = await openApp();
  try {
    const r = await page.evaluate(() => [tab11(14), tab11(100), tab11(400), tab11(1000), tab11(5000), CALC.sampleHint({ sampleMethod: 'Integraal (alle items)', popSize: 12 })]);
    assert.deepStrictEqual(r.slice(0, 5), [[14, 1], [32, 2], [50, 3], [80, 4], null]);
    assert.match(r[5], /Integraal/);
  } finally { await browser.close(); }
});

test('ISO-term naast het oordeel', async () => {
  const { browser, page } = await openApp();
  try {
    const r = await page.evaluate(() => [isoTerm('Effectief'), isoTerm('Niet effectief'), isoTerm('Aanvullend toetsen'), oordeelBlock(DB.controls.find(c => c.oordeel === 'Niet effectief'), (l, v) => `${l}: ${v}`).includes('ISO: afwijking')]);
    assert.deepStrictEqual(r, ['voldoet', 'afwijking', '', true]);
  } finally { await browser.close(); }
});

test('reviewpunten 7.7.2: past alleen ongewijzigde velden aan, één keer', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.evaluate(() => { DB.controls.forEach(x => REV772.forEach(r => { if (r[0] === x.c20key) x[r[1]] = r[2]; }));
      DB.controls.find(x => x.c20key === 'C20-13').docAuth = 'EIGEN TEKST'; delete DB.upd772; persist(); });
    await page.reload(); await page.waitForTimeout(1200);
    const r = await page.evaluate(() => ({ u: DB.upd772, da: DB.controls.find(x => x.c20key === 'C20-13').docAuth, st: DB.controls.find(x => x.c20key === 'C20-13').steps, n: DB.log.length }));
    assert.strictEqual(r.da, 'EIGEN TEKST', 'eigen wijziging blijft staan');
    assert.deepStrictEqual(r.u.behouden, ['CTL-003 docAuth']);
    assert.match(r.st, /^1\. Stel de volledigheid van de populatie vast/);
    await page.reload(); await page.waitForTimeout(1200);
    assert.strictEqual(await page.evaluate(() => DB.log.length), r.n, 'tweede start: niets opnieuw');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
