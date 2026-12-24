# Stand

**Zuletzt:** 24.12.2026 · **Nächster Checkpoint:** Website fertig, dann Übergabe an Georg

## Jetzt
Die neue Website und die Bearbeitungsseite liegen im Zweig `neue-website`. Testadresse: https://georg-dybowski.netlify.app (öffentlich, für Suchmaschinen gesperrt).
Vorschau: `node bauen.mjs --vorschau`, dann http://localhost:4180. Üben ohne Folgen: http://localhost:4180/ausprobieren/

## Aufbau
- `inhalte/*.json`: alle Texte, Termine, CDs und Links. Nur das ändert Georg.
- `vorlagen.mjs`, `statisch/seite.css`, `statisch/seite.js`: Aussehen
- `statisch/bearbeiten/config.yml`: Formulare. Ein neues Feld immer hier und in `vorlagen.mjs` ergänzen.
- `bauen.mjs`: macht daraus `dist/`, einen normalen Website-Ordner für jeden Anbieter

## Wartet auf eine Entscheidung
- Testadresse bei Netlify einrichten, siehe TESTADRESSE.md: Georg einladen (Schritt 7) und sein Gerät einrichten (Schritt 9).

## Mit Georg klären
- [ ] Welche E-Mail-Adresse: Gmail (steht jetzt drin) oder info@dybomusic.de?
- [ ] ChamberJazz: Die Seite beschreibt ein Trio, die Konzertankündigung für Mai 2027 ein Quartett.
- [x] Fotorechte liegen vor (Nojo, 24.12.2026)
- [ ] Telefonnummer für Impressum und Widerruf. Das amtliche Muster verlangt sie; Feld unter „Kontakt und Links“.
- [ ] Sind außer „Weihnachten“ alle CDs lieferbar?

## Vor der Veröffentlichung
- [x] Widerrufsbelehrung und Formular nach amtlichem Muster (widerruf.html)
- [ ] Rechtliche Prüfung. Dabei auch: Gewährleistung muss nach Art. 246a § 1 Abs. 1 Nr. 11 EGBGB mit der EU-einheitlichen Mitteilung (EU 2025/1960) gezeigt werden, bisher steht dort nur ein Satz.
- [ ] Georg schickt mit jeder Bestellbestätigung die Belehrung mit (Vorlage ANTWORT-CD-BESTELLUNG.md)
- [x] Datenschutz Abschnitt 2 und 3 passen sich an den Anbieter an (Netlify oder GitHub)
- [ ] Impressum: zweiter schneller Kontaktweg, etwa Telefon, prüfen
- [x] Anmeldung, Speichern und Veröffentlichen mit Nojos Konto getestet
- [ ] Dasselbe mit Georgs Konto, dazu ein Foto-Upload

## Entscheidungen
| Datum | Entscheidung | Warum | Zurück geht so |
|---|---|---|---|
| 24.12.2026 | dybomusic.de zeigt später die neue Seite | eine Adresse, eine Seite zu pflegen | alte Seite bleibt bis nach dem Wechsel bestehen |
| 24.12.2026 | Stil behalten, normales Menü | funktioniert auch am Handy | Prototyp liegt im Zweig main |
| 24.12.2026 | CDs per E-Mail bestellen | kein Bezahlsystem | |
| 24.12.2026 | Georg bearbeitet alles selbst, Anbieter noch offen | Wunsch von Nojo | Inhalte liegen als einfache Dateien vor |
| 24.12.2026 | Testadresse bei Netlify, Speichern und Veröffentlichen getrennt | Gratis-Tarif reicht nur für höchstens 20 Veröffentlichungen im Monat | `skip_ci` in config.yml entfernen |
| 24.12.2026 | Erst alles fertig bauen, dann Georg einladen und als Ganzes übergeben | Wunsch von Nojo | Einladung geht jederzeit, TESTADRESSE.md Schritt 7 und 9 |
