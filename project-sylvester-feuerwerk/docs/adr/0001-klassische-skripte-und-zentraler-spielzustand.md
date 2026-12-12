# 0001 - Klassische Skripte und zentraler Spielzustand

## Status

Akzeptiert

## Kontext

Der Stack ist reines HTML/CSS/JS ohne Build-Schritt. Zur Wahl standen eine
große `app.js`, ES-Module oder mehrere klassische Skripte. Die Zielgruppe sind
Programmier-Einsteiger; das Projekt soll ohne Tooling laufen und über mehrere
Epics erweiterbar bleiben.

## Entscheidung

- Sieben klassische Skripte mit je einer Aufgabe: `config`, `data`, `state`,
  `ui`, `game`, `finale` (ab Epic 2) und `app`. Einbindung per `<script src>`,
  keine ES-Module.
- Konfiguration in `APP_CONFIG`, veränderlicher Spielzustand in `gameState`.
- Die Oberfläche wird immer aus dem Zustand neu gerendert (`renderBattery`),
  nicht inkrementell gepatcht.
- Fortschritt liegt als JSON in `localStorage` unter `sylvester-progress-v1`
  im Format `{ solvedStages: number[], updatedAt: string }` und wird beim
  Laden gegen die Stufendaten validiert.

## Konsequenzen

- Positiv: kein Build, direkt im Browser nachvollziehbar, klare Dateigrenzen.
- Positiv: Spiellogik und Darstellung sind getrennt; Zustandslogik lässt sich
  ohne DOM testen.
- Negativ: globale Bindings ohne Kapselung; die Reihenfolge der Skripte in
  `index.html` muss stimmen.
- Negativ: keine Typprüfung; die Stufendaten werden deshalb beim Laden
  validiert und Fehler sichtbar gemeldet.
- Epic 2 kann `finale.js` und weitere Aufgabentypen ergänzen, ohne diese
  Struktur zu ändern.
