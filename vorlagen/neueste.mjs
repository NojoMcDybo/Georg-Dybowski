// Holt beim Bauen neue Veröffentlichungen aus dem Verzeichnis von Apple (öffentliche Suche, ohne Anmeldung).
// Was schon in inhalte/veroeffentlichungen.json steht, bleibt unangetastet. Antwortet Apple nicht,
// baut die Website einfach mit dem, was da ist.
import { geladen } from "./hilfen.mjs";

const KENNUNGEN = [1730481885, 1319357460, 1872054687, 1669083713]; // Georg Dybowski (zwei Einträge), Garden Gates, ChamberJazz
const MITMUSIKER = [1611393746, 1701445948, 202043326, 1445439496]; // Mike McKee, Jimmy Quango, Andreas Heuser, Cuthead: nur gemeinsame Stücke
const holen = (url) => fetch(url, { signal: AbortSignal.timeout(8000) }).then((a) => { if (!a.ok) throw new Error(`${a.status}`); return a; });

export async function neueste(bekannt = []) {
  const da = new Set(bekannt.map((v) => v.id)), liste = [], bilder = {};
  try {
    const antworten = await Promise.all([KENNUNGEN, MITMUSIKER].map((ids) => holen(`https://itunes.apple.com/lookup?id=${ids.join(",")}&entity=album&limit=200&country=de`).then((a) => a.json())));
    for (const [nr, a] of antworten.entries())
      for (const x of a.results || []) {
        if (x.wrapperType !== "collection" || da.has(x.collectionId) || !x.releaseDate) continue;
        if (nr === 1 && !/dybowski/i.test(x.artistName)) continue;
        da.add(x.collectionId);
        const typ = / - (Single|EP)$/.exec(x.collectionName)?.[1] || "Album";
        liste.push({ id: x.collectionId, titel: x.collectionName.replace(/ - (Single|EP)$/, "").replaceAll("'", "’"), von: x.artistName, typ, datum: x.releaseDate.slice(0, 10), link: x.collectionViewUrl.replace(/\?uo=\d+$/, ""), cover: x.artworkUrl100.replace("100x100bb", "400x400bb") });
      }
    await Promise.all(liste.map(async (v) => {
      v.bild = `/bilder/veroeffentlichungen/${v.id}.jpg`;
      bilder[v.bild.slice(1)] = Buffer.from(await (await holen(v.cover)).arrayBuffer());
      delete v.cover;
      geladen.add(v.bild);
    }));
  } catch (fehler) {
    console.warn(`Neue Veröffentlichungen konnten nicht geladen werden (${fehler.message}).`);
    return { liste: [], bilder: {} };
  }
  return { liste, bilder };
}
