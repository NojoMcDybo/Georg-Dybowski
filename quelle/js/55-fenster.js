// Zwei Fenster über der Seite: Bilder groß ansehen und der Bestellzettel. Die Musik läuft dabei weiter.
const kreuz = '<svg class="sym" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const pfeilzeichen = '<svg class="sym" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const knopfMit = (klasse, name, zeichen) => { const k = machen("button", klasse); k.type = "button"; k.setAttribute("aria-label", name); k.innerHTML = zeichen; return k; };

// --- Bilder: Das große Bild wächst aus dem kleinen heraus und geht dorthin zurück ---
beleben.push((welt) => {
  const fotos = $(".fotos", welt);
  if (!fotos) return;
  const alle = $$(".bildknopf", fotos);
  let d, bild, text, nr = 0, dran = 0;
  function baue() {
    d = machen("dialog", "lichtbild");
    d.setAttribute("aria-label", "Bild groß ansehen");
    bild = new Image();
    text = machen("p");
    text.tabIndex = -1;
    d.append(bild, text, knopfMit("zurueck", "Vorheriges Bild", pfeilzeichen), knopfMit("vor", "Nächstes Bild", pfeilzeichen), knopfMit("zu", "Schließen", kreuz));
    document.body.append(d);
    d.addEventListener("click", (e) => { const k = e.target.closest("button"); if (!k) return schliesse(); if (k.className === "zu") schliesse(); else gehe(k.className === "vor" ? 1 : -1); });
    d.addEventListener("cancel", (e) => { e.preventDefault(); schliesse(); });
    d.addEventListener("keydown", (e) => { const r = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (r) { e.preventDefault(); gehe(r); } });
    d.addEventListener("wheel", (e) => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false }); // sonst rollt die Seite dahinter mit
    let x0 = null, y0 = 0;
    d.addEventListener("touchstart", (e) => { x0 = e.touches.length === 1 && !(visualViewport?.scale > 1.05) ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    d.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { if (e.cancelable) e.preventDefault(); gehe(dx < 0 ? 1 : -1); } else if (dy > 80 && dy > Math.abs(dx) * 1.4) { if (e.cancelable) e.preventDefault(); schliesse(); } });
  }
  function zeige(i) {
    nr = (i + alle.length) % alle.length;
    const k = alle[nr], klein = $("img", k), gross = new Image(), diesmal = ++dran;
    if (klein.naturalWidth) bild.src = klein.currentSrc; else bild.removeAttribute("src"); // das kleine Foto ist schon da, das große löst es ab
    gross.src = k.dataset.gross;
    gross.decode().then(() => { if (diesmal === dran) bild.src = gross.src; }).catch(() => {}); // ohne Netz bleibt das kleine
    bild.alt = klein.alt;
    bild.style.setProperty("--b", klein.getAttribute("width"));
    bild.style.setProperty("--h", klein.getAttribute("height"));
    text.textContent = k.dataset.text;
  }
  const vonNach = (umgekehrt) => {
    const k = $("img", alle[nr]).getBoundingClientRect(), g = bild.getBoundingClientRect();
    if (!g.width || k.right < 0 || k.left > innerWidth || ruhig()) return null;
    const klein = { transform: `translate(${k.left + k.width / 2 - g.left - g.width / 2}px,${k.top + k.height / 2 - g.top - g.height / 2}px) scale(${k.width / g.width})` }, gross = { transform: "none" };
    return bild.animate(umgekehrt ? [gross, klein] : [klein, gross], { duration: umgekehrt ? 280 : 440, easing: AN, fill: "both" });
  };
  function gehe(r) { zeige(nr + r); alle[nr].scrollIntoView({ block: "nearest", behavior: "instant" }); if (!ruhig()) bild.animate([{ transform: `translateX(${r * 70}px)`, opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 320, easing: AN }); }
  function schliesse() {
    bild.getAnimations().forEach((a) => a.cancel());
    const a = vonNach(true);
    d.classList.add("geht-zu");
    const ende = () => { d.classList.remove("geht-zu"); d.close(); a?.cancel(); alle[nr].focus({ preventScroll: true }); };
    a ? (a.onfinish = ende) : ende();
  }
  fotos.addEventListener("click", (e) => {
    const k = e.target.closest(".bildknopf");
    if (!k) return;
    if (!d) baue();
    zeige(+k.dataset.bild);
    d.showModal();
    text.focus({ preventScroll: true }); // sonst rahmt Safari den ersten Knopf ein
    vonNach(false);
  });
});

// --- Bestellzettel: dieselbe Seite wie /bestellen/, nur ohne die Musik zu unterbrechen ---
let zettel, zettelText, woher;
document.addEventListener("click", async (e) => {
  const a = e.target.closest("a[data-bestellen]");
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || !window.HTMLDialogElement) return;
  e.preventDefault();
  try {
    zettelText ||= await holeSeite(a.pathname).then((s) => $(".bestellzettel", s));
  } catch (f) { if (!ohneNetz(f)) location.href = a.href; return; }
  if (!zettel) {
    zettel = document.body.appendChild(machen("dialog", "zettel kuenstler"));
    zettel.setAttribute("aria-label", "CD bestellen");
    zettel.addEventListener("click", (z) => { if (z.target === zettel || z.target.closest(".zu")) zuklappen(); });
    zettel.addEventListener("cancel", (z) => { z.preventDefault(); zuklappen(); });
  }
  const inhalt = document.importNode(zettelText, true), eine = a.hash && $(`.bestellcds #${CSS.escape(a.hash.slice(1))}`, inhalt);
  if (eine) { for (const li of $$(".bestellcds li", inhalt)) if (li !== eine) li.remove(); inhalt.classList.add("eine"); }
  const leiste = machen("div", "leiste"); // bleibt beim Rollen oben stehen, damit der Knopf nichts verdeckt
  const titel = $("h1", inhalt);
  titel.tabIndex = -1;
  leiste.append(titel, knopfMit("zu", "Schließen", kreuz));
  zettel.replaceChildren(leiste, inhalt);
  woher = a;
  zettel.showModal();
  titel.focus({ preventScroll: true });
  zettel.scrollTop = 0;
  if (!ruhig()) zettel.animate([{ transform: "translateY(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, easing: AN });
});
function zuklappen() {
  const zu = () => { zettel.close(); woher.focus({ preventScroll: true }); }; // Safari findet sonst nicht dorthin zurück
  if (ruhig()) return zu();
  zettel.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(40px)", opacity: 0 }], { duration: 200, easing: "ease-in" }).onfinish = zu;
}
