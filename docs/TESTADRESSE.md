# Testadresse bei Netlify einrichten

Für Nojo. Passwörter und Schlüssel gibst du selbst ein, sie gehören weder in den Chat noch ins Projekt.

## Was der Gratis-Tarif hergibt (Stand 24.12.2026)
- 300 Punkte im Monat. Eine Veröffentlichung kostet 15, ein Gigabyte Datenverkehr 20, 10.000 Abrufe kosten 2.
- Das sind **höchstens 20 Veröffentlichungen**, mit etwas Besucherverkehr eher 15 bis 18.
- Sind die Punkte leer, sind **alle Seiten des Netlify-Kontos bis zum nächsten Abrechnungsmonat offline**. Kosten entstehen nicht. Netlify warnt vorher per E-Mail.
- Deshalb sammelt „Speichern“ nur. Erst „Änderungen veröffentlichen“ verbraucht Punkte.
- Eigene Domain und https sind enthalten. Ein Verbot gewerblicher Nutzung stand nicht in Preisübersicht und Vertrag.

Quellen: netlify.com/pricing, docs.netlify.com (How credits work, Billing FAQ), Self-Serve Subscription Agreement vom 11.12.2026

## Einrichten
1. **Zweig hochladen:** erledigt am 24.12.2026. `neue-website` liegt öffentlich lesbar auf GitHub.
2. **Erledigt. Netlify-Konto** auf netlify.com mit GitHub anlegen, Tarif „Free“.
3. **Erledigt. Projekt anlegen:** vorhandenes Projekt aus GitHub importieren, `Georg-Dybowski` wählen. Als Zweig `neue-website` einstellen. Bauen und Ordner stehen schon in `netlify.toml`.
4. **Erledigt. Testadresse:** `https://georg-dybowski.netlify.app`. Neue Projekte sind zuerst privat. Unter Manage › Who can see it steht jetzt „Previews only“: Website öffentlich, Vorschauen privat.
   Netlify zeigt im Gratis-Tarif unten rechts ein Schild „Powered by Netlify“. Es setzt keine Cookies und lädt nichts von fremden Servern (geprüft 24.12.2026).
5. **Erledigt. Anmeldung bei GitHub eintragen:** https://github.com/settings/applications/new
   - Application name: `Website Georg Dybowski`
   - Homepage URL: die Testadresse
   - Authorization callback URL: `https://api.netlify.com/auth/done`
   - Danach Client ID kopieren und mit „Generate a new client secret“ den Schlüssel erzeugen.
6. **Erledigt. In Netlify hinterlegen** (meldet das Formular „can't be blank“, in jedes Feld einmal tippen und löschen)**:** Project configuration › Security › OAuth › „Install Provider“ › GitHub, dort Client ID und Schlüssel eintragen.
7. **Georg einladen,** sobald die neue Fassung online ist und Schritt 10 erledigt ist**:** GitHub › Georg-Dybowski › Settings › Collaborators › „Add people“. Er bekommt damit Schreibrechte für dieses Repo. Vorher schaltet er in seinem Konto zwei Dinge ein (ANLEITUNG-GEORG.md): die Zwei-Faktor-Anmeldung, denn wer in sein Konto kommt, kann die Website ändern, und „Keep my email addresses private“, sonst steht seine E-Mail-Adresse öffentlich an jeder Änderung.
8. **Erledigt. Veröffentlichen-Adresse anlegen:** Netlify, in den Einstellungen unter Build hooks. Name `Bearbeitungsseite`, Zweig `neue-website`. Die Adresse ist wie ein Schlüssel: Wer sie kennt, kann Veröffentlichungen auslösen und Punkte verbrauchen.
9. **Auf Georgs Computer** unter `/bearbeiten/` anmelden und die Adresse einmal eintragen: Kontomenü › Einstellungen › Entwickler › Deploy-Hook › Hook-URL. Das gilt je Browser und muss nach dem Abmelden erneut gemacht werden.
   **Sein Handy** übernimmt beides auf einmal: am Computer Kontomenü › „Mit Mobilgerät anmelden“, dann den QR-Code mit der Handykamera scannen. In dem Code steckt die Anmeldung, also nicht abfotografieren und niemandem zeigen.
10. **Nojos eigene Anmeldung wieder entfernen,** wenn die Tests fertig sind: auf der Bearbeitungsseite abmelden, dann https://github.com/settings/applications › „Website Georg Dybowski“ › Revoke. Die Anmeldung gilt für alle öffentlichen Repos des Kontos, nicht nur für dieses.

## Wenn ein Gerät verloren geht
1. GitHub › Settings › Developer settings › OAuth Apps › „Website Georg Dybowski“ › „Revoke all user tokens“. Danach ist niemand mehr angemeldet.
2. In Netlify unter Build hooks die Adresse löschen und eine neue anlegen.
3. Georg meldet das Gerät auch bei GitHub ab (https://github.com/settings/sessions) und ändert dort sein Passwort. Sonst kann sich der Finder einfach neu anmelden.
4. Auf Georgs übrigen Geräten neu anmelden und die neue Adresse eintragen (Schritt 9).

## Wenn eine Veröffentlichung scheitert
Die bisherige Website bleibt online, und es kostet keine Punkte. Georg sieht auf der Bearbeitungsseite „Das hat nicht geklappt“, auch beim nächsten Öffnen. Der Grund steht in Netlify unter Deploys im Protokoll, meist fehlt eine Angabe fürs Impressum. Eine E-Mail verschickt Netlify dafür im Gratis-Tarif nicht.

## Danach testen
- [x] Anmelden mit Nojos Konto (24.12.2026)
- [ ] Georg kann sich anmelden, am Computer und per QR-Code am Handy.
- [ ] In Nojos GitHub-Konto ist „Keep my email addresses private“ an (https://github.com/settings/emails).
- [ ] Prüfen, ob die Anmeldung nach einem Tag abgelaufen ist (GitHub-Einstellung „Expire user access tokens“).
- [x] Nach „Speichern“ entsteht in Netlify **keine** neue Veröffentlichung.
- [x] Nach „Änderungen veröffentlichen“ steht die Änderung online. Falls nicht: Pfeil neben „Speichern“ › „Speichern und veröffentlichen“.
- [ ] Vorschauen für fremde Änderungen sind in Netlify aus (Branches and deploy contexts › Deploy Previews). Gebraucht werden sie nicht.
- [ ] Wartet eine Veröffentlichung in Netlify auf Freigabe, liegt es an Georgs GitHub-Konto. Dann die Regel für „Untrusted deploys“ prüfen.
- [x] Ein großes Handyfoto wird beim Hochladen verkleinert (5,5 MB auf 76 KB, in der Übungsfassung).
- [ ] Das Schild „Powered by Netlify“ ist noch da. Es gehört zum Gratis-Tarif.
- [ ] Die Testadresse steht nicht in Google (sie ist dafür gesperrt).
