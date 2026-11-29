// render.js — turns the portfolio data into HTML. Pure functions (no DOM), so the same code
// builds the first page (build.js, for fast loading + SEO) and updates it in the browser (site.js).

import { THEMES } from "./defaults.js";

export const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));

// Deep-merge saved data over the defaults. Arrays from saved data replace the default arrays.
export function mergeData(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (base && typeof base === "object") {
    const out = { ...base };
    if (over && typeof over === "object" && !Array.isArray(over)) {
      for (const k of Object.keys(over)) out[k] = k in base ? mergeData(base[k], over[k]) : over[k];
    }
    return out;
  }
  return over === undefined || over === null ? base : over;
}

// Only allow safe link targets.
export function href(u) {
  u = String(u ?? "").trim();
  if (!u) return "";
  if (/^(https?:\/\/|mailto:|tel:|#)/i.test(u)) return u;
  if (/^[\w\-./%]+$/.test(u)) return u;
  return "";
}

const TRANSPARENT = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

// Images can be a normal URL / file path, or "fs:ID" (an image uploaded from the admin panel).
export function imgTag(src, alt, cls = "", extra = "") {
  src = String(src ?? "").trim();
  const c = cls ? ` class="${cls}"` : "";
  if (/^fs:[\w-]+$/.test(src)) return `<img${c} alt="${esc(alt)}" src="${TRANSPARENT}" data-fs="${esc(src.slice(3))}" ${extra}>`;
  if (/^(https?:\/\/|data:image\/)/i.test(src) || /^[\w\-./%]+$/.test(src)) return `<img${c} alt="${esc(alt)}" src="${esc(src)}" ${extra}>`;
  return `<img${c} alt="${esc(alt)}" src="${TRANSPARENT}" ${extra}>`;
}

const svg = (p, fill) => `<svg viewBox="0 0 24 24" fill="${fill ? "currentColor" : "none"}" stroke="${fill ? "none" : "currentColor"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

export const ICONS = {
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  download: svg('<path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/>'),
  code: svg('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>'),
  layout: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>'),
  bag: svg('<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>'),
  palette: svg('<path d="M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2s0-2 1.5-2h2a3 3 0 003-3c0-5-4-11-8-11z"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="11" r="1"/>'),
  star: svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.200 9.500l6.100-.9z"/>'),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  phone: svg('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>'),
  pin: svg('<path d="M12 21s7-6.200 7-11a7 7 0 10-14 0c0 4.800 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>'),
  briefcase: svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>'),
  github: svg('<path d="M9 19c-4 1.500-4-2-6-2m12 4v-3.500a3 3 0 00-.8-2.300c2.700-.3 5.500-1.300 5.500-6a4.700 4.700 0 00-1.300-3.300 4.400 4.400 0 00-.1-3.200s-1-.3-3.400 1.300a11.600 11.600 0 00-6 0C6.500 3.400 5.500 3.700 5.500 3.700a4.400 4.400 0 00-.1 3.200A4.700 4.700 0 004.100 10c0 4.600 2.800 5.700 5.500 6a3 3 0 00-.8 2.300V21"/>'),
  linkedin: svg('<path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-4 0v7h-4v-7a6 6 0 016-6zM2 9h4v12H2zM4 2a2 2 0 110 4 2 2 0 010-4z"/>'),
  instagram: svg('<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.500 6.500h.01"/>'),
  twitter: svg('<path d="M4 4l16 16M20 4L4 20"/>'),
  facebook: svg('<path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>'),
  youtube: svg('<path d="M22 8.500a3 3 0 00-2-2C18.300 6 12 6 12 6s-6.300 0-8 .5a3 3 0 00-2 2C1.500 10.200 1.500 12 1.500 12s0 1.800.5 3.500a3 3 0 002 2c1.700.5 8 .5 8 .5s6.300 0 8-.5a3 3 0 002-2c.5-1.700.5-3.500.5-3.500s0-1.800-.5-3.500z"/><path d="M10 15l5-3-5-3z"/>'),
  whatsapp: svg('<path d="M21 11.500a8.400 8.400 0 01-9 8.400 8.500 8.500 0 01-3.800-.9L3 21l1.900-5.200A8.400 8.400 0 1121 11.500z"/>'),
  link: svg('<path d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1"/>')
};

function socialIcon(name) {
  const n = String(name || "").toLowerCase();
  for (const k of ["github", "linkedin", "instagram", "facebook", "youtube", "whatsapp"]) if (n.includes(k)) return ICONS[k];
  if (n.includes("twitter") || n === "x") return ICONS.twitter;
  return ICONS.link;
}

const title = (before, accent, after = "") =>
  `${esc(before)}${accent ? ` <span class="hl">${esc(accent)}</span>` : ""}${after ? ` ${esc(after)}` : ""}`;

const eyebrow = t => t ? `<p class="eyebrow"><span class="dot"></span>${esc(t)}</p>` : "";

function whatsappLink(d) {
  const num = String(d.contact.whatsapp || "").replace(/[^\d]/g, "");
  return num ? `https://wa.me/${num}` : "";
}

function contactLink(d) {
  const email = String(d.contact.email || "").trim();
  if (email) return `mailto:${esc(email)}`;
  return whatsappLink(d) || "";
}

/* ---------- sections ---------- */

const MODE_BTN = `<button class="mode-toggle" id="modeBtn" type="button" aria-label="Switch dark / light mode" title="Dark / Light"><svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>`;

function header(d) {
  const link = contactLink(d);
  return `<header class="site-header" id="top"><div class="container nav">
  <a class="brand" href="#home" aria-label="${esc(d.brand.name)} home"><span class="brand-mark">${esc(d.brand.mark)}</span><span class="brand-name">${esc(d.brand.name)}</span></a>
  <button class="menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
  <nav id="mainNav" aria-label="Main"><a href="#home" data-nav="home">Home</a><a href="#about" data-nav="about">About</a><a href="#projects" data-nav="projects">Projects</a><a href="#journey" data-nav="journey">Experience</a><a href="#contact" data-nav="contact">Contact</a></nav>
  ${d.modeToggle === false ? "" : MODE_BTN}
  ${link ? `<a class="btn btn-dark nav-cta" href="${link}">Let's Talk <span class="arrow">${ICONS.arrow}</span></a>` : `<a class="btn btn-dark nav-cta" href="#contact">Let's Talk <span class="arrow">${ICONS.arrow}</span></a>`}
</div></header>`;
}

function hero(d) {
  const h = d.hero, c = d.contact;
  const sec = c.cvUrl && href(c.cvUrl)
    ? `<a class="btn btn-light" href="${esc(href(c.cvUrl))}" target="_blank" rel="noopener">${esc(h.secondaryText || "Download CV")} <span class="ico">${ICONS.download}</span></a>`
    : (contactLink(d) ? `<a class="btn btn-light" href="${contactLink(d)}">Hire Me <span class="ico">${ICONS.mail}</span></a>` : "");
  return `<section class="hero" id="home"><div class="container hero-grid">
  <div class="hero-copy">
    <ul class="role-line">${d.roles.map(r => `<li>${esc(r.text)}</li>`).join("")}</ul>
    <h1>${title(h.titleBefore, h.titleAccent, h.titleAfter)}</h1>
    <p class="lead">${esc(h.intro)}</p>
    <div class="btn-row"><a class="btn btn-dark" href="${esc(href(h.primaryLink) || "#projects")}">${esc(h.primaryText)} <span class="arrow">${ICONS.arrow}</span></a>${sec}</div>
    <dl class="stats">${d.stats.map(s => `<div><dt>${esc(s.value)}</dt><dd>${esc(s.label)}</dd></div>`).join("")}</dl>
  </div>
  <div class="hero-art" aria-hidden="false">
    <div class="blob"></div>
    ${imgTag(h.photo, d.brand.name, "hero-photo", 'fetchpriority="high"')}
    <span class="signature">${esc(h.signature)}</span>
    <ul class="side-words">${(h.sideWords || []).map(w => `<li>${esc(w.text)}</li>`).join("")}</ul>
    <div class="glass-card"><span class="live-dot"></span><p>${esc(h.cardText)}</p><span class="arrow">${ICONS.arrow}</span></div>
  </div>
</div></section>`;
}

function clients(d) {
  const c = d.clients;
  return `<section class="clients"><div class="container clients-row">
  <p class="clients-label">${ICONS.pin}<span>${esc(c.label)}</span></p>
  <ul class="clients-list">${c.items.map(i => `<li>${esc(i.text)}</li>`).join("")}</ul>
  <p class="clients-note">${esc(c.note)}</p>
</div></section>`;
}

function expertise(d) {
  const e = d.expertise;
  return `<section class="section" id="expertise"><div class="container">
  <div class="section-head">
    <div>${eyebrow(e.eyebrow)}<h2>${title(e.titleBefore, e.titleAccent)}</h2></div>
    <p class="section-intro">${esc(e.intro)}</p>
    <a class="more-link" href="#about">${esc(e.linkText)} ${ICONS.arrow}</a>
  </div>
  <div class="cards-4">${e.items.map(i => `<article class="card service"><span class="icon-box">${ICONS[i.icon] || ICONS.star}</span><span class="card-arrow">${ICONS.arrow}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></article>`).join("")}</div>
</div></section>`;
}

function about(d) {
  const a = d.about;
  const paras = [a.text1, a.text2, a.text3].filter(Boolean).map(t => `<p>${esc(t)}</p>`).join("");
  return `<section class="section alt" id="about"><div class="container about-grid">
  <div>${eyebrow(a.eyebrow)}<h2>${title(a.titleBefore, a.titleAccent)}</h2><div class="about-text">${paras}</div></div>
  <aside class="card facts"><h3>Quick facts</h3><dl>${a.facts.map(f => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join("")}</dl></aside>
</div></section>`;
}

function projects(d) {
  const p = d.projects;
  return `<section class="section" id="projects"><div class="container">
  <div class="section-head">
    <div>${eyebrow(p.eyebrow)}<h2>${title(p.titleBefore, p.titleAccent)}</h2></div>
    <p class="section-intro">${esc(p.intro)}</p>
    ${p.linkText ? `<a class="more-link" href="${esc(href(p.linkUrl) || "#contact")}">${esc(p.linkText)} ${ICONS.arrow}</a>` : ""}
  </div>
  <div class="cards-3">${p.items.map((it, i) => {
    const url = href(it.link);
    const open = url ? `<a class="project-link" href="${esc(url)}" ${/^https?:/i.test(url) ? 'target="_blank" rel="noopener"' : ""} aria-label="Open ${esc(it.title)}">` : `<div class="project-link">`;
    const close = url ? "</a>" : "</div>";
    return `<article class="card project">${open}
      <div class="project-img">${imgTag(it.image, it.title, "", 'loading="lazy"')}<span class="num">${String(i + 1).padStart(2, "0")}</span><span class="round-arrow">${ICONS.arrow}</span></div>
      <h3>${esc(it.title)}</h3>
      <ul class="chips">${String(it.tags || "").split(",").map(t => t.trim()).filter(Boolean).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <p>${esc(it.text)}</p>${close}</article>`;
  }).join("")}</div>
</div></section>`;
}

function caseStudy(d) {
  const c = d.caseStudy;
  return `<section class="section tight" id="case"><div class="container case-grid">
  <div class="case-head">${eyebrow(c.eyebrow)}<h2>${title(c.titleBefore, c.titleAccent)}</h2></div>
  <div class="case-img">${imgTag(c.image, c.heading, "", 'loading="lazy"')}</div>
  <div class="case-body">
    <div class="case-top"><h3>${esc(c.heading)}</h3>${c.linkText ? `<a class="more-link small" href="${esc(href(c.linkUrl) || "#contact")}">${esc(c.linkText)} ${ICONS.arrow}</a>` : ""}</div>
    <p>${esc(c.text)}</p>
    <dl class="case-stats">
      <div><dt>${esc(c.stat1Value)}</dt><dd>${esc(c.stat1Label)}</dd></div>
      <div><dt>${esc(c.stat2Value)}</dt><dd>${esc(c.stat2Label)}</dd></div>
      <div><dt>${esc(c.stat3Value)}</dt><dd>${esc(c.stat3Label)}</dd></div>
    </dl>
  </div>
</div></section>`;
}

function tech(d) {
  const t = d.tech;
  return `<section class="section tight" id="tech"><div class="container tech-grid">
  <div class="tech-head">${eyebrow(t.eyebrow)}<h2>${title(t.titleBefore, t.titleAccent)}</h2></div>
  <div class="tools">${t.tools.map(x => `<div class="tool"><span class="tool-badge">${esc(x.abbr)}</span><span>${esc(x.name)}</span></div>`).join("")}</div>
  <div class="caps"><h3>${esc(t.capsTitle)}</h3>${t.skills.map(s => {
    const pct = Math.max(0, Math.min(100, Number(s.percent) || 0));
    return `<div class="cap"><span>${esc(s.name)}</span><div class="bar" role="img" aria-label="${esc(s.name)} ${pct}%"><i style="width:${pct}%"></i></div><b>${pct}%</b></div>`;
  }).join("")}</div>
</div></section>`;
}

function journey(d) {
  const j = d.journey;
  return `<section class="section tight" id="journey"><div class="container journey-grid">
  <div class="journey-head">${eyebrow(j.eyebrow)}<h2>${title(j.titleBefore, j.titleAccent)}</h2></div>
  <ol class="timeline">${j.items.map(i => `<li><span class="pin"></span><b>${esc(i.year)}</b><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></li>`).join("")}</ol>
</div></section>`;
}

function contact(d) {
  const c = d.contact;
  const wa = whatsappLink(d);
  const rows = [];
  if (c.email) rows.push(`<li>${ICONS.mail}<a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`);
  if (c.phone) rows.push(`<li>${ICONS.phone}<a href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ""))}">${esc(c.phone)}</a></li>`);
  if (wa) rows.push(`<li>${ICONS.whatsapp}<a href="${esc(wa)}" target="_blank" rel="noopener">Chat on WhatsApp</a></li>`);
  if (c.location) rows.push(`<li>${ICONS.pin}<span>${esc(c.location)}</span></li>`);
  if (c.availability) rows.push(`<li>${ICONS.briefcase}<span>${esc(c.availability)}</span></li>`);
  const link = contactLink(d);
  const cv = c.cvUrl && href(c.cvUrl) ? `<a class="btn btn-light" href="${esc(href(c.cvUrl))}" target="_blank" rel="noopener">Download CV <span class="ico">${ICONS.download}</span></a>` : "";
  return `<section class="section cta" id="contact"><div class="container cta-grid">
  <h2>${title(c.titleBefore, c.titleAccent)}</h2>
  <div class="cta-mid"><p>${esc(c.text)}</p><div class="btn-row">${link ? `<a class="btn btn-dark" href="${link}">${esc(c.buttonText)} <span class="arrow">${ICONS.arrow}</span></a>` : ""}${cv}</div></div>
  <ul class="card contact-card">${rows.join("") || `<li><span>Add your email in the admin panel.</span></li>`}</ul>
</div></section>`;
}

function footer(d) {
  const f = d.footer;
  const soc = d.social.filter(s => href(s.url)).map(s => `<a href="${esc(href(s.url))}" target="_blank" rel="noopener" aria-label="${esc(s.name)}">${socialIcon(s.name)}</a>`).join("");
  return `<footer class="site-footer"><div class="container foot-grid">
  <div class="foot-brand"><a class="brand" href="#home"><span class="brand-mark">${esc(d.brand.mark)}</span><span class="brand-name">${esc(d.brand.name)}</span></a><p>${esc(f.role)}</p></div>
  <nav aria-label="Footer"><a href="#home">Home</a><a href="#about">About</a><a href="#projects">Projects</a><a href="#journey">Experience</a><a href="#contact">Contact</a></nav>
  <div class="socials">${soc}</div>
</div>
<div class="container foot-bottom"><p>&copy; <span id="year">${new Date().getFullYear()}</span> ${esc(d.brand.name)}. All rights reserved.</p><p>${esc(f.tagline)}</p></div></footer>`;
}

export function renderPage(d) {
  return header(d) + "<main>" + hero(d) + clients(d) + expertise(d) + about(d) + projects(d) + caseStudy(d) + tech(d) + journey(d) + contact(d) + "</main>" + footer(d);
}

export function themeAccent(name) {
  return (THEMES[name] || THEMES.lime).accent;
}
