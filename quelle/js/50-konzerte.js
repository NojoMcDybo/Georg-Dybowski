// Vergangene Konzerte ausblenden, auch wenn die Website länger nicht neu gebaut wurde
const tageBis = (iso) => Math.round((Date.parse(iso) - Date.parse(new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()))) / 864e5);
beleben.push((welt) => {
  for (const t of $$(".termin[data-tag]", welt)) if (tageBis(t.dataset.tag) < 0) t.hidden = true;
  const teil = $(".konzerte", welt), leer = teil && $(".leer", teil);
  if (leer && !$(".termin:not([hidden])", teil)) leer.hidden = false;
});
