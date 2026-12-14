/* 7.8.3: reviewpunten op beginpagina, Controls & tests, Bronnen, Auditoordeel en Auditketen. */
const test = require('node:test');
const assert = require('node:assert');
const { openApp, login, company } = require('./helpers');

test('migratie 7.8.3: dubbele tweede Annex weg, scope 3–5, toetsingskader, bewijsstatussen, herstelpunt, eenmalig', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const r = await page.evaluate(() => { const a = DB.audits.find(x => x.id === 'AUD-001'), C = k => DB.controls.find(c => c.c20key === k), S = id => DB.sources.find(s => s.id === id);
      const ann = cControls().flatMap(c => c.annex || []);
      return { flag: !!DB.upd783, annex: ['C20-05', 'C20-11', 'C20-13', 'C20-07'].map(k => (C(k).annex || []).length),
        scope: a.scopeIn.split('\n').filter(Boolean).length, critCover: ann.every(x => a.criteria.includes(x)),
        b23: S('BRN-023').bstatus, a36: ['BRN-037', 'BRN-038', 'BRN-039', 'BRN-040'].map(id => S(id)?.bstatus),
        verb: DB.findings.some(f => f.fclass === 'Verbeterpunt'), restore: (DB.versions || DB.vs || []).length,
        scopeRef: DB.risks.filter(x => x.auditId === 'AUD-001').every(x => x.scopeRef),
        before: JSON.stringify([a.criteria, a.scopeIn, DB.sources.length, DB.inforeqs.length]) }; });
    assert.ok(r.flag, 'migratievlag gezet');
    assert.deepStrictEqual(r.annex, [1, 1, 1, 1], 'één Annex per ontwerp');
    assert.strictEqual(r.scope, 5, 'scope-onderdelen 1–5');
    assert.ok(r.critCover, 'elke gebruikte Annex staat in het toetsingskader');
    assert.match(r.b23, /^Bestaat niet/);
    assert.deepStrictEqual(r.a36, ['Ontvangen', 'Ontvangen', 'Ontvangen', 'Ontvangen']);
    assert.ok(!r.verb, 'geen bevinding meer met klasse Verbeterpunt');
    assert.ok(r.scopeRef, 'elk risico heeft een scope-onderdeel');
    const again = await page.evaluate(() => { DB.upd783 = null; upd783(); const a = DB.audits.find(x => x.id === 'AUD-001');
      return JSON.stringify([a.criteria, a.scopeIn, DB.sources.length, DB.inforeqs.length]); });
    assert.strictEqual(again, r.before, 'tweede keer verandert niets');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('«Gebruikt in» telt alleen controls van de geopende organisatie', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const r = await page.evaluate(() => { const ids = new Set(cControls().map(c => c.id));
      return DB.sources.filter(s => s.companyId === 'forward' || !s.companyId).every(s => usedIn783(s.id).every(id => ids.has(id))); });
    assert.ok(r);
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('auditketen: oordeel als eigen stap, risico buiten scope en gesignaleerd risico', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    await page.evaluate(() => ACT.tab({ tab: 'chain' })); await page.waitForTimeout(400);
    const t = await page.evaluate(() => $('#panels').textContent);
    assert.match(t, /Oordeel/);
    assert.match(t, /Breuken en in uitvoering/);
    const r = await page.evaluate(() => { const rk = DB.risks.find(x => x.splitFrom === 'RSK-004'); if (!rk) return null;
      const linked = DB.controls.some(c => c.riskId === rk.id); return { nt: !!rk.notTested, out: riskOut783(rk), linked }; });
    if (r) { assert.ok(r.nt, 'afgesplitst risico is gesignaleerd'); assert.strictEqual(r.out, !r.linked); }
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('beginpagina: voortgang per organisatie, reviewerwaarschuwing, oefendossiers apart', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page);
    const t = await page.evaluate(() => document.body.textContent);
    assert.match(t, /\d+\/\d+ met oordeel/);
    assert.match(t, /geen actieve reviewer/);
    assert.match(t, /Oefenen & voorbeelden/);
    assert.match(t, /Tweede organisatie \(assessment\)/);
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
