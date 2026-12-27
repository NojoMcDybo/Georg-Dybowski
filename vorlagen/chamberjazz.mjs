// Linke Welt: das Ensemble ChamberJazz
import { h, pfad, liste, absaetze, bild, bildmasse, titelbild, mailto, extern, istLink, vorhanden } from "./hilfen.mjs";
import { fuss, nachbarn } from "./rahmen.mjs";
import { cdliste } from "./cds.mjs";

const TITELFOTO = { quer: "/bilder/start/chamberjazz-buehne.webp", hoch: "/bilder/start/chamberjazz-buehne-hoch.webp", foto: "Rainer Schlautmann" };

// Fotos in vollen Reihen: Wo eine Reihe endet, wird schon beim Bauen ausgerechnet, einmal für breite und einmal
// für schmale Bildschirme. `breite` ist, wie viele Bildhöhen in eine Reihe passen sollen.
function reihen(formate, breite) {
  const summe = [0], kosten = [0], vorher = [0];
  formate.forEach((r, i) => summe.push(summe[i] + r));
  for (let ende = 1; ende <= formate.length; ende++) {
    kosten[ende] = Infinity;
    for (let anfang = 0; anfang < ende; anfang++) {
      const k = kosten[anfang] + (summe[ende] - summe[anfang] - breite) ** 2;
      if (k < kosten[ende]) { kosten[ende] = k; vorher[ende] = anfang; }
    }
  }
  const enden = new Map();
  for (let ende = formate.length; ende > 0; ende = vorher[ende]) enden.set(ende - 1, Math.max(0, breite * 0.6 - summe[ende] + summe[vorher[ende]])); // was einer fast leeren Reihe fehlt
  return enden;
}
const fotowand = (fotos) => {
  const formate = fotos.map((b) => { const m = bildmasse(b.bild); return m ? m[0] / m[1] : 1.5; }), arten = [["breit", reihen(formate, 5)], ["schmal", reihen(formate, 2.1)]];
  return `<div class="fotos" role="group" aria-label="Fotos">${fotos.map((b, i) => `<button type="button" class="bildknopf" style="--r:${formate[i].toFixed(3)}" data-bild="${i}" data-gross="${h(pfad(b.bild))}" data-text="${h([b.beschreibung, b.foto && `Foto: ${b.foto}`].filter(Boolean).join(". "))}">${bild(b.bild, { alt: b.beschreibung, sizes: "(max-width: 760px) 60vw, 30vw" })}</button>${arten.map(([art, enden]) => (enden.has(i) ? `${enden.get(i) ? `<i class="${art}" style="--r:${enden.get(i).toFixed(3)}"></i>` : ""}<i class="${art} ende"></i>` : "")).join("")}`).join("")}</div>`;
};

export function chamberjazzwelt({ chamberjazz: cj, cds, kontakt }, { kommend }) {
  const konzert = kommend.find((t) => /chamber\s?jazz/i.test(`${t.titel} ${t.text}`));
  const eigenes = !!cj.eigenes_bild && vorhanden(cj.eigenes_bild), titelfoto = eigenes ? cj.eigenes_bild_foto : TITELFOTO.foto;
  const fotos = liste(cj.bilder).filter((b) => vorhanden(b.bild)), hatCds = liste(cds.cds).some((c) => c.art === "ChamberJazz");
  const namen = [...new Set(fotos.map((b) => b.foto).filter(Boolean))];
  return `
<section class="held held-cj${eigenes ? " eigenes" : ""}">
  <div class="titelzeile"><h1>ChamberJazz</h1><p class="namen">${liste(cj.musiker).map((m) => `<span>${h(m.name)}</span>`).join(" ")}</p></div>
  ${eigenes ? bild(cj.eigenes_bild, { alt: "Das Ensemble ChamberJazz", sofort: true }) : titelbild(TITELFOTO.quer, TITELFOTO.hoch, "Georg Dybowski mit Gitarre und Matthias Keidel mit Saxophon auf der Bühne")}
</section>
<section class="teil ensemble" id="klang">
  <h2>Das Ensemble</h2>
  <div>
    <p class="unter">${h(cj.untertitel)}</p>
    ${konzert ? `<p class="held-termin termin" data-tag="${konzert.d.iso}">Nächstes Konzert<br><a href="${pfad("")}#konzerte">${konzert.d.lang}, ${h(konzert.ort)}</a></p>` : ""}
    ${liste(cj.fragen).map((f) => `<h3 class="absatz">${h(f.frage)}</h3>${absaetze(f.antwort)}`).join("\n    ")}
  </div>
</section>
${liste(cj.musiker).length ? `<section class="musiker" id="musiker">
  <h2>Musiker</h2>
  <ul>${liste(cj.musiker).map((m) => `<li><figure>${bild(m.bild, { alt: m.name, sizes: "(max-width: 760px) 92vw, 32vw" })}${cj.musiker_foto ? `<figcaption>Foto: ${h(cj.musiker_foto)}</figcaption>` : ""}</figure><h3>${h(m.name)}</h3><p class="namen">${h(m.instrument)}</p>${absaetze(m.text)}</li>`).join("\n")}</ul>
  ${cj.gast && vorhanden(cj.gastbild) ? `<figure class="gast">${bild(cj.gastbild, { alt: "ChamberJazz als Quartett mit Trompete", sizes: "(max-width: 1400px) 92vw, 1240px" })}<figcaption>${h(cj.gast)}${cj.gastbild_foto ? ` Foto: ${h(cj.gastbild_foto)}` : ""}</figcaption></figure>` : ""}
</section>` : ""}
${liste(cj.abende).length ? `<section class="teil" id="abende">
  <h2>Besondere Konzerte</h2>
  <ul class="abende">${[...liste(cj.abende)].sort((a, b) => (parseInt(b.jahr) || 0) - (parseInt(a.jahr) || 0)).map((a) => `<li><span class="jahr">${h(a.jahr)}</span><div><h3>${h(a.titel)}</h3><p class="wo">${h(a.ort)}</p>${a.text ? `<p>${h(a.text)}</p>` : ""}</div></li>`).join("\n")}</ul>
</section>` : ""}
${hatCds ? `<section class="teil" id="cj-platten">
  <h2>CDs</h2>
  <div>${cdliste(cds, kontakt, { nur: (c) => c.art === "ChamberJazz", vorsatz: "cj-cd-", mitNamen: false })}</div>
</section>` : ""}
${liste(cj.presse).length ? `<section class="teil" id="presse">
  <h2>Pressestimmen</h2>
  <div class="presse">${liste(cj.presse).map((p) => `<blockquote><p>„${h(p.zitat)}“</p><cite>${h(p.quelle)}</cite></blockquote>`).join("\n")}</div>
</section>` : ""}
${cj.einladung_text ? `<section class="teil" id="einladen">
  <h2>Für Veranstalter</h2>
  <div>${absaetze(cj.einladung_text)}
    <p class="knoepfe"><a class="knopf" href="${mailto(kontakt.email, "Konzertanfrage ChamberJazz", "Hallo Georg,\n\nwir möchten ChamberJazz gerne einladen.\n\nAnlass:\nDatum:\nOrt und Raum:\n\nViele Grüße\n")}">Konzert anfragen</a></p>
    <p class="verweise">${istLink(cj.einladung_video) ? extern(cj.einladung_video, "", "Video von ChamberJazz") : ""}${kontakt.kurztext ? `<a href="${pfad("")}#veranstalter">Kurztext und Pressefotos</a>` : ""}</p>
  </div>
</section>` : ""}
${fotos.length ? `<section class="bilder" id="bilder">
  <h2>Fotos</h2>
  ${fotowand(fotos)}
  ${namen.length ? `<p class="fotos-von">Fotos: ${h(namen.join(", "))}</p>` : ""}
</section>` : ""}
${nachbarn(null, ["Der Künstler", "", "Konzerte, CDs und Kontakt"])}
${fuss(kontakt, titelfoto ? `Titelfoto: ${titelfoto}` : "")}`;
}
