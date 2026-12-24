# Stand

**Zuletzt:** 24.12.2026 · **Nächster Checkpoint:** Ansehen und Anbieter wählen

## Jetzt
Die neue Website und die Bearbeitungsseite liegen im Zweig `neue-website`. Als Website ist noch nichts online.
Vorschau: `node bauen.mjs --vorschau`, dann http://localhost:4180. Üben ohne Folgen: http://localhost:4180/ausprobieren/

## Aufbau
- `inhalte/*.json`: alle Texte, Termine, CDs und Links. Nur das ändert Georg.
- `vorlagen.mjs`, `statisch/seite.css`, `statisch/seite.js`: Aussehen
- `statisch/bearbeiten/config.yml`: Formulare. Ein neues Feld immer hier und in `vorlagen.mjs` ergänzen.
- `bauen.mjs`: macht daraus `dist/`, einen normalen Website-Ordner für jeden Anbieter

## Wartet auf eine Entscheidung
- Testadresse bei Netlify einrichten, siehe TESTADRESSE.md ab Schritt 2. Der Zweig `neue-website` liegt auf GitHub.

## Mit Georg klären
- [ ] Welche E-Mail-Adresse: Gmail (steht jetzt drin) oder info@dybomusic.de?
- [ ] ChamberJazz: Die Seite beschreibt ein Trio, die Konzertankündigung für Mai 2027 ein Quartett.
- [ ] Dürfen die Fotos von Bettina Steinacker und sensorart auf die neue Seite? Wer hat die Bandporträts gemacht?
- [ ] Sind außer „Weihnachten“ alle CDs lieferbar?

## Vor der Veröffentlichung
- [ ] Rechtliche Prüfung. Auch bei Bestellung per E-Mail gelten für Privatkunden Widerrufsrecht und Informationspflichten; der Text dafür fehlt noch.
- [x] Datenschutz Abschnitt 2 und 3 passen sich an den Anbieter an (Netlify oder GitHub)
- [ ] Impressum: zweiter schneller Kontaktweg, etwa Telefon, prüfen
- [ ] Echte Anmeldung und Speichern über GitHub testen

## Entscheidungen
| Datum | Entscheidung | Warum | Zurück geht so |
|---|---|---|---|
| 24.12.2026 | dybomusic.de zeigt später die neue Seite | eine Adresse, eine Seite zu pflegen | alte Seite bleibt bis nach dem Wechsel bestehen |
| 24.12.2026 | Stil behalten, normales Menü | funktioniert auch am Handy | Prototyp liegt im Zweig main |
| 24.12.2026 | CDs per E-Mail bestellen | kein Bezahlsystem | |
| 24.12.2026 | Georg bearbeitet alles selbst, Anbieter noch offen | Wunsch von Nojo | Inhalte liegen als einfache Dateien vor |
| 24.12.2026 | Testadresse bei Netlify, Speichern und Veröffentlichen getrennt | Gratis-Tarif reicht nur für höchstens 20 Veröffentlichungen im Monat | `skip_ci` in config.yml entfernen |
