# Umzug auf dybomusic.de

Domain und E-Mail liegen heute bei IONOS, dort läuft auch die alte WordPress-Seite.

## Anbieter
Vorbereitet ist **Netlify** (Einrichtung in TESTADRESSE.md). Georg braucht ein kostenloses GitHub-Konto, weil seine Änderungen dort gespeichert werden.

Bei einem anderen Anbieter die Kopfzeilen aus `netlify.toml` übernehmen. Wichtig sind die für `/*` und `/bilder/*`, sie schützen die Anmeldung auf der Bearbeitungsseite.

Ausweg, falls das Gratis-Guthaben nicht reicht: GitHub Pages liefert die Website aus, Netlify dient nur noch der Anmeldung. Der Ablauf dafür liegt in `.github/workflows/website.yml`. Nur mit eigener Domain, denn unter github.io teilen sich alle Seiten eines Kontos den Browser-Speicher, in dem die Anmeldung liegt. Eigene Kopfzeilen gibt es dort nicht. GitHub Pages ist nicht für Webshops gedacht, das ist beim CD-Verkauf vorher zu klären.

**Tarif:** Vor dem Umzug entscheiden, ob der Gratis-Tarif reicht (Grenzen in TESTADRESSE.md). Er zeigt Netlifys Schild. Mit einem Bezahltarif ohne Schild auch die Ausnahme `'unsafe-inline'` in `vorlagen/rahmen.mjs` und `bauen.mjs` streichen, das schützt die Anmeldung besser. Netlify warnt per E-Mail, bevor das Guthaben leer ist. Jemand muss diese E-Mails lesen.

**Wem das Konto gehört:** Netlify und das Verzeichnis auf GitHub laufen über Nojo. Vor dem Umzug entscheiden, ob beides auf Georg übergeht oder ob Nojo es für ihn betreibt, dann mit einer kurzen Vereinbarung.

## Das Verzeichnis privat machen (Empfehlung)
Solange es öffentlich ist, kann jeder Fotos, Cover und Aufnahmen in voller Größe herunterladen. Privat geht im Gratis-Tarif von GitHub, dann aber ohne GitHub Pages. Reihenfolge:
1. In Georgs Profilen die Adresse der alten Linkseite ersetzen (Schritt 7 unten), denn der Prototyp ist danach nicht mehr erreichbar.
2. In `statisch/bearbeiten/config.yml` die Zeile `auth_scope` auf `repo` ändern, sonst kann sich niemand mehr anmelden. **Achtung:** Damit darf die Bearbeitungsseite auf alle privaten Verzeichnisse des Kontos zugreifen, das sich anmeldet. Also nur mit Konten anmelden, in denen sonst nichts Privates liegt.
3. Verzeichnis umstellen. Danach prüfen, ob Netlify weiter baut, und einmal anmelden, speichern und veröffentlichen.

## Reihenfolge
1. Offene Punkte aus STAND.md klären, rechtlich prüfen lassen. Die CD-Bestellung öffnet sich, sobald die Pflichtangaben eingetragen sind.
2. Testadresse nach TESTADRESSE.md einrichten. Georg legt dort selbst einen Termin an und ändert eine CD.
3. Die alte WordPress-Seite vollständig sichern.
4. `SEITEN_ADRESSE=https://dybomusic.de` setzen. Erst damit dürfen Suchmaschinen die Seite aufnehmen.
5. In Netlify dybomusic.de und www.dybomusic.de eintragen. Dann bei IONOS nur die Einträge für die Website ändern: A auf `75.2.60.5` (oder den Wert, den Netlify anzeigt), AAAA löschen, www als CNAME auf die netlify.app-Adresse. **MX- und SPF-Einträge nicht anfassen**, sonst kommt keine E-Mail mehr an.
6. Prüfen: https, www, Handy, E-Mail-Empfang, alte Adressen wie /events/ und /cd-shop/. Für diese gibt es schon Weiterleitungen. In `docs/ANLEITUNG-GEORG.md` die Adresse ändern.
7. Der Zweig `main` zeigt bis dahin noch den Prototyp samt der Linkseite https://nojomcdybo.github.io/Georg-Dybowski/links/. Steht dieser Link in Georgs Profilen, dort zuerst auf https://dybomusic.de/links/ ändern, erst danach `neue-website` in `main` übernehmen.
8. WordPress frühestens nach vier Wochen kündigen, und nur, wenn Domain und E-Mail nicht am selben Vertrag hängen.

**Zurück:** die alten A- und AAAA-Einträge wieder eintragen (Stand 24.12.2026: 217.160.0.43 und 2001:8d8:100f:f000::2de).
