// Rechte Welt: Social, also alles außerhalb dieser Website
import { h, pfad, liste, bild, titelbild, symbol, marke, extern, istLink, MONATE, heute, vorhanden } from "./hilfen.mjs";
import { fuss, nachbarn } from "./rahmen.mjs";

const TITELFOTO = { quer: "/bilder/start/takamine-blau.webp", hoch: "/bilder/start/takamine-blau-hoch.webp", foto: "Maic Schulte" };
const ZEILEN = 12; // so viele Veröffentlichungen stehen zuerst da

const wann = (d) => { const [j, m] = String(d).split("-"); return `${MONATE[m - 1]} ${j}`; };
const reihe = (v) => (/chamberjazz/i.test(v.von) ? "ChamberJazz" : /garden gates/i.test(v.von) ? "Garden Gates" : v.von === "Georg Dybowski" ? "Solo" : "Mit anderen");
const stueck = (v, mehr = "") => `<li data-reihe="${reihe(v)}"${mehr}>${extern(v.link, "stueck", `${bild(v.bild, { alt: "", sizes: "(max-width: 760px) 30vw, 190px" })}<b>${h(v.titel)}</b><span>${h(v.von)}</span><span>${v.typ === "Single" ? "" : `${h(v.typ)}, `}${wann(v.datum)}</span>`)}</li>`;

export function socialwelt({ musik: m, kontakt }, { neu }) {
  const da = neu.filter((v) => v.datum <= heute()), reihen = ["Solo", "Mit anderen", "ChamberJazz", "Garden Gates"].filter((r) => da.some((v) => reihe(v) === r));
  const garten = da.filter((v) => reihe(v) === "Garden Gates"), kanaele = liste(m.kanaele).filter((k) => liste(k.videos).length);
  const eigenes = !!m.eigenes_bild && vorhanden(m.eigenes_bild), titelfoto = eigenes ? m.eigenes_bild_foto : TITELFOTO.foto;
  const profile = liste(kontakt.plattformen).filter((p) => istLink(p.link)), link = (name) => profile.find((p) => p.name === name)?.link, apple = link("Apple Music"), spotify = link("Spotify");
  return `
<section class="held held-s${eigenes ? " eigenes" : ""}">
  <div class="titelzeile"><h1>${h(m.titel)}</h1><p class="namen"><span>${h(m.untertitel)}</span></p></div>
  ${eigenes ? bild(m.eigenes_bild, { alt: "", sofort: true }) : titelbild(TITELFOTO.quer, TITELFOTO.hoch, "Georgs Hand an den Saiten seiner Westerngitarre")}
</section>
<section class="teil" id="folgen">
  <h2>Profile</h2>
  <div>
    <ul class="profile">${profile.map((p) => `<li>${extern(p.link, "profil", `${marke(p.name)}<b>${h(p.name)}</b><span>${h(p.info)}</span>`)}</li>`).join("\n")}</ul>
    <p class="klein">Diese Links führen zu anderen Anbietern. Erst beim Anklicken werden dort Daten verarbeitet. <a href="${pfad("datenschutz.html")}">Datenschutz</a></p>
  </div>
</section>
${da.length ? `<section class="neu" id="neu">
  <header class="teil"><h2>Neue Musik</h2><div><p>Jedes Cover führt zu Apple Music${spotify ? `, alles gibt es auch bei ${extern(spotify, "", "Spotify")}` : ""}.</p>
  ${reihen.length > 1 ? `<div class="auswahl-reihe" role="group" aria-label="Veröffentlichungen auswählen"><button type="button" aria-pressed="true" data-reihe="">Alle</button>${reihen.map((r) => `<button type="button" aria-pressed="false" data-reihe="${r}">${r}</button>`).join("")}</div>` : ""}</div></header>
  <ul class="wand">${da.map((v, i) => stueck(v, i >= ZEILEN ? ' class="spaeter"' : "")).join("\n")}</ul>
  <p class="neu-fuss">${da.length > ZEILEN ? `<button type="button" class="knopf leise" data-mehr>Alle ${da.length} zeigen</button>` : ""}${apple ? `<a class="apple" href="${h(apple)}" target="_blank" rel="noopener noreferrer"><img src="${pfad("bilder/apple-music.svg")}" alt="Auf Apple Music anhören" width="140" height="40" loading="lazy"></a>` : ""}</p>
</section>` : ""}
${kanaele.length ? `<section class="videos" id="videos">
  <h2>Videos</h2>
  ${kanaele.map((k) => `<div class="kanal">
    <h3>${h(k.titel)}</h3><p>${h(k.info)} ${extern(k.link, "", "Zum Kanal bei YouTube")}</p>
    <ul>${liste(k.videos).map((x) => `<li>${extern(x.link, "video", `<span class="video-bild">${bild(x.bild, { alt: "", sizes: "(max-width: 760px) 46vw, 240px" })}${symbol("spielen")}</span><b>${h(x.titel)}</b>${x.info ? `<span>${h(x.info)}</span>` : ""}`)}</li>`).join("\n")}</ul>
  </div>`).join("\n")}
</section>` : ""}
<section class="teil garten ohne-saiten" id="garden-gates">
  <h2>Garden Gates</h2>
  <div>
    <p class="unter">${h(m.gardengates_text)}</p>
    ${garten.length ? `<ul class="titelliste">${garten.slice(0, 8).map((v) => `<li>${extern(v.link, "", h(v.titel))}<span>${wann(v.datum)}</span></li>`).join("\n")}</ul>` : ""}
    ${istLink(m.gardengates_link) ? `<p class="knoepfe">${extern(m.gardengates_link, "knopf leise", "Garden Gates bei Spotify")}</p>` : ""}
  </div>
</section>
${nachbarn(["Der Künstler", "", "Konzerte, CDs und Kontakt"], null)}
${fuss(kontakt, titelfoto ? `Titelfoto: ${titelfoto}` : "")}`;
}
