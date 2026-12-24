(function () {
  "use strict";
  document.documentElement.classList.add("js");

  // Menü auf dem Handy
  var knopf = document.querySelector(".menueknopf"), menue = document.getElementById("menue");
  if (knopf && menue) {
    var schalten = function (auf) {
      menue.classList.toggle("auf", auf);
      knopf.setAttribute("aria-expanded", String(auf));
      knopf.textContent = auf ? "Schließen" : "Menü";
    };
    knopf.addEventListener("click", function () { schalten(!menue.classList.contains("auf")); });
    menue.addEventListener("click", function (e) { if (e.target.closest("a")) schalten(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menue.classList.contains("auf")) { schalten(false); knopf.focus(); }
    });
  }

  // Vergangene Termine ausblenden, auch wenn die Seite länger nicht neu gebaut wurde
  var heute = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
  var termine = Array.from(document.querySelectorAll(".termin"));
  termine.forEach(function (t) { if (t.dataset.tag < heute) t.remove(); });
  var leer = document.querySelector(".leer");
  if (leer) leer.hidden = !!document.querySelector(".termin");

  // CD-Fächer
  var cds = Array.from(document.querySelectorAll(".cd")), anzeige = document.querySelector(".cdanzeige");
  var faecher = document.querySelector(".faecher");
  function bildLaden(cd) {
    var p = cd.querySelector("[data-bild]");
    if (p) { p.style.backgroundImage = 'url("' + p.dataset.bild + '")'; p.removeAttribute("data-bild"); }
  }
  function waehlen(cd, rollen) {
    cds.forEach(function (c) {
      c.classList.toggle("offen", c === cd);
      c.querySelector(".huelle").setAttribute("aria-expanded", String(c === cd));
    });
    bildLaden(cd);
    anzeige.replaceChildren.apply(anzeige, Array.from(cd.querySelector(".cdinfo").cloneNode(true).childNodes));
    if (rollen && faecher.scrollWidth > faecher.clientWidth) {
      var ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches;
      faecher.scrollTo({ left: cd.offsetLeft - (faecher.clientWidth - cd.offsetWidth) / 2, behavior: ruhig ? "auto" : "smooth" });
    }
  }
  if (cds.length && anzeige) {
    cds.forEach(function (cd) {
      var h = cd.querySelector(".huelle");
      h.removeAttribute("aria-controls");
      h.addEventListener("click", function () { waehlen(cd, true); });
      h.addEventListener("pointerenter", function () { bildLaden(cd); });
    });
    waehlen(cds[Math.floor(cds.length / 2)], false);
    if (faecher.scrollWidth > faecher.clientWidth) {
      var m = cds[Math.floor(cds.length / 2)];
      faecher.scrollLeft = m.offsetLeft - (faecher.clientWidth - m.offsetWidth) / 2;
    }
  }
})();
