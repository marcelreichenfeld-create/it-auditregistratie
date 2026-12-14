# Testrapport IT-Auditregistratie 7.7.2

- **Datum:** 2026-12-14
- **Versie:** 7.7.2 (reviewpunten bij de eigen controls), getest vóór het uitbrengen · app/index.html in deze repository, commit 059412d
- **Uitkomst:** ✅ alles geslaagd · 20 geslaagd · duur 72 s
- **Omgeving:** Node v22.23.5, Chromium via Playwright, linux

## Wat wordt getest

| Bestand | Wat het aantoont |
|---|---|
| 05-iso-7-7 | Richtlijn ISO/IEC 27002, «Concept invullen» overschrijft niets, toetsingsniveau, kernvragen, ISO-term, overzettingen 7.7.0 en 7.7.2 (eigen wijzigingen blijven staan), tabel 11. |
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
| 05-iso-7-7 | richtlijn uit ISO/IEC 27002 voor alle 93 maatregelen | geslaagd |
| 05-iso-7-7 | nieuwe control: richtlijn verschijnt na Annex-keuze en «Concept invullen» vult alleen lege velden | geslaagd |
| 05-iso-7-7 | toetsingsniveau: alleen opzet en bestaan → werking niet verplicht, eindoordeel noemt de reikwijdte | geslaagd |
| 05-iso-7-7 | kernvragen: 1, 2 en 4 in de goedkeuringstoets, 3 handmatig | geslaagd |
| 05-iso-7-7 | overzetting 7.7.0: uitvoerder wordt een persoon, overdracht → vervolgstap, één keer | geslaagd |
| 05-iso-7-7 | steekproef: tabel 11 en integraal | geslaagd |
| 05-iso-7-7 | ISO-term naast het oordeel | geslaagd |
| 05-iso-7-7 | reviewpunten 7.7.2: past alleen ongewijzigde velden aan, één keer | geslaagd |

## Niet automatisch getest

- Het Windows-programmadeel (opslag in %APPDATA%, back-ups, updates, sluiten met niet-opgeslagen werk). Dat is per versie met de hand getest; zie het werklog.
- Hoe Word het geëxporteerde document precies weergeeft.
