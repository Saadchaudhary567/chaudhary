import { DEFAULTS, THEMES } from "./defaults.js";
import { mergeData } from "./render.js";
import { firebaseConfig, ADMIN_EMAIL } from "./firebase-config.js";

const $ = s => document.querySelector(s);
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));

/* ---------- schema: every editable thing on the site ---------- */
const T = (k, label, extra = {}) => ({ k, label, type: "text", ...extra });
const A = (k, label, extra = {}) => ({ k, label, type: "area", ...extra });
const I = (k, label, extra = {}) => ({ k, label, type: "image", ...extra });
const L = (k, label, item, itemLabel, extra = {}) => ({ k, label, type: "list", item, itemLabel, ...extra });
const heading = p => [T(p + ".eyebrow", "Small label above title"), T(p + ".titleBefore", "Title (normal part)"), T(p + ".titleAccent", "Title (coloured part)")];

const SCHEMA = [
  { id: "theme", tab: "Colours & Dark mode", title: "Colour theme and Dark / Light mode", hint: "Pick one of 5 colours. Then choose how visitors see the site: Light, Dark, or follow their device. You can also show or hide the Dark/Light button on the site.", custom: "theme", fields: [
    { k: "defaultMode", label: "First look for visitors", type: "select", options: ["light", "dark", "system"] },
    { k: "modeToggle", label: "Show Dark / Light button on website", type: "select", options: ["true", "false"], bool: true },
    { k: "animations", label: "Animations on website (scroll, hover, floating)", type: "select", options: ["true", "false"], bool: true } ] },
  { id: "brand", tab: "Brand & SEO", title: "Brand, name and Google text", fields: [
    T("brand.name", "Your name"), T("brand.mark", "Logo letters (2 letters)"),
    T("seo.title", "Browser / Google title", { full: 1 }), A("seo.description", "Google description", { full: 1 }) ] },
  { id: "hero", tab: "Home (top)", title: "Top section", fields: [
    T("hero.titleBefore", "Big title: first word"), T("hero.titleAccent", "Big title: coloured word"), T("hero.titleAfter", "Big title: rest", { full: 1 }),
    A("hero.intro", "Intro paragraph", { full: 1 }),
    T("hero.primaryText", "Main button text"), T("hero.primaryLink", "Main button link"),
    T("hero.secondaryText", "Second button text"),
    T("hero.signature", "Signature text"), T("hero.cardText", "Small card text", { full: 1 }),
    I("hero.photo", "Your photo (best: PNG with transparent background)", { full: 1 }),
    L("roles", "Role words above title", [T("text", "Role")], "Role"),
    L("hero.sideWords", "Small words beside photo", [T("text", "Word")], "Word"),
    L("stats", "Numbers under buttons", [T("value", "Number"), T("label", "Label")], "Number") ] },
  { id: "clients", tab: "Regions strip", title: "Regions / clients strip", fields: [
    T("clients.label", "Left label"), T("clients.note", "Right note"),
    L("clients.items", "Regions", [T("text", "Name")], "Region") ] },
  { id: "expertise", tab: "Services", title: "Services (expertise cards)", fields: [
    ...heading("expertise"), A("expertise.intro", "Intro", { full: 1 }), T("expertise.linkText", "Link text"),
    L("expertise.items", "Cards", [
      { k: "icon", label: "Icon", type: "select", options: ["code", "layout", "bag", "palette"] },
      T("title", "Title"), A("text", "Text", { full: 1 })], "Card") ] },
  { id: "about", tab: "About", title: "About me", fields: [
    ...heading("about"), A("about.text1", "Paragraph 1", { full: 1 }), A("about.text2", "Paragraph 2", { full: 1 }), A("about.text3", "Paragraph 3", { full: 1 }),
    L("about.facts", "Quick facts", [T("label", "Label"), T("value", "Value")], "Fact") ] },
  { id: "projects", tab: "Projects", title: "Featured projects", hint: "The 3 sample projects are placeholders. Replace them with your real work.", fields: [
    ...heading("projects"), A("projects.intro", "Intro", { full: 1 }), T("projects.linkText", "Link text"), T("projects.linkUrl", "Link URL"),
    L("projects.items", "Projects", [T("title", "Title"), T("tags", "Tags (comma separated)"), A("text", "Description", { full: 1 }), I("image", "Image", { full: 1 }), T("link", "Project link (optional)", { full: 1 })], "Project") ] },
  { id: "caseStudy", tab: "Case study", title: "Case study", fields: [
    ...heading("caseStudy"), T("caseStudy.heading", "Case study heading", { full: 1 }), A("caseStudy.text", "Text", { full: 1 }),
    I("caseStudy.image", "Image", { full: 1 }), T("caseStudy.linkText", "Link text"), T("caseStudy.linkUrl", "Link URL"),
    T("caseStudy.stat1Value", "Stat 1 value"), T("caseStudy.stat1Label", "Stat 1 label"),
    T("caseStudy.stat2Value", "Stat 2 value"), T("caseStudy.stat2Label", "Stat 2 label"),
    T("caseStudy.stat3Value", "Stat 3 value"), T("caseStudy.stat3Label", "Stat 3 label") ] },
  { id: "tech", tab: "Tools & skills", title: "Tech stack and skill bars", fields: [
    ...heading("tech"), T("tech.capsTitle", "Skill bars title"),
    L("tech.tools", "Tools", [T("abbr", "2 letters"), T("name", "Name")], "Tool"),
    L("tech.skills", "Skill bars", [T("name", "Skill"), { k: "percent", label: "Percent (0-100)", type: "number" }], "Skill") ] },
  { id: "journey", tab: "Experience", title: "Experience timeline", fields: [
    ...heading("journey"),
    L("journey.items", "Steps", [T("year", "Year"), T("title", "Title"), A("text", "Text", { full: 1 })], "Step") ] },
  { id: "contact", tab: "Contact & Email", title: "Contact details", hint: "Add your email, WhatsApp and phone here. Empty fields are hidden on the site.", fields: [
    T("contact.titleBefore", "Title (normal part)"), T("contact.titleAccent", "Title (coloured part)"),
    A("contact.text", "Text", { full: 1 }), T("contact.buttonText", "Button text"),
    T("contact.email", "Your email"), T("contact.whatsapp", "WhatsApp number (with country code, e.g. 923001234567)"), T("contact.phone", "Phone"),
    T("contact.location", "Location"), T("contact.availability", "Availability text"),
    T("contact.cvUrl", "CV link (PDF link or Google Drive link)", { full: 1 }) ] },
  { id: "footer", tab: "Social & Footer", title: "Social links and footer", fields: [
    L("social", "Social links", [T("name", "Name (GitHub, LinkedIn, Instagram, Behance...)"), T("url", "Link")], "Link"),
    T("footer.role", "Footer role line", { full: 1 }), T("footer.tagline", "Footer tagline", { full: 1 }) ] }
];

/* ---------- state ---------- */
let data = clone(DEFAULTS), dirty = false, fb = null, active = "theme";
const get = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
const set = (o, p, v) => { const ks = p.split("."); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; };
function mark(v = true) { dirty = v; const s = $("#status"); s.textContent = v ? "Unsaved changes" : "All changes saved"; s.classList.toggle("dirty", v); }
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2600); }

/* ---------- rendering ---------- */
function fieldHtml(f, base, val) {
  const path = base ? base + "." + f.k : f.k;
  const attr = `data-path="${esc(path)}"`;
  const cls = f.full ? "full" : "";
  if (f.type === "area") return `<label class="${cls}">${esc(f.label)}<textarea ${attr}>${esc(val)}</textarea></label>`;
  if (f.type === "number") return `<label class="${cls}">${esc(f.label)}<input type="number" min="0" max="100" ${attr} value="${esc(val)}"></label>`;
  if (f.type === "select") return `<label class="${cls}">${esc(f.label)}<select ${attr}>${f.options.map(o => `<option ${o === val ? "selected" : ""}>${o}</option>`).join("")}</select></label>`;
  if (f.type === "image") {
    const src = String(val || "");
    return `<div class="full imgfield" data-imgpath="${esc(path)}"><img alt="" data-prev="${esc(src)}"><div class="col"><strong style="font-size:.85rem">${esc(f.label)}</strong>
      <input type="text" ${attr} value="${esc(src)}" placeholder="Image link, or upload below">
      <div><input type="file" accept="image/*" data-upload="${esc(path)}"></div></div></div>`;
  }
  if (f.type === "list") {
    const arr = get(data, path) || [];
    return `<div class="full"><strong>${esc(f.label)}</strong>${arr.map((it, i) => `
      <div class="item"><div class="item-head"><span>${esc(f.itemLabel)} ${i + 1}</span><span class="acts">
        <button class="btn small" data-act="up" data-list="${esc(path)}" data-i="${i}">↑</button>
        <button class="btn small" data-act="down" data-list="${esc(path)}" data-i="${i}">↓</button>
        <button class="btn small danger" data-act="del" data-list="${esc(path)}" data-i="${i}">Delete</button></span></div>
        <div class="grid">${f.item.map(sf => fieldHtml(sf, `${path}.${i}`, it[sf.k])).join("")}</div></div>`).join("")}
      <p><button class="btn small" data-act="add" data-list="${esc(path)}">+ Add ${esc(f.itemLabel)}</button></p></div>`;
  }
  return `<label class="${cls}">${esc(f.label)}<input type="text" ${attr} value="${esc(val)}"></label>`;
}

function renderTabs() {
  $("#tabs").innerHTML = SCHEMA.map(s => `<button class="${s.id === active ? "on" : ""}" data-tab="${s.id}">${esc(s.tab)}</button>`).join("");
}

function renderPanel() {
  const s = SCHEMA.find(x => x.id === active);
  let body = "";
  if (s.custom === "theme") {
    body = `<div class="grid">${s.fields.map(f => fieldHtml(f, "", String(get(data, f.k)))).join("")}</div><h3 style="margin:22px 0 10px">Colour</h3><div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button type="button" class="theme ${data.theme === k ? "on" : ""}" data-theme="${k}"><i style="background:${t.accent}"></i>${esc(t.label)}</button>`).join("")}</div>`;
  } else {
    body = `<div class="grid">${s.fields.map(f => fieldHtml(f, "", f.type === "list" ? null : get(data, f.k))).join("")}</div>`;
  }
  $("#panel").innerHTML = `<div class="group"><h2>${esc(s.title)}</h2><p class="hint">${esc(s.hint || "")}</p>${body}</div>`;
  loadPreviews();
}

async function resolveSrc(src) {
  if (/^fs:/.test(src)) {
    if (!fb) return "";
    try { const s = await fb.getDoc(fb.doc(fb.db, "images", src.slice(3))); return s.exists() ? s.data().data : ""; } catch (e) { return ""; }
  }
  return src;
}
function loadPreviews() {
  document.querySelectorAll("img[data-prev]").forEach(async img => { const u = await resolveSrc(img.dataset.prev); if (u) img.src = u; });
}

/* ---------- events ---------- */
document.addEventListener("input", e => {
  const el = e.target;
  if (el.dataset && el.dataset.path) {
    let v = el.value;
    if (el.type === "number") v = Math.max(0, Math.min(100, Number(v) || 0));
    set(data, el.dataset.path, v); mark();
    if (el.closest("[data-imgpath]")) { const img = el.closest("[data-imgpath]").querySelector("img"); resolveSrc(v).then(u => { if (u) img.src = u; }); }
  }
});
document.addEventListener("change", async e => {
  const el = e.target;
  if (el.dataset && el.dataset.path && el.tagName === "SELECT") { set(data, el.dataset.path, el.value === "true" ? true : el.value === "false" ? false : el.value); mark(); }
  if (el.dataset && el.dataset.upload) {
    const file = el.files[0]; if (!file) return;
    if (!fb || !fb.user) return toast("Log in first (Firebase must be set up).");
    try {
      toast("Uploading...");
      const url = await shrink(file);
      const id = "img" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      await fb.setDoc(fb.doc(fb.db, "images", id), { data: url, name: file.name, at: Date.now() });
      set(data, el.dataset.upload, "fs:" + id); mark(); renderPanel(); toast("Image uploaded. Press Save changes.");
    } catch (err) { toast("Upload failed: " + (err.code || err.message)); }
  }
});
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.tab) { active = b.dataset.tab; renderTabs(); renderPanel(); }
  if (b.dataset.theme) { data.theme = b.dataset.theme; mark(); renderPanel(); toast("Theme chosen. Press Save changes."); }
  if (b.dataset.act) {
    const arr = get(data, b.dataset.list), i = Number(b.dataset.i);
    if (b.dataset.act === "del") { if (confirm("Delete this item?")) arr.splice(i, 1); else return; }
    if (b.dataset.act === "up" && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    if (b.dataset.act === "down" && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    if (b.dataset.act === "add") {
      const f = findList(b.dataset.list);
      const blank = {}; f.item.forEach(x => blank[x.k] = x.type === "number" ? 80 : x.type === "select" ? x.options[0] : "");
      arr.push(blank);
    }
    mark(); renderPanel();
  }
});
function findList(path) {
  const stack = [];
  SCHEMA.forEach(s => (s.fields || []).forEach(f => { if (f.type === "list") stack.push(f); }));
  return stack.find(f => f.k === path.replace(/\.\d+.*$/, ""));
}
function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image(), r = new FileReader();
    r.onload = () => { img.src = r.result; };
    r.onerror = rej;
    img.onerror = rej;
    img.onload = () => {
      const max = 1400, sc = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const png = file.type === "image/png";
      let out = c.toDataURL(png ? "image/png" : "image/jpeg", 0.84);
      if (out.length > 900000) out = c.toDataURL("image/jpeg", 0.7);
      if (out.length > 950000) return rej(new Error("Image too big, use a smaller one"));
      res(out);
    };
    r.readAsDataURL(file);
  });
}

/* ---------- firebase ---------- */
async function boot() {
  const bad = !firebaseConfig.apiKey || /PASTE/i.test(firebaseConfig.apiKey);
  $("#loginView").hidden = false;
  $("#email").value = ADMIN_EMAIL;
  if (bad) { $("#loginMsg").textContent = "Firebase is not set up yet. Paste your config in firebase-config.js (see README)."; return; }
  const V = "11.0.2";
  const [A, F, AU] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`)]);
  const app = A.initializeApp(firebaseConfig);
  fb = { db: F.getFirestore(app), doc: F.doc, getDoc: F.getDoc, setDoc: F.setDoc, auth: AU.getAuth(app), AU };
  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault(); $("#loginMsg").textContent = "";
    try { await AU.signInWithEmailAndPassword(fb.auth, $("#email").value.trim(), $("#password").value); }
    catch (err) { $("#loginMsg").textContent = "Login failed (" + (err.code || err.message) + "). Check email and password."; }
  });
  $("#forgot").addEventListener("click", async () => {
    try { await AU.sendPasswordResetEmail(fb.auth, $("#email").value.trim()); $("#loginMsg").className = "msg ok"; $("#loginMsg").textContent = "Reset email sent."; }
    catch (err) { $("#loginMsg").textContent = err.code || err.message; }
  });
  AU.onAuthStateChanged(fb.auth, async user => {
    fb.user = user;
    $("#loginView").hidden = !!user; $("#adminView").hidden = !user;
    if (user) await start();
  });
}
async function start() {
  try {
    const s = await fb.getDoc(fb.doc(fb.db, "portfolio", "main"));
    if (s.exists() && s.data().content) data = mergeData(DEFAULTS, JSON.parse(s.data().content));
  } catch (e) { toast("Could not load saved content: " + (e.code || e.message)); }
  mark(false); renderTabs(); renderPanel();
}
$("#saveBtn").addEventListener("click", async () => {
  try {
    await fb.setDoc(fb.doc(fb.db, "portfolio", "main"), { content: JSON.stringify(data), updatedAt: Date.now() });
    mark(false); toast("Saved. Your website is updated.");
  } catch (e) { toast("Save failed: " + (e.code || e.message)); }
});
$("#resetBtn").addEventListener("click", () => {
  if (!confirm("Reset ALL text, images and colours to the original defaults? (Press Save to apply)")) return;
  data = clone(DEFAULTS); mark(); renderPanel();
});
$("#logoutBtn").addEventListener("click", () => fb.AU.signOut(fb.auth));
window.addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
boot();
