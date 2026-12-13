/* DhargunTech website — renders content.json and applies config.js settings */
(async function () {
  "use strict";

  const C = window.SITE_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- 1. Settings from config.js ---------- */
  C.LOGO_LETTER = (C.SITE_NAME || "D").trim().charAt(0).toUpperCase();
  if (C.PAGE_TITLE) document.title = C.PAGE_TITLE;
  if (C.META_DESCRIPTION) $('meta[name="description"]').setAttribute("content", C.META_DESCRIPTION);
  if (C.PRIMARY_COLOR) document.documentElement.style.setProperty("--accent", C.PRIMARY_COLOR);
  if (C.SECONDARY_COLOR) document.documentElement.style.setProperty("--accent2", C.SECONDARY_COLOR);

  $$("[data-cfg]").forEach((el) => {
    const v = C[el.dataset.cfg];
    if (v !== undefined && v !== "") el.textContent = v;
  });
  $("#availability").hidden = !C.AVAILABILITY_TEXT;
  $("#yr").textContent = new Date().getFullYear();

  // Contact details — an empty value hides the row
  const setRow = (id, text, href) => {
    const el = $(id);
    if (!text) { el.hidden = true; return; }
    $("span", el).textContent = text;
    if (href) el.href = href;
  };
  setRow("#ciEmail", C.CONTACT_EMAIL, "mailto:" + C.CONTACT_EMAIL);
  setRow("#ciPhone", C.CONTACT_PHONE && C.CONTACT_PHONE + (C.WHATSAPP_NUMBER ? " (WhatsApp)" : ""),
    C.WHATSAPP_NUMBER ? "https://wa.me/" + C.WHATSAPP_NUMBER.replace(/\D/g, "") : "tel:" + C.CONTACT_PHONE);
  setRow("#ciLinkedin", C.LINKEDIN_URL && "LinkedIn profile", C.LINKEDIN_URL);
  setRow("#ciLocation", C.LOCATION);

  // Optional Google Analytics
  if (C.GA_MEASUREMENT_ID) {
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(C.GA_MEASUREMENT_ID);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", C.GA_MEASUREMENT_ID);
  }

  /* ---------- 2. Page text from content/content.json ---------- */
  let D;
  try {
    D = await fetch("content/content.json", { cache: "no-cache" }).then((r) => r.json());
  } catch (e) {
    console.error("Could not load content/content.json. Serve the site over HTTP (not file://).", e);
    D = {};
  }

  const ICONS = {
    app: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
    cloud: '<path d="M7 18a4.5 4.5 0 01-.5-8.97A6 6 0 0118 8.5a4 4 0 01-.5 9.5H7z"/>',
    pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  };
  const html = (sel, items, fn) => { const el = $(sel); if (el && items) el.innerHTML = items.map(fn).join(""); };

  // Section headings
  $$("[data-section]").forEach((el) => {
    const s = (D.sections || {})[el.dataset.section];
    if (!s) return;
    el.innerHTML = `<span class="eyebrow">${esc(s.eyebrow)}</span><h2>${esc(s.title)}</h2>${s.text ? `<p>${esc(s.text)}</p>` : ""}`;
  });

  html("#stats", D.stats, (s) => `<div class="stat reveal"><div class="n grad">${esc(s.value)}</div><div class="d">${esc(s.label)}</div></div>`);

  html("#servicesList", D.services, (s) => `
    <div class="card reveal" style="--c:${esc(s.color)}">
      <div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${ICONS[s.icon] || ICONS.app}</svg></div>
      <h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>
      <ul>${(s.points || []).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    </div>`);

  html("#cloudsList", D.clouds, (c) => `
    <div class="cloud reveal" style="--c:${esc(c.color)}">
      <div class="bar"></div>
      <h3><span style="color:${esc(c.color)}">◆</span> ${esc(c.name)}</h3>
      <div class="sub">${esc(c.subtitle)}</div>
      <div class="tags">${(c.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
    </div>`);

  html("#opsList", D.operations, (o, i) => `
    <div class="op reveal"><div class="num">${String(i + 1).padStart(2, "0")} / ${esc(o.tag)}</div><h4>${esc(o.title)}</h4><p>${esc(o.text)}</p></div>`);

  html("#stepsList", D.process, (s, i) => `
    <div class="step reveal"><div class="c">${i + 1}</div><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p></div>`);

  html("#plansList", D.plans, (p) => `
    <div class="plan ${p.featured ? "feat" : ""} reveal">
      ${p.featured && p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}
      <h3>${esc(p.name)}</h3><div class="for">${esc(p.for)}</div>
      <ul>${(p.points || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <a href="#contact" class="btn ${p.featured ? "btn-primary" : "btn-ghost"}">${esc(p.cta)}</a>
    </div>`);

  html("#whyList", D.why, (w) => `
    <div class="why-item reveal"><div class="i">${esc(w.icon)}</div><div><h4>${esc(w.title)}</h4><p>${esc(w.text)}</p></div></div>`);

  const opts = (sel, list) => html(sel, list, (o) => `<option>${esc(o)}</option>`);
  opts("#cloud", (D.contactForm || {}).clouds);
  opts("#service", (D.contactForm || {}).services);

  /* ---------- 3. Behaviour ---------- */
  const nav = $("#nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 20));
  const links = $("#navLinks");
  $("#menuBtn").onclick = () => links.classList.toggle("open");
  $$("a", links).forEach((a) => (a.onclick = () => links.classList.remove("open")));

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el); });

  // Hero console demo
  const consoleCfg = D.console || {};
  if (String(C.SHOW_CONSOLE_DEMO).toLowerCase() === "false") {
    $("#console").hidden = true;
  } else {
    $("#consoleTitle").textContent = consoleCfg.title || "";
    html("#consoleKpis", consoleCfg.kpis, (k) => `<div class="kpi"><div class="k">${esc(k.label)}</div><div class="v ${esc(k.tone)}">${esc(k.value)}</div></div>`);

    const pts = Array.from({ length: 30 }, () => 40 + Math.random() * 20);
    const line = $("#line"), area = $("#area");
    const draw = () => {
      const step = 300 / (pts.length - 1);
      const d = pts.map((v, i) => (i ? "L" : "M") + (i * step).toFixed(1) + " " + (80 - v).toFixed(1)).join(" ");
      line.setAttribute("d", d);
      area.setAttribute("d", d + " L300 80 L0 80 Z");
    };
    draw();
    setInterval(() => { pts.shift(); const v = pts[pts.length - 1] + (Math.random() - 0.5) * 14; pts.push(Math.max(20, Math.min(70, v))); draw(); }, 900);

    const events = consoleCfg.events || [];
    const log = $("#log"); let ei = 0;
    const push = () => {
      if (!events.length) return;
      const [lv, msg] = events[ei++ % events.length];
      const div = document.createElement("div");
      div.innerHTML = `<span style="color:#475569">${new Date().toTimeString().slice(0, 8)}</span> <span class="lv-${esc(lv)}">${esc(msg)}</span>`;
      log.appendChild(div);
      while (log.children.length > 7) log.removeChild(log.firstChild);
    };
    for (let i = 0; i < 5; i++) push();
    setInterval(push, 1800);
  }

  // Contact form → mailto
  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const subject = `Enquiry: ${f.get("service")} — ${f.get("company") || f.get("name")}`;
    const body = `Name: ${f.get("name")}\nEmail: ${f.get("email")}\nCompany: ${f.get("company")}\nPrimary cloud: ${f.get("cloud")}\nService: ${f.get("service")}\n\n${f.get("msg")}`;
    location.href = `mailto:${C.CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
