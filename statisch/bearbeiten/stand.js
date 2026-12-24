// Ob eine Veröffentlichung wirklich angekommen ist, erfährt Sveltia nicht. Diese Anzeige sieht selbst nach:
// Jeder Bau schreibt seine Uhrzeit nach stand.json (bauen.mjs). Ist sie jünger als der Klick, ist alles online.
(() => {
  const holen = window.fetch.bind(window), feld = document.getElementById("stand"), GRENZE = 6 * 60e3, MERKER = "veroeffentlicht";
  const TEXTE = {
    warten: ["Wird veröffentlicht", "Das dauert etwa eine Minute."],
    online: ["Jetzt ist alles online", ""],
    fehler: ["Das hat nicht geklappt", "Die Website zeigt noch die bisherige Fassung. Deine Änderungen sind gespeichert. Sag bitte Nojo Bescheid."],
    unklar: ["Bitte sieh selbst nach", "Ob deine Änderungen schon online sind, ist gerade nicht festzustellen."],
  };
  let lauf = 0;

  async function stand() {
    const antwort = await holen("stand.json", { cache: "no-store", signal: AbortSignal.timeout(15e3) });
    if (!antwort.ok) throw new Error(antwort.status);
    return { jetzt: Date.parse(antwort.headers.get("date")) || Date.now(), gebaut: (await antwort.json()).zeit };
  }

  const teil = (art, text, mehr = {}) => Object.assign(document.createElement(art), { textContent: text }, mehr);
  function zeigen(zustand) {
    const [titel, text] = TEXTE[zustand], karte = teil("div", "", { className: zustand });
    karte.append(teil("b", titel));
    if (text) karte.append(teil("p", text));
    if (zustand === "online" || zustand === "unklar") karte.append(teil("a", "Website ansehen", { href: "../", target: "_blank" }));
    const zu = teil("button", "×", { type: "button", onclick: () => karte.remove() });
    zu.setAttribute("aria-label", "Schließen");
    karte.append(zu);
    const knopf = [...document.querySelectorAll("button")].find((k) => /veröffentlichen/i.test(k.textContent) && k.checkVisibility());
    if (knopf) feld.style.top = `${knopf.getBoundingClientRect().bottom + 12}px`;
    feld.replaceChildren(karte);
  }

  // Der Merker bleibt, bis die Veröffentlichung angekommen ist. So erfährt Georg auch beim nächsten Öffnen, wenn sie gescheitert ist.
  async function verfolgen(klick, neuGeladen) {
    const ich = ++lauf, beginn = Date.now();
    let zustand = "";
    const melden = (neu) => neu !== zustand && zeigen((zustand = neu));
    localStorage.setItem(MERKER, klick);
    if (!neuGeladen) melden("warten");
    while (Date.now() - beginn < 4 * GRENZE) {
      if (zustand) await new Promise((weiter) => setTimeout(weiter, zustand === "warten" ? 8e3 : 30e3));
      if (ich !== lauf) return; // inzwischen wurde noch einmal veröffentlicht
      const s = await stand().catch(() => null), her = Date.now() - klick;
      // Verglichen wird mit der Uhr des Servers, eine falsch gehende Uhr am Gerät stört also nicht
      if (s && s.gebaut >= s.jetzt - her) {
        localStorage.removeItem(MERKER);
        if (zustand) melden("online");
        return;
      }
      melden(her <= GRENZE ? "warten" : s ? "fehler" : "unklar");
    }
  }

  // Veröffentlicht wird über die Adresse bei Netlify oder mit „Speichern und veröffentlichen“, dann fehlt der Vermerk [skip ci]
  window.fetch = async (...wunsch) => {
    const [ziel, wie] = wunsch, adresse = String(ziel?.url ?? ziel), klick = Date.now(), antwort = await holen(...wunsch);
    const netlify = wie?.method === "POST" && adresse.startsWith("https://api.netlify.com/build_hooks/");
    const github = !netlify && typeof wie?.body === "string" && wie.body.includes("createCommitOnBranch") && !wie.body.includes("[skip ci]");
    if (netlify || (github && (await antwort.clone().json().catch(() => null))?.data?.createCommitOnBranch)) verfolgen(klick);
    return antwort;
  };

  const offen = +localStorage.getItem(MERKER);
  if (offen) verfolgen(offen, true);
})();
