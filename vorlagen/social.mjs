// Rechte Welt: Social, also alles außerhalb dieser Website
import { h, pfad, liste, bild, symbol, marke, zeile, extern, istLink, MONATE, heute, bildmasse } from "./hilfen.mjs";
import { fuss } from "./rahmen.mjs";
import { nachbarn } from "./kuenstler.mjs";

const wann = (d) => { const [j, m] = String(d).split("-"); return `${MONATE[m - 1]} ${j}`; };
const reihe = (v) => (/chamberjazz/i.test(v.von) ? "ChamberJazz" : /garden gates/i.test(v.von) ? "Garden Gates" : v.von === "Georg Dybowski" ? "Solo" : "Mit anderen");

// Ein Torflügel: Rahmen, acht Stäbe unter einem Viertelbogen, zwei Querriegel, dazwischen Ringe
const bogen = (x) => 300 - Math.sqrt(1 - ((x - 300) / 300) ** 2) * 292;
const fluegel = `<path d="M4 596V300A296 292 0 0 1 298 8V596Z"/>${[1, 2, 3, 4, 5, 6, 7].map((i) => { const x = 4 + i * 37; return `<path d="M${x} ${bogen(x).toFixed(0)}V596"/>`; }).join("")}<path d="M4 330H298M4 372H298M4 540H298"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<ellipse cx="${22.5 + i * 37}" cy="351" rx="15" ry="17"/>`).join("")}`;
const format = (x) => { const [b, h] = bildmasse(x.bild) || [16, 9]; return (b / h).toFixed(3); }; // Seitenverhältnis, damit alle Videobilder einer Reihe gleich hoch sind

export function socialwelt({ musik: m, kontakt }, { neu }) {
  const da = neu.filter((v) => v.datum <= heute()), gross = da.slice(0, 5), reihen = ["Solo", "Mit anderen", "ChamberJazz", "Garden Gates"].filter((r) => da.some((v) => reihe(v) === r));
  const garten = da.filter((v) => reihe(v) === "Garden Gates");
  const videos = liste(m.videos), kanaele = liste(m.kanaele);
  const profile = liste(kontakt.plattformen).filter((p) => istLink(p.link)), apple = profile.find((p) => p.name === "Apple Music")?.link;
  return `
<section class="held held-s">
  <div class="figur">${bild(m.bild, { alt: "Georgs Hand an den Saiten einer Westerngitarre", sizes: "(max-width: 760px) 200vw, 100vw", sofort: true })}</div>
  <ul class="flug" aria-label="Neueste Veröffentlichungen">${gross.map((v, i) => `<li style="--n:${i}">${extern(v.link, "flug-karte", `${bild(v.bild, { alt: `${v.titel} von ${v.von}`, sizes: "200px", sofort: i < 3 })}`, ` title="${h(v.titel)}"`)}</li>`).join("")}</ul>
  <div class="held-text">
    ${zeile("Überall hören und sehen")}
    <h1 class="name">${h(m.titel)}</h1>
    <p class="unter">${h(m.untertitel)}</p>
    <p class="profile-kurz">${profile.map((p) => extern(p.link, "profil-rund", `${marke(p.name)}<span class="nur-vorlesen">${h(p.name)}</span>`)).join("")}</p>
  </div>
  ${m.bildnachweis ? `<p class="fotonachweis">Foto: ${h(m.bildnachweis)}</p>` : ""}
</section>
<section class="neu" id="neu">
  <header>${zeile(`${da.length} Veröffentlichungen`)}<h2>Fast jede Woche etwas Neues.</h2>
    <div class="chips" role="group" aria-label="Veröffentlichungen auswählen"><button type="button" class="chip" aria-pressed="true" data-reihe="">Alle</button>${reihen.map((r) => `<button type="button" class="chip" aria-pressed="false" data-reihe="${r}">${r}</button>`).join("")}</div>
  </header>
  <ul class="wand">${da.map((v, i) => `<li data-reihe="${reihe(v)}"${i >= 26 ? ' class="spaeter"' : i >= 22 ? ' class="breit"' : ""}>${extern(v.link, "stueck", `${bild(v.bild, { alt: "", sizes: "(max-width: 760px) 30vw, 180px" })}<span class="stueck-text"><b>${h(v.titel)}</b><span>${h(v.von)}</span><span>${h(v.typ)} · ${wann(v.datum)}</span></span>`)}</li>`).join("\n")}</ul>
  <p class="neu-fuss">${da.length > 22 ? `<button type="button" class="knopf leise" data-mehr>Alle ${da.length} zeigen</button>` : ""}${apple ? `<a class="apple" href="${h(apple)}" target="_blank" rel="noopener noreferrer"><img src="${pfad("bilder/apple-music.svg")}" alt="Auf Apple Music anhören" width="140" height="40" loading="lazy"></a>` : ""}</p>
</section>
${videos.length ? `<section class="videos" id="videos">
  <header>${zeile("YouTube")}<h2>Zusehen, zuhören, nachspielen.</h2></header>
  <div class="kanaele">${kanaele.map((k) => { const v = videos.filter((x) => (x.kanal || kanaele[0].titel) === k.titel); return `<div class="kanal">
    <h3>${extern(k.link, "kanal-link", `${h(k.titel)}${symbol("hinaus")}`)}</h3>${k.info ? `<p>${h(k.info)}</p>` : ""}
    <ul>${v.map((x) => `<li style="--r:${format(x)}">${extern(x.link, `video${format(x) < 1 ? " hoch" : ""}`, `<span class="video-bild">${bild(x.bild, { alt: "", sizes: "(max-width: 760px) 88vw, 560px" })}<span class="video-zeichen">${symbol("spielen")}</span></span><b>${h(x.titel)}</b>${x.info ? `<span>${h(x.info)}</span>` : ""}`)}</li>`).join("\n")}</ul>
  </div>`; }).join("\n")}</div>
</section>` : ""}
<section class="garten" id="garden-gates">
  <div class="garten-text">${zeile("Nebenprojekt")}<h2>Garden Gates</h2><p class="unter">${h(m.gardengates_text)}</p><p class="knoepfe">${istLink(m.gardengates_link) ? extern(m.gardengates_link, "knopf", `${marke("Spotify")}Auf Spotify hören`) : ""}</p></div>
  <div class="tor-platz"><svg class="fluegel fluegel-l" viewBox="0 0 300 600" preserveAspectRatio="none" aria-hidden="true">${fluegel}</svg><svg class="fluegel fluegel-r" viewBox="0 0 300 600" preserveAspectRatio="none" aria-hidden="true">${fluegel}</svg>
  <ul class="tor">${garten.slice(0, 6).map((v) => `<li>${extern(v.link, "stueck", `${bild(v.bild, { alt: "", sizes: "(max-width: 760px) 42vw, 240px" })}<span class="stueck-text"><b>${h(v.titel)}</b><span>${h(v.typ)} · ${wann(v.datum)}</span></span>`)}</li>`).join("\n")}</ul></div>
</section>
<section class="folgen" id="folgen">
  <header>${zeile("Folgen")}<h2>Bleib in Verbindung.</h2></header>
  <ul class="profile">${profile.map((p) => `<li>${extern(p.link, "profil", `${marke(p.name)}<b>${h(p.name)}</b><span>${h(p.info)}</span>${symbol("hinaus")}`)}</li>`).join("\n")}</ul>
  <p class="klein">Diese Links führen zu anderen Anbietern. Erst beim Anklicken werden dort Daten verarbeitet. <a href="${pfad("datenschutz.html")}">Datenschutz</a></p>
</section>
${nachbarn("Der Künstler", "", "Konzerte, Platten, Kontakt", "", "", "")}
${fuss(kontakt, m.bildnachweis ? `Foto: ${m.bildnachweis}` : "")}`;
}
