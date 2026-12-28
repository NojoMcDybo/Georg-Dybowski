// Holt beim Bauen, was Georg nicht von Hand eintragen soll: neue Veröffentlichungen aus dem Verzeichnis von Apple
// (öffentliche Suche, ohne Anmeldung) und zu YouTube-Links das Vorschaubild und, falls er fehlt, den Titel.
// Was schon in inhalte/ steht, bleibt unangetastet. Antwortet ein Dienst nicht, baut die Website mit dem, was da ist.
import { geladen, kennung, liste, vorhanden } from "./hilfen.mjs";

const KENNUNGEN = [1730481885, 1319357460, 1872054687, 1669083713]; // Georg Dybowski (zwei Einträge), Garden Gates, ChamberJazz
const MITMUSIKER = [1611393746, 1701445948, 202043326, 1445439496]; // Mike McKee, Jimmy Quango, Andreas Heuser, Cuthead: nur gemeinsame Stücke
const holen = (url) => fetch(url, { signal: AbortSignal.timeout(8000) }).then((a) => { if (!a.ok) throw new Error(`${a.status}`); return a; });
const datei = async (url) => Buffer.from(await (await holen(url)).arrayBuffer());

export async function neueste(bekannt = []) {
  const da = new Set(bekannt.map((v) => v.id)), neu = [];
  try {
    const antworten = await Promise.all([KENNUNGEN, MITMUSIKER].map((ids) => holen(`https://itunes.apple.com/lookup?id=${ids.join(",")}&entity=album&limit=200&country=de`).then((a) => a.json())));
    for (const [nr, a] of antworten.entries())
      for (const x of a.results || []) {
        if (x.wrapperType !== "collection" || da.has(x.collectionId) || !x.releaseDate) continue;
        if (nr === 1 && !/dybowski/i.test(x.artistName)) continue;
        da.add(x.collectionId);
        const typ = / - (Single|EP)$/.exec(x.collectionName)?.[1] || "Album";
        neu.push({ id: x.collectionId, titel: x.collectionName.replace(/ - (Single|EP)$/, "").replaceAll("'", "’"), von: x.artistName, typ, datum: x.releaseDate.slice(0, 10), link: x.collectionViewUrl.replace(/\?uo=\d+$/, ""), cover: x.artworkUrl100.replace("100x100bb", "400x400bb") });
      }
    await Promise.all(neu.map(async (v) => {
      const p = `/bilder/veroeffentlichungen/${v.id}.jpg`;
      geladen.set(p, await datei(v.cover));
      v.bild = p;
      delete v.cover;
    }));
  } catch (fehler) {
    console.warn(`Neue Veröffentlichungen konnten nicht geladen werden (${fehler.message}).`);
    return [];
  }
  return neu;
}

// Alles zusammen: automatisch gefunden, fest eingetragen, von Hand ergänzt, abzüglich dessen, was Georg nicht zeigen will
export async function veroeffentlichungen({ musik = {}, veroeffentlichungen: fest = [] }) {
  const weg = new Set(liste(musik.ausblenden).map((t) => kennung(typeof t === "string" ? t : t.titel)));
  const alle = [...(musik.automatisch ? await neueste(fest) : []), ...liste(fest), ...liste(musik.zusaetzlich).map((v) => ({ typ: "Single", ...v, datum: String(v.datum || "").slice(0, 10) }))];
  return alle.filter((v) => /^\d{4}-\d\d-\d\d$/.test(v.datum) && !weg.has(kennung(v.titel)));
}

const videonummer = (link) => /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/.exec(link || "")?.[1];

async function mitTitel(v) {
  const nr = videonummer(v.link);
  if (nr && !v.titel) v.titel = await holen(`https://www.youtube.com/oembed?format=json&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3D${nr}`).then((a) => a.json()).then((a) => a.title).catch(() => "Video");
  return nr;
}

export async function videos(kanaele, ohneBild) {
  await Promise.all(liste(ohneBild).map(mitTitel));
  await Promise.all(liste(kanaele).flatMap((k) => liste(k.videos)).map(async (v) => {
    const nr = await mitTitel(v);
    if (!nr || (v.bild && vorhanden(v.bild))) return;
    const p = `/bilder/videos/${nr}.jpg`;
    for (const groesse of ["maxresdefault", "hqdefault"]) {
      try {
        geladen.set(p, await datei(`https://i.ytimg.com/vi/${nr}/${groesse}.jpg`));
        v.bild = p;
        v.schmal = groesse === "hqdefault"; // dieses Bild hat oben und unten schwarze Balken, die abgeschnitten werden
        return;
      } catch { /* nächste Größe versuchen */ }
    }
    console.warn(`Kein Vorschaubild gefunden: ${v.link}`);
  }));
}
