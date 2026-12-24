// Schreibt auf der Hilfeseite die beiden Antworten auf eine CD-Anfrage. Alles bleibt im Browser.
(() => {
  "use strict";
  const daten = JSON.parse(document.getElementById("bestelldaten").textContent), form = document.getElementById("helfer"), felder = form.elements;
  const eins = document.getElementById("antwort-1"), zwei = document.getElementById("antwort-2");
  const euro = (n) => `${n.toLocaleString("de-DE", { minimumFractionDigits: n % 1 ? 2 : 0 })} Euro`;
  try { felder.zahlung.value = localStorage.getItem("zahlung") || ""; } catch { /* Speichern im Browser ist gesperrt */ }

  function schreiben() {
    const posten = daten.cds.map((c, i) => ({ ...c, n: Math.max(0, parseInt(document.getElementById(`cd-${i}`).value) || 0) })).filter((c) => c.n);
    const gesamt = posten.reduce((s, c) => s + c.n, 0) * daten.preis, hallo = `Hallo ${felder.vorname.value.trim() || "[Vorname]"},`;
    const zeilen = posten.length ? posten.map((c) => `${c.n} × „${c.titel}“ (${c.mit})${c.hersteller ? `\n    Hersteller: ${c.hersteller}` : ""}`).join("\n") : "[Anzahl] × [Titel der CD]";
    const preis = `Gesamtpreis: ${posten.length ? euro(gesamt) : "[Preis] Euro"} ${daten.versand}`;
    eins.value = `${hallo}

vielen Dank für deine Anfrage. Gerne biete ich dir an:

${zeilen}
${preis}

Zahlung: ${felder.zahlung.value.trim() || "[wie und wohin]"}
Lieferung: ${felder.lieferung.value.trim() || "[wann]"} an die Adresse aus deiner E-Mail
${posten.length && posten.every((c) => c.hersteller) ? "Verkäufer" : "Verkäufer und Hersteller"}: ${daten.name}, ${daten.anschrift}

Mit deiner Zahlung nimmst du das Angebot an, erst damit kommt der Kaufvertrag zustande. Das Angebot gilt 14 Tage.

Für die CD gilt das gesetzliche Gewährleistungsrecht. Die amtliche Mitteilung dazu hängt als PDF an. Unten stehen die Widerrufsbelehrung und das Formular dazu.

Viele Grüße
${daten.name}

________________________________

${daten.belehrung}`;
    zwei.value = `${hallo}

deine Zahlung ist angekommen, vielen Dank! Hiermit bestätige ich den Kauf:

${zeilen}
${preis}
Lieferung: ${felder.lieferung.value.trim() || "[wann]"}

Viel Freude beim Hören!
${daten.name}`;
  }

  const ohneAngabe = () => daten.cds.filter((c, i) => c.offen && parseInt(document.getElementById(`cd-${i}`).value) > 0).map((c) => `„${c.titel}“`);
  // Eine vergessene Angabe soll nicht in der E-Mail landen: Kopieren geht erst, wenn alles ausgefüllt ist
  const luecken = (nr) => [
    ["welche CD", daten.cds.some((c, i) => parseInt(document.getElementById(`cd-${i}`).value) > 0), document.getElementById("cd-0")],
    ["der Vorname", felder.vorname.value.trim(), felder.vorname],
    nr === "1" && ["wie bezahlt wird", felder.zahlung.value.trim(), felder.zahlung],
    ["wann die CD ankommt", felder.lieferung.value.trim(), felder.lieferung],
  ].filter((l) => l && !l[1]);

  form.addEventListener("input", (e) => {
    for (const l of document.querySelectorAll(".luecke")) l.textContent = "";
    for (const f of form.querySelectorAll("[aria-invalid]")) f.removeAttribute("aria-invalid");
    if (e.target === felder.zahlung) try { localStorage.setItem("zahlung", felder.zahlung.value); } catch { /* dann eben nicht */ }
    schreiben();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  document.addEventListener("click", async (e) => {
    const k = e.target.closest("[data-kopiere]");
    if (!k) return;
    const feld = document.getElementById(k.dataset.kopiere), wort = k.querySelector("span"), nr = k.dataset.kopiere.slice(-1), antwort = k.dataset.kopiere.startsWith("antwort");
    // Solange Pflichtangaben fehlen, geht kein Angebot raus
    const gesperrt = daten.fehlt.length ? `Auf der Website fehlt noch: ${daten.fehlt.join(", ")}.` : ohneAngabe().length ? `Trag zuerst ein, wer diese CD herausgegeben hat: ${ohneAngabe().join(", ")}.` : "";
    if (antwort && gesperrt) return void (document.getElementById(`luecke-${nr}`).textContent = `Noch nicht verschicken. ${gesperrt}`);
    const fehlt = antwort ? luecken(nr) : [];
    if (fehlt.length) {
      const nachOben = Object.assign(document.createElement("a"), { href: "#helfer", textContent: "Nach oben zum Ausfüllen" });
      document.getElementById(`luecke-${nr}`).replaceChildren(`Oben fehlt noch: ${fehlt.map((l) => l[0]).join(", ")}. `, nachOben);
      for (const l of fehlt) l[2]?.setAttribute("aria-invalid", "true");
      return;
    }
    let gut = true;
    try { await navigator.clipboard.writeText(feld.value); } catch { feld.focus(); feld.select(); gut = false; }
    wort.textContent = gut ? "Kopiert" : "Markiert, jetzt Strg + C";
    clearTimeout(k.warten);
    k.warten = setTimeout(() => (wort.textContent = "Text kopieren"), 2400);
  });
  addEventListener("beforeprint", () => document.querySelectorAll("details").forEach((d) => (d.open = true)));
  schreiben();
})();
