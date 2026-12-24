# Stand

**Zuletzt:** 24.12.2026 · **Nächster Checkpoint:** Nojo sieht sich die neue Website an, dann Übergabe an Georg

## Jetzt
Die Website ist vollständig neu gestaltet: drei Räume, sechs Saiten (DESIGN.md). Sie liegt im Zweig `neue-website`.
- Testadresse: https://georg-dybowski.netlify.app, öffentlich, für Suchmaschinen gesperrt
- Vorschau: `node bauen.mjs --vorschau`, dann http://localhost:4180. Üben ohne Folgen: http://localhost:4180/ausprobieren/
- Der Prototyp liegt unverändert im Zweig `main` und auf https://nojomcdybo.github.io/Georg-Dybowski/

## Aufbau
- `inhalte/*.json`: alle Texte, Termine, CDs und Links. Nur das ändert Georg.
- `vorlagen/`: baut daraus die Seiten. `quelle/css` und `quelle/js`: Aussehen und Verhalten, nach Nummern sortiert.
- `statisch/`: Bilder, Hörproben, Schriften, Bearbeitungsseite. Wird unverändert übernommen.
- `statisch/bearbeiten/config.yml`: die Formulare. Ein neues Feld immer hier, in `inhalte/` und in `vorlagen/` ergänzen.
- `vorlagen/hilfe.mjs`: Anleitung für Georg und der Helfer für CD-Anfragen. Er benutzt dieselbe Belehrung wie die Website.
- `bauen.mjs`: macht daraus `dist/`, einen normalen Website-Ordner für jeden Anbieter. Braucht nur Node, keine weiteren Pakete.

Ein Push nach `neue-website` veröffentlicht sofort und kostet 15 Punkte. Ohne Veröffentlichung geht es mit `[skip ci]` in der Nachricht.

## Mit Georg klären
- [ ] **GEMA:** Ist er Mitglied, und wer hat die Stücke der Hörproben geschrieben? Mitglieder dürfen eigene Werke nach einer Anmeldung kostenlos auf der eigenen Website zeigen. Bis das klar ist, lassen sich alle Hörproben mit einem Schalter ausblenden: CDs und Hörproben › Preis und Hörproben.
- [ ] **Steuer:** Ist er Kleinunternehmer? Dann gehört der Hinweis auf § 19 UStG auf den Bestellzettel. Bis dahin steht dort „inklusive aller Steuern“.
- [ ] Telefonnummer für Impressum und Widerruf. Das amtliche Muster verlangt sie, wenn es eine gibt. Feld unter „Kontakt und Links“.
- [ ] Welche E-Mail-Adresse: Gmail (steht jetzt drin) oder info@dybomusic.de?
- [ ] Sind außer „Weihnachten“ alle CDs lieferbar?
- [ ] ChamberJazz: Die Seite beschreibt ein Trio, die Konzertankündigung für Mai 2027 ein Quartett.
- [ ] Dürfen Veranstalter Pressefotos herunterladen? Bis dahin gibt es sie auf Anfrage.
- [x] Fotorechte liegen vor (Nojo, 24.12.2026)

## Vor dem Umzug auf dybomusic.de
- [x] Widerrufsbelehrung und Formular nach amtlichem Muster
- [x] EU-Mitteilung zur Gewährleistung, sichtbar vor der Bestellung
- [x] Bestellablauf: Anfrage, Angebot mit allen Angaben, Vertrag erst mit der Zahlung
- [x] Bearbeiten, Speichern, Foto und Hörprobe hochladen getestet
- [ ] Dasselbe mit Georgs Konto auf seinem Gerät (TESTADRESSE.md Schritt 7 und 9)
- [ ] Georg schickt mit jedem Angebot die Belehrung und das PDF mit (Hilfeseite)

## Ideen für später
- Neue Musik einmal pro Woche von selbst übernehmen, ohne dass Georg veröffentlicht. Kostet Guthaben bei Netlify.
- Englische Fassung

## Entscheidungen
| Datum | Entscheidung | Warum | Zurück geht so |
|---|---|---|---|
| 24.12.2026 | dybomusic.de zeigt später die neue Seite | eine Adresse, eine Seite zu pflegen | alte Seite bleibt bis nach dem Wechsel bestehen |
| 24.12.2026 | Navigation des Prototyps bleibt: drei Welten nebeneinander | Wunsch von Nojo | |
| 24.12.2026 | Eine Gestaltung ausgearbeitet statt zwei oder drei Varianten | Nojo wollte die Seite komplett sehen | Stand davor: Commit 601817b |
| 24.12.2026 | CDs per E-Mail | kein Bezahlsystem | |
| 24.12.2026 | Hörproben liegen auf der Website, statt Spotify einzubetten | keine Daten an Fremde, kein Cookie-Hinweis | Schalter im Formular |
| 24.12.2026 | Georg bearbeitet alles selbst, Anbieter noch offen | Wunsch von Nojo | Inhalte liegen als einfache Dateien vor |
| 24.12.2026 | Testadresse bei Netlify, Speichern und Veröffentlichen getrennt | Gratis-Tarif reicht nur für höchstens 20 Veröffentlichungen im Monat | `skip_ci` in config.yml entfernen |
| 24.12.2026 | Erst alles fertig bauen, dann Georg einladen und als Ganzes übergeben | Wunsch von Nojo | |
