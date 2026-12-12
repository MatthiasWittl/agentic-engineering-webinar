# Spec 4 — Epic 3: Lokale Profile

## Meta

- **Nummer:** 4
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet (Runde 1)
- **Quelle:** [`spec3.md`](spec3.md) sowie Klärung über `/plan-custom-epic`

## Ausgangslage

### Ausgangslage der Teilnehmerin / des Teilnehmers

- **Stack:** HTML/CSS/JS mit json-server (Epics 1–2 sind umgesetzt und auf `main`).
- **Kenntnisstand:** noch am Anfang des Kurses; Grundlagen sind teilweise neu.
- **Zeitrahmen:** bis ca. 1 Stunde für Epic 3.
- **Ziel:** **lokale Profile** (mehrere Personen, getrennter Fortschritt) auf **einem Gerät/Browser**.
- **Gewählte Option:** **A — Profil-Umschalter mit `localStorage`**, keine Server-Persistenz,
  kein echtes Login, keine geräteübergreifende Synchronisierung.

### Projektstand

Die Batterie speichert bisher einen einzigen Fortschritt unter `sylvester-progress-v1`.
Epic 3 ergänzt Profile, ohne die bestehenden Epics zu verändern. Der bestehende Fortschritt
muss migriert werden.

## Design-Tree dieser Runde

### Q1 — Datenspeicherung

**Frage:** Ein großer JSON-Block oder getrennte Keys?

**Empfohlene Antwort:** Getrennte Keys: `sylvester-profiles-v1` mit `{ profiles, activeId }`
und Fortschritt je Profil unter `sylvester-progress-v1:<id>`.

**Antwort des Nutzers:** angenommen.

### Q2 — Bedienung & Profilanlage

**Frage:** Wie wählt man Profile aus und legt neue an?

**Empfohlene Antwort:** Beschriftetes Dropdown im Kopfbereich plus Button „Neues Profil“,
Anlage über einen Dialog im Stil des Frage-Dialogs (kein `prompt()`), maximal 6 Profile,
kein Umbenennen.

**Antwort des Nutzers:** angenommen.

### Q3 — Migration

**Frage:** Was passiert mit bestehendem Fortschritt?

**Empfohlene Antwort:** Automatisch Profil „Spieler 1“ anlegen, alten Fortschritt übernehmen,
alten Key erst nach erfolgreichem Schreiben entfernen.

**Antwort des Nutzers:** angenommen.

### Q4 — Profil löschen

**Frage:** Löschen erlauben, und was passiert mit dem letzten Profil?

**Empfohlene Antwort:** Löschen mit Bestätigung; das letzte Profil kann nicht gelöscht werden.
Beim Löschen des aktiven Profils wird auf das erste verbleibende gewechselt; der Fortschritts-Key
wird mitgelöscht.

**Antwort des Nutzers:** angenommen.

### Q5 — Namensregeln

**Frage:** Welche Namen sind erlaubt?

**Empfohlene Antwort:** 1–20 Zeichen, getrimmt, Duplikate ohne Beachtung der Groß-/Kleinschreibung
abgelehnt; verständliche Fehlermeldung im Dialog.

**Antwort des Nutzers:** angenommen.

### Q6 — Wechsel- und Reset-Semantik

**Frage:** Worauf wirken Wechsel, Reset und Finale?

**Empfohlene Antwort:** Wechsel rendert sofort den Fortschritt des Profils (kein Reload);
„Neu starten“ setzt nur das aktive Profil zurück; ein offenes Finale wird beim Wechsel geschlossen.

**Antwort des Nutzers:** angenommen.

## Beschlüsse

- **Speicherung:** Profilliste + aktive ID in `sylvester-profiles-v1`; Fortschritt je Profil
  unter `sylvester-progress-v1:<id>`.
- **UI:** Dropdown und „Neues Profil“ im Kopfbereich, Anlage per Dialog, max. 6 Profile,
  kein Umbenennen.
- **Migration:** „Spieler 1“ mit übernommenem Alt-Fortschritt; alter Key erst nach erfolgreichem
  Schreiben löschen.
- **Löschen:** mit Bestätigung; letztes Profil geschützt; Fallback auf erstes verbleibendes Profil;
  Fortschritt wird mitgelöscht.
- **Namen:** 1–20 Zeichen, getrimmt, case-insensitive eindeutig.
- **Semantik:** sofortiger Wechsel ohne Reload; Reset nur fürs aktive Profil; Finale wird beim
  Wechsel geschlossen.

## Frontier / Nächste Runde

Runde 2 klärt die verbleibenden Verhaltensdetails:

1. Wird ein neu angelegtes Profil sofort aktiv?
2. Personalisierung: Erscheint der Profilname nur im Kopfbereich oder auch im Finale?
3. Verhalten, wenn `localStorage` nicht beschreibbar ist (z. B. privater Modus).
4. Verhalten am Profil-Limit (6 erreicht).

→ Beantwortet in [`spec5.md`](spec5.md).

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| 1 | Projektwahl, Stack, Arbeitsverzeichnis | Abgeschlossen |
| 2 | Umfang, Daten, Toggle, Design, Finale, Mini-Game, Reset, Git | Abgeschlossen |
| 3 | Code-Struktur, Belohnung, Verifikation, Texteingabe | Abgeschlossen |
| 4 | Epic 3: lokale Profile (Runde 1) | Antworten eingearbeitet |
