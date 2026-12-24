// Kleine Werkzeuge für alle Teile
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const klemme = (x, a, b) => Math.max(a, Math.min(b, x)), misch = (a, b, t) => a + (b - a) * t;
const ruhig = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const maus = matchMedia("(hover:hover) and (pointer:fine)");
const GLEITEN = "cubic-bezier(.76,0,.24,1)", AN = "cubic-bezier(.22,.72,.2,1)";
document.documentElement.classList.add("js");

// Jeder Teil meldet hier an, was er in einer Welt zum Leben erweckt. Läuft für die erste Welt sofort,
// für die Nachbarn, sobald sie dazukommen.
const beleben = [];
const belebe = (welt) => { for (const f of beleben) try { f(welt); } catch (e) { console.error(e); } };

const sichtbar = (el, tun, rand = "0px") => new IntersectionObserver((e) => tun(e.at(-1).isIntersecting), { rootMargin: rand }).observe(el);
// Für Vorleseprogramme: sagt an, was sich gerade geändert hat
let ansageFeld;
function ansagen(text) {
  if (!ansageFeld) { ansageFeld = document.body.appendChild(Object.assign(document.createElement("p"), { className: "nur-vorlesen" })); ansageFeld.setAttribute("role", "status"); }
  ansageFeld.textContent = "";
  setTimeout(() => (ansageFeld.textContent = text), 60);
}
// Ein kurzer Hinweis unten im Bild, wenn etwas nicht geklappt hat
function meldung(text) {
  $(".meldung")?.remove();
  const m = document.body.appendChild(Object.assign(document.createElement("p"), { className: "meldung", textContent: text }));
  m.setAttribute("aria-hidden", "true");
  ansagen(text);
  setTimeout(() => m.remove(), 4500);
}
// Eine andere Seite der Website im Hintergrund holen. Fehlt das Netz, gibt es einen Hinweis, statt die Seite mit der Musik zu verlassen.
const holeSeite = (p) => fetch(p).catch(() => Promise.reject(new Error("Netz"))).then((a) => (a.ok ? a.text() : Promise.reject(new Error(a.status)))).then((t) => new DOMParser().parseFromString(t, "text/html"));
const ohneNetz = (f) => { if (f.message !== "Netz") return false; meldung("Gerade keine Internetverbindung"); return true; };
const naechsterTakt = () => new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 80); });
const beiGroesse = (el, tun) => { let z; new ResizeObserver(() => { cancelAnimationFrame(z); z = requestAnimationFrame(tun); }).observe(el); };
