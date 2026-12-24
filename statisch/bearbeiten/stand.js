// Ob eine Veröffentlichung wirklich angekommen ist, erfährt Sveltia nicht. Diese Anzeige sieht selbst nach:
// Jeder Bau schreibt seine Uhrzeit nach stand.json (bauen.mjs). Ist sie jünger als der Klick, ist alles online.
(() => {
  const holen = window.fetch.bind(window), feld = document.getElementById("stand"), GRENZE = 6 * 60e3;
  const TEXTE = {
    warten: ["Wird veröffentlicht", "Das dauert etwa eine Minute."],
    online: ["Jetzt ist alles online", ""],
    fehler: ["Das hat nicht geklappt", "Die Website zeigt noch die bisherige Fassung. Deine Änderungen sind gespeichert. Sag bitte Nojo Bescheid."],
  };
  let lauf = 0;

  // Uhrzeit des Servers, damit eine falsch gehende Uhr am Gerät nicht stört
  async function stand() {
    const antwort = await holen("stand.json", { cache: "no-store" });
    if (!antwort.ok) throw new Error(antwort.status);
    return { jetzt: Date.parse(antwort.headers.get("date")) || Date.now(), gebaut: (await antwort.json()).zeit };
  }

  const teil = (art, text, mehr = {}) => Object.assign(document.createElement(art), { textContent: text }, mehr);
  function zeigen(zustand) {
    const [titel, text] = TEXTE[zustand], karte = teil("div", "", { className: zustand });
    karte.append(teil("b", titel));
    if (text) karte.append(teil("p", text));
    if (zustand === "online") karte.append(teil("a", "Website ansehen", { href: "../", target: "_blank" }));
    const zu = teil("button", "×", { type: "button", onclick: () => karte.remove() });
    zu.setAttribute("aria-label", "Schließen");
    karte.append(zu);
    const knopf = [...document.querySelectorAll("button")].find((k) => /veröffentlichen/i.test(k.textContent) && k.checkVisibility());
    if (knopf) feld.style.top = `${knopf.getBoundingClientRect().bottom + 12}px`;
    feld.replaceChildren(karte);
  }

  async function warten(seit) {
    const ich = ++lauf, beginn = Date.now();
    sessionStorage.veroeffentlicht = seit;
    zeigen("warten");
    for (let gemeldet = false, spaet = 0; spaet < 4 * GRENZE; spaet = Date.now() - beginn) {
      await new Promise((weiter) => setTimeout(weiter, gemeldet ? 30e3 : 8e3));
      if (ich !== lauf) return; // inzwischen wurde noch einmal veröffentlicht
      const s = await stand().catch(() => null);
      if (s?.gebaut >= seit) { delete sessionStorage.veroeffentlicht; return zeigen("online"); }
      if (!gemeldet && Date.now() - beginn > GRENZE) { gemeldet = true; delete sessionStorage.veroeffentlicht; zeigen("fehler"); }
    }
  }

  // Veröffentlicht wird über die Adresse bei Netlify oder mit „Speichern und veröffentlichen“, dann fehlt der Vermerk [skip ci]
  window.fetch = async (...wunsch) => {
    const [ziel, wie] = wunsch, adresse = String(ziel?.url ?? ziel);
    const netlify = wie?.method === "POST" && adresse.startsWith("https://api.netlify.com/build_hooks/");
    const github = !netlify && typeof wie?.body === "string" && wie.body.includes("createCommitOnBranch") && !wie.body.includes("[skip ci]");
    if (!netlify && !github) return holen(...wunsch);
    const vorher = await stand().catch(() => null), antwort = await holen(...wunsch);
    const gespeichert = netlify || !!(await antwort.clone().json().catch(() => null))?.data?.createCommitOnBranch;
    if (vorher && gespeichert) warten(vorher.jetzt);
    return antwort;
  };

  // Seite neu geladen, während die Veröffentlichung noch lief
  if (+sessionStorage.veroeffentlicht > Date.now() - GRENZE) warten(+sessionStorage.veroeffentlicht);
})();
