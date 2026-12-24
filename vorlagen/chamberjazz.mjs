// Linke Welt: das Ensemble ChamberJazz
import { h, pfad, liste, absaetze, bild, symbol, zeile, mailto, extern, istLink, kennung, vorhanden, zahlwort, gross } from "./hilfen.mjs";
import { fuss } from "./rahmen.mjs";
import { nachbarn, proben } from "./kuenstler.mjs";

// Das eine Foto, aus dem beide Musiker freigestellt sind. Setzt Georg ein eigenes Titelfoto ein, steht es stattdessen da.
const TITELFOTO = { links: "/bilder/start/duo-georg.webp", rechts: "/bilder/start/duo-matthias.webp", foto: "Rainer Schlautmann" };

export function chamberjazzwelt({ chamberjazz: cj, cds, kontakt }, { kommend }) {
  const platten = liste(cds.cds).map((c, nr) => ({ ...c, nr })).filter((c) => c.art === "ChamberJazz");
  const konzert = kommend.find((t) => /chamber\s?jazz/i.test(`${t.titel} ${t.text}`));
  const eigenes = !!cj.eigenes_bild && vorhanden(cj.eigenes_bild), titelfoto = eigenes ? cj.eigenes_bild_foto : TITELFOTO.foto;
  const hoerbar = platten.find((c) => proben(c).length), anzahl = liste(cj.musiker).length;
  const fotografen = [...new Set([titelfoto, cj.musiker_foto, cj.gastbild_foto, ...liste(cj.bilder).map((b) => b.foto)].filter(Boolean))];
  const cover = (c) => bild(c.cover, { klasse: "cover", sizes: "(max-width: 1000px) 46vw, 20vw" });
  const anfrage = mailto(kontakt.email, "Konzertanfrage ChamberJazz", "Hallo Georg,\n\nwir möchten ChamberJazz gerne einladen.\n\nAnlass:\nDatum:\nOrt und Raum:\n\nViele Grüße\n");
  return `
<section class="held held-cj${eigenes ? " mit-foto" : ""}">
  <h1 class="name"><span>Chamber</span><span>Jazz</span></h1>
  <div class="gespraech" aria-hidden="true"></div>
  ${eigenes ? `<div class="figur figur-ganz">${bild(cj.eigenes_bild, { alt: "Das Ensemble ChamberJazz", sofort: true })}</div>` : `<div class="figur figur-l">${bild(TITELFOTO.links, { alt: "Georg Dybowski spielt Gitarre", sizes: "(max-width: 760px) 90vw, 70vh", sofort: true })}</div>
  <div class="figur figur-r">${bild(TITELFOTO.rechts, { alt: "Matthias Keidel spielt Saxophon", sizes: "(max-width: 760px) 55vw, 45vh", sofort: true })}</div>`}
  <div class="held-text">
    ${zeile(cj.zeile)}
    <p class="unter">${h(cj.untertitel)}</p>
    <p class="knoepfe">${hoerbar ? `<a class="knopf" href="#cj-platten" data-auflegen="${hoerbar.nr}">${symbol("spielen")}Hineinhören</a>` : platten.length ? `<a class="knopf" href="#cj-platten">CDs ansehen</a>` : ""}${konzert ? `<a class="knopf leise termin" data-tag="${konzert.d.iso}" href="${pfad("")}#konzerte">Konzert am ${konzert.d.tag}. ${konzert.d.monatName}</a>` : ""}</p>
  </div>
  ${titelfoto ? `<p class="fotonachweis">Foto: ${h(titelfoto)}</p>` : ""}
</section>
<section class="klang" id="klang">
  <p class="einstieg">${h(cj.einstieg)}</p>
  <div class="stimmen" aria-hidden="true"><canvas></canvas><ul><li>Saxophon</li><li>Gitarre</li><li>Bass</li></ul></div>
  <div class="klang-text">
    <div class="klang-haupt">${absaetze(cj.text)}</div>
    <dl class="fragen">${liste(cj.fragen).map((f) => `<div><dt>${h(f.frage)}</dt><dd>${h(f.antwort)}</dd></div>`).join("\n")}</dl>
  </div>
</section>
<section class="musiker" id="musiker">
  <header>${zeile("Die Musiker")}<h2>${anzahl > 1 ? `${gross(zahlwort(anzahl))} Stimmen, ein Gespräch.` : "Im Gespräch."}</h2></header>
  <ul>${liste(cj.musiker).map((m) => `<li><figure>${bild(m.bild, { alt: m.name, sizes: "(max-width: 760px) 88vw, 32vw" })}</figure><h3>${h(m.name)}</h3><p class="mit">${h(m.instrument)}</p><p>${h(m.text)}</p></li>`).join("\n")}</ul>
  ${cj.gast && vorhanden(cj.gastbild) ? `<figure class="gast">${bild(cj.gastbild, { alt: "Das Ensemble ChamberJazz", sizes: "100vw" })}<figcaption>${h(cj.gast)}</figcaption></figure>` : ""}
</section>
${platten.length ? `<section class="cj-platten" id="cj-platten">
  <header>${zeile("Platten")}<h2>${platten.length > 1 ? `${gross(zahlwort(platten.length))} CDs` : "Eine CD"}${hoerbar ? " zum Hineinhören" : ""}.</h2></header>
  <ul>${platten.map((c) => {
    return `<li>
    ${proben(c).length ? `<button type="button" class="auflegen" data-auflegen="${c.nr}" aria-label="${h(`${c.titel} anhören`)}"><span class="scheibe" aria-hidden="true"></span>${cover(c)}<span class="auflegen-zeichen">${symbol("spielen")}${symbol("pause")}</span></button>` : `<div class="auflegen">${cover(c)}</div>`}
    <h3>${h(c.titel)}</h3><p>${h(c.text)}</p>
    <p class="cj-kauf">${c.lieferbar ? `<a class="textknopf" href="${pfad("bestellen/")}#${kennung(c.titel)}" data-bestellen>CD bestellen · ${h(cds.preis)}</a>` : `<span class="schild">Ausverkauft</span>`}${istLink(c.anhoeren) ? extern(c.anhoeren, "textknopf", "Ganz anhören") : ""}</p>
  </li>`; }).join("\n")}</ul>
  <p class="platten-fuss">Jede lieferbare CD kostet ${h(cds.preis)} ${h(cds.versandhinweis)}. <a href="${pfad("bestellen/")}" data-bestellen>So läuft die Bestellung</a></p>
</section>` : ""}
${liste(cj.abende).length ? `<section class="abende" id="abende">
  <header>${zeile("Besondere Abende")}<h2>${h(cj.abende_titel)}</h2></header>
  <ul>${[...liste(cj.abende)].sort((a, b) => (parseInt(b.jahr) || 0) - (parseInt(a.jahr) || 0)).map((a) => `<li><span class="jahr">${h(a.jahr)}</span><h3>${h(a.titel)}</h3><p class="wo">${h(a.ort)}</p><p>${h(a.text)}</p></li>`).join("\n")}</ul>
</section>` : ""}
${liste(cj.presse).length ? `<section class="presse" aria-label="Pressestimmen">${liste(cj.presse).map((p) => `<blockquote><p>„${h(p.zitat)}“</p><cite>${h(p.quelle)}</cite></blockquote>`).join("\n")}</section>` : ""}
${cj.einladung_titel ? `<section class="einladen" id="einladen">
  <header>${zeile("Für Veranstalter")}<h2>${h(cj.einladung_titel)}</h2></header>
  <div>${absaetze(cj.einladung_text)}
    <p class="knoepfe"><a class="knopf" href="${anfrage}">${symbol("brief")}Konzert anfragen</a>${istLink(cj.einladung_video) ? extern(cj.einladung_video, "knopf leise", `${symbol("spielen")}Video ansehen`) : ""}${kontakt.kurztext ? `<a class="knopf leise" href="${pfad("")}#veranstalter">Kurztext und Pressefotos</a>` : ""}</p>
  </div>
</section>` : ""}
${liste(cj.bilder).length ? `<section class="bilder" id="bilder">
  <header>${zeile("Bilder")}<h2>${h(cj.bilder_titel)}</h2></header>
  <div class="streifen" tabindex="0" role="group" aria-label="Bilder vom Ensemble, seitlich verschiebbar"><ul>${liste(cj.bilder).map((b, i) => `<li><button type="button" class="bildknopf" data-bild="${i}" data-gross="${h(pfad(b.bild))}" data-text="${h([b.beschreibung, b.foto && `Foto: ${b.foto}`].filter(Boolean).join(". "))}">${bild(b.bild, { alt: b.beschreibung, sizes: "(max-width: 760px) 80vw, 50vw" })}</button></li>`).join("")}</ul></div>
</section>` : ""}
${nachbarn("", "", "", "Der Künstler", "", "Konzerte, Platten, Kontakt")}
${fuss(kontakt, fotografen.length ? `Fotos: ${fotografen.join(", ")}` : "")}`;
}
