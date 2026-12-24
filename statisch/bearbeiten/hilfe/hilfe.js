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
    const zeilen = posten.length ? posten.map((c) => `${c.n} × „${c.titel}“ (${c.mit})`).join("\n") : "[Anzahl] × [Titel der CD]";
    const preis = `Gesamtpreis: ${posten.length ? euro(gesamt) : "[Preis] Euro"} ${daten.versand}`;
    eins.value = `${hallo}

vielen Dank für deine Anfrage. Gerne biete ich dir an:

${zeilen}
${preis}

Zahlung: ${felder.zahlung.value.trim() || "[wie und wohin]"}
Lieferung: ${felder.lieferung.value.trim() || "[wann]"} an die Adresse aus deiner E-Mail

Mit deiner Zahlung nimmst du das Angebot an, erst damit kommt der Kaufvertrag zustande. Das Angebot gilt 14 Tage.

Für die CD gilt das gesetzliche Gewährleistungsrecht. Die amtliche Mitteilung dazu hängt als PDF an. Unten stehen die Widerrufsbelehrung und das Formular dazu.

Viele Grüße
${daten.name}
${daten.anschrift}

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

  form.addEventListener("input", (e) => {
    if (e.target === felder.zahlung) try { localStorage.setItem("zahlung", felder.zahlung.value); } catch { /* dann eben nicht */ }
    schreiben();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  document.addEventListener("click", async (e) => {
    const k = e.target.closest("[data-kopiere]");
    if (!k) return;
    const feld = document.getElementById(k.dataset.kopiere), wort = k.querySelector("span");
    let gut = true;
    try { await navigator.clipboard.writeText(feld.value); } catch { feld.focus(); feld.select(); gut = false; }
    wort.textContent = gut ? "Kopiert" : "Markiert, jetzt Strg + C";
    clearTimeout(k.warten);
    k.warten = setTimeout(() => (wort.textContent = "Text kopieren"), 2400);
  });
  addEventListener("beforeprint", () => document.querySelectorAll("details").forEach((d) => (d.open = true)));
  schreiben();
})();
