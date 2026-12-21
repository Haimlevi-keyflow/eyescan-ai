import { centerCropRect, analyzePixels, compareMetrics, nextMonthlyReminder, reminderDue } from "./lib/eye-analysis.mjs";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const I18N = {
he:{skip:"דלג לתוכן",slogan:"העיניים שלך. במבט חדש.",a11y:"נגישות",install:"📲 התקנת האפליקציה",bigText:"טקסט גדול",contrast:"ניגודיות גבוהה",motion:"פחות תנועה",
heroTitle:"העיניים שלך. במבט חדש.",eyesCaption:"זוג עיניים — במבט חדש 👁️👁️",heroSub:"צלמו את העין, קבלו בדיקה חזותית מפורטת על המכשיר, והשוו לאורך זמן — חודש אחרי חודש.",startScan:"👁️ התחילו בדיקת עין",seePlans:"השוואת מסלולים",
disclaimer:"⚠️ בדיקה חזותית בלבד על המכשיר — לא אבחון רפואי ולא תחליף לרופא עיניים. בכאב, שינוי ראייה או אדמומיות חזקה פנו לרופא.",
registerTitle:"הרשמה לפני תוצאות",registerSub:"כדי לשמור את תמונות העיניים וההשוואה לאורך זמן, נרשמים פעם אחת. הנתונים נשמרים במכשיר הזה בלבד בגרסת ההדגמה.",
fullName:"שם מלא",email:"אימייל",phone:"טלפון",password:"סיסמה",registerBtn:"הרשמה והמשך",ownerBtn:"👑 כניסת בעלים — גישה מלאה (הדגמה)",
captureTitle:"צילום העין",rightEye:"עין ימין",leftEye:"עין שמאל",camHint:"מקמו את העין בתוך המסגרת, באור טוב, בלי פלאש ישיר.",openCamera:"📷 פתיחת מצלמה",takePhoto:"צלמו עכשיו",upload:"⬆️ העלאת תמונה",
previewTitle:"העין שלכם — חיתוך ומרכוז אוטומטי",zoom:"הגדלה",analyze:"🔍 בדיקה חזותית",retake:"צילום מחדש",
resultsTitle:"תוצאות הבדיקה החזותית",yourPhoto:"תמונת העין שלכם",
disclaimer2:"הממצאים הם מדדי תמונה על המכשיר (אור, אדמומיות נראית, חדות) — לא אבחון רפואי. לפרשנות רפואית פנו לרופא עיניים.",
listen:"🔊 הקשיבו לתוצאות",saveTimeline:"💾 שמירה לציר הזמן",askTitle:"שאלו את EyeScan AI",askPh:"כתבו שאלה…",ask:"שאלו",
timelineTitle:"השוואה לאורך זמן",timelineSub:"כל בדיקה נשמרת עם תאריך. בחרו שתי בדיקות להשוואה זו לצד זו. תזכורת חודשית תופיע כאן.",notify:"🔔 הפעלת תזכורת חודשית",
plansTitle:"מסלולים והשוואה",feature:"יכולת",free:"חינם",basic:"בסיסי",premium:"פרימיום",owner:"בעלים",
payNote:"💳 תשלום PayPal עדיין לא פעיל — יופעל רק אחרי הגדרת חשבון PayPal עסקי של הבעלים. כרגע אין חיוב אמיתי.",
rights:"כל הזכויות שמורות",footerNote:"בדיקה חזותית בלבד — לא אבחון רפואי.",
installTitle:"התקנת EyeScan AI",installAndroid:"אנדרואיד / מחשב: לחצו ״התקנה עכשיו״ או תפריט הדפדפן ← התקנת אפליקציה.",installIos:"אייפון: Safari ← שיתוף ⬆️ ← הוספה למסך הבית.",installNow:"התקנה עכשיו",close:"סגירה",
needRegister:"כדי לראות תוצאות ולשמור, הירשמו קודם או היכנסו כבעלים.",registered:"נרשמתם בהצלחה ✔ אפשר לצלם את העין.",ownerIn:"כניסת בעלים — גישה מלאה לכל היכולות ✔",
camDenied:"לא ניתן לפתוח מצלמה. אפשר להעלות תמונה במקום.",saved:"נשמר לציר הזמן ✔ התזכורת הבאה בעוד חודש.",payNotLive:"PayPal עדיין לא מחובר — אין חיוב. התשלום יופעל אחרי הגדרת PayPal עסקי של הבעלים.",
reminderDue:"🔔 הגיע הזמן לבדיקת עין חודשית חדשה להשוואה!",nextReminder:"התזכורת החודשית הבאה:",emptyTimeline:"עדיין אין בדיקות שמורות. צלמו עין ושמרו לציר הזמן.",
light:"אור ותאורה",redness:"אדמומיות נראית",sharp:"חדות תמונה",dark:"אזורים כהים",
lightGood:"התאורה טובה לבדיקה חזותית.",lightBad:"התאורה חלשה/חזקה מדי — נסו אור יום רך.",redLow:"לא נראית אדמומיות בולטת בתמונה.",redHigh:"נראית אדמומיות בולטת — אם יש כאב/גירוי/שינוי ראייה, פנו לרופא עיניים.",sharpGood:"התמונה חדה וברורה.",sharpBad:"התמונה מטושטשת — קרבו, יצבו וצלמו שוב.",
compareDiff:"הפרשים (חדש פחות ישן):",selectTwo:"בחרו שתי בדיקות להשוואה.",privacyLink:"מדיניות פרטיות",termsLink:"תנאי שימוש",deleteData:"🗑️ מחיקת הנתונים שלי מהמכשיר",deleteConfirm:"למחוק מהמכשיר את פרטי ההרשמה וכל תמונות ציר הזמן? אי אפשר לשחזר.",deletedData:"הנתונים נמחקו מהמכשיר ✔"},
en:{skip:"Skip to content",slogan:"Your eyes. In a new light.",a11y:"Accessibility",install:"📲 Install the app",bigText:"Large text",contrast:"High contrast",motion:"Less motion",
heroTitle:"Your eyes. In a new light.",eyesCaption:"A pair of eyes — in a new light 👁️👁️",heroSub:"Photograph your eye, get a detailed on-device visual check, and compare over time — month after month.",startScan:"👁️ Start eye check",seePlans:"Compare plans",
disclaimer:"⚠️ On-device visual check only — not a medical diagnosis and not a substitute for an eye doctor. With pain, vision change or strong redness, see a doctor.",
registerTitle:"Register before results",registerSub:"Register once to save eye photos and compare over time. In this demo data stays on this device only.",
fullName:"Full name",email:"Email",phone:"Phone",password:"Password",registerBtn:"Register & continue",ownerBtn:"👑 Owner access — full access (demo)",
captureTitle:"Photograph the eye",rightEye:"Right eye",leftEye:"Left eye",camHint:"Place the eye inside the frame, good light, no direct flash.",openCamera:"📷 Open camera",takePhoto:"Take photo",upload:"⬆️ Upload photo",
previewTitle:"Your eye — auto crop & center",zoom:"Zoom",analyze:"🔍 Visual check",retake:"Retake",
resultsTitle:"Visual check results",yourPhoto:"Your eye photo",
disclaimer2:"Findings are on-device image metrics (light, visible redness, sharpness) — not a medical diagnosis. For medical interpretation see an eye doctor.",
listen:"🔊 Listen to results",saveTimeline:"💾 Save to timeline",askTitle:"Ask EyeScan AI",askPh:"Type a question…",ask:"Ask",
timelineTitle:"Compare over time",timelineSub:"Each check is saved with a date. Pick two checks to compare side by side. A monthly reminder appears here.",notify:"🔔 Enable monthly reminder",
plansTitle:"Plans & comparison",feature:"Feature",free:"Free",basic:"Basic",premium:"Premium",owner:"Owner",
payNote:"💳 PayPal payment is not live yet — it activates only after the owner's PayPal business setup. No real charge now.",
rights:"All rights reserved",footerNote:"Visual check only — not a medical diagnosis.",
installTitle:"Install EyeScan AI",installAndroid:"Android / computer: tap “Install now” or browser menu → Install app.",installIos:"iPhone: Safari → Share ⬆️ → Add to Home Screen.",installNow:"Install now",close:"Close",
needRegister:"Register first, or enter as owner, to see and save results.",registered:"Registered ✔ You can photograph your eye.",ownerIn:"Owner access — full access to everything ✔",
camDenied:"Camera unavailable. You can upload a photo instead.",saved:"Saved to timeline ✔ Next reminder in one month.",payNotLive:"PayPal is not connected yet — no charge. Payment activates after the owner's PayPal business setup.",
reminderDue:"🔔 Time for a new monthly eye check to compare!",nextReminder:"Next monthly reminder:",emptyTimeline:"No saved checks yet. Photograph an eye and save it to the timeline.",
light:"Light & exposure",redness:"Visible redness",sharp:"Image sharpness",dark:"Dark areas",
lightGood:"Lighting is good for a visual check.",lightBad:"Lighting is too weak/strong — try soft daylight.",redLow:"No prominent redness visible in the photo.",redHigh:"Prominent redness is visible — with pain/irritation/vision change, see an eye doctor.",sharpGood:"The photo is sharp and clear.",sharpBad:"The photo is blurry — move closer, hold steady, retake.",
compareDiff:"Differences (new minus old):",selectTwo:"Pick two checks to compare.",privacyLink:"Privacy policy",termsLink:"Terms of use",deleteData:"🗑️ Delete my on-device data",deleteConfirm:"Delete registration details and all timeline photos from this device? This cannot be undone.",deletedData:"Your data was deleted from this device ✔"}
};

const PLANS = [
  {he:"בדיקה חזותית על המכשיר",en:"On-device visual check",v:[1,1,1,1]},
  {he:"ציר זמן והשוואה חודשית",en:"Timeline & monthly comparison",v:[0,1,1,1]},
  {he:"עוזר שאלות ותשובות",en:"Q&A assistant",v:[0,1,1,1]},
  {he:"הקראה קולית",en:"Voice playback",v:[0,0,1,1]},
  {he:"תזכורת חודשית",en:"Monthly reminder",v:[0,1,1,1]},
  {he:"שתי עיניים + היסטוריה מלאה",en:"Both eyes + full history",v:[0,0,1,1]},
  {he:"מחיר לחודש",en:"Price / month",v:["₪0","₪19*","₪39*","—"]},
];

let lang = localStorage.getItem("eyescan-lang") || "he";
let side = "right";
let sourceImg = null; // HTMLImageElement / canvas
let current = null;   // {metrics, dataUrl, side, date}
let stream = null;
const t = (k) => I18N[lang][k] || k;
const registered = () => !!localStorage.getItem("eyescan-user");

function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
  $$("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
  $$("[data-i18n-ph]").forEach(el => el.placeholder = t(el.dataset.i18nPh));
  $("#langBtn").textContent = lang === "he" ? "English" : "עברית";
  renderPlans(); renderChips(); renderTimeline(); renderReminder();
  if (current) renderFindings();
}
$("#langBtn").onclick = () => { lang = lang === "he" ? "en" : "he"; localStorage.setItem("eyescan-lang", lang); applyLang(); };

// Accessibility
$("#a11yBtn").onclick = () => { const p = $("#a11yPanel"); p.hidden = !p.hidden; $("#a11yBtn").setAttribute("aria-expanded", String(!p.hidden)); };
$("#fontBtn").onclick = () => document.body.classList.toggle("big-text");
$("#contrastBtn").onclick = () => document.body.classList.toggle("contrast");
$("#motionBtn").onclick = () => document.body.classList.toggle("no-motion");

// Registration / owner
$("#regForm").onsubmit = (e) => {
  e.preventDefault();
  localStorage.setItem("eyescan-user", JSON.stringify({ name: $("#regName").value, email: $("#regEmail").value, phone: $("#regPhone").value, plan: "free", at: new Date().toISOString() }));
  $("#regStatus").textContent = t("registered");
  $("#capture").scrollIntoView({ behavior: "smooth" });
};
$("#ownerBtn").onclick = () => {
  localStorage.setItem("eyescan-user", JSON.stringify({ name: "חיים לוי", plan: "owner", at: new Date().toISOString() }));
  $("#regStatus").textContent = t("ownerIn");
  $("#capture").scrollIntoView({ behavior: "smooth" });
};

// Eye side
$$(".side-btn").forEach(b => b.onclick = () => { side = b.dataset.side; $$(".side-btn").forEach(x => x.classList.toggle("active", x === b)); });

// Camera + upload
$("#camBtn").onclick = async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    const v = $("#video"); v.srcObject = stream; v.hidden = false; await v.play();
    $("#shotBtn").hidden = false; $("#camHint").hidden = true;
  } catch { $("#camHint").textContent = t("camDenied"); }
};
$("#shotBtn").onclick = () => {
  const v = $("#video"); const c = document.createElement("canvas");
  c.width = v.videoWidth; c.height = v.videoHeight;
  c.getContext("2d").drawImage(v, 0, 0);
  setSource(c);
  stream?.getTracks().forEach(tr => tr.stop()); v.hidden = true; $("#shotBtn").hidden = true;
};
$("#fileInput").onchange = (e) => {
  const f = e.target.files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => setSource(img);
  img.src = URL.createObjectURL(f);
};
function setSource(src) { sourceImg = src; $("#previewWrap").hidden = false; drawEye(); $("#previewWrap").scrollIntoView({ behavior: "smooth" }); }
$("#zoomRange").oninput = drawEye;
$("#retakeBtn").onclick = () => { $("#previewWrap").hidden = true; $("#results").hidden = true; current = null; };

function drawEye() {
  if (!sourceImg) return;
  const w = sourceImg.naturalWidth || sourceImg.width, h = sourceImg.naturalHeight || sourceImg.height;
  const zoom = $("#zoomRange").value / 100;
  const r = centerCropRect(w, h, zoom);
  const c = $("#eyeCanvas"), ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 640, 640);
  ctx.drawImage(sourceImg, r.x, r.y, r.width, r.height, 0, 0, 640, 640);
}

// Analysis
$("#analyzeBtn").onclick = () => {
  if (!registered()) { $("#regStatus").textContent = t("needRegister"); $("#register").scrollIntoView({ behavior: "smooth" }); return; }
  const c = $("#eyeCanvas"), ctx = c.getContext("2d");
  const small = document.createElement("canvas"); small.width = small.height = 160;
  small.getContext("2d").drawImage(c, 0, 0, 160, 160);
  const data = small.getContext("2d").getImageData(0, 0, 160, 160).data;
  const metrics = analyzePixels(data, 160, 160);
  current = { metrics, dataUrl: c.toDataURL("image/jpeg", 0.82), side, date: new Date().toISOString() };
  $("#resultPhoto").src = current.dataUrl;
  $("#results").hidden = false;
  renderFindings();
  $("#results").scrollIntoView({ behavior: "smooth" });
};

function findingRows(m) {
  return [
    { label: t("light"), val: m.lightScore, note: m.lightScore >= 55 ? t("lightGood") : t("lightBad"), cls: m.lightScore >= 55 ? "good" : "warn" },
    { label: t("redness"), val: m.redness, note: m.redness >= 45 ? t("redHigh") : t("redLow"), cls: m.redness >= 45 ? "warn" : "good" },
    { label: t("sharp"), val: m.sharpness, note: m.sharpness >= 35 ? t("sharpGood") : t("sharpBad"), cls: m.sharpness >= 35 ? "good" : "warn" },
    { label: t("dark"), val: m.darkRatio, note: lang === "he" ? "אחוז האזורים הכהים בתמונה (אישון/צל)." : "Share of dark areas in the photo (pupil/shadow).", cls: "" },
  ];
}
function renderFindings() {
  if (!current) return;
  $("#findings").innerHTML = findingRows(current.metrics).map(f =>
    `<div class="finding ${f.cls}"><div class="num">${f.val}<small>/ 100</small></div><div><strong>${f.label}</strong><br>${f.note}</div></div>`).join("");
}
function findingsText() {
  if (!current) return "";
  return findingRows(current.metrics).map(f => `${f.label}: ${f.val}/100. ${f.note}`).join(" ") + " " + t("disclaimer2");
}

// Voice
$("#voiceBtn").onclick = () => {
  if (!("speechSynthesis" in window)) return;
  if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
  const u = new SpeechSynthesisUtterance(findingsText());
  u.lang = lang === "he" ? "he-IL" : "en-US"; u.rate = 0.95;
  speechSynthesis.speak(u);
};

// Assistant Q&A (on-device, honest)
const CHIPS = [
  { he: "מה אומרת האדמומיות?", en: "What does redness mean?", key: "red" },
  { he: "איך לצלם טוב יותר?", en: "How to photograph better?", key: "photo" },
  { he: "מתי ללכת לרופא?", en: "When to see a doctor?", key: "doctor" },
  { he: "איך משווים לאורך זמן?", en: "How does comparison work?", key: "compare" },
];
function renderChips() {
  $("#askChips").innerHTML = "";
  CHIPS.forEach(c => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = c[lang];
    b.onclick = () => answer(c.key);
    $("#askChips").appendChild(b);
  });
}
function answer(keyOrText) {
  const s = String(keyOrText).toLowerCase();
  const he = lang === "he";
  let a;
  if (s === "red" || /אדמ|red/.test(s)) a = current
    ? (he ? `מדד האדמומיות הנראית בתמונה: ${current.metrics.redness}/100. זה מדד תמונה בלבד, לא אבחון. ${current.metrics.redness >= 45 ? t("redHigh") : t("redLow")}`
          : `Visible redness in your photo: ${current.metrics.redness}/100. Image metric only, not a diagnosis. ${current.metrics.redness >= 45 ? t("redHigh") : t("redLow")}`)
    : (he ? "צלמו עין קודם, ואז אוכל להתייחס למדד האדמומיות בתמונה שלכם." : "Photograph an eye first, then I can refer to your redness metric.");
  else if (s === "photo" || /צלם|תמונה|photo|camera/.test(s)) a = he
    ? "אור יום רך מהצד, בלי פלאש ישיר, העין במרכז המסגרת, מרחק כ־20 ס״מ, יד יציבה, בלי איפור/עדשות מגע צבעוניות."
    : "Soft daylight from the side, no direct flash, eye centered in the frame, about 20cm away, steady hand, no makeup/colored contacts.";
  else if (s === "doctor" || /רופא|כאב|doctor|pain/.test(s)) a = he
    ? "פנו לרופא עיניים מיד בכאב, שינוי/אובדן ראייה, רגישות חזקה לאור, הפרשות, פגיעה בעין או אדמומיות שלא עוברת. EyeScan AI לא מאבחן."
    : "See an eye doctor promptly with pain, vision change/loss, strong light sensitivity, discharge, injury, or redness that persists. EyeScan AI does not diagnose.";
  else if (s === "compare" || /השווא|זמן|חודש|compare|month/.test(s)) a = he
    ? "שמרו בדיקה לציר הזמן כל חודש, באותה תאורה ואותה עין. בחרו שתי בדיקות ותראו אותן זו לצד זו עם הפרשי המדדים."
    : "Save a check to the timeline monthly, same lighting and same eye. Pick two checks to see them side by side with metric differences.";
  else a = he
    ? "אני עוזר חזותי על המכשיר: יכול להסביר את מדדי התמונה, צילום נכון, השוואה חודשית ומתי לפנות לרופא. לא אבחון רפואי."
    : "I'm an on-device visual assistant: I can explain image metrics, good photography, monthly comparison, and when to see a doctor. Not a medical diagnosis.";
  $("#askAnswer").textContent = a;
}
$("#askForm").onsubmit = (e) => { e.preventDefault(); answer($("#askInput").value); };

// Timeline
const loadTimeline = () => JSON.parse(localStorage.getItem("eyescan-timeline") || "[]");
$("#saveBtn").onclick = () => {
  if (!current) return;
  const list = loadTimeline();
  list.unshift({ id: Date.now(), ...current });
  try { localStorage.setItem("eyescan-timeline", JSON.stringify(list.slice(0, 36))); }
  catch { localStorage.setItem("eyescan-timeline", JSON.stringify(list.slice(0, 8))); }
  renderTimeline(); renderReminder();
  $("#askAnswer").textContent = t("saved");
};
let selected = [];
function renderTimeline() {
  const list = loadTimeline();
  const wrap = $("#timelineList");
  if (!list.length) { wrap.innerHTML = `<p>${t("emptyTimeline")}</p>`; $("#compareWrap").hidden = true; return; }
  wrap.innerHTML = "";
  list.forEach(item => {
    const d = document.createElement("div");
    d.className = "tl-item" + (selected.includes(item.id) ? " selected" : "");
    d.tabIndex = 0; d.setAttribute("role", "button");
    d.innerHTML = `<img src="${item.dataUrl}" alt="eye"><br><strong>${new Date(item.date).toLocaleDateString(lang === "he" ? "he-IL" : "en-GB")}</strong><br>${item.side === "right" ? t("rightEye") : t("leftEye")}<br>🔴 ${item.metrics.redness} · ✨ ${item.metrics.sharpness}`;
    const pick = () => {
      selected = selected.includes(item.id) ? selected.filter(x => x !== item.id) : [...selected.slice(-1), item.id];
      renderTimeline(); renderCompare();
    };
    d.onclick = pick; d.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") pick(); };
    wrap.appendChild(d);
  });
}
function renderCompare() {
  const list = loadTimeline().filter(x => selected.includes(x.id));
  const wrap = $("#compareWrap");
  if (list.length !== 2) { wrap.hidden = list.length === 0; wrap.innerHTML = list.length ? `<p class="diff">${t("selectTwo")}</p>` : ""; return; }
  const [newer, older] = list[0].date > list[1].date ? list : [list[1], list[0]];
  const diff = compareMetrics(older.metrics, newer.metrics);
  const fmt = (x) => `<figure><img src="${x.dataUrl}" alt="eye"><figcaption>${new Date(x.date).toLocaleDateString(lang === "he" ? "he-IL" : "en-GB")}</figcaption></figure>`;
  wrap.hidden = false;
  wrap.innerHTML = fmt(older) + fmt(newer) +
    `<p class="diff">${t("compareDiff")} ${t("redness")} ${diff.redness >= 0 ? "+" : ""}${diff.redness} · ${t("sharp")} ${diff.sharpness >= 0 ? "+" : ""}${diff.sharpness} · ${t("light")} ${diff.lightScore >= 0 ? "+" : ""}${diff.lightScore}</p>`;
}

// Monthly reminder
function renderReminder() {
  const list = loadTimeline();
  const banner = $("#reminderBanner");
  if (!list.length) { banner.hidden = true; return; }
  const last = list[0].date;
  banner.hidden = false;
  banner.textContent = reminderDue(last)
    ? t("reminderDue")
    : `${t("nextReminder")} ${new Date(nextMonthlyReminder(last)).toLocaleDateString(lang === "he" ? "he-IL" : "en-GB")}`;
}
$("#notifyBtn").onclick = async () => {
  if ("Notification" in window) {
    const p = await Notification.requestPermission();
    if (p === "granted") new Notification("EyeScan AI™", { body: t("reminderDue") });
  }
  renderReminder();
};

// Delete on-device data (privacy / store data-deletion requirement for this local demo)
$("#deleteDataBtn").onclick = () => {
  if (!confirm(t("deleteConfirm"))) return;
  localStorage.removeItem("eyescan-user");
  localStorage.removeItem("eyescan-timeline");
  selected = []; current = null;
  $("#results").hidden = true;
  renderTimeline(); renderReminder();
  $("#deleteStatus").textContent = t("deletedData");
};

// Plans + PayPal placeholder (not live)
function renderPlans() {
  const tb = $("#plansTable tbody");
  tb.innerHTML = PLANS.map(row =>
    `<tr><td>${row[lang]}</td>${row.v.map(v =>
      typeof v === "string" ? `<td><strong>${v}</strong></td>` : `<td class="${v ? "yes" : "no"}">${v ? "✔" : "—"}</td>`).join("")}</tr>`).join("");
}
$$(".paypal").forEach(b => b.onclick = () => { $("#payStatus").textContent = t("payNotLive"); });

applyLang();
