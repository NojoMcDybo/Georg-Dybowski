// Mittlere Welt: Der Künstler
import { h, pfad, liste, absaetze, bild, bildmasse, symbol, zeile, mailto, extern, istLink, kennung, akkord, vorhanden, dauer, MONATE } from "./hilfen.mjs";
import { fuss } from "./rahmen.mjs";
import { fehltZumBestellen, kaufknopf } from "./recht.mjs";

const SAITEN = ["e", "B", "G", "D", "A", "E"];
// Lage der sechs Saiten im freigestellten Gitarrenfoto (2000 × 1330 Bildpunkte): Steg oben, Bildkante unten.
// Von links nach rechts: hohe e-Saite bis tiefe E-Saite. Setzt Georg ein eigenes Titelfoto ein, entfällt die Zeichnung.
const TITELFOTO = { bild: "/bilder/start/georg-gitarre.webp", foto: "Matthias Zerres" };
const SAITEN_IM_BILD = [[576, 352, 609, 1330], [609, 352, 636, 1330], [641, 350, 664, 1330], [673, 353, 690, 1330], [706, 348, 716, 1330], [739, 344, 742, 1330]];

export const terminLinks = (t) => `<p class="knoepfe klein">
      <a class="knopf leise" href="${pfad(t.ics)}" download>${symbol("kalender")}In den Kalender</a>
      ${t.adresse ? extern(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t.ort}, ${t.adresse}`)}`, "knopf leise", `${symbol("weg")}Anfahrt`) : ""}
      ${istLink(t.link) ? extern(t.link, "knopf", "Infos und Karten") : ""}
    </p>`;

// Ein Datum hat sechs Ziffern, eine Gitarre sechs Saiten: TT.MM.JJ als Griff, oben die hohe e-Saite.
const tabulatur = (d, gross) => {
  const name = akkord(d.griff), teil = ["Tag", "", "Monat", "", "Jahr", ""];
  return `<div class="tab${gross ? " gross" : ""}" data-griff="${d.griff}">
      <ol aria-label="Das Datum ${d.kurz} als Gitarrengriff">${[...d.griff].map((z, i) => `<li data-saite="${i}"><span class="nur-vorlesen">${SAITEN[i]}-Saite, Bund </span><b>${z}</b>${gross && teil[i] ? `<i aria-hidden="true">${teil[i]}</i>` : ""}</li>`).join("")}</ol>
      <button class="zupfen" type="button" data-griff="${d.griff}">${symbol("ton")}<span>${name ? `So klingt der ${d.tag}. ${d.monatName}: <b>${h(name)}</b>` : `So klingt der ${d.tag}. ${d.monatName}`}</span></button>
    </div>`;
};

// --- Frühere Konzerte: jedes Konzert ein Ton. Pro Jahr ein spielbarer Griff, die Töne sind ein Zupfmuster darauf. ---
// Griffe von der tiefen E- zur hohen e-Saite, x wird nicht gespielt. Der letzte (D7) löst sich in Gmaj7 auf.
const GRIFFE = ["3x0002", "020002", "x32000", "xx0230", "x20202", "022030", "x05500", "xx0213", "3x0202", "x32002", "x02010", "x31213", "x24032", "xx0212"];
const MUSTER = { 1: [0], 2: [0, 3], 3: [0, 2, 3], 4: [0, 2, 3, 4], 5: [0, 2, 3, 4, 3], 6: [0, 2, 3, 4, 3, 2] };
// Die Noten der kommenden Konzerte stehen schon mit im letzten Takt, damit das Stück nicht in der Vergangenheit endet.
function archiv(frueher, kommend) {
  const jahre = (liste) => { const j = new Map(); for (const k of liste) j.set(+k.jahr, [...(j.get(+k.jahr) || []), k]); return [...j].sort((a, b) => a[0] - b[0]); };
  const folge = jahre(frueher), bald = kommend.map((t) => ({ jahr: t.d.jahr, monat: +t.d.iso.slice(5, 7), titel: t.titel, ort: t.ort, tag: t.d.iso }));
  const takte = jahre([...frueher, ...bald]).map(([jahr, konzerte], nr) => {
    const g = [...GRIFFE[nr % GRIFFE.length]].map((b, i) => ({ saite: 5 - i, bund: b })).filter((x) => x.bund !== "x");
    const stimmen = g.length > 4 ? [g[0], ...g.slice(-4)] : g; // Bass und die vier hohen Saiten
    const zeitlich = [...konzerte].sort((a, b) => (a.monat || 0) - (b.monat || 0));
    const noten = zeitlich.map((k, i) => {
      const m = MUSTER[Math.min(6, zeitlich.length)], t = stimmen[Math.min(stimmen.length - 1, m[i % m.length])];
      const wann = `${k.monat ? MONATE[k.monat - 1] + " " : ""}${jahr}`;
      return `<li><button type="button" class="note${k.tag ? " kommt" : ""}"${k.tag ? ` data-tag="${k.tag}"` : ""} style="--s:${t.saite}" data-saite="${t.saite}" data-bund="${t.bund}" data-wann="${h(wann)}" data-was="${h(k.titel)}" data-wo="${h(k.ort)}" aria-label="${h(`${wann}: ${k.titel}, ${k.ort}. Bund ${t.bund}`)}">${t.bund}</button></li>`;
    }).join("");
    return `<li class="takt"><span class="jahr">${jahr}</span><ol>${noten}</ol></li>`;
  }).join("\n");
  const alsListe = [...folge].reverse().map(([jahr, l]) => `<div class="jahrgang"><h4>${jahr}</h4><ul>${[...l].sort((a, b) => (b.monat || 0) - (a.monat || 0)).map((k) => `<li>${h(k.titel)}<span>${h(k.ort)}</span></li>`).join("")}</ul></div>`).join("\n");
  return `<div class="archiv">
    <div class="archiv-kopf">
      <div><h3>Jedes Konzert ein Ton</h3><p class="unter">${frueher.length} Abende seit ${folge[0]?.[0] ?? ""}, aufgeschrieben als Gitarrentabulatur.</p></div>
      <button class="knopf leise" type="button" data-archiv="spielen">${symbol("spielen")}${symbol("pause")}<span>Abspielen</span></button>
    </div>
    <div class="notenblatt" tabindex="0" role="group" aria-label="Frühere Konzerte als Tabulatur, seitlich verschiebbar"><div class="bogen"><div class="linien" aria-hidden="true">${"<i></i>".repeat(6)}</div><ol>${takte}</ol></div></div>
    <p class="archiv-info" aria-hidden="true"><b></b><span>Jede Zahl ist ein Abend${bald.length === 1 ? ", die im Kreis kommt noch" : bald.length ? ", die in den Kreisen kommen noch" : ""}. Tipp eine an.</span></p>
    <details class="aufklappen"><summary>Alle Konzerte als Liste</summary><div class="jahrgaenge">${alsListe}</div></details>
  </div>`;
}

// --- Platten ---
export const proben = (c) => liste(c.hoerproben).filter((p) => vorhanden(p.datei));
// Alle Platten als Daten für den Plattenspieler, auf jeder der drei Seiten
export const plattendaten = (cds) => `<script type="application/json" id="plattendaten">${JSON.stringify(liste(cds.cds).map((c) => ({ titel: c.titel, mit: c.mit, art: c.art, cover: pfad(c.cover), proben: proben(c).map((p) => ({ titel: p.titel, datei: pfad(p.datei), dauer: dauer(p.datei) })) }))).replace(/</g, "\\u003c")}</script>`;
const plattenListe = (cds, kontakt) => liste(cds.cds).map((c, i) => {
  return `<li class="platte" id="platte-${kennung(c.titel)}" data-nr="${i}" data-art="${h(c.art || "")}">
      ${bild(c.cover, { klasse: "cover", sizes: "(max-width: 700px) 60vw, 260px" })}
      <div class="platteninfo">
        <p class="mit">${h(c.mit)}</p>
        <h3>${h(c.titel)}</h3>
        ${c.text ? `<p>${h(c.text)}</p>` : ""}
        <ul class="hoerproben">${proben(c).map((p, n) => `<li><button type="button" class="probe" data-platte="${i}" data-probe="${n}" data-datei="${h(pfad(p.datei))}"><span class="probe-knopf">${symbol("spielen")}${symbol("pause")}</span><span class="probe-titel">${h(p.titel)}</span><span class="probe-zeit"></span></button><noscript><audio controls preload="none" src="${h(pfad(p.datei))}"></audio></noscript></li>`).join("")}</ul>
        ${c.besetzung ? `<p class="besetzung">${h(c.besetzung)}</p>` : ""}
        <p class="knoepfe">${kaufknopf(kontakt, cds, c, "knopf", symbol("brief"))}${istLink(c.anhoeren) ? extern(c.anhoeren, "knopf leise", "Ganz anhören") : ""}</p>
      </div>
    </li>`;
}).join("\n");

const plattenteil = (cds, kontakt) => {
  const alle = liste(cds.cds), arten = [...new Set(alle.map((c) => c.art).filter(Boolean))], anzahl = alle.reduce((n, c) => n + proben(c).length, 0);
  return `<section class="platten dunkelgruen" id="platten" data-ton="gruen">
  <header class="platten-kopf">
    <div>${zeile(`${alle.length} CDs${anzahl ? `, ${anzahl} Hörproben` : ""}`)}<h2>${h(cds.titel)}</h2></div>
    <div class="platten-wahl">
      <div class="chips" role="group" aria-label="Platten auswählen"><button type="button" class="chip" aria-pressed="true" data-art="">Alle</button>${arten.map((a) => `<button type="button" class="chip" aria-pressed="false" data-art="${h(a)}">${h(a)}</button>`).join("")}</div>
      <button type="button" class="chip ansicht" aria-pressed="false">${symbol("liste")}${symbol("faecher")}<span>Als Liste</span></button>
    </div>
  </header>
  <div class="faecher" role="group" aria-label="Plattenhüllen"></div>
  <div class="tisch">
    <div class="dreher" aria-hidden="true">
      <div class="teller"><div class="scheibe"><canvas class="rille" width="840" height="840"></canvas><img class="etikett" alt=""></div><span class="glanz"></span><span class="dorn"></span></div>
      <svg class="arm" viewBox="0 0 120 420"><circle cx="60" cy="60" r="38" class="arm-sockel"/><circle cx="60" cy="60" r="27" class="arm-ring"/><g class="arm-dreh"><path d="M60 26V60" class="arm-rohr"/><rect x="45" y="2" width="30" height="34" rx="6" class="arm-gewicht"/><path d="M60 60V300C60 322 56 330 48 342" class="arm-rohr"/><path d="M50 332L60 339 42 379 26 370Z" class="arm-kopf"/><path d="M33 375V384" class="arm-nadel"/><rect x="20" y="40" width="80" height="350" fill="transparent"/></g><circle cx="60" cy="60" r="11" class="arm-lager"/></svg>
      <span class="dreher-schild">33<i>1/3</i></span>
      <span class="dreher-licht"></span>
    </div>
    <div class="auslage" aria-live="polite"></div>
  </div>
  <ol class="plattenliste">${plattenListe(cds, kontakt)}</ol>
  <p class="platten-fuss">Jede lieferbare CD kostet ${h(cds.preis)} ${h(cds.versandhinweis)}. <a href="${pfad("bestellen/")}" data-bestellen>So läuft die Bestellung</a></p>
</section>`;
};

// Bilder neben dem Text: das erste und dritte rechts, das zweite links unter dem Text, alle weiteren in einer Reihe darunter
const ueberBild = (b, nr, sizes) => `<figure class="ueber-bild ueber-bild-${nr}">${bild(b.bild, { alt: b.beschreibung, sizes })}${b.foto ? `<figcaption>Foto: ${h(b.foto)}</figcaption>` : ""}</figure>`;
const ueberBilder = (k, ...nummern) => nummern.map((nr) => (liste(k.bilder)[nr - 1] ? ueberBild(liste(k.bilder)[nr - 1], nr, "(max-width: 760px) 92vw, 46vw") : "")).join("\n");

export function kuenstlerwelt({ kuenstler: k, cds, kontakt }, { kommend, frueher }) {
  const [naechstes, ...weitere] = kommend;
  const eigenes = !!k.eigenes_bild && vorhanden(k.eigenes_bild), titelfoto = eigenes ? { bild: k.eigenes_bild, foto: k.eigenes_bild_foto } : TITELFOTO;
  const mitProben = liste(cds.cds).some((c) => proben(c).length);
  const [vor, ...nach] = String(kontakt.name).split(" ");
  return `
<section class="held held-k ${eigenes ? "mit-foto" : "mit-saiten"}">
  <h1 class="name"><span>${h(vor)}</span> <span>${h(nach.join(" "))}</span></h1>
  <div class="figur"${eigenes ? "" : ` data-saiten="${h(JSON.stringify(SAITEN_IM_BILD))}" data-masse="${bildmasse(TITELFOTO.bild).join(",")}"`}>${bild(titelfoto.bild, { alt: eigenes ? kontakt.name : `${kontakt.name} mit seiner Jazzgitarre`, sizes: eigenes ? "(max-width: 999px) 100vw, 55vw" : "(max-width: 760px) 190vw, 150vh", sofort: true })}</div>
  <div class="held-text">
    ${zeile(k.zeile)}
    <p class="unter">${h(k.untertitel)}</p>
    ${k.motto ? `<p class="motto" lang="en">„${h(k.motto)}“</p>` : ""}
    <p class="knoepfe"><a class="knopf" href="#platten">${mitProben ? `${symbol("spielen")}Platte auflegen` : "CDs ansehen"}</a><a class="knopf leise${naechstes ? " termin" : ""}" href="#konzerte"${naechstes ? ` data-tag="${naechstes.d.iso}">Konzert am ${naechstes.d.tag}. ${naechstes.d.monatName}` : ">Konzerte"}</a></p>
  </div>
  ${titelfoto.foto ? `<p class="fotonachweis">Foto: ${h(titelfoto.foto)}</p>` : ""}
</section>
<section class="konzerte" id="konzerte">
  ${naechstes ? `<article class="naechstes termin" data-tag="${naechstes.d.iso}">
    <div class="neben">${zeile("Nächstes Konzert")}<p class="countdown" data-tag="${naechstes.d.iso}"></p></div>
    <h2><time datetime="${h(naechstes.beginn)}">${naechstes.d.wochentag}, <span>${naechstes.d.tag}. ${naechstes.d.monatName}</span></time></h2>
    <div class="konzert-text">
      <p class="wann">${naechstes.d.jahr}${naechstes.d.zeit ? `, ${naechstes.d.zeit}` : ""}${naechstes.eintritt ? ` <span class="schild">${h(naechstes.eintritt)}</span>` : ""}</p>
      <h3>${h(naechstes.titel)}</h3>
      <p class="wo">${[h(naechstes.ort), h(naechstes.adresse)].filter(Boolean).join("<br>")}</p>
      ${naechstes.text ? absaetze(naechstes.text) : ""}
      ${terminLinks(naechstes)}
    </div>
    ${tabulatur(naechstes.d, true)}
  </article>` : `<header class="ohne-termin">${zeile("Konzerte")}<h2>Neue Termine folgen in Kürze.</h2></header>`}
  <p class="leer" hidden>Neue Termine folgen in Kürze.</p>
  ${weitere.length ? `<ul class="weitere">${weitere.map((t) => `<li class="termin" data-tag="${t.d.iso}">
    <time datetime="${h(t.beginn)}"><b>${t.d.tag}. ${t.d.monatName}</b><span>${t.d.wochentag}, ${t.d.jahr}${t.d.zeit ? ` · ${t.d.zeit}` : ""}</span></time>
    <div><h3>${h(t.titel)}</h3><p class="wo">${[h(t.ort), h(t.adresse), h(t.eintritt)].filter(Boolean).join(" · ")}</p>${t.text ? absaetze(t.text) : ""}${terminLinks(t)}</div>
    ${tabulatur(t.d, false)}
  </li>`).join("\n")}</ul>` : ""}
  ${frueher.length ? archiv(frueher, kommend) : ""}
</section>
${plattenteil(cds, kontakt)}
<section class="ueber" id="ueber">
  <p class="einstieg">${h(k.einstieg)}</p>
  <div class="ueber-raster">
    <div class="ueber-spalte"><div class="ueber-text">${zeile("Über mich")}${absaetze(k.text)}</div>${ueberBilder(k, 2)}</div>
    <div class="ueber-spalte">${ueberBilder(k, 1, 3)}</div>
  </div>
  ${liste(k.bilder).length > 3 ? `<div class="ueber-mehr">${liste(k.bilder).slice(3).map((b, i) => ueberBild(b, i + 4, "(max-width: 760px) 92vw, 30vw")).join("\n")}</div>` : ""}
</section>
${liste(k.besetzungen).length ? `<section class="mitspieler" id="mitspieler">
  <header>${zeile("Mit wem ich spiele")}<h2>${h(k.mitspieler_titel)}</h2></header>
  <ul>${liste(k.besetzungen).map((b) => { const nr = b.cd ? liste(cds.cds).findIndex((c) => kennung(c.titel) === kennung(b.cd)) : -1; return `<li>
    <figure>${bild(b.bild, { alt: b.beschreibung, sizes: "(max-width: 760px) 86vw, 32vw" })}${b.foto ? `<figcaption>Foto: ${h(b.foto)}</figcaption>` : ""}</figure>
    <h3>${h(b.name)}</h3><p class="mit">${h(b.instrument)}</p><p>${h(b.text)}</p>
    ${nr >= 0 ? `<button type="button" class="textknopf" data-auflegen="${nr}">${proben(cds.cds[nr]).length ? `${symbol("spielen")}„${h(cds.cds[nr].titel)}“ auflegen` : `„${h(cds.cds[nr].titel)}“ ansehen`}</button>` : ""}
  </li>`; }).join("\n")}</ul>
</section>` : ""}
<section class="kontakt" id="kontakt">
  <header>${zeile("Kontakt")}<h2>${h(kontakt.einladung)}</h2></header>
  <p class="mail"><a href="${mailto(kontakt.email, "Nachricht über die Website").split("?")[0]}">${h(kontakt.email)}</a><button type="button" class="kopieren" data-kopieren="${h(kontakt.email)}" aria-label="E-Mail-Adresse kopieren">${symbol("kopieren")}</button></p>
  ${kontakt.telefon ? `<p class="mail telefon"><a href="tel:${h(kontakt.telefon.replace(/[^\d+]/g, ""))}">${h(kontakt.telefon)}</a></p>` : ""}
  <div class="kontakt-wege">
    <a class="weg" href="${mailto(kontakt.email, "Konzertanfrage", "Hallo Georg,\n\nwir möchten dich gerne für ein Konzert anfragen.\n\nAnlass:\nDatum:\nOrt:\n\nViele Grüße\n")}"><b>Konzert anfragen</b><span>Mit Vorlage für Anlass, Datum und Ort</span>${symbol("pfeil")}</a>
    <a class="weg" href="#platten"><b>${fehltZumBestellen(kontakt, cds).length ? "CDs ansehen" : "CD bestellen"}</b><span>${fehltZumBestellen(kontakt, cds).length ? "Bald bestellbar" : `${h(cds.preis)} ${h(cds.versandhinweis)}`}</span>${symbol("pfeil")}</a>
    <a class="weg" href="${mailto(kontakt.email, "Hallo Georg")}"><b>Einfach schreiben</b><span>Ich freue mich über jede Nachricht</span>${symbol("pfeil")}</a>
  </div>
  ${kontakt.kurztext ? `<div class="veranstalter" id="veranstalter">
    <div>${zeile("Für Veranstalter und Presse")}<h3>${h(kontakt.veranstalter_titel)}</h3>
      <ul class="besetzungsliste">${liste(kontakt.besetzungen).map((b) => `<li><b>${h(b.name)}</b><span>${h(b.info)}</span></li>`).join("")}</ul>
      <p class="knoepfe klein"><a class="knopf leise" href="${mailto(kontakt.email, "Pressefotos", "Hallo Georg,\n\nich brauche druckfähige Fotos für:\n\nVeranstaltung:\nErscheint am:\n\nViele Grüße\n")}">${symbol("brief")}Pressefotos anfragen</a>${istLink(kontakt.livevideo) ? extern(kontakt.livevideo, "knopf leise", `${symbol("spielen")}Live-Video ansehen`) : ""}</p>
    </div>
    <div class="kurztext"><p id="kurztext">${h(kontakt.kurztext)}</p><button type="button" class="textknopf" data-kopieren-von="kurztext">${symbol("kopieren")}<span>Kurztext kopieren</span></button></div>
  </div>` : ""}
</section>
${nachbarn("ChamberJazz", "chamberjazz/", "Drei Instrumente im Gespräch", "Social", "social/", "Neue Musik, Videos, Garden Gates")}
${fuss(kontakt, `Fotos: ${[...new Set([titelfoto.foto, ...liste(k.bilder).map((b) => b.foto), ...liste(k.besetzungen).map((b) => b.foto)].filter(Boolean))].join(", ")}`)}`;
}

// Am Ende jeder Welt: die Türen zu den Nachbarn
export const nachbarn = (l, lp, lt, r, rp, rt) => `<nav class="nachbarn" aria-label="Weiter zu den anderen Welten">
  ${l ? `<a class="tuer tuer-l" href="${pfad(lp)}"><span>${symbol("pfeil")}</span><b>${l}</b><small>${lt}</small></a>` : ""}
  ${r ? `<a class="tuer tuer-r" href="${pfad(rp)}"><b>${r}</b><small>${rt}</small><span>${symbol("pfeil")}</span></a>` : ""}
</nav>`;

