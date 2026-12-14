# Testrapport IT-Auditregistratie 7.8.5

- **Datum:** 2026-12-14
- **Versie:** 7.8.5 · app/index.html in deze repository, commit 57f69f4
- **Uitkomst:** ✅ alles geslaagd · 40 geslaagd · duur 135 s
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
| 05-iso-7-7 | richtlijn uit ISO/IEC 27002 voor alle 93 maatregelen | geslaagd |
| 05-iso-7-7 | nieuwe control: richtlijn verschijnt na Annex-keuze en «Concept invullen» vult alleen lege velden | geslaagd |
| 05-iso-7-7 | toetsingsniveau: alleen opzet en bestaan → werking niet verplicht, eindoordeel noemt de reikwijdte | geslaagd |
| 05-iso-7-7 | kernvragen: 1, 2 en 4 in de goedkeuringstoets, 3 handmatig | geslaagd |
| 05-iso-7-7 | overzetting 7.7.0: uitvoerder wordt een persoon, overdracht → vervolgstap, één keer | geslaagd |
| 05-iso-7-7 | steekproef: tabel 11 en integraal | geslaagd |
| 05-iso-7-7 | ISO-term naast het oordeel | geslaagd |
| 05-iso-7-7 | reviewpunten 7.7.2: past alleen ongewijzigde velden aan, één keer | geslaagd |
| 06-een-auditdossier | elke organisatie heeft hoogstens één audit; bovenaan geen keuzelijst maar het dossiernummer | geslaagd |
| 06-een-auditdossier | «Nieuw auditformulier» opent het bestaande formulier; een tweede audit wordt geweigerd | geslaagd |
| 06-een-auditdossier | nieuw risico of nieuwe bevinding hoort automatisch bij het ene dossier | geslaagd |
| 06-een-auditdossier | migratie: een tweede audit bij dezelfde organisatie wordt samengevoegd, met herstelpunt; tweede start verandert niets | geslaagd |
| 07-review-781 | overzicht: één bewijsdefinitie, brief «niet getekend», 4 delen weg, één actielijst | geslaagd |
| 07-review-781 | assessmentkaart: onderbouwde bevinding vraagt ook de oorzaak (of «onbekend») | geslaagd |
| 07-review-781 | migratie 7.8.1: risicoregister, splitsing RSK-004, CTL-019 op bijlage A1, herstelpunt, eenmalig | geslaagd |
| 07-review-781 | auditformulier: reviewer, lead niet onder co-auditors, advies geeft geen redelijke zekerheid; dossier: verwijderen geblokkeerd | geslaagd |
| 07-review-781 | governance en risico's: ISMS n.v.t., matrix inherent/rest, K×G | geslaagd |
| 08-auditdossier-een-scherm | menu: geen apart Auditformulier; het formulier is tabblad 1 van het Auditdossier | geslaagd |
| 08-auditdossier-een-scherm | tabblad Opdrachtbrief & plan: opdrachtbrief, auditplan en charter (n.v.t. bij externe auditor) met de juiste knoppen | geslaagd |
| 08-auditdossier-een-scherm | dossierstand bovenaan is klikbaar; afsluiten opent tabblad 3 met de checklist open | geslaagd |
| 08-auditdossier-een-scherm | gearchiveerd dossier en een organisatie zonder audit tonen alle drie tabbladen zonder fouten | geslaagd |
| 09-review-783 | migratie 7.8.3: dubbele tweede Annex weg, scope 3–5, toetsingskader, bewijsstatussen, herstelpunt, eenmalig | geslaagd |
| 09-review-783 | «Gebruikt in» telt alleen controls van de geopende organisatie | geslaagd |
| 09-review-783 | auditketen: oordeel als eigen stap, risico buiten scope en gesignaleerd risico | geslaagd |
| 09-review-783 | beginpagina: voortgang per organisatie, reviewerwaarschuwing, oefendossiers apart | geslaagd |
| 10-open-punten-784 | migratie 7.8.4: CTL-019 een test en een complete conceptbevinding, RSK-013 ongemoeid; tweede start verandert niets | geslaagd |
| 11-geen-oefendossiers-785 | geen oefen- of voorbeelddossiers; Forward intact; herstelpunt; komt niet terug na opnieuw laden | geslaagd |
| 11-geen-oefendossiers-785 | formulieren tonen geen keuzeveld voor de audit en geen auditnummer achter risico's | geslaagd |

## Niet automatisch getest

- Het Windows-programmadeel (opslag in %APPDATA%, back-ups, updates, sluiten met niet-opgeslagen werk). Dat is per versie met de hand getest; zie het werklog.
- Hoe Word het geëxporteerde document precies weergeeft.
