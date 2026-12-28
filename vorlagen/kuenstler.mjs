// Mittlere Welt: Der Künstler
import { h, pfad, liste, absaetze, bild, bildmasse, titelbild, mailto, extern, istLink, kennung, vorhanden, MONATE, heute } from "./hilfen.mjs";
import { fuss, nachbarn } from "./rahmen.mjs";
import { cdteil } from "./cds.mjs";

const TITELFOTO = { quer: "/bilder/start/georg-ibanez.webp", hoch: "/bilder/start/georg-ibanez-hoch.webp", foto: "Matthias Zerres" };
// Wo die sechs Saiten im Foto liegen: oben am Steg, unten am Bildrand (gemessen im Original, 2560 × 1703 Bildpunkte).
// Dazu, um wie viel jede der beiden Fassungen verschoben und verkleinert ist. quelle/js/30-saiten.js zieht dort die beweglichen Saiten.
const STEG = [740, 780, 820.5, 861, 903, 944], BILDRAND = [783.5, 815.5, 850, 884.5, 918, 950.5];
const SAITEN = [[536, 3020 / 3856, 3020, 1334], [-708, 1100 / 1400, 1100, 1338]].map(([dx, m, breite, hoehe]) => ({ masse: [breite, hoehe], saiten: STEG.map((x, i) => [(x + dx) * m, 450.5 * m, (BILDRAND[i] + dx) * m, 1702 * m].map((z) => +z.toFixed(1))) }));

// --- Konzerte ---
export const terminLinks = (t) => `<p class="verweise"><a href="${pfad(t.ics)}" download>In den Kalender</a>${t.adresse ? extern(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t.ort}, ${t.adresse}`)}`, "", "Anfahrt") : ""}${istLink(t.link) ? extern(t.link, "", "Infos und Karten") : ""}</p>`;

const termin = (t) => `<li class="termin" data-tag="${t.d.iso}">
      <p class="wann"><time datetime="${h(t.beginn)}">${t.d.lang}</time><span>${[t.d.wochentag, t.d.zeit].filter(Boolean).join(", ")}</span></p>
      <div><h3>${h(t.titel)}</h3>
        <p class="wo">${[h(t.ort), h(t.adresse)].filter(Boolean).join("<br>")}</p>
        ${t.text ? absaetze(t.text) : ""}
        ${t.eintritt ? `<p>${h(t.eintritt)}</p>` : ""}
        ${terminLinks(t)}</div>
    </li>`;

const jahrgaenge = (jahre) => `<div class="jahre">${jahre.map(([jahr, l]) => `<section><h4>${h(jahr)}</h4><ul>${l.map((k) => `<li><span>${k.monat ? MONATE[k.monat - 1] : ""}</span><b>${h(k.titel)}</b><span>${h(k.ort)}</span></li>`).join("")}</ul></section>`).join("\n")}</div>`;
function frueherTeil(frueher) {
  const nach = new Map();
  for (const k of frueher) nach.set(+k.jahr, [...(nach.get(+k.jahr) || []), k]);
  const jahre = [...nach].sort((a, b) => b[0] - a[0]).map(([j, l]) => [j, [...l].sort((a, b) => (b.monat || 0) - (a.monat || 0))]);
  // Offen steht nur, was noch frisch ist: dieses und letztes Jahr
  const frisch = jahre.filter(([j]) => j >= +heute().slice(0, 4) - 1), rest = jahre.slice(frisch.length);
  return `${frisch.length ? `<h3 class="absatz">Frühere Konzerte</h3>${jahrgaenge(frisch)}` : ""}
    ${rest.length ? `<details class="mehr"><summary>${frisch.length ? "Ältere" : "Frühere"} Konzerte, ${rest.length > 1 ? `${rest.at(-1)[0]} bis ` : ""}${rest[0][0]}</summary>${jahrgaenge(rest)}</details>` : ""}`;
}

// --- Für Veranstalter, auch auf der Seite von ChamberJazz ---
export const pressefotos = (k) => `<a class="knopf leise" href="${mailto(k.email, "Pressefotos", "Hallo Georg,\n\nich brauche druckfähige Fotos für:\n\nVeranstaltung:\nErscheint am:\n\nViele Grüße\n")}">Pressefotos anfragen</a>`;
export const kurztext = (text, id, dazu = "") => `<h3 class="absatz">Kurztext für Programmheft und Presse</h3>
    <p id="${id}">${h(text)}</p>
    <p class="verweise"><button type="button" data-kopieren-von="${id}">Kurztext kopieren</button>${dazu}</p>`;

// --- Fotos in einer Reihe: alle gleich hoch, jedes in seinem eigenen Format ---
const verhaeltnis = (p) => { const m = bildmasse(p); return m ? (m[0] / m[1]).toFixed(3) : 1.5; };
const nachweis = (foto) => (foto ? `<figcaption>Foto: ${h(foto)}</figcaption>` : "");

export function kuenstlerwelt({ kuenstler: k, cds, kontakt }, { kommend, frueher }) {
  const naechstes = kommend[0], eigenes = !!k.eigenes_bild && vorhanden(k.eigenes_bild), titelfoto = eigenes ? k.eigenes_bild_foto : TITELFOTO.foto;
  const [portraet, ...weitere] = liste(k.bilder).filter((b) => vorhanden(b.bild));
  const cd = (titel) => liste(cds.cds).find((c) => kennung(c.titel) === kennung(titel));
  return `
<section class="held held-k${eigenes ? " eigenes" : ""}">
  ${eigenes ? bild(k.eigenes_bild, { alt: kontakt.name, sizes: "(max-width: 999px) 100vw, 56vw", sofort: true }) : titelbild(TITELFOTO.quer, TITELFOTO.hoch, `${kontakt.name} hinter seiner schwarzen Jazzgitarre`, { sizes: "130vw", mehr: ` data-saiten="${h(JSON.stringify(SAITEN))}"` })}
  <div class="held-text">
    <h1>${h(kontakt.name)}</h1>
    <p class="namen">${h(k.zeile)}</p>
    <p class="unter">${h(k.untertitel)}${k.motto ? `<br><span lang="en">„${h(k.motto)}“</span>` : ""}</p>
    ${naechstes ? `<p class="held-termin termin" data-tag="${naechstes.d.iso}">Nächstes Konzert<br><a href="#konzerte">${naechstes.d.lang}, ${h(naechstes.ort)}</a></p>` : ""}
  </div>
</section>
<section class="teil konzerte" id="konzerte">
  <h2>Konzerte</h2>
  <div>
    ${kommend.length ? `<ul class="termine">${kommend.map(termin).join("\n")}</ul>` : ""}
    <p class="leer"${kommend.length ? " hidden" : ""}>Neue Termine folgen in Kürze.</p>
    ${frueher.length ? frueherTeil(frueher) : ""}
  </div>
</section>
${cdteil(cds, kontakt, "platten")}
<section class="ueber" id="ueber">
  ${portraet ? `<figure>${bild(portraet.bild, { alt: portraet.beschreibung, sizes: "(max-width: 760px) 92vw, 40vw" })}${nachweis(portraet.foto)}</figure>` : ""}
  <div class="ueber-text"><h2>Über mich</h2><p class="einstieg">${h(k.einstieg)}</p>${absaetze(k.text)}</div>
</section>
${liste(k.besetzungen).length ? `<section class="mitmusiker" id="mitspieler">
  <h2>Duos und Quartett</h2>
  <ul class="reihe">${liste(k.besetzungen).map((b) => `<li style="--r:${verhaeltnis(b.bild)}">
    ${bild(b.bild, { alt: b.beschreibung, sizes: "(max-width: 760px) 92vw, 42vw" })}
    <h3>${h(b.name)}</h3><p class="namen">${h(b.instrument)}</p>${b.text ? `<p>${h(b.text)}</p>` : ""}
    ${b.cd && cd(b.cd) ? `<p><a href="#cd-${kennung(b.cd)}">Zur CD „${h(cd(b.cd).titel)}“</a></p>` : ""}
    ${b.foto ? `<p class="klein">Foto: ${h(b.foto)}</p>` : ""}
  </li>`).join("\n")}</ul>
</section>` : ""}
${weitere.length ? `<div class="reihe ueber-bilder">${weitere.map((b) => `<figure style="--r:${verhaeltnis(b.bild)}">${bild(b.bild, { alt: b.beschreibung, sizes: "(max-width: 760px) 92vw, 60vw" })}${nachweis(b.foto)}</figure>`).join("\n")}</div>` : ""}
<section class="teil kontakt" id="kontakt">
  <h2>Kontakt</h2>
  <div>
    <p class="unter">${h(kontakt.einladung)}</p>
    <p class="mail"><a href="${h(`mailto:${kontakt.email}`)}">${h(kontakt.email)}</a></p>
    ${kontakt.telefon ? `<p class="mail"><a href="tel:${h(kontakt.telefon.replace(/[^\d+]/g, ""))}">${h(kontakt.telefon)}</a></p>` : ""}
    <p class="verweise"><button type="button" data-kopieren="${h(kontakt.email)}">E-Mail-Adresse kopieren</button></p>
  </div>
</section>
${kontakt.kurztext ? `<section class="teil veranstalter" id="veranstalter">
  <h2>Für Veranstalter</h2>
  <div>
    ${liste(kontakt.besetzungen).length ? `<dl class="besetzungen">${liste(kontakt.besetzungen).map((b) => `<div><dt>${h(b.name)}</dt><dd>${h(b.info)}</dd></div>`).join("")}</dl>` : ""}
    <p class="knoepfe"><a class="knopf" href="${mailto(kontakt.email, "Konzertanfrage", "Hallo Georg,\n\nwir möchten dich gerne für ein Konzert anfragen.\n\nAnlass:\nDatum:\nOrt:\n\nViele Grüße\n")}">Konzert anfragen</a>${pressefotos(kontakt)}</p>
    ${kurztext(kontakt.kurztext, "kurztext", istLink(kontakt.livevideo) ? extern(kontakt.livevideo, "", "Live-Video bei YouTube") : "")}
  </div>
</section>` : ""}
${nachbarn(["ChamberJazz", "chamberjazz/", "Gitarre, Saxophon und Bass"], ["Social", "social/", "Neue Musik, Videos und Profile"])}
${fuss(kontakt, titelfoto ? `Titelfoto: ${titelfoto}` : "")}`;
}
