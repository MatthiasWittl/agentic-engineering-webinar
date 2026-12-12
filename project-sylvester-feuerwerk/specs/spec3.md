# Spec 3 — Code-Struktur, Belohnung, Verifikation & Texteingabe

## Meta

- **Nummer:** 3
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen — Frontier leer
- **Quelle:** [`spec2.md`](spec2.md)

## Ausgangslage

Umfang, Datenquelle, Toggle, Design, Finale, Mini-Game, Reset und Git-Workflow stehen fest.
Diese Runde klärt die letzten Entscheidungen mit Gestaltungsspielraum: Code-Aufteilung,
Darstellung der Belohnung, Verifikationsvorgehen und Toleranz der Texteingabe.

## Design-Tree dieser Runde

### Q13 — Code-Struktur

**Frage:** Eine Datei, mehrere klassische Skripte oder ES-Module?

**Empfohlene Antwort:** Mehrere klassische Skripte, je eine Aufgabe:
`js/config.js` (Konstanten, Toggle), `js/data.js` (Stufen laden, Fehlerzustand),
`js/state.js` (Fortschritt, Freischalt-Logik), `js/ui.js` (Rendern, Zustände, Auto-Scroll),
`js/game.js` (Dialoge, Aufgabentypen, Belohnung), `js/finale.js` (Canvas-Feuerwerk),
`js/app.js` (Init); Einbindung per `<script src>` in dieser Reihenfolge, keine ES-Module.

**Antwort des Nutzers:** angenommen.

### Q14 — Belohnung pro Stufe

**Frage:** Overlay oder nicht blockierender Effekt?

**Empfohlene Antwort:** Inline-Funken an der Lunte (CSS) plus Toast mit `reward`-Text/Emoji,
Auto-Dismiss nach ca. 2,5 s; nächste Stufe wird sofort „bereit“, Ansicht scrollt dorthin.

**Antwort des Nutzers:** angenommen.

### Q15 — Verifikation

**Frage:** Automatisierte Tests oder manuelle Checkliste; wie die Datums-Logik prüfen?

**Empfohlene Antwort:** Projekt-README mit Startbefehl und manueller Abnahme-Checkliste
(gespiegelt aus den Akzeptanzkriterien des Plans), kein Test-Setup. Dev-Parameter
`?date=2026-12-31` (zusammen mit `?countdown=1`) macht das Datumsverhalten ohne
Systemuhr-Wechsel prüfbar.

**Antwort des Nutzers:** angenommen.

### Q16 — Texteingabe-Normalisierung

**Frage:** Wie tolerant soll der Vergleich sein?

**Empfohlene Antwort:** Trimmen, lowercase, Mehrfach-Leerzeichen zusammenfassen,
`ß` ↔ `ss` gleichsetzen, Satzzeichen am Rand ignorieren; optionales `answers: string[]`
für Synonyme, erstes Element ist die angezeigte Musterantwort.

**Antwort des Nutzers:** angenommen.

## Beschlüsse

- **Code:** sieben klassische Skripte (`config`, `data`, `state`, `ui`, `game`, `finale`, `app`),
  keine ES-Module, Einbindung per `<script src>`.
- **Belohnung:** CSS-Funken an der Lunte + Toast (ca. 2,5 s), kein blockierendes Overlay;
  nächste Stufe wird sofort bereit und angescrollt.
- **Verifikation:** manuelle Checkliste im Projekt-README, kein Test-Setup;
  Dev-Parameter `?date=YYYY-MM-DD` für die Datums-Logik.
- **Texteingabe:** normalisierter, toleranter Vergleich (`ß`/`ss`, Groß/Klein, Leerraum,
  Rand-Satzzeichen); optionales `answers`-Array für Synonyme.

## Frontier / Nächste Runde

**Leer.** Alle Zweige des Design-Baums sind besucht:

- Projekt, Stack, Arbeitsweise (`spec1.md`)
- Umfang, Daten, Toggle, Design, Finale, Mini-Game, Epic-3-Auslassung, Reset (`spec2.md`)
- Code-Struktur, Belohnung, Verifikation, Texteingabe (`spec3.md`)

Was jetzt noch offen ist, sind **Implementierungsdetails ohne Entscheidungscharakter**
(exakte Fragentexte, CSS-Feinwerte, Partikelparameter). Große, folgenreiche Entscheidungen
während der Umsetzung werden gemäß `CLAUDE.md` als ADR dokumentiert.

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| 1 | Projektwahl, Stack, Arbeitsverzeichnis | Abgeschlossen |
| 2 | Umfang, Daten, Toggle, Design, Finale, Mini-Game, Reset, Git | Abgeschlossen |
| 3 | Code-Struktur, Belohnung, Verifikation, Texteingabe | Abgeschlossen, Frontier leer |
