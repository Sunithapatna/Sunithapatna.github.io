(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var data = window.SITE_DATA || { architecture: [], projects: [] };

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function icon(name, cls) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg");
    s.setAttribute("class", "icon" + (cls ? " " + cls : ""));
    s.setAttribute("aria-hidden", "true");
    var u = document.createElementNS(ns, "use");
    u.setAttribute("href", "#i-" + name);
    s.appendChild(u);
    return s;
  }

  /* ---------- theme ---------- */
  var toggle = document.querySelector(".theme-toggle");
  function currentTheme() {
    var t = doc.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  if (toggle) toggle.addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    doc.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  /* ---------- header + mobile nav ---------- */
  var header = document.querySelector(".site-header");
  window.addEventListener("scroll", function () { header.classList.toggle("scrolled", window.scrollY > 8); }, { passive: true });

  var navToggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("nav-menu");
  function closeMenu() { menu.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); navToggle.setAttribute("aria-label", "Open menu"); }
  navToggle.addEventListener("click", function () {
    var open = menu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- active nav link ---------- */
  var links = Array.prototype.slice.call(menu.querySelectorAll("a[href^='#']"));
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });
  }

  /* ---------- architecture explorer ---------- */
  var layersBox = document.querySelector(".arch-layers");
  var panel = document.querySelector(".arch-panel");
  function showLayer(i, focus) {
    var L = data.architecture[i];
    Array.prototype.forEach.call(layersBox.children, function (b, j) {
      b.setAttribute("aria-selected", String(i === j));
      b.tabIndex = i === j ? 0 : -1;
    });
    if (focus) layersBox.children[i].focus();
    panel.setAttribute("aria-labelledby", "arch-tab-" + L.id);
    panel.innerHTML = "";
    var wrap = el("div", { class: "fade" }, [
      el("h3", null, [icon(L.icon), document.createTextNode(L.title)]),
      el("div", { class: "q" }, [el("span", { text: "Business question" }), document.createTextNode(L.question)]),
      el("p", { text: L.body }),
      el("ul", { class: "tags" }, L.tech.map(function (t) { return el("li", { text: t }); }))
    ]);
    panel.appendChild(wrap);
  }
  if (layersBox && data.architecture.length) {
    data.architecture.forEach(function (L, i) {
      var b = el("button", { class: "arch-layer", role: "tab", id: "arch-tab-" + L.id, type: "button" }, [
        el("span", { class: "num", text: String(i + 1) }),
        document.createTextNode(L.title)
      ]);
      b.addEventListener("click", function () { showLayer(i); });
      layersBox.appendChild(b);
    });
    layersBox.addEventListener("keydown", function (e) {
      var idx = Array.prototype.indexOf.call(layersBox.children, document.activeElement);
      if (idx < 0) return;
      var n = data.architecture.length, next = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (idx + 1) % n;
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (idx - 1 + n) % n;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = n - 1;
      if (next !== null) { e.preventDefault(); showLayer(next, true); }
    });
    showLayer(0);
  }

  /* ---------- projects ---------- */
  var STATUS = {
    working: ["status-working", "Working solution"],
    demo: ["status-demo", "Local demonstration"],
    prototype: ["status-prototype", "Architectural prototype"],
    building: ["status-building", "In development"]
  };
  var grid = document.querySelector(".project-grid");
  if (!grid) { finish(); return; }
  var filtersBox = document.querySelector(".filters");
  var progressBox = document.querySelector(".in-progress");
  var published = data.projects.filter(function (p) { return p.status !== "building"; });
  var building = data.projects.filter(function (p) { return p.status === "building"; });

  function statusBadge(s) { var m = STATUS[s] || STATUS.prototype; return el("span", { class: "status " + m[0], text: m[1] }); }

  function card(p) {
    var dl = el("dl");
    [["Business problem", p.problem], ["Solution", p.solution], ["Verified results", p.results && p.results.join(" · ")], ["Limitations", p.limitations]]
      .forEach(function (row) { if (row[1]) { dl.appendChild(el("dt", { text: row[0] })); dl.appendChild(el("dd", { text: row[1] })); } });
    var linksRow = el("div", { class: "project-links" });
    if (p.caseStudy) linksRow.appendChild(el("a", { class: "btn btn-primary", href: p.caseStudy }, [document.createTextNode("Read case study "), icon("arrow-right")]));
    if (p.demo) linksRow.appendChild(el("a", { class: "btn btn-ghost", href: p.demo, target: "_blank", rel: "noopener" }, [document.createTextNode("Live demo "), icon("arrow-up-right")]));
    if (p.repo) linksRow.appendChild(el("a", { class: "btn btn-ghost", href: p.repo, target: "_blank", rel: "noopener" }, [icon("github"), document.createTextNode("Source code")]));
    return el("article", { class: "project" + (p.featured ? " featured" : ""), "data-category": p.category, "data-tech": (p.tech || []).join("|") }, [
      p.image ? el("div", { class: "project-media" }, [
        p.caseStudy
          ? el("a", { href: p.caseStudy, "aria-label": "Read the case study: " + p.title }, [el("img", { src: p.image, alt: p.imageAlt || p.title + " screenshot", loading: "lazy" })])
          : el("img", { src: p.image, alt: p.imageAlt || p.title + " screenshot", loading: "lazy" })
      ]) : null,
      el("div", { class: "project-body" }, [
        el("div", { class: "project-meta" }, [el("span", { text: p.category }), statusBadge(p.status)]),
        el("h3", { text: p.title }),
        el("p", { text: p.summary }),
        dl,
        el("ul", { class: "tags" }, (p.tech || []).map(function (t) { return el("li", { text: t }); })),
        linksRow
      ])
    ]);
  }

  function renderProjects(filter) {
    grid.innerHTML = "";
    published.filter(function (p) {
      return filter === "All" || p.category === filter || (p.tech || []).indexOf(filter) > -1;
    }).forEach(function (p) { grid.appendChild(card(p)); });
  }

  if (published.length) {
    var cats = ["All"];
    published.forEach(function (p) { if (cats.indexOf(p.category) < 0) cats.push(p.category); });
    published.forEach(function (p) { (p.tech || []).forEach(function (t) { if (cats.indexOf(t) < 0) cats.push(t); }); });
    cats.forEach(function (c, i) {
      var b = el("button", { class: "filter", type: "button", "aria-pressed": String(i === 0), text: c });
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(filtersBox.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        renderProjects(c);
      });
      filtersBox.appendChild(b);
    });
    // index.html ships the cards pre-rendered (tools/prerender.mjs) so they are visible without JavaScript;
    // only re-render when a filter is chosen.
    if (!grid.querySelector(".project")) renderProjects("All");
  } else {
    filtersBox.remove();
  }

  if (building.length) {
    progressBox.appendChild(el("h3", null, [icon("refresh-cw"), document.createTextNode("Currently in development")]));
    progressBox.appendChild(el("p", { text: "Projects appear here as soon as their code, tests and documentation are complete and verified.", style: "color:var(--text-muted);margin:0" }));
    progressBox.appendChild(el("ul", null, building.map(function (p) {
      return el("li", null, [statusBadge("building"), el("strong", { text: p.title }), el("span", { class: "desc", text: p.summary })]);
    })));
  }

  finish();
  function finish() {
  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); ro.unobserve(en.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (r) { ro.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add("in"); });
  }

  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
  }
})();
