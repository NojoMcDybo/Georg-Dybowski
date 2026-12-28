// Hilfeseite für Georg unter /bearbeiten/hilfe/: So ändert er die Website, und so beantwortet er eine CD-Anfrage.
// Adresse, Preis und Belehrung kommen aus denselben Quellen wie auf der Website und veralten deshalb nie.
import { h, pfad, liste, bild } from "./hilfen.mjs";
import { widerruf, fehltZumBestellen, label, ohneHerausgeber } from "./recht.mjs";

const formular = (n) => `${pfad("bearbeiten/")}#/collections/_singletons/entries/${n}`;
const BEREICHE = [
  ["termine", "Konzerttermine", "Kommende Konzerte. Vergangene wandern von selbst zu den früheren."],
  ["cds", "CDs und Hörproben", "Cover, Texte, Preis, Hörproben und der Hinweis „Ausverkauft“."],
  ["kuenstler", "Startseite und Über mich", "Titelfoto, der Text über dich, die Duos und das Quartett."],
  ["chamberjazz", "ChamberJazz", "Text, Musiker, besondere Konzerte, Pressestimmen und Fotos."],
  ["musik", "Social, Videos und Neues", "YouTube-Videos, neue Musik und Garden Gates."],
  ["kontakt", "Kontakt und Links", "Adresse, E-Mail, Telefon, Profile und der Text für Veranstalter."],
  ["fruehere-konzerte", "Frühere Konzerte", "Das Archiv. Hier musst du nur selten etwas ändern."],
];
const FAELLE = [
  ["Ein neues Konzert", "termine", "Klicke auf „Termin hinzufügen“. Titel, Datum und Ort genügen. Der nächste Termin steht von selbst ganz oben auf der Startseite. Steht ChamberJazz im Titel oder in der Beschreibung, erscheint das Konzert auch auf der Seite von ChamberJazz."],
  ["Ein Konzert fällt aus oder wird verschoben", "termine", "Klappe den Termin auf und ändere das Datum. Fällt er ganz aus, entfernst du ihn mit dem × rechts oben am Eintrag."],
  ["Eine CD ist ausverkauft", "cds", "Klappe die CD auf und schalte „Noch lieferbar“ aus. Statt des Bestellknopfs steht dort dann „Ausverkauft“."],
  ["Eine neue CD", "cds", "Klicke auf „CD hinzufügen“, sie steht dann ganz oben. Lade das Cover hoch, am besten quadratisch. Hörproben sind MP3-Dateien mit höchstens 90 Sekunden, zwei Stücke sind ideal. Spielen andere mit, frag sie vorher. Einen Text dafür findest du weiter unten. Erst wenn alle Ja gesagt haben, schaltest du bei der CD „Hörproben auf der Website“ ein. Lässt du eine CD neu pressen, gehören dein Name, deine Anschrift, deine E-Mail-Adresse und eine Kennnummer auf die CD oder die Hülle."],
  ["Hörproben ausschalten", "cds", "Bei jeder CD gibt es dafür einen Schalter, und unter „Preis, Bestellung, Hörproben“ einen für alle auf einmal. Die Dateien bleiben gespeichert, du kannst sie jederzeit wieder einschalten."],
  ["Ein neues Foto", "kuenstler", "Klicke auf das Bild und lade ein neues hoch. Handyfotos werden von selbst verkleinert. Trage dazu ein, wer fotografiert hat, und nimm nur Fotos, die du verwenden darfst. Frag auch die Leute, die darauf zu erkennen sind."],
  ["Ein anderes Titelbild", "kuenstler", "Unter „Titelbild“ kannst du ein eigenes Titelfoto hochladen. Bleibt das Feld leer, zeigt die Startseite das Foto mit der schwarzen Gitarre. Das geht genauso bei ChamberJazz und Social."],
  ["Ein neues Video", "musik", "Unter „Videos“ den Kanal aufklappen, „Video hinzufügen“ und den Link von YouTube einfügen. Bild und Titel holt sich die Website selbst."],
  ["Neue Musik", "musik", "Was bei Apple Music neu erscheint, kommt beim nächsten Veröffentlichen von selbst dazu. Fehlt etwas oder soll etwas nicht erscheinen, regelst du das unter „Veröffentlichungen“."],
  ["Vom Handy aus", "", "Öffne am Computer das Menü oben rechts und wähle „Mit Mobilgerät anmelden“. Scanne den Code mit der Kamera deines Handys, dann ist es angemeldet und fertig eingerichtet. Zeig den Code niemandem: Wer ihn scannt, kann deine Website ändern."],
];

// Aus dem HTML der Widerrufsseite wird reiner Text für die E-Mail
const nurText = (html) => html.replace(/<br>/g, "\n").replace(/<li>/g, "- ").replace(/<\/(p|h2|h3|li)>\n?/g, "\n\n").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();

const ring = (nr, l, o, b, h) => `<span class="ring" style="left:${l}%;top:${o}%;width:${b}%;height:${h}%"><b>${nr}</b></span>`;
const aufnahme = (datei, alt, b, h, ringe) => `<figure class="aufnahme"><img src="${pfad(`bearbeiten/hilfe/${datei}`)}" alt="${alt}" width="${b}" height="${h}" loading="lazy" decoding="async">${ringe}</figure>`;

export function hilfe({ kontakt: k, cds }) {
  const hoerbar = liste(cds.cds).filter((c) => liste(c.hoerproben).length), stumme = liste(cds.cds).filter((c) => !hoerbar.includes(c));
  const lieferbar = liste(cds.cds).filter((c) => c.lieferbar), fehlt = fehltZumBestellen(k, cds), preis = parseFloat((/\d+(?:[.,]\d+)?/.exec(cds.preis) || ["0"])[0].replace(",", "."));
  const belehrung = nurText(/<section id="belehrung">([\s\S]*)<\/section>/.exec(widerruf(k, cds))[1]);
  const daten = { preis, versand: cds.versandhinweis, name: k.name, anschrift: [k.strasse, k.ort, k.telefon, k.email].filter(Boolean).join(", "), belehrung, cds: lieferbar.map((c) => ({ titel: c.titel, mit: c.mit, hersteller: label(c) || undefined, offen: ohneHerausgeber(c) || undefined })), fehlt };
  const offen = lieferbar.filter(ohneHerausgeber);
  return `<article class="hilfeseite">
<header><h1>So änderst du deine Website</h1>
<p class="unter">Termine, CDs, Fotos, Texte: Alles kannst du selbst ändern. Kaputt machen kannst du dabei nichts, jede ältere Fassung lässt sich zurückholen.</p>
<p class="knoepfe"><a class="knopf" href="${pfad("bearbeiten/")}">Bearbeitungsseite öffnen</a><a class="knopf leise" href="#bestellung">CD-Anfrage beantworten</a></p></header>

<section aria-labelledby="schritte"><h2 id="schritte">In fünf Schritten</h2>
<ol class="schritte">
<li><div><h3>Anmelden</h3><p>Öffne die Bearbeitungsseite und melde dich mit deinem GitHub-Konto an. Auf deinem eigenen Gerät bleibst du angemeldet. An fremden Computern meldest du dich besser nicht an.</p></div></li>
<li><div><h3>Bereich wählen</h3><p>Zum Beispiel „Konzerttermine“.</p></div>${aufnahme("uebersicht.webp", "Die Übersicht mit den sieben Bereichen", 1400, 756, ring(2, 25.6, 20.4, 73, 73.4))}</li>
<li><div><h3>Ändern</h3><p>Klappe einen Eintrag auf und ändere den Text. Mit „Termin hinzufügen“ kommt etwas Neues dazu. Felder mit Sternchen müssen ausgefüllt sein.</p><h3 class="vier">Speichern</h3><p>Oben rechts. Jetzt ist die Änderung gemerkt, auf der Website ist sie <b>noch nicht</b> zu sehen.</p><p class="offen">Gespeichertes liegt trotzdem sofort offen bei GitHub, auch wenn du es später löschst. Trag nichts ein, was geheim bleiben soll.</p></div>${aufnahme("termin.webp", "Ein aufgeklappter Termin mit den Feldern Titel, Datum und Uhrzeit, Ort und Adresse", 1400, 910, ring(3, 67, 24.2, 16.8, 5.9) + ring(4, 85, 0.9, 11.2, 6.8))}</li>
<li class="letzter"><div><h3>Änderungen veröffentlichen</h3><p>Erst wenn du mit allem fertig bist: Gehe zurück zur Übersicht und klicke oben auf „Änderungen veröffentlichen“. Nach etwa einer Minute steht unter dem Knopf „Jetzt ist alles online“.</p>
<p class="merke">Erst alles ändern, dann <b>einmal</b> veröffentlichen. Das geht etwa 15-mal im Monat.</p></div></li>
</ol></section>

<section aria-labelledby="bereiche"><h2 id="bereiche">Was du wo findest</h2>
<ul class="bereiche">${BEREICHE.map(([n, titel, text]) => `<li><a href="${formular(n)}"><b>${titel}</b><span>${text}</span></a></li>`).join("\n")}</ul></section>

<section aria-labelledby="faelle"><h2 id="faelle">Häufige Fälle</h2>
<div class="faelle">${FAELLE.map(([titel, n, text]) => `<details><summary>${titel}</summary><p>${text}</p>${n ? `<p><a href="${formular(n)}">Direkt zum Formular</a></p>` : ""}</details>`).join("\n")}</div></section>

<section aria-labelledby="bestellung"><h2 id="bestellung">Wenn jemand eine CD möchte</h2>
<p class="unter">Du bekommst eine E-Mail mit dem Titel und der Adresse. Fülle das hier aus, dann stehen unten die beiden Antworten fertig zum Kopieren. Nichts davon verlässt dein Gerät.</p>
${fehlt.length ? `<p class="noch"><b>Bestellen ist auf der Website noch ausgeschaltet.</b> Es fehlt: ${fehlt.join(", ")}. Die Telefonnummer trägst du unter <a href="${formular("kontakt")}">Kontakt und Links</a> ein, das andere unter <a href="${formular("cds")}">CDs und Hörproben</a>. Beim nächsten Veröffentlichen geht es dann von selbst los.</p>` : offen.length ? `<p class="noch"><b>Noch nicht bestellbar:</b> ${offen.map((c) => h(c.titel)).join(", ")}. Gib bei <a href="${formular("cds")}">diesen CDs</a> an, wer sie herausgegeben hat.</p>` : ""}
<details class="einmal"${cds.verpackung && !offen.length ? "" : " open"}><summary>Einmal erledigen, bevor die erste CD rausgeht</summary>
<p>Wer etwas verschickt, muss die Verpackung angemeldet haben. Am einfachsten nimmst du fertige, unbedruckte CD-Versandtaschen eines deutschen Lieferanten und lässt dir bestätigen, dass er sie schon bei einem Entsorgungssystem angemeldet hat. Packst du selbst mit Karton und Polster, meldest du dich vorher beim Register <a href="https://www.verpackungsregister.org/" target="_blank" rel="noopener noreferrer">LUCID</a> an, schließt einen Vertrag mit einem Entsorgungssystem und meldest beiden, wie viel du verschickst. Frag beim Register auch, wer die Folie um die CD-Hülle anmelden muss. Ist alles geklärt, schaltest du „Verpackung ist geklärt“ ein (CDs und Hörproben › Preis, Bestellung, Hörproben).</p>
<p>Gib bei jeder CD an, wer sie herausgegeben hat, du selbst oder ein Label. Bei einem Label gehören Name, Anschrift und E-Mail-Adresse dazu.</p></details>
<form class="helfer" id="helfer">
<fieldset><legend>Welche CD?</legend><ul class="auswahl">${lieferbar.map((c, i) => `<li><label for="cd-${i}">${bild(c.cover, { sizes: "48px" })}<span>${h(c.titel)}</span></label><input id="cd-${i}" type="number" inputmode="numeric" min="0" max="99" value="0" aria-label="Anzahl ${h(c.titel)}"></li>`).join("\n")}</ul></fieldset>
<div class="felder">
<label>Vorname<input name="vorname" autocomplete="off"></label>
<label>Wie soll bezahlt werden?<textarea name="zahlung" rows="3" autocomplete="off" placeholder="Zum Beispiel: Überweisung an Georg Dybowski, IBAN …"></textarea><small>Bleibt auf diesem Gerät gespeichert, damit du es nur einmal eintippst.</small></label>
<label>Wann kommt die CD an?<input name="lieferung" value="spätestens 7 Tage nach Zahlungseingang" autocomplete="off"></label>
</div>
</form>
<ol class="antworten">
<li><h3>Zuerst: die Antwort auf die Anfrage</h3><p>Kopiere den Text in deine Antwort-E-Mail und <b>hänge das PDF an</b>, ohne das PDF ist das Angebot nicht vollständig. Die Widerrufsbelehrung am Ende gehört dazu und bleibt unverändert. Mehrere CDs schickst du zusammen in einem Paket.</p>
<textarea id="antwort-1" rows="14" readonly aria-label="Antwort auf die Anfrage"></textarea>
<p class="knoepfe klein"><button type="button" class="knopf" data-kopiere="antwort-1"><span>Text kopieren</span></button><a class="knopf leise" href="${pfad("recht/gewaehrleistung.pdf")}" download="Gesetzliche-Gewaehrleistung.pdf">PDF für den Anhang</a></p><p class="luecke" id="luecke-1" role="status"></p></li>
<li><h3>Danach: wenn das Geld da ist</h3><p>Diese kurze Nachricht bestätigt den Kauf. Antworte damit auf dieselbe E-Mail, dann stehen alle Einzelheiten darunter. Schicke sie spätestens mit der CD.</p>
<textarea id="antwort-2" rows="12" readonly aria-label="Bestätigung nach der Zahlung"></textarea>
<p class="knoepfe klein"><button type="button" class="knopf" data-kopiere="antwort-2"><span>Text kopieren</span></button></p><p class="luecke" id="luecke-2" role="status"></p></li>
</ol>
<noscript><p>Für diesen Teil muss JavaScript eingeschaltet sein.</p></noscript>
<details class="einmal"><summary>Jemand widerruft den Kauf</summary>
<p>Das darf der Käufer ohne Grund, 14 Tage lang, nachdem die CD angekommen ist. Bestätige kurz, dass seine Nachricht da ist. Es zählt, wann er sie abgeschickt hat. Zahle den ganzen Betrag samt Versand zurück, spätestens 14 Tage, nachdem die Nachricht bei dir angekommen ist, und auf demselben Weg, auf dem bezahlt wurde. Du darfst damit warten, bis die CD zurück ist oder ein Beleg zeigt, dass sie unterwegs ist. Die Rücksendung bezahlt der Käufer. Nimm die CD auch zurück, wenn die Folie offen ist. Nur ein deutlich beschriftetes Siegel würde das Widerrufsrecht beenden.</p></details>
<details class="einmal"><summary>Alte Anfragen löschen</summary>
<p>In der Datenschutzerklärung steht, dass du aufräumst: Wird aus einer Anfrage nichts, lösche die E-Mail. Zu einem Verkauf hebst du die E-Mails sechs Jahre auf und Rechnungen acht Jahre.</p></details></section>

<section aria-labelledby="fragen"><h2 id="fragen">Mitmusiker um Erlaubnis fragen</h2>
<p class="unter">Für Hörproben brauchst du das Ja von allen, die auf der Aufnahme spielen oder mitkomponiert haben. Schick ihnen diesen Text und heb die Antworten auf. Ist einer der Komponisten bei der GEMA, auch du selbst, frag dort nach der Lizenz. Nennt jemand ein Label oder die GEMA, warte, bis auch dort alles geklärt ist. Danach schaltest du bei der CD „Hörproben auf der Website“ ein.</p>
<textarea id="frage-1" class="frage" rows="11" readonly aria-label="Frage an Mitmusiker">Hallo [Vorname],

auf meiner neuen Website möchte ich aus unserer CD „[Titel]“ Ausschnitte von höchstens 90 Sekunden zum Anhören zeigen. Dazu kommen das Cover, dein Name und Fotos von uns, auch solche, auf denen nur du zu sehen bist.

Bist du damit einverstanden? Eine kurze Antwort „Ja, einverstanden“ reicht mir.

Schreib mir bitte dazu, ob du eines der Stücke (mit)komponiert hast, ob du in der GEMA bist und ob du Rechte an ein Label abgegeben hast.

Viele Grüße
${h(k.name)}</textarea>
<p class="knoepfe klein"><button type="button" class="knopf" data-kopiere="frage-1"><span>Text kopieren</span></button></p>
<p>${hoerbar.length ? `Zurzeit zu hören: ${hoerbar.map((c) => h(c.titel)).join(", ")}.` : "Zurzeit ist keine CD zu hören."}${stumme.length ? ` Ausgeschaltet: ${stumme.map((c) => h(c.titel)).join(", ")}.` : ""}</p></section>

<section aria-labelledby="probleme"><h2 id="probleme">Wenn etwas nicht klappt</h2>
<dl class="probleme">
<div><dt>„Speichern“ bleibt grau</dt><dd>Dann hat sich nichts geändert. Kommt beim Speichern eine Meldung, fehlt meist ein Feld mit Sternchen.</dd></div>
<div><dt>Die Änderung ist nicht zu sehen</dt><dd>Hast du „Änderungen veröffentlichen“ angeklickt? Warte eine Minute und lade die Website neu. Steht dort nach sechs Minuten „Das hat nicht geklappt“, sag Nojo Bescheid.</dd></div>
<div><dt>Ein Foto wird nicht angenommen</dt><dd>Es gehen Handyfotos und Bilder als JPG oder PNG, aber keine PDF-Dateien.</dd></div>
<div><dt>Handy oder Computer verloren</dt><dd>Sag Nojo sofort Bescheid, er sperrt die Anmeldung. Ändere danach gleich dein Passwort bei GitHub.</dd></div>
<div><dt>Etwas ist aus Versehen weg</dt><dd>Solange du nicht gespeichert hast, verwirfst du die Änderung mit dem Pfeil oben links. Danach holt Nojo die ältere Fassung zurück.</dd></div>
<div><dt>Alles andere</dt><dd>Sag Nojo Bescheid. Bis dahin bleibt die bisherige Website einfach online.</dd></div>
</dl></section>
</article>
<script type="application/json" id="bestelldaten">${JSON.stringify(daten).replace(/</g, "\\u003c")}</script>`;
}
export const HILFE_KOPF = () => `<link rel="stylesheet" href="${pfad("bearbeiten/hilfe/hilfe.css")}">
<script src="${pfad("bearbeiten/hilfe/hilfe.js")}" defer></script>`;
