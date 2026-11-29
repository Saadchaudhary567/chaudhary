import { DEFAULTS } from "./defaults.js";
import { renderPage, mergeData, themeAccent } from "./render.js";

const CACHE_KEY = "portfolio-cache-v1";
const app = document.getElementById("app");
let current = DEFAULTS;
let lastHtml = null;

function modeFor(d) {
  let saved = null;
  try { saved = localStorage.getItem("portfolio-mode"); } catch (e) {}
  if (d.modeToggle !== false && (saved === "dark" || saved === "light")) return saved;
  if (d.defaultMode === "dark") return "dark";
  if (d.defaultMode === "system") return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  return "light";
}
function applyTheme(d) {
  document.documentElement.setAttribute("data-anim", d.animations === false ? "off" : "on");
  document.documentElement.setAttribute("data-mode", modeFor(d));
  try { localStorage.setItem("portfolio-default-mode", d.defaultMode || "light"); localStorage.setItem("portfolio-toggle", d.modeToggle === false ? "0" : "1"); } catch (e) {}
  document.documentElement.setAttribute("data-theme", d.theme || "lime");
  try { localStorage.setItem("portfolio-theme", d.theme || "lime"); } catch (e) {}
}

function show(d) {
  current = d;
  applyTheme(d);
  if (d.seo && d.seo.title) document.title = d.seo.title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta && d.seo && d.seo.description) meta.setAttribute("content", d.seo.description);
  const html = renderPage(d);
  if (html !== lastHtml) {
    // first run: compare with the pre-rendered markup to avoid needless repaint
    app.innerHTML = html;
    lastHtml = html;
    bind();
    animate(d);
    hydrateImages();
  }
}

let io2 = null;
function animate(d) {
  if (io2) io2.disconnect();
  if (d.animations === false || !("IntersectionObserver" in window)) return;
  const groups = [
    [".section-head > *, .about-text, .facts, .case-head, .tech-head, .journey-head", ""],
    [".card.service", "stagger"], [".project", "stagger"], [".tool", "stagger"], [".timeline li", "stagger"],
    [".cap", "stagger"], [".clients-row", ""], [".case-img", "from-left"], [".case-body", "from-right"],
    [".cta-grid > *", "stagger"], [".stats > div", "stagger"], [".foot-grid, .foot-bottom", ""]
  ];
  const els = [];
  groups.forEach(([sel, mode]) => {
    let n = 0, lastParent = null;
    document.querySelectorAll(sel).forEach(el => {
      if (el.closest(".hero")) return;
      if (el.parentElement !== lastParent) { n = 0; lastParent = el.parentElement; }
      el.classList.add("reveal");
      if (mode === "from-left" || mode === "from-right") el.classList.add(mode);
      if (mode === "stagger") el.style.setProperty("--d", Math.min(n * 0.08, 0.6) + "s");
      n++; els.push(el);
    });
  });
  io2 = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io2.unobserve(e.target); }
  }), { threshold: 0.05, rootMargin: "0px 0px -3% 0px" });
  els.forEach(el => io2.observe(el));
  // count-up for numbers like 4+ / 100%
  document.querySelectorAll(".stats dt, .case-stats dt").forEach(el => {
    const m = el.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m) return;
    const end = +m[1], suf = m[2];
    const c = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; c.disconnect();
      const t0 = performance.now();
      (function tick(t) { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(tick); })(t0);
    }));
    c.observe(el);
  });
}

function bind() {
  const btn = document.getElementById("menuBtn");
  const nav = document.getElementById("mainNav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }));
  }
  const mb = document.getElementById("modeBtn");
  if (mb) mb.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-mode") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-mode", next);
    try { localStorage.setItem("portfolio-mode", next); } catch (e) {}
  });
  const header = document.querySelector(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const links = [...document.querySelectorAll("[data-nav]")];
  const map = { home: "home", about: "about", projects: "projects", journey: "journey", contact: "contact" };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) links.forEach(l => l.classList.toggle("active", l.dataset.nav === e.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.values(map).forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
}

const imgCache = {};
async function hydrateImages() {
  const nodes = [...document.querySelectorAll("img[data-fs]")];
  if (!nodes.length || !window.__fb) return;
  const { db, doc, getDoc } = window.__fb;
  for (const img of nodes) {
    const id = img.dataset.fs;
    try {
      if (!imgCache[id]) {
        const s = await getDoc(doc(db, "images", id));
        imgCache[id] = s.exists() ? s.data().data : "";
      }
      if (imgCache[id]) img.src = imgCache[id];
    } catch (e) {}
  }
}

// 1) show cached/default content instantly
let cached = null;
try { cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch (e) {}
show(cached ? mergeData(DEFAULTS, cached) : DEFAULTS);

// 2) then fetch the latest from Firebase (if configured)
(async () => {
  try {
    const { firebaseConfig } = await import("./firebase-config.js");
    if (!firebaseConfig || !firebaseConfig.apiKey || /PASTE|YOUR/i.test(firebaseConfig.apiKey)) return;
    const appMod = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js");
    const fs = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js");
    const fbApp = appMod.initializeApp(firebaseConfig);
    const db = fs.getFirestore(fbApp);
    window.__fb = { db, doc: fs.doc, getDoc: fs.getDoc };
    const snap = await fs.getDoc(fs.doc(db, "portfolio", "main"));
    if (snap.exists()) {
      const remote = snap.data().content ? JSON.parse(snap.data().content) : null;
      if (remote) {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(remote)); } catch (e) {}
        show(mergeData(DEFAULTS, remote));
      }
    }
    hydrateImages();
  } catch (e) { /* site keeps working with defaults/cache */ }
})();
