// Kopieren: Die Antwort steht direkt am Knopf
document.addEventListener("click", async (e) => {
  const k = e.target.closest("[data-kopieren],[data-kopieren-von]");
  if (!k) return;
  const text = k.dataset.kopieren || document.getElementById(k.dataset.kopierenVon)?.textContent || "";
  let gut = true;
  try { await navigator.clipboard.writeText(text.trim()); } catch { gut = false; }
  const antwort = gut ? "Kopiert" : "Bitte von Hand markieren";
  k.beschriftung ||= k.textContent;
  k.textContent = antwort;
  ansagen(antwort);
  clearTimeout(k.warten);
  k.warten = setTimeout(() => (k.textContent = k.beschriftung), 1900);
});

// Veröffentlichungen: alle zeigen oder nach Reihe auswählen
beleben.push((welt) => {
  const wand = $(".neu .stuecke", welt), teil = wand?.closest(".neu");
  if (!teil) return;
  const stuecke = $$("li", wand), mehr = $("[data-mehr]", teil), knoepfe = $$(".auswahl-reihe button", teil);
  mehr?.addEventListener("click", () => {
    const erste = stuecke.find((k) => !k.offsetParent);
    wand.classList.add("alle");
    mehr.hidden = true;
    if (erste) $("a", erste).focus({ preventScroll: true });
  });
  for (const k of knoepfe) k.addEventListener("click", () => {
    const r = k.dataset.reihe;
    for (const x of knoepfe) x.setAttribute("aria-pressed", x === k);
    wand.classList.toggle("auswahl", !!r);
    for (const s of stuecke) s.hidden = !!r && s.dataset.reihe !== r;
    if (mehr) mehr.hidden = !!r || wand.classList.contains("alle");
  });
});
