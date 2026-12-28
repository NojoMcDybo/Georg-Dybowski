# Stand

**Zuletzt:** 28.12.2026 · **Nächster Checkpoint:** Nojo sieht sich die neue Website an, dann Übergabe an Georg

## Jetzt
Die Website ist fertig gebaut und seit dem 27.12. ruhiger gestaltet, nach dem Vorbild von Georgs CD-Hüllen (DESIGN.md). Navigation, Saiten und Plattenspieler sind geblieben. Sie liegt im Zweig `neue-website`.
- **Online steht noch die allererste Fassung vom 24.12.**, mit einfachem Menü statt der drei Welten. Die neue folgt, sobald die Telefonnummer da ist.
- Testadresse: https://georg-dybowski.netlify.app, öffentlich, für Suchmaschinen gesperrt
- Vorschau: `node bauen.mjs --vorschau`, dann http://localhost:4180. Üben ohne Folgen: http://localhost:4180/ausprobieren/
- Der Prototyp liegt unverändert im Zweig `main` und auf https://nojomcdybo.github.io/Georg-Dybowski/
- **Veröffentlichen geht erst mit Telefonnummer.** Sie gehört ins Impressum. Fehlt sie, bricht Netlify den Bau ab, und die bisherige Fassung bleibt online.
- **CD-Bestellung ist noch gesperrt.** Sie öffnet sich von selbst, sobald in den Formularen Telefonnummer, Zahlungsart, Versandgebiet, Verpackung und bei jeder CD der Herausgeber stehen. Was fehlt, steht auf der Hilfeseite und beim Bauen im Protokoll.

## Aufbau
- `inhalte/*.json`: alle Texte, Termine, CDs und Links. Nur das ändert Georg.
- `vorlagen/`: baut daraus die Seiten. `quelle/css` und `quelle/js`: Aussehen und Verhalten, nach Nummern sortiert.
- `statisch/`: Bilder, Hörproben, Schriften, Bearbeitungsseite. Wird unverändert übernommen.
- `statisch/bearbeiten/config.yml`: die Formulare. Ein neues Feld immer hier, in `inhalte/` und in `vorlagen/` ergänzen.
- `vorlagen/hilfe.mjs`: Anleitung für Georg und der Helfer für CD-Anfragen. Er benutzt dieselbe Belehrung wie die Website.
- `bauen.mjs`: macht daraus `dist/`, einen normalen Website-Ordner für jeden Anbieter. Braucht nur Node, keine weiteren Pakete. Bilder und Aufnahmen gehen nur online, wenn sie auf einer Seite vorkommen.
- `statisch/bearbeiten/stand.js`: zeigt nach dem Veröffentlichen, wann die neue Fassung online ist.

Ein Push nach `neue-website` veröffentlicht sofort und kostet 15 Punkte. Ohne Veröffentlichung geht es mit `[skip ci]` in der Nachricht, oder mit `[skip netlify]`, wenn die Prüfung in echtem Safari laufen soll (`.github/workflows/safari.yml`, Nummer beim Durchlauf hochzählen).

## Mit Georg klären
- [ ] Telefonnummer fürs Impressum
- [ ] Angaben für die CD-Bestellung: Zahlungsart, wohin er verschickt, womit er verpackt, bei jeder CD wer sie herausgegeben hat
- [ ] Hörproben: schriftliches Ja der Mitmusiker und Komponisten, dazu Label und GEMA. Der Text zum Fragen steht auf der Hilfeseite. Jede CD hat ihren eigenen Schalter. **Empfehlung zum Start:** nur „Simple Doesn’t Mean Easy“ einschalten, dort spielt Georg allein. Ohne eine einzige Hörprobe fehlt auch der Plattenspieler.
- [ ] Gibt es im ELSTER-Postfach eine Wirtschafts-Identifikationsnummer? Dann unter „Kontakt und Links“ eintragen.
- [ ] Welche E-Mail-Adresse: Gmail (steht jetzt drin) oder info@dybomusic.de?
- [ ] Sind außer „Weihnachten“ alle CDs lieferbar? In welchem Jahr ist welche erschienen? Sie stehen jetzt ungefähr nach dem Alter, die neueste oben, und lassen sich im Formular verschieben.
- [ ] ChamberJazz: Die Seite beschreibt ein Trio, die Konzertankündigung für Mai 2027 ein Quartett.
- [ ] Zwei neue Texte gegenlesen: den Kurztext über ChamberJazz (ChamberJazz, Für Veranstalter) und die zwei Sätze zum Konzert im Mai 2027. Beide sagen nur, was schon auf der Website stand.
- [ ] Ein Foto vom Duo mit Gregorio Mangano. Bis dahin steht dort nur Text.
- [ ] Dürfen Veranstalter Pressefotos herunterladen? Bis dahin gibt es sie auf Anfrage.
- [ ] Konzerte seit 2022 nachtragen, ein ChamberJazz-Video auswählen, Dauer und Technik für Veranstalter
- [ ] Datum und Autor der drei Pressezitate
- [x] Fotorechte liegen vor (Nojo, 24.12.2026)

Die Prüfberichte liegen nur auf Nojos Rechner (`docs/PRUEFUNG.md`).

## Vor dem Umzug auf dybomusic.de
- [x] Widerrufsbelehrung und Formular nach amtlichem Muster
- [x] EU-Mitteilung zur Gewährleistung, sichtbar vor der Bestellung
- [x] Bestellablauf: Anfrage, Angebot mit allen Angaben, Vertrag erst mit der Zahlung
- [x] Bearbeiten, Speichern, Foto und Hörprobe hochladen getestet
- [x] Edge, Firefox und Safari auf dem Mac geprüft, dazu Drucken, doppelte Schriftgröße und der Windows-Kontrastmodus
- [x] iPhone-Simulator mit echtem Safari: alle Seiten, Wischen, Galerie und Bestellfenster, dort aber nur per Programm bedient
- [ ] Echtes iPhone in die Hand nehmen: Tippen, Wischen, Hörprobe, Stummschalter
- [ ] Dasselbe mit Georgs Konto auf seinem Gerät (TESTADRESSE.md Schritt 7 und 9)
- [ ] Georg schickt mit jedem Angebot die Belehrung und das PDF mit (Hilfeseite)

## Ideen für später
- Neue Musik einmal pro Woche von selbst übernehmen, ohne dass Georg veröffentlicht. Kostet Guthaben bei Netlify.
- Englische Fassung

## Entscheidungen
| Datum | Entscheidung | Warum | Zurück geht so |
|---|---|---|---|
| 28.12.2026 | Neue Musik und Garden Gates stehen als Liste, die Cover sind klein | 87 bunte Cover nebeneinander überdeckten alles andere | `vorlagen/social.mjs` |
| 28.12.2026 | Solange die Bestellung gesperrt ist, steht das einmal unter den CDs statt bei jeder | neunmal „Bald bestellbar“ störte beim Lesen | `kaufknopf` in vorlagen/recht.mjs |
| 28.12.2026 | Frühere Konzerte sind eingeklappt, sobald sie mehr als ein Jahr her sind | wer kommt, sucht das nächste Konzert | `vorlagen/kuenstler.mjs` |
| 28.12.2026 | ChamberJazz hat einen eigenen Kurztext für Veranstalter | vorher gab es nur den über Georg | `kurztext` in chamberjazz.json |
| 28.12.2026 | Die Randsaiten gibt es auch auf dem Handy | sie zeigen, dass es zur Seite weitergeht | `.rand` in quelle/css/20-rahmen.css |
| 27.12.2026 | Ruhige Gestaltung nach den CD-Hüllen statt Serifenschrift auf Creme, Lichtschein und Sinnsprüchen | Nojo fand die Fassung vom 24.12. kitschig, sie sah außerdem nach KI-Vorlage aus | Commit ab51cfb |
| 27.12.2026 | Saiten durch die Website, Seitenwechsel an der Randsaite und Plattenspieler bleiben, aber schlicht gezeichnet | Wunsch von Nojo | |
| 27.12.2026 | Tor bei Garden Gates, Akkord aus dem Datum, schwebende Cover, Countdown sind weg | reine Spielerei | Commit ab51cfb |
| 27.12.2026 | Hörproben lassen sich für jede CD einzeln einschalten, bei einer neuen CD sind sie zuerst aus | so bleibt der Plattenspieler, auch wenn noch nicht alle Ja gesagt haben | `hoerproben_an` in cds.json |
| 27.12.2026 | CDs stehen mit der neuesten zuerst, eine neue landet von selbst oben | so suchen Besucher | Reihenfolge im Formular |
| 24.12.2026 | dybomusic.de zeigt später die neue Seite | eine Adresse, eine Seite zu pflegen | alte Seite bleibt bis nach dem Wechsel bestehen |
| 24.12.2026 | Navigation des Prototyps bleibt: drei Welten nebeneinander | Wunsch von Nojo | |
| 24.12.2026 | Eine Gestaltung ausgearbeitet statt zwei oder drei Varianten | Nojo wollte die Seite komplett sehen | Stand davor: Commit 601817b |
| 24.12.2026 | CDs per E-Mail | kein Bezahlsystem | |
| 24.12.2026 | Bestellen geht erst, wenn alle Pflichtangaben eingetragen sind | Pflichtangaben gehören vor die Bestellung | `fehltZumBestellen` in vorlagen/recht.mjs |
| 24.12.2026 | Bearbeitungsseite liegt vollständig auf der eigenen Website | beim Öffnen gehen keine Daten an Fremde | `quelle/bearbeitung/` |
| 24.12.2026 | Hörproben liegen auf der Website, statt Spotify einzubetten | keine Daten an Fremde, kein Cookie-Hinweis | Schalter im Formular bei jeder CD, dazu einer für alle |
| 24.12.2026 | Georg bearbeitet alles selbst, Anbieter noch offen | Wunsch von Nojo | Inhalte liegen als einfache Dateien vor |
| 24.12.2026 | Testadresse bei Netlify, Speichern und Veröffentlichen getrennt | Gratis-Tarif reicht nur für höchstens 20 Veröffentlichungen im Monat | `skip_ci` in config.yml entfernen |
| 24.12.2026 | Erst alles fertig bauen, dann Georg einladen und als Ganzes übergeben | Wunsch von Nojo | |
