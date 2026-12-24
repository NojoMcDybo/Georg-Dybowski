// Kopieren: Die Antwort steht direkt am Knopf
document.addEventListener("click", async (e) => {
  const k = e.target.closest("[data-kopieren],[data-kopieren-von]");
  if (!k) return;
  const text = k.dataset.kopieren || document.getElementById(k.dataset.kopierenVon)?.textContent || "";
  let gut = true;
  try { await navigator.clipboard.writeText(text.trim()); } catch { gut = false; }
  const antwort = gut ? "Kopiert" : "Bitte von Hand markieren";
  k.dataset.lage = innerWidth - k.getBoundingClientRect().right < (gut ? 130 : 270) ? "oben" : "rechts"; // dort, wo Platz ist
  k.dataset.meldung = antwort;
  ansagen(antwort);
  clearTimeout(k.warten);
  k.warten = setTimeout(() => delete k.dataset.meldung, 1900);
});

// Kacheln wandern an ihren neuen Platz, statt zu springen
function umordnen(kinder, tun) {
  if (ruhig()) return tun();
  const vor = new Map(kinder.filter((k) => k.offsetParent).map((k) => [k, k.getBoundingClientRect()]));
  tun();
  for (const k of kinder) {
    if (!k.offsetParent) continue;
    const n = k.getBoundingClientRect(), a = vor.get(k);
    if (n.top > innerHeight + 300 || n.bottom < -300) continue;
    if (a) k.animate([{ transformOrigin: "0 0", transform: `translate(${a.left - n.left}px,${a.top - n.top}px) scale(${a.width / n.width})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 520, easing: AN });
    else k.animate([{ opacity: 0, transform: "scale(.82)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: AN });
  }
}
beleben.push((welt) => {
  const wand = $(".wand", welt), teil = wand?.closest(".neu");
  if (!teil) return;
  const kacheln = $$("li", wand), mehr = $("[data-mehr]", teil), chips = $$(".chip", teil);
  mehr?.addEventListener("click", () => {
    const erste = kacheln.find((k) => !k.offsetParent);
    umordnen(kacheln, () => { wand.classList.add("alle"); mehr.hidden = true; });
    if (erste) $("a", erste).focus({ preventScroll: true });
  });
  teil.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    for (const c of chips) c.setAttribute("aria-pressed", c === chip);
    const r = chip.dataset.reihe;
    umordnen(kacheln, () => {
      wand.classList.toggle("auswahl", !!r);
      for (const k of kacheln) k.hidden = !!r && k.dataset.reihe !== r;
      if (mehr) mehr.hidden = !!r || wand.classList.contains("alle");
    });
  });
});

// Garden Gates: Das Tor schwingt auf, sobald man davorsteht
beleben.push((welt) => {
  const tor = $(".tor-platz", welt);
  if (!tor || ruhig()) return;
  tor.classList.add("zu");
  const b = new IntersectionObserver((e) => { if (e.at(-1).isIntersecting && !Welten.schiebt) { tor.classList.remove("zu"); b.disconnect(); } }, { rootMargin: "0px 0px -42% 0px" });
  b.observe(tor);
});
