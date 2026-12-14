# Testrapport IT-Auditregistratie (branch claude/voorstellen-14-12)

- **Datum:** 2026-12-14
- **Versie:** wijzigingen op branch claude/voorstellen-14-12, nog niet uitgebracht (laatst uitgebrachte versie: 7.5.1) · app/index.html in deze repository, commit 4944386
- **Uitkomst:** ✅ alles geslaagd · 12 geslaagd · duur 53 s
- **Omgeving:** Node v22.23.5, Chromium via Playwright, linux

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
| 01-schermen | alle schermen en formulieren openen zonder fouten | geslaagd |
| 02-verplichte-velden | verplichte velden per stap (minimale control) | geslaagd |
| 02-verplichte-velden | steekproef: opzet bij het plan, aantallen pas bij «Klaar voor uitvoering» | geslaagd |
| 02-verplichte-velden | «Benodigd bewijs» blijft verplicht na «Klaar voor uitvoering» | geslaagd |
| 02-verplichte-velden | elk veld met een ⓘ heeft een reden en een bron | geslaagd |
| 02-verplichte-velden | review van de testprocedure sluit «Plannen» af (voorstel 2) | geslaagd |
| 03-migraties | status «Data opgevraagd» wordt «Plannen afgerond» (7.4) en blijft daarna gelijk | geslaagd |
| 03-migraties | casusbijlagen worden één keer toegevoegd en nooit dubbel | geslaagd |
| 03-migraties | audit trail: hashketen klopt na gewone wijzigingen | geslaagd |
| 04-exports | rapport naar Word bevat alle controls van de audit | geslaagd |
| 04-exports | normenmapping naar Excel is een geldig .xlsx-bestand | geslaagd |
| 04-exports | handleiding naar Word bevat alle hoofdstukken | geslaagd |

## Niet automatisch getest

- Het Windows-programmadeel (opslag in %APPDATA%, back-ups, updates, sluiten met niet-opgeslagen werk). Dat is per versie met de hand getest; zie het werklog.
- Hoe Word het geëxporteerde document precies weergeeft.
