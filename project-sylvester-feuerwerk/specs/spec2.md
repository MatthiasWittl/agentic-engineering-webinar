# Spec 2 — Spielumfang, Daten, Toggle, Design & Finale

## Meta

- **Nummer:** 2
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen (alle Antworten eingearbeitet)
- **Quelle:** [`spec1.md`](spec1.md)

## Ausgangslage

Projekt (Sylvester-Feuerwerk-Batterie), Stack (HTML/CSS/JS + json-server) und Arbeitsweise
(Workshop-Modus, Branch `feature/sylvester-feuerwerk`) stehen fest. Diese Runde legt den
Spielumfang und die zentralen mechanischen sowie gestalterischen Entscheidungen fest.

## Design-Tree dieser Runde

### Q4 — Stufenanzahl & Aufgaben-Mix

**Frage:** Wie viele Stufen, welche Inhalte, welcher Mix?

**Empfohlene Antwort:** 12 Stufen, echte deutsche Sylvester-Fragen (Agent verfasst, 4 Optionen);
Epic 1 alle `mc`, Epic 2 wandelt 2 in `text` und 1 in `speedclick`.

**Antwort des Nutzers:** angenommen.

### Q5 — Datenquelle & Startbefehl

**Frage:** Stufen über json-server oder statisch?

**Empfohlene Antwort:** `project-sylvester-feuerwerk/backend/db.json` (Resource `stages`),
json-server liefert API und statische App in einem Prozess
(`npx json-server project-sylvester-feuerwerk/backend/db.json -s project-sylvester-feuerwerk`);
bei nicht erreichbarem Backend freundliche Fehlermeldung mit Startbefehl.

**Antwort des Nutzers:** angenommen.

### Q6 — Countdown-Toggle

**Frage:** Wie wird `COUNTDOWN_ENABLED` umgeschaltet?

**Empfohlene Antwort:** `const COUNTDOWN_ENABLED = false;` in `js/config.js`, zusätzlich
URL-Override `?countdown=1` / `?countdown=0` zum Testen.

**Antwort des Nutzers:** angenommen.

### Q7 — Design-Richtung

**Frage:** Realistische Batterie oder stilisiert, und wie werden Zustände dargestellt?

**Empfohlene Antwort:** Stilisiertes „Nacht & Funken“-Design: dunkler Nachthimmel,
Stadt-Silhouette unten, 12 Lunten als geschwungener Pfad von unten nach oben, Stufe 12 als
größere goldene Startrampe. Zustände dreifach kodiert (Farbe + Icon + Label): verriegelt =
gedimmte graue Lunte + 🔒, bereit = bernsteinfarbener Puls-Glow + „Zünden“, gezündet =
brennende Lunte mit Funkenpartikeln + ✅. Nur CSS/Gradients/Emoji, Canvas nur fürs Finale,
mobile-first, Auto-Scroll zur aktuellen Stufe, `prefers-reduced-motion` respektiert.

**Antwort des Nutzers:** angenommen.

### Q8 — Finale

**Frage:** Wie opulent, welche Dauer, mit Sound?

**Empfohlene Antwort:** Canvas-Feuerwerk in 3 Phasen, ca. 12–15 s: Countdown 3–2–1 →
mehrere farbige Salven (Gold, Rot, Grün, Silber) mit Partikeln und Schweif →
„Frohes Neues Jahr!“-Overlay mit „Neue Runde“-Button. Kein Sound im Pflichtumfang
(optionaler Stretch mit Mute-Schalter). Ruhige Variante bei `prefers-reduced-motion`.

**Antwort des Nutzers:** angenommen.

### Q9 — `speedclick`-Mini-Game

**Frage:** Reihenfolge- oder Reaktionsvariante, Zeitlimit, barrierefreie Alternative?

**Empfohlene Antwort:** „Lunten-Reihe“ — 5 nummerierte Raketen an zufälligen Positionen,
aufsteigend (1→5) anklicken, 15 s mit sichtbarem Zünder-Balken. Fehlklick = Funke erlischt,
Reihe beginnt neu, Zeit läuft weiter; Ablauf = Blindgänger, Wiederholung. Tastaturbedienung
(Ziffern 1–5, Tab+Enter) und Schalter „Ohne Zeitdruck“.

**Antwort des Nutzers:** angenommen.

### Q10 — Epic 3 (Profile/Familien-Modus)

**Frage:** Jetzt mitplanen oder auslassen?

**Empfohlene Antwort:** Auslassen; Single-Player mit `localStorage`, Epics 1–2 im 2–3-h-Rahmen.
Epic 3 ggf. später separat per `/plan-custom-epic`.

**Antwort des Nutzers:** angenommen.

### Q11 — Reset-UX & Persistenz

**Frage:** Wie zurücksetzen, was speichern?

**Empfohlene Antwort:** Button „Neu starten“, nur sichtbar bei vorhandenem Fortschritt,
mit Bestätigungsdialog; löscht `sylvester-progress-v1` und rendert neu (kein Reload).
Gespeichert wird `{ solvedStages: number[], updatedAt }`, validiert gegen die Stufendaten.

**Antwort des Nutzers:** angenommen.

### Q12 — Git & Workshop-Modus

**Frage:** Arbeitsverzeichnis zurückholen? Autonomer Merge nach Epic-Review?

**Empfohlene Antwort:** beides ja.

**Antwort des Nutzers:** angenommen.

## Beschlüsse

- **Umfang:** 12 Stufen; echte deutsche Sylvester-Fragen; Epic 1 ausschließlich `mc`,
  Epic 2 ergänzt 2× `text` und 1× `speedclick`.
- **Daten:** `backend/db.json` mit Resource `stages`, ausgeliefert via json-server inkl.
  statischer App; dokumentierter Startbefehl; Fehlerzustand bei fehlendem Backend.
- **Toggle:** `COUNTDOWN_ENABLED = false` in `js/config.js`, URL-Override `?countdown=1|0`.
- **Design:** „Nacht & Funken“, Zustände Farbe + Icon + Label, CSS-only, mobile-first,
  Auto-Scroll, Reduced-Motion-Unterstützung.
- **Finale:** Canvas, 3 Phasen, 12–15 s, kein Sound, Overlay mit „Neue Runde“.
- **Mini-Game:** Reihenfolge-Variante, 15 s, Tastatur, „Ohne Zeitdruck“-Option.
- **Epic 3:** bewusst ausgelassen (keine Profile, keine Backend-Persistenz).
- **Reset/Persistenz:** Bestätigungs-Reset, Key `sylvester-progress-v1`,
  Format `{ solvedStages, updatedAt }`.
- **Git:** `git restore` der beiden Dateien, Branch `feature/sylvester-feuerwerk`,
  autonomer Merge nach Epic-Review.

## Frontier / Nächste Runde

Runde 3 klärt die verbleibenden Entscheidungen mit echtem Gestaltungsspielraum:

1. Code-Struktur für Einsteiger (mehrere klassische Skripte vs. eine Datei).
2. Darstellung der Stufen-Belohnung (inline Funken + Toast vs. Overlay).
3. Verifikation (manuelle Checkliste im Projekt-README vs. kein dokumentiertes Vorgehen).
4. Normalisierung von Texteingaben (ß/ss, Umlaute, Groß-/Kleinschreibung).

Danach ist die Frontier voraussichtlich leer. → Beantwortet in [`spec3.md`](spec3.md).

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| 1 | Projektwahl, Stack, Arbeitsverzeichnis | Abgeschlossen |
| 2 | Umfang, Daten, Toggle, Design, Finale, Mini-Game, Reset, Git | Abgeschlossen |
