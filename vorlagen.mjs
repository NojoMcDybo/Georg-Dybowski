// Die HTML-Vorlagen. Texte stehen nicht hier, sondern in inhalte/*.json.
import fs from "node:fs";
const SYMBOLE = JSON.parse(fs.readFileSync(new URL("./symbole.json", import.meta.url), "utf8"));

const h = (t) => String(t ?? "").replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[z]);
const absaetze = (t) => String(t ?? "").trim().split(/\n\s*\n/).filter(Boolean).map((a) => `<p>${h(a).replace(/\n/g, "<br>")}</p>`).join("\n");
const liste = (l) => (Array.isArray(l) ? l : []);
const adresse = (u) => (/^https?:\/\//i.test(u || "") ? h(u) : "");
const extern = (u, klasse, inhalt) => (adresse(u) ? `<a class="${klasse}" href="${adresse(u)}" target="_blank" rel="noopener noreferrer">${inhalt}</a>` : `<div class="${klasse}">${inhalt}</div>`);
const berlin = (d = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d);

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
function datum(beginn) {
  const t = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(beginn || "");
  if (!t) throw new Error(`Termin ohne gültiges Datum: „${beginn ?? ""}“`);
  const [, j, m, d, std, min] = t;
  return { iso: `${j}-${m}-${d}`, jahr: +j, tag: String(+d), monat: MONATE[m - 1], wochentag: TAGE[new Date(Date.UTC(+j, m - 1, +d)).getUTCDay()], zeit: std ? `${std}:${min} Uhr` : "" };
}

function rahmen({ titel, beschreibung, w, klasse = "", pfad, inhalt, opt, kontakt, menue = true, extra = "", sperren = false }) {
  const indexieren = opt.adresse && !sperren;
  const punkt = (ziel, text) => `<a href="${ziel}">${text}</a>`;
  const start = klasse === "start" ? "" : w || "./";
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(titel)}</title>
<meta name="description" content="${h(beschreibung)}">
${indexieren ? `<link rel="canonical" href="${h(opt.adresse)}/${pfad}">` : `<meta name="robots" content="noindex">`}
<meta property="og:title" content="${h(titel)}">
<meta property="og:description" content="${h(beschreibung)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
${opt.adresse ? `<meta property="og:image" content="${h(opt.adresse)}/bilder/vorschau.jpg">` : ""}
<meta name="theme-color" content="#F1E9DC">
<link rel="icon" href="${w}bilder/symbol.svg" type="image/svg+xml">
<link rel="preload" href="${w}schriften/fraunces-kursiv-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${w}seite.css">
${extra}
</head>
<body class="${klasse}">
<a class="sprung" href="#inhalt">Zum Inhalt springen</a>
${menue ? `<header class="kopf">
  <a class="marke" href="${start || "#inhalt"}">Georg Dybowski</a>
  <button class="menueknopf" type="button" aria-expanded="false" aria-controls="menue">Menü</button>
  <nav id="menue" aria-label="Hauptmenü">
    ${punkt(start + "#kuenstler", "Künstler")}
    ${punkt(start + "#termine", "Termine")}
    ${punkt(start + "#cds", "CDs")}
    ${punkt(w + "chamberjazz/", "ChamberJazz").replace("<a ", klasse === "cj" ? '<a aria-current="page" ' : "<a ")}
    ${punkt(start + "#hoeren", "Hören & Sehen".replace("&", "&amp;"))}
    ${punkt(start + "#kontakt", "Kontakt")}
  </nav>
</header>` : ""}
<main id="inhalt">
${inhalt}
</main>
<footer class="fuss">
  <span>© ${berlin().slice(0, 4)} ${h(kontakt.name)}</span>
  <nav aria-label="Rechtliches"><a href="${w}impressum.html">Impressum</a><a href="${w}datenschutz.html">Datenschutz</a><a href="${w}widerruf.html">Bestellung &amp; Widerruf</a></nav>
</footer>
<script src="${w}seite.js" defer></script>
</body>
</html>
`;
}

export function seiten(inhalte, opt) {
  const { kuenstler: k, termine, cds, musik, chamberjazz: cj, kontakt } = inhalte;
  const frueher = inhalte["fruehere-konzerte"];
  const heute = berlin();
  const bild = (w, b) => h(w + String(b || "").replace(/^\/+/, ""));
  const post = (betreff, text = "") => h(`mailto:${kontakt.email}?subject=${encodeURIComponent(betreff)}${text ? `&body=${encodeURIComponent(text)}` : ""}`);

  // --- Termine ---
  const alle = liste(termine.termine).map((t) => ({ ...t, d: datum(t.beginn) })).sort((a, b) => (a.beginn < b.beginn ? -1 : 1));
  const kommend = alle.filter((t) => t.d.iso >= heute);
  const vorbei = alle.filter((t) => t.d.iso < heute).map((t) => ({ jahr: t.d.jahr, titel: t.titel, ort: t.ort })).reverse();
  const terminHtml = kommend.map((t) => `<li class="termin" data-tag="${t.d.iso}">
      <time datetime="${h(t.beginn)}"><b>${t.d.tag}. ${t.d.monat}</b><span>${t.d.wochentag}, ${t.d.jahr}</span></time>
      <div>
        <h3>${h(t.titel)}</h3>
        <p class="wo">${[t.d.zeit, h(t.ort), h(t.adresse)].filter(Boolean).join(" · ")}</p>
        ${t.text ? absaetze(t.text) : ""}
        ${t.eintritt || adresse(t.link) ? `<p class="zusatz">${t.eintritt ? `<span class="schild">${h(t.eintritt)}</span>` : ""}${adresse(t.link) ? extern(t.link, "textlink", "Infos und Karten") : ""}</p>` : ""}
      </div>
    </li>`).join("\n");
  const jahre = new Map();
  for (const f of [...vorbei, ...liste(frueher.konzerte)]) jahre.set(+f.jahr, [...(jahre.get(+f.jahr) || []), f]);
  const frueherHtml = [...jahre].sort((a, b) => b[0] - a[0]).map(([jahr, l]) => `<div class="jahr"><h3>${jahr}</h3><ul>${l.map((f) => `<li>${h(f.titel)}<span>${h(f.ort)}</span></li>`).join("")}</ul></div>`).join("\n");
  const fuerGoogle = kommend.map((t) => ({ "@context": "https://schema.org", "@type": "MusicEvent", name: t.titel, startDate: t.beginn, eventStatus: "https://schema.org/EventScheduled", performer: { "@type": "Person", name: kontakt.name }, location: { "@type": "Place", name: t.ort, address: t.adresse || t.ort } }));

  // --- CDs ---
  const platten = liste(cds.cds);
  const cdHtml = platten.map((c, i) => {
    const text = `Hallo Georg,\n\nich möchte gerne diese CD bestellen:\n${c.titel} (${c.mit})\nAnzahl: 1\nPreis: ${cds.preis} ${cds.versandhinweis}\n\nMeine Lieferadresse:\n\n\nViele Grüße\n`;
    return `<li class="cd" style="--i:${i}">
      <button type="button" class="huelle" aria-expanded="false" aria-controls="cd-${i}" aria-label="${h(c.titel)}, ${h(c.mit)}">
        <span class="platte${c.platte ? "" : " gezeichnet"}" aria-hidden="true"${c.platte ? ` data-bild="${bild("", c.platte)}"` : ""}>${c.platte ? "" : `<img src="${bild("", c.cover)}" alt="" loading="lazy" width="60" height="60">`}</span>
        <img class="cover" src="${bild("", c.cover)}" alt="" loading="lazy" width="320" height="320">
      </button>
      <div class="cdinfo" id="cd-${i}" hidden>
        <h3>${h(c.titel)}</h3>
        <p>${h(c.mit)}</p>
        <div class="knoepfe">${c.lieferbar ? `<a class="knopf" href="${post(`CD-Bestellung: ${c.titel}`, text)}">Per E-Mail bestellen · ${h(cds.preis)}</a>` : `<span class="schild">Ausverkauft</span>`}${adresse(c.anhoeren) ? extern(c.anhoeren, "knopf leise", "Anhören") : ""}</div>
      </div>
    </li>`;
  }).join("\n");

  const kachel = (w, l) => liste(l).map((m) => extern(m.link, "kachel", `${m.bild ? `<img src="${bild(w, m.bild)}" alt="" loading="lazy" width="300" height="300">` : `<span class="ohnebild" aria-hidden="true">♪</span>`}<b>${h(m.titel)}</b><span>${h(m.info)}</span>`)).join("\n");
  const plattformen = liste(kontakt.plattformen).map((p) => extern(p.link, "plattform", `${SYMBOLE[p.name] || ""}<span>${h(p.name)}</span>`)).join("\n");

  const start = rahmen({
    w: "", klasse: "start", pfad: "", opt, kontakt,
    titel: `${kontakt.name} – ${k.zeile}`,
    beschreibung: `${k.untertitel} Konzerttermine, CDs und Musik von ${kontakt.name}.`,
    extra: fuerGoogle.length ? `<script type="application/ld+json">${JSON.stringify(fuerGoogle).replace(/</g, "\\u003c")}</script>` : "",
    inhalt: `
<section class="held" id="kuenstler">
  <img class="portraet" src="${bild("", k.bild)}" alt="${h(kontakt.name)} mit Gitarre" width="1000" height="1500" fetchpriority="high">
  <div>
    <p class="zeile">${h(k.zeile)}</p>
    <h1>${h(kontakt.name)}</h1>
    <p class="unter">${h(k.untertitel)}${k.motto ? `<br>„${h(k.motto)}“` : ""}</p>
    <div class="knoepfe"><a class="knopf" href="#hoeren">Musik hören</a><a class="knopf leise" href="#termine">Termine</a></div>
  </div>
</section>
<section class="ueber schmal" aria-label="Über mich">
  <p class="einstieg">${h(k.einstieg)}</p>
  ${absaetze(k.text)}
  ${k.bildnachweis ? `<p class="klein">Porträtfoto: ${h(k.bildnachweis)}</p>` : ""}
</section>
<section class="block" id="termine">
  <h2>Termine</h2>
  <ul class="termine">${terminHtml}</ul>
  <p class="leer"${kommend.length ? " hidden" : ""}>Neue Termine folgen in Kürze.</p>
  ${frueherHtml ? `<details class="frueher"><summary>Eine Auswahl früherer Konzerte</summary><div class="jahre">${frueherHtml}</div></details>` : ""}
</section>
<section class="regal" id="cds">
  <div class="block">
    <h2>CDs</h2>
    <p class="unter">Eine Hülle antippen, dann kommt die Platte heraus. Jede lieferbare CD kostet ${h(cds.preis)} ${h(cds.versandhinweis)}. <a class="textlink" href="widerruf.html">So läuft die Bestellung, Widerruf</a></p>
  </div>
  <ul class="faecher" style="--n:${platten.length}">${cdHtml}</ul>
  <div class="cdanzeige" aria-live="polite"></div>
</section>
<section class="cjteaser">
  <img src="${bild("", cj.titelbild)}" alt="Das Ensemble ChamberJazz" loading="lazy" width="902" height="600">
  <div><p class="zeile">${h(cj.zeile)}</p><h2>ChamberJazz</h2><p>${h(cj.untertitel)}</p><a class="knopf" href="chamberjazz/">Das Ensemble kennenlernen</a></div>
</section>
<section class="hoeren" id="hoeren">
  <div class="block">
    <h2>Hören &amp; Sehen</h2>
    <div class="plattformen">${plattformen}</div>
    <h3>Neu erschienen</h3>
    <div class="kacheln">${kachel("", musik.neu)}</div>
    <h3>Garden Gates</h3>
    <p class="unter">${h(musik.gardengates_text)} ${adresse(musik.gardengates_link) ? extern(musik.gardengates_link, "textlink", "Garden Gates auf Spotify") : ""}</p>
    <div class="kacheln">${kachel("", musik.gardengates)}</div>
    <h3>Videos</h3>
    <div class="kacheln videos">${kachel("", musik.videos)}</div>
    <p class="unter kanaele">${liste(musik.kanaele).map((c) => extern(c.link, "textlink", h(c.titel))).join(" ")}</p>
  </div>
</section>
<section class="block kontakt" id="kontakt">
  <h2>Kontakt</h2>
  <p class="unter">${h(kontakt.einladung)}</p>
  <a class="mail" href="${h("mailto:" + kontakt.email)}">${h(kontakt.email)}</a>
</section>`,
  });

  const ensemble = rahmen({
    w: "../", klasse: "cj", pfad: "chamberjazz/", opt, kontakt,
    titel: "ChamberJazz – kammermusikalischer Jazz aus Bottrop",
    beschreibung: cj.untertitel,
    inhalt: `
<section class="cjheld">
  <div><p class="zeile">${h(cj.zeile)}</p><h1>ChamberJazz</h1><p class="unter">${h(cj.untertitel)}</p><div class="knoepfe"><a class="knopf" href="../#termine">Termine</a><a class="knopf leise" href="../#cds">CDs</a></div></div>
  <img src="${bild("../", cj.titelbild)}" alt="Das Ensemble ChamberJazz" width="902" height="600" fetchpriority="high">
</section>
<section class="cjtext">
  <div><p class="einstieg">${h(cj.einstieg)}</p>${absaetze(cj.text)}</div>
  ${cj.textbild ? `<img src="${bild("../", cj.textbild)}" alt="" loading="lazy" width="534" height="860">` : ""}
</section>
<section class="block">
  <h2>Die Musiker</h2>
  <div class="musiker">${liste(cj.musiker).map((m) => `<figure><img src="${bild("../", m.bild)}" alt="${h(m.name)}" loading="lazy" width="639" height="425"><figcaption><h3>${h(m.name)}</h3><p class="rolle">${h(m.instrument)}</p><p>${h(m.text)}</p></figcaption></figure>`).join("\n")}</div>
</section>
<section class="presse" aria-label="Pressestimmen">${liste(cj.presse).map((p) => `<blockquote>„${h(p.zitat)}“<cite>${h(p.quelle)}</cite></blockquote>`).join("\n")}</section>
<section class="bilder" aria-label="Bilder vom Ensemble" tabindex="0">${liste(cj.bilder).map((b) => `<img src="${bild("../", b.bild)}" alt="${h(b.beschreibung)}" loading="lazy" height="420">`).join("\n")}</section>
${cj.bildnachweis ? `<p class="klein fotos">Fotos: ${h(cj.bildnachweis)}</p>` : ""}`,
  });

  const anschrift = `${h(kontakt.name)}<br>${h(kontakt.strasse)}<br>${h(kontakt.ort)}<br>Deutschland`;
  const mail = `<a href="${h("mailto:" + kontakt.email)}">${h(kontakt.email)}</a>`;
  const recht = (titel, pfad, inhalt) => rahmen({ w: "", klasse: "recht", pfad, opt, kontakt, titel: `${titel} – ${kontakt.name}`, beschreibung: `${titel} der Website von ${kontakt.name}`, sperren: true, inhalt: `<article class="schmal"><h1>${titel}</h1>${inhalt}</article>` });

  const links = rahmen({
    w: "../", klasse: "links", pfad: "links/", opt, kontakt, menue: false,
    titel: `${kontakt.name} – Musik & Links`, beschreibung: `${kontakt.name}, ${k.zeile}. Musik, Videos und Social Media auf einen Blick.`,
    inhalt: `<div class="linkkarte" style="background-image:url('${bild("../", k.bild)}')"><h1>${h(kontakt.name)}</h1><p>${h(k.zeile)}</p></div>
<ul class="linkliste">
${[...liste(kontakt.plattformen), { name: "Garden Gates", info: "Zweites Projekt auf Spotify", link: musik.gardengates_link, symbol: "Spotify" }].filter((p) => adresse(p.link)).map((p) => `<li>${extern(p.link, "linkzeile", `${SYMBOLE[p.symbol || p.name] || ""}<span><b>${h(p.name)}</b>${h(p.info)}</span>`)}</li>`).join("\n")}
<li><a class="linkzeile" href="../"><span><b>Website</b>Termine, CDs und mehr</span></a></li>
</ul>`,
  });

  const weiter = (ziel) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Weiterleitung</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${ziel}"></head><body><p><a href="${ziel}">Weiter zur neuen Seite</a></p></body></html>\n`;

  const fertig = {
    "index.html": start,
    "chamberjazz/index.html": ensemble,
    "links/index.html": links,
    "impressum.html": recht("Impressum", "impressum.html", `<h2>Angaben zum Anbieter</h2><p>${anschrift}</p><h2>Kontakt</h2><p>${kontakt.telefon ? `Telefon: ${h(kontakt.telefon)}<br>` : ""}E-Mail: ${mail}</p>`),
    "widerruf.html": recht("CD-Bestellung und Widerruf", "widerruf.html", widerruf(kontakt, cds, mail)),
    "datenschutz.html": recht("Datenschutzerklärung", "datenschutz.html", datenschutz(`${anschrift}<br>E-Mail: ${mail}`, opt.netlify ? HOSTER.netlify : HOSTER.github)),
    "404.html": rahmen({ w: opt.adresse ? opt.adresse + "/" : "/", klasse: "recht", pfad: "404.html", opt, kontakt, sperren: true, titel: `Seite nicht gefunden – ${kontakt.name}`, beschreibung: "Seite nicht gefunden", inhalt: `<article class="schmal"><h1>Diese Seite gibt es nicht</h1><p>Vielleicht ist sie umgezogen. <a href="${opt.adresse || ""}/">Zur Startseite</a></p></article>` }),
    // Adressen der bisherigen WordPress-Seite und des Prototyps
    "chamberjazz/index.htm": weiter("./"),
    "links/impressum.html": weiter("../impressum.html"),
    "links/datenschutz.html": weiter("../datenschutz.html"),
  };
  for (const [alt, neu] of Object.entries({ events: "#termine", "vergangene-konzerte": "#termine", "cd-shop": "#cds", veroeffentlichungen: "#cds", sehen: "#hoeren", kontakt: "#kontakt", impressum: "impressum.html", datenschutzerklaerung: "datenschutz.html" }))
    fertig[`${alt}/index.html`] = weiter(`../${neu}`);
  if (opt.adresse) {
    fertig["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["", "chamberjazz/", "links/"].map((p) => `<url><loc>${h(opt.adresse)}/${p}</loc></url>`).join("")}</urlset>\n`;
    fertig["robots.txt"] = `User-agent: *\nDisallow: /bearbeiten/\nSitemap: ${opt.adresse}/sitemap.xml\n`;
  }
  return fertig;
}

// Belehrung und Formular folgen wörtlich Anlage 1 und 2 zu Art. 246a EGBGB (Stand 24.12.2026):
// Kaufvertrag, Käufer trägt die Rücksendekosten, keine Widerrufsfunktion, weil der Vertrag per E-Mail zustande kommt.
const widerruf = (k, cds, mail) => {
  const wir = `${h(k.name)}, ${h(k.strasse)}, ${h(k.ort)}, Deutschland${k.telefon ? `, Telefon: ${h(k.telefon)}` : ""}, E-Mail: ${mail}`;
  return `
<h2>So läuft die Bestellung</h2>
<p>Der Knopf „Per E-Mail bestellen“ öffnet eine vorbereitete E-Mail in Ihrem E-Mail-Programm. Mit dem Absenden fragen Sie die CD unverbindlich an. Ein Kaufvertrag kommt erst zustande, wenn ich Ihre Bestellung per E-Mail bestätige. In dieser Bestätigung stehen Zahlungsart, Lieferzeit und die Widerrufsbelehrung.</p>
<p>Jede CD kostet ${h(cds.preis)} ${h(cds.versandhinweis)}. Das ist der Gesamtpreis. Vertragspartner ist ${wir}.</p>
<p>Für die CDs gilt das gesetzliche Gewährleistungsrecht von zwei Jahren.</p>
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
<li>An ${wir}:</li>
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
const HOSTER = {
  netlify: {
    wer: "Netlify, Inc., USA",
    link: `<a href="https://www.netlify.com/privacy/">Datenschutzerklärung von Netlify</a>`,
    ausland: "Netlify kann Daten in den USA und anderen Ländern verarbeiten. Netlify ist nach eigenen Angaben unter dem EU-US Data Privacy Framework zertifiziert und verwendet zusätzlich Standardvertragsklauseln.",
  },
  github: {
    wer: "GitHub Pages von GitHub, Inc., USA",
    link: `<a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a>`,
    ausland: "Bei der Nutzung von GitHub können Daten in den USA und anderen Ländern verarbeitet werden. GitHub beschreibt in seiner Datenschutzerklärung die Teilnahme am EU-US Data Privacy Framework sowie weitere Übermittlungsmechanismen, insbesondere Standardvertragsklauseln.",
  },
};
const datenschutz = (verantwortlich, hoster) => `
<h2>1. Verantwortlicher</h2><p>${verantwortlich}</p>
<h2>2. Hosting und Zugriffsdaten</h2><p>Die Website wird über ${hoster.wer}, bereitgestellt. Beim Abruf wird Ihre IP-Adresse an den Hostinganbieter übermittelt und kann dort zu Sicherheitszwecken protokolliert und gespeichert werden. Technisch können außerdem Zeitpunkt, angeforderte Ressource und HTTP-Header (z. B. Browserinformationen) verarbeitet werden. Zweck ist die Bereitstellung, Stabilität und Sicherheit der Website. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte Interesse besteht im sicheren Betrieb der Website. Einzelheiten: ${hoster.link}.</p>
<h2>3. Drittlandübermittlung</h2><p>${hoster.ausland}</p>
<h2>4. Cookies, Tracking und fremde Inhalte</h2><p>Diese Website setzt für Besucher keine Cookies und verwendet keine Analysewerkzeuge. Schriften und Bilder liegen auf der Website selbst. Musik und Videos sind nur verlinkt und nicht eingebettet, deshalb werden beim Besuch keine Daten an Spotify, YouTube oder andere Plattformen übertragen.</p>
<h2>5. Externe Links</h2><p>Links führen unter anderem zu Spotify, Apple Music, YouTube, Instagram, TikTok und Facebook. Beim Anklicken verlassen Sie diese Website; die Zielanbieter verarbeiten Daten nach ihren eigenen Datenschutzbestimmungen.</p>
<h2>6. Kontakt und CD-Bestellung per E-Mail</h2><p>Bei einer Kontaktaufnahme oder Bestellung werden die übermittelten Daten (zum Beispiel Name, E-Mail-Adresse, Lieferanschrift und Nachricht) zur Bearbeitung verwendet. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO bei Bestellungen und vertragsbezogenen Anfragen, sonst Art. 6 Abs. 1 lit. f DSGVO (Interesse an der Beantwortung). Die Lieferanschrift erhält das Versandunternehmen, soweit das für die Zustellung nötig ist. Daten werden gelöscht, sobald der Zweck entfällt, soweit keine gesetzlichen Aufbewahrungspflichten bestehen. Empfänger können die eingesetzten E-Mail-Dienstleister sein.</p>
<h2>7. Ihre Rechte</h2><p>Unter den gesetzlichen Voraussetzungen bestehen Rechte auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung (Art. 18) und Datenübertragbarkeit (Art. 20 DSGVO). Gegen eine auf Art. 6 Abs. 1 lit. f DSGVO gestützte Verarbeitung können Sie aus Gründen Ihrer besonderen Situation jederzeit Widerspruch einlegen (Art. 21 DSGVO). Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren (Art. 77 DSGVO), beispielsweise bei der <a href="https://www.ldi.nrw.de/">Landesbeauftragten für Datenschutz und Informationsfreiheit Nordrhein-Westfalen</a>.</p>`;
