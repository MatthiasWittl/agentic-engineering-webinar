# 0002 - Lokale Profile und Speicherlayout

## Status

Akzeptiert

## Kontext

Epic 3 soll mehrere Personen auf einem Gerät spielen lassen, jede mit eigenem
Fortschritt. Die gewählte Option ist bewusst rein lokal (`localStorage`), ohne
Server-Persistenz und ohne echtes Login. Der bisherige Fortschritt liegt unter
einem einzigen Key `sylvester-progress-v1` und muss erhalten bleiben.

## Entscheidung

- Profilliste und aktive ID liegen unter `sylvester-profiles-v1` im Format
  `{ profiles: [{ id, name, createdAt }], activeId }`.
- Der Fortschritt je Profil liegt unter `sylvester-progress-v1:<profileId>`.
  Fehlt der Key, gilt das Profil als ohne Fortschritt.
- Beim ersten Start ohne Profilliste wird „Spieler 1“ angelegt. Ein vorhandener
  Alt-Fortschritt wird in den neuen Key dieses Profils kopiert; der alte Key
  wird erst danach entfernt.
- Alle Speicherzugriffe laufen über `appStorage` in `js/profiles.js`. Bei
  blockiertem `localStorage` schreibt die Kapselung in eine In-Memory-Map und
  meldet einmalig, dass nicht dauerhaft gespeichert werden kann.
- Maximal sechs Profile; das letzte Profil ist vor dem Löschen geschützt.

## Konsequenzen

- Positiv: Fortschritt ist pro Profil isoliert und unabhängig zurücksetzbar;
  die Migration ist unsichtbar für bestehende Spieler:innen.
- Positiv: Ohne Profilverwaltung bleibt der Einzelspieler-Fall automatisch
  durch „Spieler 1“ abgedeckt.
- Positiv: Kein Server, keine Konten, keine zusätzlichen Ressourcen.
- Negativ: Profile gelten nur in diesem Browser/Gerät; Löschen der Browserdaten
  entfernt alles. Das ist kein Sicherheits- oder Login-Feature.
- Negativ: Zwei Keys (Profilliste und Fortschritt) können theoretisch
  auseinanderlaufen; die Profilliste wird beim Laden validiert und repariert.
- Negativ: Der In-Memory-Fallback überlebt keinen Reload; das ist bewusst nur
  eine Sitzungsnotlösung.
