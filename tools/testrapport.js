#!/usr/bin/env node
/* Voert alle tests uit en schrijft een testrapport (Markdown) naar docs/testrapport/.
   Gebruik: node tools/testrapport.js            (rapport voor de versie in updates/latest.json)
   Vereist: npm i -D playwright  en  npx playwright install chromium  (of zet CHROME_PATH naar een Chrome/Chromium). */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const ver = (() => { try { return JSON.parse(fs.readFileSync(path.join(root, 'updates', 'latest.json'), 'utf8')).version; } catch { return require(path.join(root, 'package.json')).version; } })();
const files = fs.readdirSync(path.join(root, 'tests')).filter(f => f.endsWith('.test.js')).sort().map(f => path.join('tests', f));
const t0 = Date.now();
/* elk testbestand apart, zodat het rapport per bestand laat zien wat er is getest */
const rows = []; let tap = '';
for (const f of files) {
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', f], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const out = (r.stdout || '') + (r.stderr || ''); tap += out;
  for (const line of out.split('\n')) {
    const m = line.match(/^(not ok|ok) \d+ - (.*?)(?: # (SKIP|TODO).*)?$/);
    if (m) rows.push({ file: path.basename(f), name: m[2], ok: m[1] === 'ok', skip: !!m[3] });
  }
}
const secs = ((Date.now() - t0) / 1000).toFixed(0);
const pass = rows.filter(x => x.ok && !x.skip).length, fail = rows.filter(x => !x.ok).length, skip = rows.filter(x => x.skip).length;
const date = new Date().toISOString().slice(0, 10);
const git = a => { const g = spawnSync('git', a, { cwd: root, encoding: 'utf8' }); return (g.stdout || '').trim(); };
const rev = git(['rev-parse', '--short', 'HEAD']), branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
const side = branch && branch !== 'main' && branch !== 'HEAD'; /* op een zijbranch: nog niet uitgebracht */
const md = `# Testrapport IT-Auditregistratie ${side ? `(branch ${branch})` : ver}

- **Datum:** ${date}
- **Versie:** ${side ? `wijzigingen op branch ${branch}, nog niet uitgebracht (laatst uitgebrachte versie: ${ver})` : ver} · app/index.html in deze repository${rev ? `, commit ${rev}` : ''}
- **Uitkomst:** ${fail ? `❌ ${fail} mislukt` : '✅ alles geslaagd'} · ${pass} geslaagd${skip ? ` · ${skip} overgeslagen` : ''} · duur ${secs} s
- **Omgeving:** Node ${process.version}, Chromium via Playwright, ${process.platform}

## Wat wordt getest

| Bestand | Wat het aantoont |
|---|---|
| 01-schermen | Elk scherm, subscherm en formulier opent bij elke organisatie zonder fout (betrouwbaarheid, rubric 5). |
| 02-verplichte-velden | Het stappenmodel: welk veld bij welke status verplicht is, en dat elke ⓘ een reden en bron heeft. |
| 03-migraties | Updates zetten bestaande gegevens goed om, één keer, en de hashketen van de audit trail blijft kloppen. |
| 04-exports | Rapport, normenmapping en handleiding worden gemaakt uit de dossiergegevens (herbruikbaarheid). |

## Resultaten

| Bestand | Test | Uitkomst |
|---|---|---|
${rows.map(x => `| ${x.file.replace('.test.js', '')} | ${x.name} | ${x.skip ? 'overgeslagen' : x.ok ? 'geslaagd' : '**mislukt**'} |`).join('\n')}

## Niet automatisch getest

- Het Windows-programmadeel (opslag in %APPDATA%, back-ups, updates, sluiten met niet-opgeslagen werk). Dat is per versie met de hand getest; zie het werklog.
- Hoe Word het geëxporteerde document precies weergeeft.
${fail ? `\n## Uitvoer van de mislukte tests\n\n\`\`\`\n${tap.split('\n').filter(l => /not ok|Error|assert|expected|actual/i.test(l)).slice(0, 80).join('\n')}\n\`\`\`\n` : ''}`;
const dir = path.join(root, 'docs', 'testrapport'); fs.mkdirSync(dir, { recursive: true });
const out = path.join(dir, `testrapport-${side ? branch.replace(/[^\w.-]+/g, '-') : ver}-${date}.md`);
fs.writeFileSync(out, md);
console.log(`${pass} geslaagd, ${fail} mislukt${skip ? `, ${skip} overgeslagen` : ''} → ${path.relative(root, out)}`);
process.exit(fail ? 1 : 0);
