# 🎆 Sylvester-Feuerwerk-Batterie

Ein digitales Silvester-Spiel: Zwölf Lunten einer Feuerwerksbatterie werden
nacheinander gezündet. Jede richtige Antwort lässt den Funken zur nächsten
Lunte springen, jede falsche ist ein Blindgänger. Ganz oben wartet Stufe 12.

## Starten

Im **Repository-Hauptordner** (dort, wo `package.json` liegt):

```bash
npx json-server project-sylvester-feuerwerk/backend/db.json -s project-sylvester-feuerwerk
```

Danach <http://localhost:3000> im Browser öffnen. json-server liefert in
einem Prozess sowohl die Stufendaten (`/stages`) als auch die statische App
aus. Läuft der Server nicht, zeigt die App einen Hinweis mit diesem Befehl.

Optional anderer Port:

```bash
npx json-server project-sylvester-feuerwerk/backend/db.json -s project-sylvester-feuerwerk --port 3012
```

Dann <http://localhost:3012> öffnen.

## Bedienung

- Nur die jeweils nächste Lunte ist zündbar; verriegelte Lunten sind nicht
  anklickbar und erklären ihren Zustand per Hinweis.
- Profile: Im Kopfbereich das Profil wählen, über „Neues Profil“ eines anlegen
  (maximal 6) oder das aktive Profil mit Bestätigung löschen. Jedes Profil hat
  eigenen Fortschritt; „Neu starten“ wirkt nur auf das aktive Profil.
- Klick auf eine zündbare Lunte öffnet die Aufgabe. Eine richtige Antwort
  zündet sie, eine falsche lässt sie bereit — erneuter Versuch ist möglich.
- Während die Lunte brennt, zeigt die nächste Lunte „einen Moment“ und ist
  noch nicht wählbar; erst nach der Animation wird sie „zünden“.
- Aufgabentypen: Multiple Choice, Texteingabe (Stufen 5 und 10) und das
  Raketen-Mini-Game (Stufe 7, inklusive Schalter „Ohne Zeitdruck spielen“).
- Nach der letzten Lunte startet das Mitternachts-Finale; „Finale ansehen“
  holt es später erneut auf den Bildschirm.
- Der Fortschritt bleibt nach dem Neuladen erhalten. „Neu starten“ setzt ihn
  nach einer Bestätigung zurück.
- Tastatur: Lunten, Antworten und Raketen sind per Tab und Enter/Space
  bedienbar; im Mini-Game zünden zusätzlich die Zifferntasten 1–8.
- Bei aktivierter Systemeinstellung „Bewegung reduzieren“ sind Animationen
  bewusst deaktiviert (Barrierefreiheit).

## Entwickler-Parameter

| Parameter          | Wirkung                                                     |
| ------------------ | ----------------------------------------------------------- |
| `?countdown=1`     | Aktiviert die Datums-Logik (Standard: aus).                 |
| `?countdown=0`     | Erzwingt den sequenziellen Workshop-Modus.                  |
| `?date=2026-12-31` | Simuliert ein Datum für die Datums-Logik (nur mit `?countdown=1`). |

Beispiel: <http://localhost:3000/?countdown=1&date=2026-12-12> zeigt die
„Zu früh dran“-Sperre, `?countdown=1&date=2026-12-31` die spielbare Batterie.

## Projektstruktur

```
project-sylvester-feuerwerk/
├── backend/db.json      # Stufendaten (json-server)
├── js/
│   ├── config.js        # Konstanten, Countdown-Toggle, URL-Overrides
│   ├── data.js          # Stufen laden und validieren
│   ├── profiles.js      # Profile, Speicherkapselung, Migration
│   ├── state.js         # Fortschritt, Freischaltung, Datums-Sperre
│   ├── ui.js            # Batterie rendern, Zustände, Toasts
│   ├── game.js          # Dialog, Antwortprüfung, Belohnung
│   └── app.js           # Init und Event-Verdrahtung
├── index.html
└── styles.css
```

## Gespeicherte Daten (nur lokal im Browser)

- `sylvester-profiles-v1` — Profilliste und aktives Profil
- `sylvester-progress-v1:<profil-id>` — Fortschritt je Profil
- Der frühere Key `sylvester-progress-v1` wird beim ersten Start automatisch
  in das Profil „Spieler 1“ übernommen und danach entfernt.
- Ist `localStorage` blockiert, läuft das Spiel nur für die aktuelle Sitzung
  weiter und weist einmalig darauf hin.

## Abnahme-Checkliste

- [ ] Beim ersten Laden ist nur Lunte 1 zündbar, Stufen 2–12 sind verriegelt.
- [ ] Verriegelte Lunten öffnen keinen Dialog, sondern nennen den Grund.
- [ ] Klick auf Lunte 1 öffnet die Frage mit vier Antwortoptionen.
- [ ] Falsche Antwort: freundlicher Hinweis, Lunte bleibt bereit, erneuter
      Versuch möglich.
- [ ] Richtige Antwort: Lunte wird gezündet, Belohnung erscheint, nächste
      Lunte zeigt kurz „einen Moment“ und wird erst nach der Zündanimation
      zündbar.
- [ ] Die Batterie lässt sich lückenlos von Lunte 1 bis 12 durchspielen.
- [ ] Nach einem Reload bleibt der Fortschritt erhalten.
- [ ] „Neu starten“ fragt nach Bestätigung und setzt den Fortschritt zurück.
- [ ] `?countdown=1&date=2026-12-12`: Batterie gesperrt und Hinweis sichtbar.
- [ ] `?countdown=1&date=2026-12-31`: Batterie spielbar, keine Sperre.
- [ ] Bedienung ausschließlich per Tastatur funktioniert (sichtbarer Fokus).
- [ ] Bei `prefers-reduced-motion` laufen keine Dauer-Animationen.
- [ ] Stufe 5 und 10 sind Texteingaben; „bleigiessen“ wird als „Bleigießen“
      akzeptiert, eine falsche Eingabe erzeugt einen Blindgänger.
- [ ] Stufe 7 zeigt fünf Raketen; Fehlklick setzt die Reihe zurück, ein
      vollständiger Durchlauf 1→5 zündet die Lunte.
- [ ] „Ohne Zeitdruck spielen“ blendet den Zeitbalken aus und hebt das Limit
      auf; ohne Häkchen läuft die 15-Sekunden-Anzeige.
- [ ] Nach Lunte 12 startet das Mitternachts-Finale automatisch
      (Countdown, Feuerwerk, „Frohes neues Jahr!“).
- [ ] Der Finale-Schriftzug wächst während des Feuerwerks aus dem Hintergrund
      und ist zum Ende der Raketen-Animation voll lesbar.
- [ ] „Überspringen“ zeigt den Gruß sofort; „Neue Runde“ setzt den
      Fortschritt zurück; „Feuerwerk schließen“ behält ihn.
- [ ] „Finale ansehen“ erscheint, sobald alle zwölf Lunten gezündet sind.
- [ ] Bei `prefers-reduced-motion` erscheint das Finale ohne Daueranimation.
- [ ] Beim ersten Start existiert das Profil „Spieler 1“; bestehender
      Fortschritt wurde übernommen.
- [ ] Ein neues Profil wird sofort aktiv und startet ohne gezündete Lunten.
- [ ] Leere Namen und doppelte Namen (auch andere Groß-/Kleinschreibung)
      werden mit einer Meldung abgelehnt.
- [ ] Profilwechsel zeigt sofort den getrennten Fortschritt; nach Reload bleibt
      das gewählte Profil aktiv.
- [ ] „Neu starten“ setzt nur das aktive Profil zurück, andere bleiben erhalten.
- [ ] Profil löschen fragt nach und entfernt dessen Fortschritt; das letzte
      Profil kann nicht gelöscht werden.
- [ ] Bei sechs Profilen ist „Neues Profil“ deaktiviert und der Hinweis sichtbar.
