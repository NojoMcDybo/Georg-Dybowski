// Rechtliche Seiten. Vor Änderungen docs/PROJEKT.md lesen: Die Belehrung folgt wörtlich dem Gesetz.
import { h, pfad, liste, bild, symbol, zeile, mailto, kennung } from "./hilfen.mjs";

const mail = (k) => `<a href="${h("mailto:" + k.email)}">${h(k.email)}</a>`;
const anschrift = (k) => `${h(k.name)}<br>${h(k.strasse)}<br>${h(k.ort)}<br>Deutschland`;

const nummer = (k) => (k.ustid ? `<h2>${k.ustid.includes("-") ? "Wirtschafts-Identifikationsnummer" : "Umsatzsteuer-Identifikationsnummer"}</h2><p>${h(k.ustid)}</p>` : "");
export const impressum = (k) => `<h2>Angaben zum Anbieter</h2><p>${anschrift(k)}</p><h2>Kontakt</h2><p>${k.telefon ? `Telefon: ${h(k.telefon)}<br>` : ""}E-Mail: ${mail(k)}</p>${nummer(k)}<h2>Marken</h2><p>Apple und Apple Music sind Marken der Apple Inc., die in den USA und weiteren Ländern eingetragen sind. Namen und Zeichen der anderen verlinkten Dienste gehören ihren Inhabern.</p>`;

// Bestellen geht erst, wenn dasteht, was vor einer Bestellung auf der Website stehen muss (Art. 246a § 1 EGBGB,
// § 312j Abs. 1 BGB), und die Verpackung geklärt ist. Bis dahin zeigt der Bestellzettel den Ablauf, nimmt aber keine Anfrage an.
const leer = (wert) => !String(wert ?? "").trim();
// Zu jeder CD gehört, wer sie hergestellt hat (Art. 19 der Verordnung (EU) 2023/988): Georg selbst oder ein Label mit Anschrift
export const label = (c) => (c.herausgeber === "label" ? String(c.hersteller ?? "").trim() : "");
export const ohneHerausgeber = (c) => c.herausgeber !== "selbst" && !label(c);
export const fehltZumBestellen = (k, cds) => {
  const lieferbar = liste(cds.cds).filter((c) => c.lieferbar);
  return [["Telefonnummer", leer(k.telefon)], ["Zahlungsart", leer(cds.zahlung)], ["Versandgebiet", leer(cds.versandgebiet)], ["Verpackung", !cds.verpackung], ["Herausgeber der CDs", lieferbar.length && lieferbar.every(ohneHerausgeber)]].filter(([, fehlt]) => fehlt).map(([name]) => name);
};
// Bestellknopf an einer Platte. Solange etwas fehlt, verspricht er nichts.
export const kaufknopf = (k, cds, c, klasse, zeichen = "") => {
  const geht = !ohneHerausgeber(c) && !fehltZumBestellen(k, cds).length;
  return c.lieferbar ? `<a class="${klasse}${geht || klasse !== "knopf" ? "" : " leise"}" href="${pfad("bestellen/")}#${kennung(c.titel)}" data-bestellen>${geht ? `${zeichen}CD bestellen` : "Bald bestellbar"} · ${h(cds.preis)}</a>` : `<span class="schild">Ausverkauft</span>`;
};

// Bestellzettel. Die amtliche Mitteilung zur Gewährleistung (Durchführungsverordnung (EU) 2025/1960) muss vor der
// Bestellung unverändert, farbig und ohne Klick zu sehen sein, deshalb steht sie vor den Bestellknöpfen.
const MITTEILUNG = "Gesetzliche Gewährleistung. Mindestens zwei Jahre gesetzliche Gewährleistung der Vertragsmäßigkeit für Waren, die in der Europäischen Union verkauft werden. Verbraucherinnen und Verbraucher können ihre Rechte im Rahmen des gesetzlichen Gewährleistungsrechts geltend machen, z. B. wenn die Waren nicht der Beschreibung entsprechen, nicht bestimmungsgemäß funktionieren. Verkäufer haften für jede Vertragswidrigkeit, die zum Zeitpunkt der Lieferung der Waren bestand und innerhalb des Zeitraums der gesetzlichen Gewährleistung erkennbar wird. Verkäufer müssen in solchen Fällen Folgendes anbieten: kostenlose Nachbesserung oder kostenlose Ersatzlieferung, in bestimmten Fällen eine Preisminderung oder eine vollständige Erstattung des Kaufpreises. In einigen Ländern gilt ein längerer Zeitraum für die gesetzliche Gewährleistung. Für gebrauchte Waren kann ein kürzerer Zeitraum gelten, jedoch nicht weniger als ein Jahr. Für weitere Informationen zu Ihren Rechten in einem bestimmten Land scannen Sie den nachstehenden QR-Code oder fragen Sie den Verkäufer. europa.eu/youreurope/garantien. Was ist zu tun, wenn Sie vertragswidrige Waren erhalten? 1. Melden Sie dem Verkäufer das Problem so bald wie möglich. 2. Legen Sie einen Kaufnachweis vor, z. B. die Quittung, Rechnung oder einen Kontoauszug. Verkäufer und Hersteller können auch gewerbliche Garantien gewähren, die unabhängig von der gesetzlichen Gewährleistung gelten. Diese GARAN-Kennzeichnung zeigt beispielsweise, dass der Hersteller eine gewerbliche Haltbarkeitsgarantie ohne zusätzliche Kosten gewährt, die die gesamte Ware abdeckt.";
export const bestellen = (k, cds) => {
  const zu = fehltZumBestellen(k, cds).length > 0, cdListe = liste(cds.cds).filter((c) => c.lieferbar), satzende = (t) => h(String(t).trim().replace(/\.$/, ""));
  return `<article class="bestellzettel">
  <header>${zeile("CD bestellen")}<h1>Direkt von mir, mit der Post zu dir.</h1>${zu ? `<p class="gesperrt"><b>Bald möglich.</b> Bestellungen sind noch nicht freigeschaltet. So werden sie ablaufen:</p>` : ""}</header>
  <div class="bestell-text">
    <ol class="bestellweg">
      <li><b>Du schickst eine E-Mail.</b> Der Knopf öffnet sie fertig vorbereitet in deinem E-Mail-Programm. Das ist eine unverbindliche Anfrage.</li>
      <li><b>Ich schicke dir ein Angebot.</b> Darin stehen alle Einzelheiten, die Lieferzeit und die Widerrufsbelehrung.</li>
      <li><b>Du bezahlst, und die CD kommt mit der Post.</b> Erst mit deiner Zahlung kommt der Kaufvertrag zustande.</li>
    </ol>
    <p>Jede CD kostet ${h(cds.preis)}. Das ist der Gesamtpreis ${h(cds.versandhinweis)}.${cds.zahlung ? ` Bezahlt wird ${satzende(cds.zahlung)}.` : ""}${cds.versandgebiet ? ` Ich verschicke ${satzende(cds.versandgebiet)}.` : ""}</p>
    <p>Verkäufer${!zu && cdListe.some((c) => c.herausgeber === "selbst") ? " und Hersteller" : ""} ist ${h(k.name)}, ${h(k.strasse)}, ${h(k.ort)}${k.telefon ? `, Telefon ${h(k.telefon)}` : ""}, E-Mail ${mail(k)}.${!zu && cdListe.some(label) ? " Kommt eine CD von einem anderen Hersteller, steht er bei der CD." : ""}</p>
    <p>Du kannst innerhalb von 14 Tagen widerrufen: <a href="${pfad("widerruf.html")}">Widerrufsbelehrung und Formular</a>. Für die CD und die Musik darauf gilt das gesetzliche Gewährleistungsrecht.</p>
  </div>
  <figure class="mitteilung"><img src="${pfad("recht/gewaehrleistung.svg")}" alt="${h(MITTEILUNG)}" width="595" height="842"><figcaption><a href="https://europa.eu/youreurope/garantien" target="_blank" rel="noopener noreferrer">europa.eu/youreurope/garantien</a> · <a href="${pfad("recht/gewaehrleistung.pdf")}">Groß ansehen (PDF)</a></figcaption></figure>
  <ul class="bestellcds">${cdListe.map((c) => {
    const brief = `Hallo Georg,\n\nich hätte gerne diese CD:\n${c.titel} (${c.mit})\nAnzahl: 1\nPreis: ${cds.preis} ${cds.versandhinweis}\n\nMeine Lieferadresse:\n\n\nViele Grüße\n`;
    return `<li id="${kennung(c.titel)}">${bild(c.cover, { sizes: "72px" })}<div><h2>${h(c.titel)}</h2><p class="mit">${h(c.mit)} <span class="ganz">· ${h(cds.preis)}</span></p>${label(c) ? `<p class="klein">Hersteller: ${h(label(c))}</p>` : ""}</div>${zu ? "" : ohneHerausgeber(c) ? `<span class="schild">Bald bestellbar</span>` : `<a class="knopf" href="${mailto(k.email, `CD: ${c.titel}`, brief)}">${symbol("brief")}Per E-Mail anfragen</a>`}</li>`;
  }).join("\n")}</ul>
  ${zu ? "" : `<p class="klein">Mehrere CDs? Schreib die anderen Titel einfach mit in die E-Mail. Es geht auch ohne Knopf: <a href="${h("mailto:" + k.email)}">${h(k.email)}</a></p>`}
</article>`;
};

// Belehrung und Formular folgen wörtlich Anlage 1 und 2 zu Art. 246a EGBGB (Stand 24.12.2026):
// Kaufvertrag, Käufer trägt die Rücksendekosten, keine Widerrufsfunktion, weil der Vertrag per E-Mail zustande kommt.
export const widerruf = (k, cds) => {
  const wer = `${h(k.name)}, ${h(k.strasse)}, ${h(k.ort)}, Deutschland`, post = `E-Mail: ${mail(k)}`; // im Formular steht laut Anlage 2 keine Telefonnummer
  const wir = `${wer}${k.telefon ? `, Telefon: ${h(k.telefon)}` : ""}, ${post}`;
  return `
<p>Wie eine Bestellung abläuft und was sie kostet, steht auf dem <a href="${pfad("bestellen/")}">Bestellzettel</a>. Vertragspartner ist ${wir}.</p>
<section id="belehrung">
<h2>Widerrufsbelehrung</h2>
<h3>Widerrufsrecht</h3>
<p>Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.</p>
<p>Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag, an dem Sie oder ein von Ihnen benannter Dritter, der nicht der Beförderer ist, die Waren in Besitz genommen haben bzw. hat.</p>
<p>Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (${wir}) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder eine E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.</p>
<p>Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.</p>
<h3>Folgen des Widerrufs</h3>
<p>Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.</p>
<p>Wir können die Rückzahlung verweigern, bis wir die Waren wieder zurückerhalten haben oder bis Sie den Nachweis erbracht haben, dass Sie die Waren zurückgesandt haben, je nachdem, welches der frühere Zeitpunkt ist.</p>
<p>Sie haben die Waren unverzüglich und in jedem Fall spätestens binnen vierzehn Tagen ab dem Tag, an dem Sie uns über den Widerruf dieses Vertrags unterrichten, an uns zurückzusenden oder zu übergeben. Die Frist ist gewahrt, wenn Sie die Waren vor Ablauf der Frist von vierzehn Tagen absenden.</p>
<p>Sie tragen die unmittelbaren Kosten der Rücksendung der Waren.</p>
<p>Sie müssen für einen etwaigen Wertverlust der Waren nur aufkommen, wenn dieser Wertverlust auf einen zur Prüfung der Beschaffenheit, Eigenschaften und Funktionsweise der Waren nicht notwendigen Umgang mit ihnen zurückzuführen ist.</p>
<h3>Vorzeitiges Erlöschen des Widerrufsrechts</h3>
<p>Das Widerrufsrecht erlischt bei Verträgen zur Lieferung von Ton- oder Videoaufnahmen in einer versiegelten Packung, wenn die Versiegelung nach der Lieferung entfernt wurde.</p>
<h2>Muster-Widerrufsformular</h2>
<p>(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)</p>
<ul class="formular">
<li>An ${wer}, ${post}:</li>
<li>Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*)/die Erbringung der folgenden Dienstleistung (*)</li>
<li>Bestellt am (*)/erhalten am (*)</li>
<li>Name des/der Verbraucher(s)</li>
<li>Anschrift des/der Verbraucher(s)</li>
<li>Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)</li>
<li>Datum</li>
</ul>
<p>(*) Unzutreffendes streichen.</p>
</section>`;
};

// Abschnitt 2 und 3 richten sich nach dem Anbieter, auf dem gerade gebaut wird.
export const HOSTER = {
  netlify: {
    wer: "Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, USA",
    dauer: " Netlify verarbeitet diese Daten als Auftragsverarbeiter. Nach Angaben von Netlify sind Zugriffsprotokolle 30 Tage lang abrufbar und liegen bis zu 13 Monate im Archiv, Protokolle zu Sicherheit und Missbrauch bis zu sechs Jahre.",
    browser: " Auf dieser Adresse blendet Netlify ein eigenes Schild ein. Es legt nichts in Ihrem Browser ab, erst ein Klick darauf führt zu Netlify.",
    link: `<a href="https://www.netlify.com/privacy/">Datenschutzerklärung von Netlify</a>`,
    ausland: "Netlify kann Daten in den USA und anderen Ländern verarbeiten. Netlify ist nach eigenen Angaben unter dem EU-US Data Privacy Framework zertifiziert. Fällt diese Grundlage weg, gelten nach dem Vertrag mit Netlify die Standardvertragsklauseln der EU.",
  },
  github: {
    wer: "GitHub Pages von GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA",
    dauer: "",
    browser: "",
    link: `<a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a>`,
    ausland: "Bei der Nutzung von GitHub können Daten in den USA und anderen Ländern verarbeitet werden. GitHub beschreibt in seiner Datenschutzerklärung die Teilnahme am EU-US Data Privacy Framework sowie weitere Übermittlungsmechanismen, insbesondere Standardvertragsklauseln.",
  },
};
export const datenschutz = (k, hoster) => `
<h2>1. Verantwortlicher</h2><p>${anschrift(k)}<br>${k.telefon ? `Telefon: ${h(k.telefon)}<br>` : ""}E-Mail: ${mail(k)}</p>
<h2>2. Hosting und Zugriffsdaten</h2><p>Die Website wird über ${hoster.wer}, bereitgestellt.${hoster.dauer} Beim Abruf wird Ihre IP-Adresse an den Hostinganbieter übermittelt und kann dort zu Sicherheitszwecken protokolliert und gespeichert werden. Technisch können außerdem Zeitpunkt, angeforderte Ressource und HTTP-Header (z. B. Browserinformationen) verarbeitet werden. Zweck ist die Bereitstellung, Stabilität und Sicherheit der Website. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte Interesse besteht im sicheren Betrieb der Website. Einzelheiten: ${hoster.link}.</p>
<h2>3. Drittlandübermittlung</h2><p>${hoster.ausland}</p>
<h2>4. Cookies, Tracking und fremde Inhalte</h2><p>Diese Website setzt für Besucher keine Cookies, legt keine Kennungen im Browser ab und verwendet keine Analysewerkzeuge. Schriften, Bilder und Hörproben liegen auf der Website selbst. Auch Cover und Vorschaubilder von Videos werden schon beim Erstellen der Website geladen und nicht beim Besuch. Musik- und Videoplattformen sind nur verlinkt und nicht eingebettet, deshalb werden beim Besuch keine Daten an sie übertragen.${hoster.browser}</p>
<h2>5. Externe Links</h2><p>Links führen unter anderem zu ${liste(k.plattformen).map((p) => h(p.name)).join(", ")} und bei der Anfahrt zu Google Maps. Beim Anklicken verlassen Sie diese Website; die Zielanbieter verarbeiten Daten nach ihren eigenen Datenschutzbestimmungen.</p>
<h2>6. Kontakt und CD-Bestellung per E-Mail</h2><p>Bei einer Kontaktaufnahme oder Bestellung werden die übermittelten Daten (zum Beispiel Name, E-Mail-Adresse, Lieferanschrift und Nachricht) zur Bearbeitung verwendet. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO bei Bestellungen und vertragsbezogenen Anfragen, sonst Art. 6 Abs. 1 lit. f DSGVO (Interesse an der Beantwortung). Die Lieferanschrift erhält das Versandunternehmen, soweit das für die Zustellung nötig ist. Daten zur Zahlung erhalten die beteiligten Banken und Zahlungsdienste. Ohne Namen und Lieferanschrift ist eine Bestellung nicht möglich, alle anderen Angaben sind freiwillig.</p>
<p>Die Daten werden gelöscht, sobald der Zweck entfällt. Gesetzliche Aufbewahrungsfristen gehen vor: acht Jahre für Rechnungen und andere Buchungsbelege, sechs Jahre für geschäftliche E-Mails (§ 147 AO).</p>
<p>${/@(gmail|googlemail)\.com$/i.test(String(k.email).trim()) ? "Das E-Mail-Postfach liegt bei Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Dabei können Daten in die USA gelangen. Google ist nach eigenen Angaben unter dem EU-US Data Privacy Framework zertifiziert." : "Empfänger ist auch der Anbieter, bei dem das E-Mail-Postfach liegt."}</p>
<h2>7. Bearbeitungsseite</h2><p>Unter <a href="${pfad("bearbeiten/")}" rel="nofollow">/bearbeiten/</a> ändert der Betreiber die Inhalte. Beim Öffnen werden keine Daten an andere Anbieter übertragen. Erst wer sich dort anmeldet, überträgt Daten an GitHub, Inc. und Netlify, Inc., beide USA. Anmeldung, Einstellungen und Entwürfe speichert die Seite im Browser dieses Geräts, weil sie sonst nicht funktioniert.</p>
<h2>8. Ihre Rechte</h2><p>Unter den gesetzlichen Voraussetzungen bestehen Rechte auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung (Art. 18) und Datenübertragbarkeit (Art. 20 DSGVO). Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren (Art. 77 DSGVO), beispielsweise bei der <a href="https://www.ldi.nrw.de/">Landesbeauftragten für Datenschutz und Informationsfreiheit Nordrhein-Westfalen</a>.</p>
<h2>9. Widerspruchsrecht</h2><p><strong>Sie können der Verarbeitung Ihrer Daten aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen, soweit sie auf Art. 6 Abs. 1 lit. f DSGVO beruht (Art. 21 DSGVO).</strong> Eine E-Mail an ${mail(k)} genügt.</p>
<p>Stand: Dezember 2026</p>`;
