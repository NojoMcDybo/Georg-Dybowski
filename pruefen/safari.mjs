// Öffnet die Website in echtem Safari, klickt die wichtigsten Abläufe durch und macht Bilder davon.
// Läuft bei GitHub auf einem Mac (.github/workflows/safari.yml), weil es Safari für Windows nicht gibt.
//   node pruefen/safari.mjs mac | iphone
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";

const ART = process.argv[2] || "mac", BASIS = "http://localhost:4180", PORT = ART === "mac" ? 4444 : 4445, ORDNER = `pruefen/bilder/${ART}`;
fs.mkdirSync(ORDNER, { recursive: true });
const warte = (ms) => new Promise((r) => setTimeout(r, ms)), protokoll = [];
const sag = (...t) => { const z = t.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" "); protokoll.push(z); console.log(z); };

const starteFahrer = () => spawn("safaridriver", ["-p", String(PORT)], { stdio: "inherit" });
let fahrer = starteFahrer();
const wd = async (methode, pfad, inhalt, frist = 280000) => {
  const frage = () => fetch(`http://localhost:${PORT}${pfad}`, { method: methode, headers: { "Content-Type": "application/json", Connection: "close" }, body: inhalt ? JSON.stringify(inhalt) : undefined, signal: AbortSignal.timeout(frist) });
  const r = await frage().catch(async (f) => { if (f.name === "TimeoutError") throw f; await warte(1000); return frage(); }); // nach langer Pause legt der Fahrer manchmal auf
  const j = await r.json();
  if (j.value?.error) throw new Error(`${j.value.error}: ${j.value.message}`);
  return j.value;
};

// Bilder ohne Fernsteuerung: der echte Bildschirm mit den Leisten von Safari
let schirmGeht = true;
const ohneSteuerung = (name) => { if (schirmGeht) try { ART === "iphone" ? execFileSync("xcrun", ["simctl", "io", geraet.udid, "screenshot", "--type=jpeg", `${ORDNER}/schirm-${name}.jpg`], { stdio: "ignore", timeout: 30000 }) : execFileSync("screencapture", ["-x", "-t", "jpg", `${ORDNER}/schirm-${name}.jpg`], { stdio: "ignore", timeout: 30000 }); } catch (f) { schirmGeht = false; sag("Bildschirmfotos gehen nicht:", f.message.slice(0, 120)); } };
// Der Simulator braucht nach dem Start eine Weile, bis er Adressen öffnet
const oeffne = async (p) => { for (let i = 0; i < 8; i++) { try { execFileSync("xcrun", ["simctl", "openurl", geraet.udid, BASIS + p], { stdio: "ignore", timeout: 90000 }); return; } catch (f) { if (i === 7) throw f; await warte(10000); } } };
let geraet;
if (ART === "iphone") {
  const alle = JSON.parse(execFileSync("xcrun", ["simctl", "list", "devices", "available", "-j"], { encoding: "utf8" })).devices;
  const handys = Object.entries(alle).flatMap(([system, liste]) => liste.filter((d) => /^iPhone \d+$/.test(d.name)).map((d) => ({ ...d, system: +(/iOS-(\d+)/.exec(system)?.[1] || 0) }))).sort((a, b) => b.system - a.system || b.name.localeCompare(a.name, "de", { numeric: true }));
  geraet = handys[0];
  sag("Gerät:", geraet?.name, "iOS", String(geraet?.system));
  // Der erste Start richtet das iPhone ein und dauert auf den Leihrechnern von GitHub manchmal zehn Minuten
  const los = Date.now();
  try { execFileSync("xcrun", ["simctl", "bootstatus", geraet.udid, "-b"], { stdio: "ignore", timeout: 840000 }); } catch (f) { sag("Start noch nicht gemeldet:", f.code || f.message); }
  sag("Gestartet nach", Math.round((Date.now() - los) / 1000), "Sekunden");
  await oeffne("/links/");
  await warte(20000);
  ohneSteuerung("erster-start");
}
await warte(1500);

const wunsch = ART === "mac" ? { browserName: "Safari" } : { browserName: "Safari", platformName: "iOS", "safari:useSimulator": true, "safari:deviceUDID": geraet.udid };
let sitzung;
for (let i = 0; i < 4 && !sitzung; i++) {
  if (i) { // ein hängender Versuch hält Safari besetzt, deshalb beides neu starten
    fahrer.kill("SIGKILL");
    if (ART === "iphone") try { execFileSync("xcrun", ["simctl", "terminate", geraet.udid, "com.apple.mobilesafari"], { stdio: "ignore", timeout: 60000 }); } catch {}
    await warte(3000);
    fahrer = starteFahrer();
    if (ART === "iphone") await oeffne("/links/");
    await warte(ART === "iphone" ? 15000 : 1500);
  }
  sitzung = await wd("POST", "/session", { capabilities: { alwaysMatch: wunsch } }).catch((f) => { sag("Sitzung:", f.message); return null; });
}
if (!sitzung) {
  // Ohne Fernsteuerung bleiben die Bilder: jede Seite an ihren Sprungmarken
  if (ART === "iphone") for (const [p, n] of [["/", "start"], ["/#konzerte", "konzerte"], ["/#platten", "cds"], ["/#ueber", "ueber"], ["/#kontakt", "kontakt"], ["/#veranstalter", "veranstalter"], ["/chamberjazz/", "chamberjazz"], ["/chamberjazz/#klang", "klang"], ["/chamberjazz/#cj-platten", "cj-cds"], ["/chamberjazz/#einladen", "einladen"], ["/chamberjazz/#bilder", "bilder"], ["/social/", "social"], ["/social/#neu", "neu"], ["/social/#videos", "videos"], ["/social/#garden-gates", "garden-gates"], ["/social/#folgen", "folgen"], ["/bestellen/", "bestellen"]]) {
    await oeffne(p);
    await warte(5000); ohneSteuerung(n);
  }
  fs.writeFileSync(`${ORDNER}/protokoll.txt`, protokoll.join("\n") + "\n");
  fahrer.kill(); process.exit(1);
}
const s = `/session/${sitzung.sessionId}`;
sag("Safari", sitzung.capabilities.browserVersion || "", sitzung.capabilities.platformName || "");

const js = (text) => wd("POST", `${s}/execute/async`, { script: `const f = arguments[arguments.length - 1]; (async () => (${text}))().then(f, (e) => f("FEHLER " + e));`, args: [] });
const bild = async (name) => {
  const png = `${ORDNER}/${name}.png`;
  fs.writeFileSync(png, Buffer.from(await wd("GET", `${s}/screenshot`), "base64"));
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "70", ...(ART === "iphone" ? ["-Z", "1300"] : ["-Z", "1366"]), png, "--out", `${ORDNER}/${name}.jpg`], { stdio: "ignore" });
  fs.rmSync(png);
};
// Schreibt mit, was auf der Seite ankommt: So lässt sich ein langsamer Simulator von einem Fehler der Website unterscheiden
const MITSCHRIFT = `(() => { if (window.__t) return 1; window.__t = []; for (const e of ["pointerdown", "pointerup", "pointercancel", "click", "contextmenu"]) addEventListener(e, (x) => __t.push(e + "@" + Math.round(performance.now()) + ">" + String(x.target?.closest?.("a,button")?.className ?? x.target?.nodeName).slice(0, 24)), { capture: true, passive: true }); return 1; })()`;
const mitschrift = () => js("(window.__t || []).splice(0).join(\" \")");
const auf = async (p) => { await wd("POST", `${s}/url`, { url: BASIS + p }); await js(`document.fonts.ready.then(() => 1)`); await js(MITSCHRIFT); await warte(2600); };
let tippenGeht = true; // im Simulator bleibt ein Tipp manchmal hängen, auch auf der leeren Kontrollseite. Dann wird per Programm geklickt und gewischt
const finger = ART === "mac" ? { type: "pointer", id: "maus", parameters: { pointerType: "mouse" } } : { type: "pointer", id: "finger", parameters: { pointerType: "touch" } };
const tippe = async (wahl, nr = 0) => {
  const wo = await js(`(() => { const e = document.querySelectorAll(${JSON.stringify(wahl)})[${nr}]; if (!e) return null; const r = e.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 30) e.scrollIntoView({ block: "center", behavior: "instant" }); const n = e.getBoundingClientRect(); return [Math.round(n.x + n.width / 2), Math.round(n.y + n.height / 2)]; })()`);
  if (!wo) { sag("  fehlt:", wahl); return; }
  await warte(300);
  if (!tippenGeht) return js(`(document.querySelectorAll(${JSON.stringify(wahl)})[${nr}].click(), 1)`);
  if (ART === "iphone") { // Safaris eigener Klickbefehl: ein echter kurzer Tipp, auch wenn der Simulator lahmt
    const e = (await wd("POST", `${s}/elements`, { using: "css selector", value: wahl }))[nr];
    return wd("POST", `${s}/element/${Object.values(e)[0]}/click`, {}, 45000);
  }
  await wd("POST", `${s}/actions`, { actions: [{ ...finger, actions: [{ type: "pointerMove", duration: 0, x: wo[0], y: wo[1] }, { type: "pointerDown", button: 0 }, { type: "pause", duration: 60 }, { type: "pointerUp", button: 0 }] }] });
};
const wische = (von, bis, y) => wd("POST", `${s}/actions`, { actions: [{ ...finger, actions: [{ type: "pointerMove", duration: 0, x: von, y }, { type: "pointerDown", button: 0 }, ...[1, 2, 3].map((i) => ({ type: "pointerMove", duration: 45, x: Math.round(von + ((bis - von) * i) / 3), y })), { type: "pointerUp", button: 0 }] }] });
const durch = async (name) => { // Seite von oben bis unten
  const hoch = await js("innerHeight"), lang = await js("document.documentElement.scrollHeight");
  for (let y = 0, i = 0; y < lang && i < 18; y += Math.round(hoch * 0.88), i++) { await js(`(scrollTo({ top: ${y}, behavior: "instant" }), 1)`); await warte(750); await bild(`${name}-${String(i).padStart(2, "0")}`); }
};
const lage = () => js(`(() => { const d = document.documentElement; return { pfad: location.pathname, y: Math.round(scrollY), breite: innerWidth, hoehe: innerHeight, ueberlauf: d.scrollWidth - innerWidth, bewegung: !matchMedia("(prefers-reduced-motion: reduce)").matches, fehler: window.__fehler || "nicht erfasst" }; })()`);

// Der Plattenspieler auf „Der Künstler“: Was liegt auf, wo steht der Arm, dreht sich der Teller, läuft die Zeit?
const K = ".welt.kuenstler ", spieler = () => js(`(() => { const W = document.querySelector(".welt.kuenstler"); return { knopf: W.querySelector(".start").getAttribute("aria-label"), stueck: W.querySelector(".dreher-fuss b").textContent, arm: W.querySelector(".arm-dreh").style.transform, dreht: W.querySelector(".teller .platte").getAnimations().some((a) => a.playState === "running"), leereHuelle: [...W.querySelectorAll(".cd")].findIndex((c) => c.classList.contains("leer")), zeit: W.querySelector(".probe.aktiv .probe-zeit")?.textContent, unterwegs: document.querySelectorAll(".fliegt").length, kleinerSpieler: !document.querySelector(".spieler").hidden }; })()`);
const saiten = () => js(`[...document.querySelectorAll(".welt:not([hidden]) .saiten path")].filter((p) => p.getBoundingClientRect().height > 50).length`);

const schritt = async (name, tun) => { try { sag(name, (await tun()) ?? ""); } catch (f) { sag(name, "GING NICHT:", f.message.slice(0, 300)); } const m = await mitschrift().catch(() => ""); if (m) sag("   angekommen:", m.slice(0, 600)); };
try {
  if (ART === "mac") await wd("POST", `${s}/window/rect`, { x: 0, y: 0, width: 1366, height: 860 });
  // Kontrollseite ohne unsere Gestaltung: Bleibt auch sie leer, liegt es am Mac und nicht an der Website
  await schritt("Kontrolle", async () => { await wd("POST", `${s}/url`, { url: BASIS + "/kontrolle.html" }); await warte(1500); await bild("kontrolle"); ohneSteuerung("kontrolle"); tippenGeht = await tippe("button").then(() => warte(1500)).then(() => js(`document.querySelector("button").textContent === "angekommen"`)).catch(() => false); return tippenGeht ? "Tippen geht" : "Tippen kommt auch hier nicht an, ab jetzt wird per Programm geklickt. Töne lassen sich so nicht prüfen."; });
  await schritt("Start", async () => { await auf("/"); await bild("start"); ohneSteuerung("start"); return { ...(await lage()), saiten: await saiten() }; });
  await schritt("Plattenspieler", async () => { await tippe(K + ".start"); await warte(3800); await bild("platte"); ohneSteuerung("platte"); return spieler(); });
  await schritt("Zweites Stück", async () => { await tippe(K + ".cd .probe", 1); await warte(3800); await bild("hoerprobe"); return spieler(); });
  await schritt("Andere CD", async () => { await tippe(K + ".cd .huelle", 1); await warte(300); await bild("plattenwechsel"); await warte(3600); await bild("cd"); ohneSteuerung("cd"); return spieler(); });
  await schritt("Andere Welt", async () => { await tippe('.pille a[data-welt="2"]'); await warte(2200); await bild("social"); ohneSteuerung("social"); return { ...(await lage()), spieler: await js(`!document.querySelector(".spieler").hidden`) }; });
  await schritt("Zurück", async () => { await js("(history.back(), 1)"); await warte(2200); return lage(); });
  await schritt("Pfeiltaste", async () => { if (ART === "iphone") { await tippe('.pille a[data-welt="0"]'); await warte(2200); await bild("chamberjazz"); ohneSteuerung("chamberjazz"); return { statt: "getippt", ...(await lage()) }; } await js("(scrollTo({ top: 0, behavior: 'instant' }), 1)"); await wd("POST", `${s}/actions`, { actions: [{ type: "key", id: "tasten", actions: [{ type: "keyDown", value: "\uE012" }, { type: "keyUp", value: "\uE012" }] }] }); await warte(2000); await bild("chamberjazz"); ohneSteuerung("chamberjazz"); return lage(); });
  await schritt("Wischen", async () => { if (ART === "mac") return "nur iPhone"; await auf("/"); const h = await js("innerHeight"), y = Math.round(h * 0.75);
    if (tippenGeht) await wische(330, 40, y);
    else { // halb gewischt anhalten, damit ein Bild davon entsteht
      const finger = (art, x) => js(`(document.elementFromPoint(200, ${y}).dispatchEvent(Object.assign(new Event("${art}", { bubbles: true, cancelable: true }), { touches: ${art === "touchend" ? "[]" : `[{ clientX: ${x}, clientY: ${y} }]`}, changedTouches: [{ clientX: ${x}, clientY: ${y} }] })), 1)`);
      await js(`(scrollTo({ top: 1400, behavior: "instant" }), 1)`); await warte(2000); await finger("touchstart", 330);
      for (let x = 315; x >= 180; x -= 15) await finger("touchmove", x);
      await warte(300); await bild("halb-gewischt"); ohneSteuerung("halb-gewischt"); for (let x = 165; x >= 45; x -= 15) await finger("touchmove", x); await finger("touchend", 45);
    }
    await warte(1800); await bild("gewischt"); return lage(); });
  await schritt("Rand", async () => { // Zeiger an den rechten Rand: Die Saite spannt sich, dann wechselt die Welt
    if (ART !== "mac") return "nur Mac";
    await auf("/chamberjazz/"); const b = await js("innerWidth");
    const zeige = (x, y) => wd("POST", `${s}/actions`, { actions: [{ ...finger, actions: [{ type: "pointerMove", duration: 0, x: 500, y: 380 }, { type: "pointerMove", duration: 120, x, y }] }] });
    await zeige(b - 30, 420); await warte(250); await bild("rand"); await warte(2200); await bild("nach-rand"); return lage();
  });
  await schritt("Galerie", async () => { await auf("/chamberjazz/"); await tippe(".bildknopf"); await warte(1500); await bild("galerie"); const y = await js("Math.round(scrollY)"); await warte(3000); await bild("galerie-spaeter"); ohneSteuerung("galerie"); const da = await js(`(() => { const d = document.querySelector("dialog[open]"), i = d?.querySelector("img"), r = i?.getBoundingClientRect(); return d && { fenster: d.className, grund: getComputedStyle(d).backgroundColor, foto: i.currentSrc, geladen: i.naturalWidth, groesse: [Math.round(r.width), Math.round(r.height)], fokus: document.activeElement.nodeName, seite: getComputedStyle(document.documentElement).overflowY }; })()`); await tippe(".lichtbild .zu"); await warte(1200); await bild("galerie-zu"); return { ...da, y, danach: await js(`({ zu: !document.querySelector("dialog[open]"), y: Math.round(scrollY), seite: getComputedStyle(document.documentElement).overflowY })`) }; });
  await schritt("Bestellzettel", async () => { await warte(600); await tippe(".welt.chamberjazz [data-bestellen]"); await warte(1600); await bild("bestellzettel"); ohneSteuerung("bestellzettel"); return { ...(await lage()), zettel: await js(`document.querySelector("dialog[open]")?.className`) }; });
  for (const [p, n] of [["/", "seite-start"], ["/chamberjazz/", "seite-chamberjazz"], ["/social/", "seite-social"]]) await schritt(n, async () => { await auf(p); await durch(n); return { ...(await lage()), grundAmEnde: await js("getComputedStyle(document.body).backgroundColor") }; });
  for (const [p, n] of [["/bestellen/", "bestellen"], ["/links/", "links"], ["/bearbeiten/hilfe/", "hilfe"], ["/gibtsnicht", "nicht-gefunden"]]) await schritt(n, async () => { await auf(p); await bild(n); return lage(); });
} finally {
  fs.writeFileSync(`${ORDNER}/protokoll.txt`, protokoll.join("\n") + "\n");
  await wd("DELETE", s).catch(() => {});
  fahrer.kill();
}
