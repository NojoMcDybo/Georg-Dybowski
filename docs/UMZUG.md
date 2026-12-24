# Umzug auf dybomusic.de

Domain und E-Mail liegen heute bei IONOS, dort läuft auch die alte WordPress-Seite.

## Anbieter
Vorbereitet ist **Netlify** (Einrichtung in TESTADRESSE.md). Georg braucht ein kostenloses GitHub-Konto, weil seine Änderungen dort gespeichert werden.

Ausweg, falls das Gratis-Guthaben nicht reicht: GitHub Pages liefert die Website aus, Netlify dient nur noch der Anmeldung. Der Ablauf dafür liegt in `.github/workflows/website.yml`. GitHub Pages ist nicht für Webshops gedacht, das ist beim CD-Verkauf vorher zu klären.

## Reihenfolge
1. Offene Punkte aus STAND.md klären, rechtlich prüfen lassen.
2. Testadresse nach TESTADRESSE.md einrichten. Georg legt dort selbst einen Termin an und ändert eine CD.
3. Die alte WordPress-Seite vollständig sichern.
4. `SEITEN_ADRESSE=https://dybomusic.de` setzen. Erst damit dürfen Suchmaschinen die Seite aufnehmen.
5. In Netlify dybomusic.de und www.dybomusic.de eintragen. Dann bei IONOS nur die Einträge für die Website ändern: A auf `75.2.60.5` (oder den Wert, den Netlify anzeigt), AAAA löschen, www als CNAME auf die netlify.app-Adresse. **MX- und SPF-Einträge nicht anfassen**, sonst kommt keine E-Mail mehr an.
6. Prüfen: https, www, Handy, E-Mail-Empfang, alte Adressen wie /events/ und /cd-shop/. Für diese gibt es schon Weiterleitungen. In `docs/ANLEITUNG-GEORG.md` die Adresse ändern.
7. Der Zweig `main` zeigt bis dahin noch den Prototyp samt der Linkseite https://nojomcdybo.github.io/Georg-Dybowski/links/. Steht dieser Link in Georgs Profilen, dort zuerst auf https://dybomusic.de/links/ ändern, erst danach `neue-website` in `main` übernehmen.
8. WordPress frühestens nach vier Wochen kündigen, und nur, wenn Domain und E-Mail nicht am selben Vertrag hängen.

**Zurück:** die alten A- und AAAA-Einträge wieder eintragen (Stand 24.12.2026: 217.160.0.43 und 2001:8d8:100f:f000::2de).
