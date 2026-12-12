# Spec 1 — Projektwahl, Stack & Arbeitsverzeichnis

## Meta

- **Nummer:** 1
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen (Q1–Q3 beantwortet; Q3 in Runde 2 nachgetragen)
- **Quelle:** [`projektbeschreibung/sylvester-plan.md`](../../projektbeschreibung/sylvester-plan.md)
- **Projektordner:** `project-sylvester-feuerwerk/`

## Ausgangslage

Im Repository lagen drei rohe Pläne zur Auswahl: Adventskalender-Quiz, Sylvester-Feuerwerk-Batterie
und tres. Noch kein Projektordner vorhanden, `main` nicht sauber. Diese Runde klärt die Grundlagen,
auf denen alle weiteren Entscheidungen aufbauen: welches Projekt, welcher Stack, wie das
Arbeitsverzeichnis vorbereitet wird.

## Design-Tree dieser Runde

### Q1 — Projektwahl

**Frage:** Welcher der drei Pläne wird gehärtet? (Adventskalender, Sylvester-Batterie, tres)

**Empfohlene Antwort:** Adventskalender (passt zum Workshop-Datum 12.12., klarste offene Fragen).

**Antwort des Nutzers:** **Sylvester-Feuerwerk-Batterie.**

### Q2 — Stack & Kenntnisstand

**Frage:** Welcher Stack, passend zum eigenen Kenntnisstand?

**Empfohlene Antwort:** HTML/CSS/JS mit `json-server` (im Repo vorbereitet, einsteigerfreundlich).

**Antwort des Nutzers:** **HTML/CSS/JS mit JSON Server.**

### Q3 — Arbeitsverzeichnis aufräumen

**Frage:** `main` ist nicht sauber: `.claude/settings.local.example.json` gelöscht,
`package-lock.json` rein whitespace-umformatiert. Wie vorgehen?

**Empfohlene Antwort:** Beides per `git restore` zurückholen, dann Feature-Branch anlegen.

**Antwort des Nutzers:** **Ja** — beide Dateien per `git restore` zurückholen, Branch
`feature/sylvester-feuerwerk` anlegen; Workshop-Modus ist aktiv (autonomer Merge nach dem Review
jedes Epics, keine Force-Pushes, keine Löschungen).

## Beschlüsse

- **Projekt:** Sylvester-Feuerwerk-Batterie (`projektbeschreibung/sylvester-plan.md`).
- **Stack:** reines HTML/CSS/JS (kein Build, keine ES-Module nötig gemäß Plan), Daten über
  `json-server`; sichtbare Texte Deutsch, Code/Bezeichner Englisch.
- **Projektordner:** `project-sylvester-feuerwerk/` am Repo-Root; alles Weitere lebt dort.
- **Arbeitsverzeichnis:** Beide Änderungen werden per `git restore` zurückgeholt; Arbeit auf
  `feature/sylvester-feuerwerk`, nicht auf `main`.
- **Workshop-Modus:** Agent merged nach jedem reviewten Epic autonom nach `main`
  (gilt nicht für Force-Pushes oder Löschungen).

## Frontier / Nächste Runde

Die Frontier aus Runde 1 ist leer. Runde 2 (siehe [`spec2.md`](spec2.md)) klärt Stufenanzahl,
Datenquelle, Toggle, Design, Finale, Mini-Game, Epic-3-Umfang, Reset und Git-Workflow.

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| 1 | Projektwahl, Stack, Arbeitsverzeichnis | Abgeschlossen |
