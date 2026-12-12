# Spec 5 — Epic 3: Lokale Profile (Detailentscheidungen)

## Meta

- **Nummer:** 5
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen — Frontier leer
- **Quelle:** [`spec4.md`](spec4.md)

## Ausgangslage

Speichermodell, UI, Migration, Löschen, Namensregeln und Wechsel-Semantik der lokalen Profile
stehen fest (siehe `spec4.md`). Diese Runde klärt die verbleibenden Verhaltensdetails.

## Design-Tree dieser Runde

### Q7 — Neues Profil sofort aktiv

**Frage:** Wechselt die App nach dem Anlegen direkt zum neuen Profil?

**Empfohlene Antwort:** Ja — neues Profil wird aktiv, startet mit 0 Lunten, Dialog schließt,
Batterie wird neu gerendert.

**Antwort des Nutzers:** angenommen.

### Q8 — Personalisierung

**Frage:** Wo erscheint der Profilname?

**Empfohlene Antwort:** Im Kopfbereich und in der Reset-Bestätigung; das Finale bleibt generisch.

**Antwort des Nutzers:** angenommen.

### Q9 — `localStorage` nicht verfügbar

**Frage:** Wie verhält sich die App ohne dauerhaften Speicher?

**Empfohlene Antwort:** Weiterspielen im Arbeitsspeicher mit einmaligem Hinweis-Toast; kein Blocker.
Speicherzugriffe werden zentral gekapselt und abgesichert.

**Antwort des Nutzers:** angenommen.

### Q10 — Profil-Limit erreicht

**Frage:** Was passiert bei 6 Profilen?

**Empfohlene Antwort:** „Neues Profil“ wird deaktiviert, sichtbarer Hinweis „Maximal 6 Profile“,
per `aria-describedby` verknüpft.

**Antwort des Nutzers:** angenommen.

## Beschlüsse

- **Aktivierung:** Ein neues Profil wird sofort aktiv und startet ohne Fortschritt.
- **Personalisierung:** Profilname im Kopfbereich und in der Reset-Bestätigung; Finale bleibt
  generisch.
- **Ohne Persistenz:** Spiel läuft im Arbeitsspeicher weiter, einmaliger Hinweis-Toast; alle
  Speicherzugriffe laufen über eine abgesicherte Kapselung.
- **Limit:** Bei 6 Profilen wird die Anlage deaktiviert und der Grund sichtbar sowie für
  Screenreader zugänglich angezeigt.

## Frontier / Nächste Runde

**Leer.** Alle Zweige des Design-Baums sind besucht:

- Ausgangslage, Stack, Kenntnisstand, Zeit und Option A (`/plan-custom-epic`)
- Speicherung, UI, Migration, Löschen, Namen, Wechsel-Semantik (`spec4.md`)
- Aktivierung neuer Profile, Personalisierung, Speicher-Fallback, Limit (`spec5.md`)

Verbleibende Punkte sind Implementierungsdetails ohne Entscheidungscharakter (genaue
Dialogtexte, Fokus-Reihenfolge, Storage-Wrapper). Große Entscheidungen während der Umsetzung
werden gemäß `CLAUDE.md` als ADR dokumentiert.

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| 1 | Projektwahl, Stack, Arbeitsverzeichnis | Abgeschlossen |
| 2 | Umfang, Daten, Toggle, Design, Finale, Mini-Game, Reset, Git | Abgeschlossen |
| 3 | Code-Struktur, Belohnung, Verifikation, Texteingabe | Abgeschlossen |
| 4 | Epic 3: lokale Profile (Runde 1) | Abgeschlossen |
| 5 | Epic 3: Detailentscheidungen | Abgeschlossen, Frontier leer |
