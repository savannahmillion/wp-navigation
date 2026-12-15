/* ==========================================================================
   Worker Portal nav pitch — app shell script.
   Renders the banner, header, sidebar (or top nav), search typeahead and the
   demo controls around each page's <main id="main">. All nav items live in
   NAV / TOOLS below: moving or adding one is a one-line change.

   State (also settable by URL, so screenshots are reproducible):
     ?nav=side|top   ?rail=expanded|collapsed   ?role=worker|supervisor|county-admin|state-admin
     ?shot=1 (screenshot mode: no banner, no state switcher button)
     ?bem1=1|0 (BEM entry 1 state)
   Shortcuts: /  focus search · [  collapse/expand sidebar · Ctrl+Shift+D demo controls
   ========================================================================== */
(function () {
  "use strict";

  // ---------------------------------------------------------------- data
  // Phosphor's "x" icon has no ligature (a one-letter name can't be one), so use its codepoint.
  var ICON_X = "\ue4f6";
  var ROLES = [
    { key: "worker", label: "Eligibility Technician", name: "Eligibility Technician", initials: "ET", org: "El Paso County" },
    { key: "supervisor", label: "Supervisor", name: "Renee Ortiz", initials: "RO", org: "El Paso County" },
    { key: "county-admin", label: "County Administrator", name: "Sam Whitfield", initials: "SW", org: "El Paso County" },
    { key: "state-admin", label: "State Admin", name: "Alex Moreno", initials: "AM", org: "CDHS" }
  ];
  var RANK = { worker: 0, supervisor: 1, "county-admin": 2, "state-admin": 3 };

  var TOOLS = [
    { key: "representative-income", label: "Representative income", title: "Representative vs. Non-Representative Income", icon: "scales",
      desc: "Check whether pay stubs are a representative example of what the person usually earns." },
    { key: "pay-frequency", label: "Pay frequency checker", title: "Pay Frequency Checker", icon: "calendar-dots",
      desc: "Work out how often an employer pays someone from the dates on their pay stubs." },
    { key: "reporting", label: "Reporting", title: "Reporting", icon: "chart-bar",
      desc: "Reports on cases, documents and income verification." }
  ];

  // Sidebar sections. minRole hides an item or section below that role.
  var NAV = [
    { items: [
      { key: "home", label: "Home", icon: "house", href: "index.html" },
      { key: "my-work", label: "My work", icon: "tray", href: "stub.html?s=my-work" }
    ] },
    { heading: "Records", items: [
      { key: "cases", label: "Cases", icon: "folder-user", href: "cases.html" },
      { key: "clients", label: "Persons", icon: "users", href: "stub.html?s=clients" },
      { key: "documents", label: "Documents", icon: "file-text", href: "stub.html?s=documents" }
    ] },
    { heading: "Pilots", items: [
      { key: "cbiv", label: "Consent-Based Income Verification", icon: "invoice", href: "stub.html?s=cbiv" }
    ] },
    // Tools: one parent row (icon, links to the Tools page) with text-only children that open and close
    { key: "tools", parent: { key: "tools", label: "Tools", icon: "wrench", href: "tools.html" },
      items: TOOLS.map(function (t) {
        return { key: t.key, label: t.label, icon: t.icon, href: "stub.html?s=" + t.key, concept: t.concept };
      }) },
    { heading: "Team", minRole: "supervisor", items: [
      { key: "team-workload", label: "Team workload", icon: "users-three", href: "stub.html?s=team-workload" },
      { key: "reports", label: "Reports", icon: "chart-bar", href: "stub.html?s=reports" },
      { key: "users", label: "Users & roles", icon: "user-gear", href: "stub.html?s=users", minRole: "county-admin" }
    ] },
    { heading: "Administration", minRole: "state-admin", items: [
      { key: "county-setup", label: "County setup", icon: "buildings", href: "stub.html?s=county-setup" },
      { key: "release-settings", label: "Release settings", icon: "sliders-horizontal", href: "stub.html?s=release-settings" },
      { key: "system-status", label: "System status", icon: "pulse", href: "stub.html?s=system-status" }
    ] }
  ];
  var FOOT_NAV = [
    { key: "help", label: "Help & training", icon: "graduation-cap", href: "stub.html?s=help" },
    { key: "support", label: "Support", icon: "headset", href: "stub.html?s=support" }
  ];

  // Fictional records, borrowed from wp-prototype's content/.
  var CLIENTS = {
    C0001: ["Dale Hutchins", "Clear Creek", "HBTRQJG"], C0002: ["Megan Hutchins", "Clear Creek", "5CBFPQB"],
    C0003: ["Rosa Elena Gutiérrez", "Eagle", "4Q6TAL5"], C0004: ["Marco Gutiérrez", "Eagle", "PXGF2GY"],
    C0005: ["Tanisha Whitaker", "El Paso", "SC7H2FU"], C0006: ["Jordan Whitaker", "El Paso", "NECQUFQ"],
    C0007: ["Luis Alberto Ramírez", "Garfield", "G2T7ZLZ"], C0008: ["Ana Ramírez", "Garfield", "TELRL72"],
    C0009: ["Wes Carrillo", "Gunnison", "QWDQCW3"], C0010: ["Hannah Carrillo", "Gunnison", "PWP937K"],
    C0011: ["Priya Natarajan", "Larimer", "RS53ZQJ"], C0012: ["Arjun Natarajan", "Larimer", "FDHKL5E"],
    C0013: ["Cody Haskell", "Rio Blanco", "7SAHTXH"], C0014: ["June Haskell", "Rio Blanco", "L7ASMGV"],
    C0015: ["María de Jesús Torres", "Weld", "NKZLAW9"], C0016: ["Adrián Torres", "Weld", "ZVRDRFF"]
  };
  var CASES = [
    { id: "X5F1JV", system: "CBMS", county: "El Paso", opened: "2024-10-21", hoh: "C0005", members: ["C0005", "C0006"], programs: ["SNAP", "Med"], status: "Renewal due", activity: "Dec 10", worker: "D. Kim" },
    { id: "B3W7YE", system: "CBMS", county: "El Paso", opened: "2023-04-10", hoh: "C0006", members: ["C0006"], programs: ["SNAP"], status: "Closed", activity: "Nov 18", worker: "D. Kim" },
    { id: "7QK2MA", system: "CBMS", county: "Clear Creek", opened: "2021-08-02", hoh: "C0001", members: ["C0001", "C0002"], programs: ["SNAP", "Med"], status: "Active", activity: "Dec 9", worker: "L. Novak" },
    { id: "H2N6PB", system: "CBMS", county: "Eagle", opened: "2022-03-14", hoh: "C0003", members: ["C0003", "C0004"], programs: ["SNAP", "Med"], status: "Active", activity: "Dec 8", worker: "M. Baca" },
    { id: "M9C3LD", system: "CHATS", county: "Eagle", opened: "2023-09-05", hoh: "C0003", members: ["C0003", "C0004"], programs: ["CCCAP"], status: "Active", activity: "Dec 2", worker: "M. Baca" },
    { id: "G8P4SN", system: "CBMS", county: "Garfield", opened: "2020-02-03", hoh: "C0008", members: ["C0008", "C0007"], programs: ["SNAP", "TANF"], status: "Pending verification", activity: "Dec 10", worker: "J. Reyes" },
    { id: "K6D2HR", system: "CBMS", county: "Gunnison", opened: "2019-11-12", hoh: "C0009", members: ["C0009", "C0010"], programs: ["SNAP", "Med"], status: "Active", activity: "Nov 30", worker: "T. Lindqvist" },
    { id: "P7V5TC", system: "CBMS", county: "Larimer", opened: "2025-02-18", hoh: "C0011", members: ["C0011", "C0012"], programs: ["SNAP"], status: "Pending verification", activity: "Dec 11", worker: "K. Osei" },
    { id: "T4L8NU", system: "CBMS", county: "Weld", opened: "2018-05-07", hoh: "C0015", members: ["C0015", "C0016"], programs: ["SNAP", "Med"], status: "Renewal due", activity: "Dec 7", worker: "R. Salazar" },
    { id: "W2J9QF", system: "CBMS", county: "Rio Blanco", opened: "2022-06-27", hoh: "C0013", members: ["C0013", "C0014"], programs: ["SNAP"], status: "Active", activity: "Dec 4", worker: "B. Haines" }
  ];
  var DOCUMENTS = [
    { id: "D0019", title: "Income report (Verify My Income)", client: "C0005", caseId: "X5F1JV", date: "Dec 9, 2026" },
    { id: "D0018", title: "Pay stubs", client: "C0005", caseId: "X5F1JV", date: "Dec 3, 2026" },
    { id: "D0017", title: "Renewal form", client: "C0005", caseId: "X5F1JV", date: "Nov 28, 2026" },
    { id: "D0016", title: "Application for Public Assistance (1024)", client: "C0008", caseId: "G8P4SN", date: "Aug 4, 2026" },
    { id: "D0005", title: "Income report (Verify My Income)", client: "C0007", caseId: "G8P4SN", date: "Aug 12, 2026" },
    { id: "D0001", title: "Driver's license", client: "C0003", caseId: "H2N6PB", date: "Mar 14, 2022" },
    { id: "D0008", title: "Birth certificate", client: "C0004", caseId: "M9C3LD", date: "Sep 5, 2023" }
  ];

  // Work case sections, organized by category. Names and statuses are placeholders until the
  // person-vs-category decision is made.
  var WORK_SECTIONS = [
    { id: "household", label: "Household", icon: "users-three", status: "done", h: 14 },
    { id: "contact", label: "Contact & address", icon: "address-book", status: "done", h: 10 },
    { id: "income", label: "Income", icon: "currency-dollar", status: "progress", h: 28 },
    { id: "expenses", label: "Expenses", icon: "receipt", status: "todo", h: 20 },
    { id: "resources", label: "Resources", icon: "piggy-bank", status: "todo", h: 16 },
    { id: "eligibility", label: "Eligibility", icon: "scales", status: "todo", h: 18 },
    { id: "review", label: "Review & submit", icon: "paper-plane-tilt", status: "todo", h: 12 }
  ];
  var STATUS = {
    done: { icon: "check-circle-fill", filled: true, label: "Done" },
    progress: { icon: "circle-half", label: "In progress" },
    todo: { icon: "circle", label: "Not started" }
  };

  window.WPNAV = { WORK_SECTIONS: WORK_SECTIONS, ROLES: ROLES, TOOLS: TOOLS, NAV: NAV, CLIENTS: CLIENTS, CASES: CASES, DOCUMENTS: DOCUMENTS, esc: esc, caseById: caseById };

  // ---------------------------------------------------------------- state
  var store = {
    get: function (k) { try { return localStorage.getItem("wpnav." + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem("wpnav." + k, v); } catch (e) { /* storage off */ } }
  };
  var params = new URLSearchParams(location.search);
  function pick(k, allowed, fallback) {
    var v = params.get(k);
    if (v && allowed.indexOf(v) > -1) { store.set(k, v); return v; }
    v = store.get(k);
    return v && allowed.indexOf(v) > -1 ? v : fallback;
  }
  var state = {
    nav: pick("nav", ["side", "top"], "side"),
    rail: pick("rail", ["expanded", "collapsed"], "expanded"),
    role: "worker",  // role switching is off for now; everyone is an Eligibility Technician
    shot: (function () {
      if (params.has("shot")) { var on = params.get("shot") !== "0"; store.set("shot", on ? "1" : "0"); return on; }
      return store.get("shot") === "1";
    })(),
    toolsOpen: store.get("toolsOpen") !== "0",
    rightOpen: store.get("rightOpen") !== "0",   // option 4's right-hand sections column
    demoOpen: false
  };

  var body = document.body;
  var main = document.getElementById("main");
  var pageKey = body.getAttribute("data-page") || params.get("s") || "";
  var isWork = pageKey === "work-case";

  // ---------------------------------------------------------------- helpers
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function caseById(id) { for (var i = 0; i < CASES.length; i++) if (CASES[i].id === id) return CASES[i]; return null; }
  function allowed(x) { return !x.minRole || RANK[state.role] >= RANK[x.minRole]; }
  function role() { for (var i = 0; i < ROLES.length; i++) if (ROLES[i].key === state.role) return ROLES[i]; return ROLES[0]; }
  function icon(name, cls) { return '<span class="wf-icon' + (cls ? " " + cls : "") + '" aria-hidden="true">' + name + "</span>"; }
  function cur(key) { return key === pageKey ? ' aria-current="page"' : ""; }
  function fold(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  // ---------------------------------------------------------------- chrome
  var top = document.createElement("div");
  top.className = "app-chrome-top";
  body.insertBefore(top, body.firstChild);

  var shell = document.createElement("div");
  shell.className = "app-body";
  main.parentNode.insertBefore(shell, main);
  var sidebar = document.createElement("nav");
  sidebar.className = "app-sidebar";
  sidebar.id = "app-sidebar";
  sidebar.setAttribute("aria-label", "Main");
  shell.appendChild(sidebar);
  // Second column for option 2 of work case navigation: case sections beside the icon rail
  var subnav = document.createElement("nav");
  subnav.className = "app-subnav";
  subnav.setAttribute("aria-label", "Case sections");
  subnav.hidden = true;
  shell.appendChild(subnav);
  var scrim = document.createElement("div");
  scrim.className = "app-scrim";
  scrim.setAttribute("aria-hidden", "true");
  shell.appendChild(scrim);
  shell.appendChild(main);
  main.classList.add("app-main");
  main.setAttribute("tabindex", "-1");

  var demoWrap = document.createElement("div");
  body.appendChild(demoWrap);

  function bannerHTML() {
    return '<div class="wf-prototype-banner app-banner" role="region" aria-label="Prototype notice">' +
      '<div class="wf-prototype-banner__inner">' + icon("barricade") +
      '<p class="wf-prototype-banner__text"><strong>This is a prototype.</strong> All data is fictional, and these designs are not final.</p></div></div>' +
      '<a class="wf-skip-link" href="#main">Skip to main content</a>';
  }

  function searchHTML(small) {
    if (small) {
      return '<div class="app-search" style="width:auto"><form class="wf-search wf-search--sm" role="search" action="cases.html">' +
        '<label class="wf-sr-only" for="q">Search</label>' +
        '<span class="app-search__field"><input class="wf-search__input" id="q" name="q" type="search" placeholder="Search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="q-results" aria-autocomplete="list">' +
        '<button class="app-search__clear" type="button" hidden>' + icon(ICON_X) + '<span class="wf-sr-only">Clear search</span></button>' +
        '</span><button class="wf-search__button" type="submit">' + icon("magnifying-glass") + '<span class="wf-search__button-text">Search</span></button></form>' +
        '<div class="app-search__results" id="q-results" role="listbox" aria-label="Search suggestions" hidden></div></div>';
    }
    return '<div class="app-search"><form class="wf-search" role="search" action="cases.html">' +
      '<label class="wf-sr-only" for="q">Search persons, cases, documents and IDs</label>' +
      '<span class="app-search__field"><input class="wf-search__input" id="q" name="q" type="search" placeholder="Search persons, cases, documents and IDs" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="q-results" aria-autocomplete="list">' +
      '<kbd class="app-search__kbd" aria-hidden="true">/</kbd>' +
      '<button class="app-search__clear" type="button" hidden>' + icon(ICON_X) + '<span class="wf-sr-only">Clear search</span></button>' +
      '</span><button class="wf-search__button" type="submit">' + icon("magnifying-glass") + '<span class="wf-search__button-text">Search</span></button></form>' +
      '<div class="app-search__results" id="q-results" role="listbox" aria-label="Search suggestions" hidden></div></div>';
  }

  function endActionsHTML() {
    var r = role();
    return '<a class="app-iconbtn" href="stub.html?s=notifications" title="Notifications">' + icon("bell") + '<span class="app-iconbtn__dot" aria-hidden="true"></span><span class="wf-sr-only">Notifications, 2 new</span></a>' +
      '<details class="wf-menu wf-menu--end app-user"><summary class="wf-button wf-button--outline wf-button--sm" style="border-color:transparent">' +
      '<span class="app-avatar" aria-hidden="true">' + esc(r.initials) + '</span><span class="wf-sr-only">Account: ' + esc(r.name) + "</span>" + icon("caret-down", "wf-menu__chevron") + "</summary>" +
      '<ul class="wf-menu__list"><li class="app-user__who"><strong>' + esc(r.name) + "</strong>" + esc(r.org) + "</li>" +
      '<li><a class="wf-menu__item" href="stub.html?s=profile">' + icon("user") + "Profile</a></li>" +
      '<li><a class="wf-menu__item" href="stub.html?s=settings">' + icon("gear") + "Settings</a></li>" +
      '<li class="wf-menu__divider" aria-hidden="true"></li>' +
      '<li><a class="wf-menu__item" href="stub.html?s=signed-out">' + icon("sign-out") + "Sign out</a></li></ul></details>";
  }

  function brandHTML() {
    return '<a class="wf-header__brand app-brand" href="index.html"><span class="wf-header__logo" aria-hidden="true"></span><span class="app-brand__text">Worker Portal</span></a>';
  }

  function sideHeaderHTML() {
    var collapsed = state.rail === "collapsed";
    return '<header class="app-header"><div class="app-header__start">' +
      '<button class="app-iconbtn" id="rail-toggle" type="button" aria-controls="app-sidebar" aria-expanded="' + (!collapsed) + '" title="' + (collapsed ? "Expand" : "Collapse") + ' navigation ( [ )">' +
      icon("sidebar-simple") + '<span class="wf-sr-only">' + (collapsed ? "Expand" : "Collapse") + " navigation</span></button>" +
      brandHTML() + "</div>" +
      '<div class="app-header__center">' + searchHTML(false) + "</div>" +
      '<div class="app-header__end">' + endActionsHTML() + "</div></header>";
  }

  function linkHTML(it) {
    var badge = it.badge ? '<span class="app-snav__badge">' + esc(it.badge) + '<span class="wf-sr-only"> new</span></span>' : "";
    var tag = "";  // Concept tags live on the Tools page; in a 256px sidebar they truncate labels
    var tip = it.label + (it.badge ? " (" + it.badge + ")" : "");
    var on = it.key === pageKey;
    if (it.sub) {   // child of a parent row (Tools): small icon, indented under the parent's label
      return '<a class="app-snav__link app-snav__link--sub" href="' + it.href + '"' + cur(it.key) + ">" +
        (it.icon ? icon(on ? it.icon + "-fill" : it.icon, "wf-icon--sm" + (on ? " wf-icon--filled" : "")) : "") +
        '<span class="app-snav__label">' + esc(it.label) + "</span></a>";
    }
    return '<a class="app-snav__link" href="' + it.href + '"' + cur(it.key) + (it.parentCurrent ? " data-parent-current" : "") + ' data-tip="' + esc(tip) + '">' +
      icon(on ? it.icon + "-fill" : it.icon, on ? "wf-icon--filled" : "") + '<span class="app-snav__label">' + esc(it.label) + "</span>" + tag + badge + "</a>";
  }

  // ---------------------------------------------------------------- work case
  function workCase() { return caseById(params.get("id")) || caseById("X5F1JV"); }
  function workMode() { return isWork ? state.worknav : ""; }
  function sectionLinkHTML(sx) {
    var st = STATUS[sx.status];
    return '<a class="app-snav__link" href="#sec-' + sx.id + '" data-section="sec-' + sx.id + '" data-tip="' + esc(sx.label + " · " + st.label) + '">' +
      icon(sx.icon) + '<span class="app-snav__label">' + esc(sx.label) + "</span>" +
      '<span class="app-worknav__status app-worknav__status--' + sx.status + '">' + icon(st.icon, st.filled ? "wf-icon--filled" : "") +
      '<span class="wf-sr-only">, ' + st.label + "</span></span></a>";
  }
  function sectionsListHTML() {
    return '<ul class="app-snav">' + WORK_SECTIONS.map(function (sx) { return "<li>" + sectionLinkHTML(sx) + "</li>"; }).join("") + "</ul>";
  }
  function footNavHTML() {
    return '<div class="app-sidebar__foot"><ul class="app-snav">' + FOOT_NAV.map(function (it) { return "<li>" + linkHTML(it) + "</li>"; }).join("") + "</ul></div>";
  }
  // Option 1: the sidebar's contents swap to the case's sections
  function swapSidebarHTML() {
    var c = workCase();
    return '<div class="app-sidebar__scroll"><ul class="app-snav">' +
      '<li class="app-snav__section"><ul class="app-snav"><li>' + linkHTML({ key: "back", label: "Back to case " + c.id, icon: "arrow-left", href: "case.html?id=" + c.id }) + "</li></ul></li>" +
      '<li class="app-snav__section"><h2 class="app-snav__heading" id="swap-h">Work case ' + c.id + "</h2>" + sectionsListHTML() + "</li>" +
      "</ul></div>" + footNavHTML();
  }
  // Option 2: a second column beside the global icon rail
  function subnavHTML() {
    var c = workCase();
    if (workMode() === "right") {
      var open = state.rightOpen;
      return '<div class="app-subnav__head app-subnav__head--toggle">' +
        '<button class="app-iconbtn app-subnav__toggle" id="subnav-toggle" type="button" aria-expanded="' + open + '" aria-controls="app-subnav-list" title="' + (open ? "Collapse" : "Expand") + ' sections">' +
        icon("sidebar-simple") + '<span class="wf-sr-only">' + (open ? "Collapse" : "Expand") + " sections</span></button>" +
        '<p class="wf-overline">Sections</p></div><div class="app-subnav__scroll" id="app-subnav-list">' + sectionsListHTML() + "</div>";
    }
    return '<div class="app-subnav__head"><p class="wf-overline">Working case</p><p class="app-subnav__title">' + c.id + "</p>" +
      '<p class="app-subnav__meta">' + esc(CLIENTS[c.hoh][0]) + " household</p></div>" +
      '<div class="app-subnav__scroll">' + sectionsListHTML() + "</div>";
  }
  // Builds the long scrolling work page. Runs once; the in-page section list (option 3, and option 2 on small screens) lives here.
  function buildWorkPage() {
    var c = workCase(), name = CLIENTS[c.hoh][0];
    document.title = "Work case " + c.id + " — Worker Portal (prototype)";
    document.getElementById("work-head").innerHTML =
      '<ol class="app-crumbs"><li><a href="cases.html">Cases</a></li><li><a href="case.html?id=' + c.id + '">Case ' + c.id + '</a></li><li aria-current="page">Work case</li></ol>' +
      '<div class="app-pagehead"><div><h1>Work case ' + c.id + "</h1><p>" + esc(name) + " household · " + esc(c.county) + " County · " + c.programs.join(", ") + "</p></div>" +
      '<div class="wf-cluster"><a class="wf-button wf-button--outline" href="case.html?id=' + c.id + '">' + icon("sign-out") + "Exit</a>" +
      '<button class="wf-button" type="button">Save</button></div></div>';
    document.getElementById("work-toc").innerHTML = '<p class="wf-overline">Sections</p>' + sectionsListHTML();
    document.getElementById("work-content").innerHTML = WORK_SECTIONS.map(function (sx) {
      var st = STATUS[sx.status];
      return '<section class="work__section" id="sec-' + sx.id + '" data-work-section aria-labelledby="sec-' + sx.id + '-h">' +
        '<div class="work__section-head"><h2 id="sec-' + sx.id + '-h">' + esc(sx.label) + '</h2><span class="app-pill">' + st.label + "</span></div>" +
        '<div class="wf-placeholder" style="min-height:' + sx.h + 'rem"><span>' + esc(sx.label) + " for everyone on the case</span></div></section>";
    }).join("");
    var head = document.getElementById("work-head");
    function measure() { main.style.setProperty("--work-head-h", head.offsetHeight + "px"); }
    measure();
    if (window.ResizeObserver) new ResizeObserver(measure).observe(head);
    var spyT;
    main.addEventListener("scroll", function () { clearTimeout(spyT); spyT = setTimeout(spy, 30); });
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-section]");
      if (a) { markSection(a.getAttribute("data-section")); setTimeout(function () { lockSpy = false; }, 900); lockSpy = true; }
    });
  }
  var currentSection = null, lockSpy = false;
  function markSection(id) {
    currentSection = id;
    Array.prototype.forEach.call(document.querySelectorAll("[data-section]"), function (a) {
      if (a.getAttribute("data-section") === id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  // Highlights the section whose heading has scrolled under the sticky work header
  function spy() {
    if (lockSpy) return;
    var secs = main.querySelectorAll("[data-work-section]");
    if (!secs.length) return;
    var line = main.getBoundingClientRect().top + (parseFloat(getComputedStyle(main).getPropertyValue("--work-head-h")) || 0) + 48;
    var id = secs[0].id;
    Array.prototype.forEach.call(secs, function (s) { if (s.getBoundingClientRect().top <= line) id = s.id; });
    if (main.scrollTop + main.clientHeight >= main.scrollHeight - 4) id = secs[secs.length - 1].id;
    if (id !== currentSection) markSection(id);
  }

  function sidebarHTML() {
    if (workMode() === "swap") return swapSidebarHTML();
    var out = '<div class="app-sidebar__scroll"><ul class="app-snav">';
    NAV.forEach(function (sec, i) {
      if (!allowed(sec)) return;
      var items = sec.items.filter(allowed);
      if (!items.length) return;
      if (sec.parent) {
        var childOn = items.some(function (it) { return it.key === pageKey; });
        var parent = { key: sec.parent.key, label: sec.parent.label, icon: sec.parent.icon, href: sec.parent.href, parentCurrent: childOn };
        out += '<li class="app-snav__section"><div class="app-snav__row">' + linkHTML(parent) +
          '<button type="button" class="app-snav__disclose" id="tools-toggle" aria-expanded="' + state.toolsOpen + '" aria-controls="snav-tools">' +
          icon("caret-down") + '<span class="wf-sr-only">' + esc(sec.parent.label) + "</span></button></div>" +
          '<div class="app-snav__children" id="snav-tools" data-open="' + state.toolsOpen + '"><div><ul class="app-snav">' +
          items.map(function (it) { return "<li>" + linkHTML({ key: it.key, label: it.label, icon: it.icon, href: it.href, sub: true }) + "</li>"; }).join("") +
          "</ul></div></div></li>";
        return;
      }
      out += '<li class="app-snav__section">';
      var gid = "snav-g" + i;
      if (sec.heading) {
        if (sec.collapsible) {
          out += '<button type="button" class="app-snav__heading" id="tools-toggle" aria-expanded="' + state.toolsOpen + '" aria-controls="' + gid + '">' + esc(sec.heading) + icon("caret-down") + "</button>";
        } else {
          out += '<h2 class="app-snav__heading" id="' + gid + '-h">' + esc(sec.heading) + "</h2>";
        }
      }
      if (sec.rail) out += '<ul class="app-snav app-snav__rail-only"><li>' + linkHTML(sec.rail) + "</li></ul>";
      out += '<ul class="app-snav app-snav__group' + (sec.collapsible ? " app-snav__group--tools" : "") + '" id="' + gid + '"' +
        (sec.collapsible && !state.toolsOpen ? " hidden" : "") +
        (sec.heading && !sec.collapsible ? ' aria-labelledby="' + gid + '-h"' : "") + ">";
      items.forEach(function (it) { out += "<li>" + linkHTML(it) + "</li>"; });
      out += "</ul></li>";
    });
    out += "</ul></div>";
    out += '<div class="app-sidebar__foot"><ul class="app-snav">';
    FOOT_NAV.forEach(function (it) { out += "<li>" + linkHTML(it) + "</li>"; });
    out += "</ul></div>";
    return out;
  }

  // Top-nav comparison: the same destinations, flattened into one row.
  function topItems() {
    var list = [];
    NAV.forEach(function (sec) {
      if (!allowed(sec)) return;
      if (sec.parent) { list.push({ key: sec.parent.key, label: sec.parent.label, menu: [{ key: sec.parent.key, label: "All tools", icon: sec.parent.icon, href: sec.parent.href }].concat(sec.items.filter(allowed)) }); return; }
      sec.items.filter(allowed).forEach(function (it) { list.push(it); });
    });
    return list;
  }
  function topLinkHTML(it) {
    if (it.menu) {
      var on = it.menu.some(function (m) { return m.key === pageKey; });
      return '<details class="wf-menu"><summary class="wf-nav__link"' + (on ? ' aria-current="page"' : "") + ">" + esc(it.label) + icon("caret-down", "wf-menu__chevron") + "</summary>" +
        '<ul class="wf-menu__list">' + it.menu.map(function (m) { return '<li><a class="wf-menu__item" href="' + m.href + '"' + cur(m.key) + ">" + icon(m.icon) + esc(m.label) + "</a></li>"; }).join("") + "</ul></details>";
    }
    return '<a class="wf-nav__link" href="' + it.href + '"' + cur(it.key) + ">" + esc(it.label) + (it.badge ? ' <span class="app-snav__badge">' + esc(it.badge) + "</span>" : "") + "</a>";
  }
  function topHeaderHTML() {
    var items = topItems();
    return '<header class="wf-header app-topnav"><div class="app-topnav__inner">' + brandHTML() +
      '<nav class="wf-header__nav" aria-label="Main"><ul class="wf-nav" id="topnav-list">' +
      items.map(function (it, i) { return '<li data-i="' + i + '">' + topLinkHTML(it) + "</li>"; }).join("") +
      '<li class="app-more" hidden><details class="wf-menu wf-menu--end"><summary class="wf-nav__link">More' + icon("caret-down", "wf-menu__chevron") + '</summary><ul class="wf-menu__list" id="more-list"></ul></details></li>' +
      "</ul></nav>" +
      '<div class="wf-header__actions">' + searchHTML(true) + endActionsHTML() + "</div></div></header>";
  }

  // Real overflow behavior: whatever doesn't fit goes into "More".
  function fitTopNav() {
    var nav = top.querySelector(".app-topnav .wf-header__nav");
    if (!nav) return;
    var list = nav.querySelector("#topnav-list");
    var lis = Array.prototype.slice.call(list.querySelectorAll(":scope > li[data-i]"));
    var more = list.querySelector(".app-more");
    var moreList = more.querySelector("#more-list");
    var items = topItems();
    lis.forEach(function (li) { li.hidden = false; });
    more.hidden = true;
    moreList.innerHTML = "";
    if (list.scrollWidth <= nav.clientWidth) return;
    more.hidden = false;
    var hidden = [];
    for (var i = lis.length - 1; i >= 0 && list.scrollWidth > nav.clientWidth; i--) {
      lis[i].hidden = true;
      hidden.unshift(items[i]);
    }
    moreList.innerHTML = hidden.map(function (it) {
      var href = it.menu ? "tools.html" : it.href;
      var ic = it.menu ? "wrench" : it.icon;
      return '<li><a class="wf-menu__item" href="' + href + '"' + cur(it.key) + ">" + icon(ic) + esc(it.label) + "</a></li>";
    }).join("");
    if (hidden.some(function (it) { return it.key === pageKey || (it.menu && it.menu.some(function (m) { return m.key === pageKey; })); })) {
      more.querySelector("summary").setAttribute("aria-current", "page");
    }
  }

  // ---------------------------------------------------------------- state switcher
  // Feature states to try out. Each one is a checkbox, a body class (state-<key>) and a URL param (?<key>=1).
  // Mark markup that only shows in a state with data-state="<key>" (see app.css).
  var STATES = [
    { key: "bem1", label: "BEM nav concepts", desc: "Case pages get a Work case button, which opens a long work page split into sections." }
  ];
  var WORKNAV = [
    { key: "swap", label: "1. Sidebar swaps to case sections" },
    { key: "rail", label: "2. Icon rail + case sections column" },
    { key: "focus", label: "3. Focus mode (no sidebar)" },
    { key: "right", label: "4. Case sections column on the right" }
  ];
  state.worknav = pick("worknav", ["swap", "rail", "focus", "right"], "rail");
  STATES.forEach(function (st) {
    if (params.has(st.key)) store.set("state." + st.key, params.get(st.key) !== "0" ? "1" : "0");
    state[st.key] = store.get("state." + st.key) === "1";
  });
  function radio(name, val, label) {
    var id = "demo-" + name + "-" + val;
    return '<div class="wf-choice wf-choice--sm"><input class="wf-choice__input" type="radio" name="demo-' + name + '" id="' + id + '" value="' + val + '"' + (state[name] === val ? " checked" : "") + '><label class="wf-choice__label" for="' + id + '">' + label + "</label></div>";
  }
  function demoHTML() {
    var on = STATES.filter(function (st) { return state[st.key]; });
    return '<button class="app-demo-toggle' + (on.length ? " is-changed" : "") + '" id="demo-toggle" type="button" aria-expanded="' + state.demoOpen + '" aria-controls="demo-panel">' + icon("sliders-horizontal") +
      "State: " + (on.length ? esc(on.map(function (st) { return st.label; }).join(", ")) + (state.bem1 ? " · Nav " + (WORKNAV.map(function (w) { return w.key; }).indexOf(state.worknav) + 1) : "") : "Default") + "</button>" +
      '<section class="app-demo" id="demo-panel" aria-labelledby="demo-h"' + (state.demoOpen ? "" : " hidden") + ">" +
      '<div class="app-demo__head"><h2 id="demo-h">State switcher</h2><button class="app-iconbtn" type="button" id="demo-close">' + icon(ICON_X) + '<span class="wf-sr-only">Close state switcher</span></button></div>' +
      STATES.map(function (st) {
        var id = "demo-state-" + st.key;
        return '<div class="wf-choice wf-choice--sm"><input class="wf-choice__input" type="checkbox" id="' + id + '" data-state-key="' + st.key + '"' + (state[st.key] ? " checked" : "") + ' aria-describedby="' + id + '-d">' +
          '<label class="wf-choice__label" for="' + id + '">' + esc(st.label) + '</label><p class="wf-choice__description" id="' + id + '-d">' + esc(st.desc) + "</p></div>";
      }).join("") +
      '<fieldset class="wf-fieldset wf-field--sm app-demo__sub"' + (state.bem1 ? "" : " disabled") + '><legend class="wf-legend">Work case navigation</legend>' +
      WORKNAV.map(function (w) { return radio("worknav", w.key, w.label); }).join("") + "</fieldset>" +
      '<p class="app-demo__note"><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> opens and closes this panel.</p></section>';
  }

  function render() {
    body.classList.add("app");
    body.classList.toggle("is-top", state.nav === "top");
    body.classList.toggle("is-shot", state.shot);
    STATES.forEach(function (st) { body.classList.toggle("state-" + st.key, !!state[st.key]); });
    top.innerHTML = bannerHTML() + (state.nav === "side" ? sideHeaderHTML() : topHeaderHTML());
    sidebar.innerHTML = state.nav === "side" ? sidebarHTML() : "";
    var sub = state.nav === "side" && (workMode() === "rail" || workMode() === "right");
    subnav.innerHTML = sub ? subnavHTML() : "";
    subnav.hidden = !sub;
    body.classList.toggle("is-work", isWork);
    body.classList.toggle("is-subnav", sub && workMode() === "rail");
    body.classList.toggle("is-subnav-right", sub && workMode() === "right");
    body.classList.toggle("is-subnav-rail", sub && workMode() === "right" && !state.rightOpen);
    body.classList.toggle("is-focus", workMode() === "focus");
    if (currentSection) markSection(currentSection);
    demoWrap.innerHTML = demoHTML();
    wireSearch();
    applyLayout();
    if (state.nav === "top") fitTopNav();
    document.dispatchEvent(new CustomEvent("wpnav:render", { detail: state }));
  }

  function set(k, v) {
    state[k] = v;
    store.set(k, typeof v === "boolean" ? (v ? "1" : "0") : v);
    var focusId = document.activeElement && document.activeElement.id;
    render();
    if (focusId) { var el = document.getElementById(focusId); if (el) el.focus(); }
  }

  // ---------------------------------------------------------------- responsive layout
  // Matches the breakpoints in app.css. Your expanded/collapsed choice only applies at wide widths;
  // narrower windows drop to icons (medium) or hide the sidebar (small), and the toggle opens it over the page.
  var mqWide = window.matchMedia("(min-width: 64em)");
  var mqSmall = window.matchMedia("(max-width: 39.99em)");
  var overlay = false;
  function bp() { return mqWide.matches ? "wide" : mqSmall.matches ? "small" : "medium"; }
  // Option 2 of work case navigation forces the global nav to icons, even on wide screens
  function forcedRail() { return state.nav === "side" && workMode() === "rail" && bp() !== "small"; }
  function userRail() { return bp() === "wide" && !forcedRail(); }   // is the expand/collapse preference in charge?
  function labelsShowing() { return userRail() ? state.rail !== "collapsed" : overlay; }
  function applyLayout() {
    var side = state.nav === "side" && workMode() !== "focus", b = bp(), forced = forcedRail();
    if (userRail() || !side) overlay = false;
    body.classList.toggle("is-force-rail", forced && b === "wide");
    body.classList.toggle("is-track-rail", side && (b === "medium" || forced || (b === "wide" && state.rail === "collapsed")));
    body.classList.toggle("is-rail", side && ((userRail() && state.rail === "collapsed") || ((b === "medium" || forced) && !overlay)));
    body.classList.toggle("is-overlay", side && overlay);
    var btn = document.getElementById("rail-toggle");
    if (btn) {
      var open = labelsShowing();
      var verb = userRail() ? (open ? "Collapse" : "Expand") : (open ? "Close" : "Open");
      btn.setAttribute("aria-expanded", String(open));
      btn.title = verb + " navigation ( [ )";
      btn.innerHTML = icon("sidebar-simple") + '<span class="wf-sr-only">' + verb + " navigation</span>";
    }
  }
  function toggleNav() {
    if (workMode() === "focus") return;
    if (userRail()) {
      state.rail = state.rail === "collapsed" ? "expanded" : "collapsed";
      store.set("rail", state.rail);
      hideTip();
      applyLayout();
      return;
    }
    overlay = !overlay;
    applyLayout();
  }
  function closeOverlay(refocus) {
    if (!overlay) return;
    overlay = false;
    applyLayout();
    if (refocus) { var b = document.getElementById("rail-toggle"); if (b) b.focus(); }
  }
  function onBreakpoint() { overlay = false; applyLayout(); }
  [mqWide, mqSmall].forEach(function (mq) {
    if (mq.addEventListener) mq.addEventListener("change", onBreakpoint); else mq.addListener(onBreakpoint);
  });
  scrim.addEventListener("click", function () { closeOverlay(false); });

  // ---------------------------------------------------------------- rail tooltip
  var tip = document.createElement("div");
  tip.className = "app-tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  body.appendChild(tip);
  function showTip(a) {
    var r = a.getBoundingClientRect();
    if (a.closest(".app-subnav") && body.classList.contains("is-subnav-rail")) {
      tip.textContent = a.getAttribute("data-tip");
      tip.style.left = (subnav.getBoundingClientRect().left - 8) + "px";
      tip.style.top = (r.top + r.height / 2) + "px";
      tip.classList.add("app-tip--left");
      tip.hidden = false;
      return;
    }
    tip.classList.remove("app-tip--left");
    if (!body.classList.contains("is-rail") || !a.closest(".app-sidebar")) return;
    tip.textContent = a.getAttribute("data-tip");
    tip.style.left = (sidebar.getBoundingClientRect().right + 8) + "px";
    tip.style.top = (r.top + r.height / 2) + "px";
    tip.hidden = false;
  }
  function hideTip() { tip.hidden = true; }
  ["mouseover", "focusin"].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest(".app-sidebar [data-tip], .app-subnav [data-tip]");
      if (a) showTip(a); else hideTip();
    });
  });
  document.addEventListener("focusout", hideTip);
  sidebar.addEventListener("scroll", hideTip, true);

  // ---------------------------------------------------------------- events
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button, a") : null;
    if (!t) return;
    if (t.id === "rail-toggle") {
      toggleNav();
    } else if (t.id === "subnav-toggle") {
      state.rightOpen = !state.rightOpen;
      store.set("rightOpen", state.rightOpen ? "1" : "0");
      body.classList.toggle("is-subnav-rail", !state.rightOpen);
      var verbR = state.rightOpen ? "Collapse" : "Expand";
      t.setAttribute("aria-expanded", String(state.rightOpen));
      t.title = verbR + " sections";
      t.querySelector(".wf-sr-only").textContent = verbR + " sections";
      hideTip();
    } else if (t.id === "tools-toggle") {
      state.toolsOpen = !state.toolsOpen;
      store.set("toolsOpen", state.toolsOpen ? "1" : "0");
      t.setAttribute("aria-expanded", String(state.toolsOpen));
      var kids = document.getElementById("snav-tools");
      if (kids) kids.setAttribute("data-open", String(state.toolsOpen));
    } else if (t.id === "demo-toggle") {
      set("demoOpen", !state.demoOpen);
    } else if (t.id === "demo-close") {
      set("demoOpen", false);
      var dt = document.getElementById("demo-toggle"); if (dt) dt.focus();
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "demo-nav") set("nav", t.value);
    else if (t.name === "demo-rail") set("rail", t.value);
    else if (t.id === "demo-role") set("role", t.value);
    else if (t.id === "demo-shot") set("shot", t.checked);
    else if (t.name === "demo-worknav") set("worknav", t.value);
    else if (t.getAttribute("data-state-key")) {
      var k = t.getAttribute("data-state-key");
      state[k] = t.checked;
      store.set("state." + k, t.checked ? "1" : "0");
      var focusId = t.id;
      render();
      var el = document.getElementById(focusId); if (el) el.focus();
    }
  });
  document.addEventListener("keydown", function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if (e.ctrlKey && e.shiftKey && (e.key === "D" || e.key === "d")) { e.preventDefault(); set("demoOpen", !state.demoOpen); return; }
    if (e.key === "Escape" && overlay && !(e.target.closest && e.target.closest(".app-search, .wf-menu"))) { closeOverlay(true); return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "/") { e.preventDefault(); var q = document.getElementById("q"); if (q) q.focus(); }
    else if (e.key === "[" && state.nav === "side") { e.preventDefault(); toggleNav(); }
  });
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (state.nav === "top") fitTopNav(); }, 60); });

  // ---------------------------------------------------------------- search
  var INDEX = [];
  Object.keys(CLIENTS).forEach(function (id) {
    var c = CLIENTS[id];
    var cases = CASES.filter(function (k) { return k.members.indexOf(id) > -1; }).map(function (k) { return k.id; });
    INDEX.push({ type: "Persons", icon: "user", main: c[0], meta: c[1] + " County · CBMS " + c[2] + " · " + id, href: "stub.html?s=clients&id=" + id, hay: [c[0], c[2], id, c[1]].concat(cases).join(" ") });
  });
  CASES.forEach(function (k) {
    var hoh = CLIENTS[k.hoh][0];
    INDEX.push({ type: "Cases", icon: "folder-user", main: k.id + " · " + hoh, meta: k.county + " County · " + k.system + " · " + k.programs.join(", "), href: "case.html?id=" + k.id,
      hay: [k.id, k.county, k.system].concat(k.members.map(function (m) { return CLIENTS[m][0]; })).join(" ") });
  });
  DOCUMENTS.forEach(function (d) {
    INDEX.push({ type: "Documents", icon: "file-text", main: d.title, meta: CLIENTS[d.client][0] + " · " + d.id + " · " + d.date, href: "stub.html?s=documents&id=" + d.id, hay: [d.title, d.id, CLIENTS[d.client][0], d.caseId].join(" ") });
  });
  TOOLS.forEach(function (t) {
    INDEX.push({ type: "Tools", icon: t.icon, main: t.title, meta: t.concept ? "Concept" : "Tool", href: "stub.html?s=" + t.key, hay: t.title + " " + t.label + " tool" });
  });
  INDEX.forEach(function (x) { x.f = fold(x.hay + " " + x.main); });
  var ORDER = ["Cases", "Persons", "Documents", "Tools"];

  function highlight(text, q) {
    var f = fold(text), i = f.indexOf(q);
    if (!q || i < 0) return esc(text);
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
  }

  function wireSearch() {
    var input = document.getElementById("q");
    var box = document.getElementById("q-results");
    if (!input || !box) return;
    var active = -1, opts = [];

    function close() { box.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); active = -1; }
    function move(n) {
      if (!opts.length) return;
      if (active > -1) opts[active].setAttribute("aria-selected", "false");
      active = (active + n + opts.length) % opts.length;
      opts[active].setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", opts[active].id);
      opts[active].scrollIntoView({ block: "nearest" });
    }
    function update() {
      var q = fold(input.value.trim());
      if (!q) { close(); return; }
      var words = q.split(/\s+/);
      var hits = INDEX.filter(function (x) { return words.every(function (w) { return x.f.indexOf(w) > -1; }); });
      var html = "", n = 0, shown = 0;
      ORDER.forEach(function (g) {
        var gh = hits.filter(function (x) { return x.type === g; }).slice(0, 4);
        if (!gh.length) return;
        html += '<div role="group" aria-labelledby="qg-' + g + '"><p class="app-search__group wf-overline" id="qg-' + g + '">' + g + "</p>";
        gh.forEach(function (x) {
          html += '<a class="app-search__opt" role="option" aria-selected="false" id="qo-' + (n++) + '" href="' + x.href + '">' + icon(x.icon) +
            '<span><span class="app-search__opt-main">' + highlight(x.main, words[0]) + '</span><span class="app-search__opt-meta">' + highlight(x.meta, words[0]) + "</span></span></a>";
          shown++;
        });
        html += "</div>";
      });
      if (!shown) html = '<p class="app-search__empty">No matches for “' + esc(input.value.trim()) + '”.</p>';
      html += '<p class="app-search__foot">Searches names, case and document IDs, and CBMS IDs. <kbd>↑</kbd> <kbd>↓</kbd> to move, <kbd>Enter</kbd> to open.</p>';
      box.innerHTML = html;
      opts = Array.prototype.slice.call(box.querySelectorAll('[role="option"]'));
      active = -1;
      box.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }
    var clear = input.parentNode.querySelector(".app-search__clear");
    function syncClear() { if (clear) clear.hidden = !input.value; }
    input.addEventListener("input", function () { syncClear(); update(); });
    if (clear) clear.addEventListener("click", function () { input.value = ""; syncClear(); close(); input.focus(); });
    input.addEventListener("focus", function () { if (input.value.trim()) update(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); if (box.hidden) update(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter" && active > -1) { e.preventDefault(); location.href = opts[active].getAttribute("href"); }
      else if (e.key === "Escape") { if (!box.hidden) { e.preventDefault(); close(); } else input.blur(); }
    });
    document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest(".app-search")) close(); });
  }

  if (isWork) buildWorkPage();
  render();
  if (isWork) spy();
  // Let a page prefill the search to show the typeahead (used for screenshots): ?q=whit
  if (params.get("q")) {
    var q0 = document.getElementById("q");
    if (q0) { q0.value = params.get("q"); q0.dispatchEvent(new Event("input")); }
  }
})();
