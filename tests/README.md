# Tests

Automatische tests van de gebruikersinterface (`app/index.html`). Ze draaien in Chromium via Playwright en gebruiken een lege opslag, dus je eigen dossier wordt niet geraakt.

## Eenmalig installeren

```
npm i -D playwright
npx playwright install chromium
```

Heb je al Chrome of Chromium, dan kun je in plaats van de tweede stap `CHROME_PATH` naar dat programma laten wijzen.

## Draaien

```
node --test --test-concurrency=1 tests/          # alleen de tests
node tools/testrapport.js                         # tests + testrapport in docs/testrapport/
```

## Bestanden

| Bestand | Wat het test |
|---|---|
| `01-schermen.test.js` | Elk scherm, subscherm en formulier opent zonder fout, bij elke organisatie. |
| `02-verplichte-velden.test.js` | Welk veld bij welke status van een control verplicht is (stappenmodel). |
| `03-migraties.test.js` | Omzettingen bij updates, en de hashketen van de audit trail. |
| `04-exports.test.js` | Word-rapport, normenmapping (Word en Excel) en handleiding. |

Verander je bewust een regel (bijvoorbeeld een veld dat eerder verplicht wordt), pas dan de verwachting in de test aan en vermeld dat in het werklog.
