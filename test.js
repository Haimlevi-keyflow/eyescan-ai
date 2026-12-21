const fs = require("fs"), path = require("path"), assert = require("assert");
const root = __dirname;
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

(async () => {
  // files
  for (const f of ["index.html","styles.css","app.js","pwa.js","sw.js","server.js","manifest.webmanifest","lib/eye-analysis.mjs","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png","README.md","DISTRIBUTION-PLAN.md","privacy.html","terms.html","screenshots/01-home-he.png","docs/store/README.md","docs/store/listing-he.md","docs/store/listing-en.md","docs/store/privacy-data-safety.md","docs/store/health-disclaimer.md","docs/store/twa-capacitor.md","docs/store/screenshots-shot-list.md","docs/store/assetlinks.json.example","docs/store/assets/feature-graphic-1024x500.png"])
    assert(fs.existsSync(path.join(root, f)), "missing " + f);

  const html = read("index.html"), app = read("app.js");
  assert(html.includes("העיניים שלך. במבט חדש."), "slogan");
  assert(html.includes("© 2026 חיים לוי · EyeScan AI™"), "copyright");
  assert(html.includes("לא אבחון רפואי"), "disclaimer he");
  assert(app.includes("not a medical diagnosis"), "disclaimer en");
  assert(!/palm|כף יד/i.test(html + app), "eyes only, no palm");
  assert(html.includes('getUserMedia') || app.includes("getUserMedia"), "camera");
  assert(app.includes("speechSynthesis"), "voice");
  assert(app.includes("PayPal"), "paypal placeholder");
  assert(app.includes("payNotLive") && app.includes("not connected yet"), "paypal not live honest");

  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.strictEqual(manifest.display, "standalone");
  assert(manifest.icons.length >= 4, "icons");

  // i18n parity: he/en blocks have same keys (rough count of quoted keys per block)
  const heBlock = app.split("he:{")[1].split("},\nen:{")[0];
  const enBlock = app.split("en:{")[1].split("\n};")[0];
  const keys = (s) => [...s.matchAll(/(?:^|[,{]\s*)([a-zA-Z][a-zA-Z0-9]*):/g)].map(m => m[1]);
  assert.deepStrictEqual(keys(heBlock).sort(), keys(enBlock).sort(), "i18n parity");

  // analysis lib
  const lib = await import("./lib/eye-analysis.mjs");
  assert.deepStrictEqual(lib.centerCropRect(1000, 500, 0.62), { x: 345, y: 95, width: 310, height: 310 });
  const w = 40, h = 40, data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < data.length; i += 4) { data[i] = 230; data[i+1] = 180; data[i+2] = 180; data[i+3] = 255; }
  const m = lib.analyzePixels(data, w, h);
  assert(m.redness > 40, "redness detected " + m.redness);
  assert(m.brightness > 150, "brightness");
  const white = new Uint8ClampedArray(w * h * 4).fill(240);
  assert(lib.analyzePixels(white, w, h).redness === 0, "white no redness");
  assert(lib.reminderDue("2026-01-01T00:00:00Z", "2026-03-01T00:00:00Z") === true);
  assert(lib.reminderDue("2026-01-01T00:00:00Z", "2026-01-15T00:00:00Z") === false);
  assert.strictEqual(lib.compareMetrics({redness:10,sharpness:50,brightness:100,lightScore:80},{redness:25,sharpness:40,brightness:110,lightScore:85}).redness, 15);

  // server health
  process.env.PORT = "3219";
  const { spawn } = require("child_process");
  const srv = spawn("node", ["server.js"], { cwd: root });
  try {
    await new Promise(r => setTimeout(r, 700));
    const health = await (await fetch("http://127.0.0.1:3219/healthz")).json();
    assert(health.ok && health.app === "EyeScan AI");
    const page = await (await fetch("http://127.0.0.1:3219/")).text();
    assert(page.includes("EyeScan AI"));
    const man = await (await fetch("http://127.0.0.1:3219/manifest.webmanifest")).json();
    assert.strictEqual(man.short_name, "EyeScan AI");
  } finally { srv.kill(); }

  const css = read("styles.css"), pwa = read("pwa.js");
  assert(css.includes("[hidden]{display:none!important}"), "hidden wins over display grid/flex");
  assert(html.includes('id="installSheet" class="sheet" hidden'), "install sheet hidden on load");
  assert(html.includes('id="a11yPanel" class="a11y-panel" hidden'), "a11y panel hidden on load");
  assert(pwa.includes('sheet.hidden=true') && pwa.includes('"Escape"'), "sheet starts hidden + Escape closes");
  assert(css.includes("100dvh") && css.includes("overflow-y:auto"), "sheet fits mobile + scrolls");

  assert((html.match(/<use href="#realEye"/g)||[]).length===2,"pair of eyes hero");
  assert(html.includes("hero-eyes")&&html.includes("זוג עיניים"),"eyes caption he");
  assert(app.includes("A pair of eyes"),"eyes caption en");
  assert(css.includes(".hero-eyes{order:-1"),"eyes above fold mobile");
  assert(css.includes("overflow-x:hidden"),"no horizontal overflow");
  assert(css.includes(".hero{display:flex;flex-direction:column"),"hero stacked eyes on top");
  assert(css.includes("table{min-width:0"),"plans table fits mobile");
  // PWA install / manifest richness
  assert.strictEqual(manifest.id, "./");
  assert(manifest.description.includes("Not a medical diagnosis"), "manifest description disclaimer");
  assert(manifest.categories.includes("health") && !manifest.categories.includes("medical"), "categories: health not medical");
  assert(manifest.screenshots.length >= 1 && manifest.screenshots[0].form_factor === "narrow", "manifest screenshot");
  for (const icon of manifest.icons) assert(fs.existsSync(path.join(root, icon.src)), "icon file " + icon.src);
  for (const shot of manifest.screenshots) assert(fs.existsSync(path.join(root, shot.src)), "screenshot file " + shot.src);
  const pngSize = (f) => { const b = fs.readFileSync(path.join(root, f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
  assert.deepStrictEqual(pngSize("icons/icon-512.png"), [512, 512]);
  assert.deepStrictEqual(pngSize("icons/icon-maskable-512.png"), [512, 512]);
  assert.deepStrictEqual(pngSize("icons/apple-touch-icon.png"), [180, 180]);
  assert.deepStrictEqual(pngSize("screenshots/01-home-he.png"), [412, 915]);
  assert.deepStrictEqual(pngSize("docs/store/assets/feature-graphic-1024x500.png"), [1024, 500]);

  // Privacy / terms / health disclaimer / delete-data
  const privacy = read("privacy.html"), terms = read("terms.html");
  for (const doc of [privacy, terms]) {
    assert(doc.includes("לא אבחון רפואי") && doc.includes("not a medical diagnosis"), "disclaimer HE+EN in legal page");
    assert(doc.includes("© 2026") && doc.includes("EyeScan AI"), "copyright in legal page");
  }
  assert(privacy.includes("eyescan-timeline") && privacy.includes("אינה נשמרת"), "privacy: local keys + password not stored");
  assert(terms.includes("אינו מחובר") && terms.includes("not connected"), "terms: payment not connected HE+EN");
  assert(html.includes('href="privacy.html"') && html.includes('href="terms.html"'), "footer legal links");
  assert(html.includes('id="deleteDataBtn"') && app.includes('removeItem("eyescan-timeline")'), "delete on-device data");
  assert(html.includes('id="installStatus"') && pwa.includes("appinstalled") && pwa.includes("display-mode: standalone"), "install feedback + already-installed");
  const sw = read("sw.js");
  assert(sw.includes("eyescan-ai-v2") && sw.includes("privacy.html") && sw.includes("icon-maskable-512"), "sw v2 assets");

  // Store docs: honest payment, no diagnosis claims in listings
  const listingHe = read("docs/store/listing-he.md"), listingEn = read("docs/store/listing-en.md");
  assert(listingHe.includes("לא אבחון רפואי") && listingEn.includes("not a medical diagnosis"), "listing disclaimers");
  assert(!/diagnose your eye|we detect|מאבחן מחלות/.test(listingHe + listingEn), "no diagnosis claims");
  assert(read("docs/store/privacy-data-safety.md").includes("Data Not Collected"), "data safety draft");
  assert(read("docs/store/twa-capacitor.md").includes("assetlinks"), "twa readiness");
  console.log("EyeScan AI tests: ALL PASS");
})().catch(e => { console.error(e); process.exit(1); });
