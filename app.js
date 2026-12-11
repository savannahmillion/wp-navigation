/* ==========================================================================
   Worker Portal nav pitch — app shell script.
   Renders the banner, header, sidebar (or top nav), search typeahead and the
   demo controls around each page's <main id="main">. All nav items live in
   NAV / TOOLS below: moving or adding one is a one-line change.

   State (also settable by URL, so screenshots are reproducible):
     ?nav=side|top   ?rail=expanded|collapsed   ?role=worker|supervisor|county-admin|state-admin
     ?shot=1 (screenshot mode: no banner, no demo button)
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
      desc: "Work out how often an employer pays someone from the dates on their pay stubs." }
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
    { heading: "Reference", items: [
      { key: "counties", label: "Counties", icon: "map-trifold", href: "stub.html?s=counties" },
      { key: "programs", label: "Programs", icon: "shapes", href: "stub.html?s=programs" }
    ] },
    { heading: "Tools", key: "tools", collapsible: true,
      rail: { key: "tools", label: "Tools", icon: "wrench", href: "tools.html" },
      items: [{ key: "tools", label: "All tools", icon: "squares-four", href: "tools.html" }].concat(TOOLS.map(function (t) {
        return { key: t.key, label: t.label, icon: t.icon, href: "stub.html?s=" + t.key, concept: t.concept };
      })) },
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

  window.WPNAV = { ROLES: ROLES, TOOLS: TOOLS, NAV: NAV, CLIENTS: CLIENTS, CASES: CASES, DOCUMENTS: DOCUMENTS, esc: esc, caseById: caseById };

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
    demoOpen: false
  };

  var body = document.body;
  var main = document.getElementById("main");
  var pageKey = body.getAttribute("data-page") || params.get("s") || "";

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
    return '<a class="app-snav__link" href="' + it.href + '"' + cur(it.key) + ' data-tip="' + esc(tip) + '">' +
      icon(on ? it.icon + "-fill" : it.icon, on ? "wf-icon--filled" : "") + '<span class="app-snav__label">' + esc(it.label) + "</span>" + tag + badge + "</a>";
  }

  function sidebarHTML() {
    var out = '<div class="app-sidebar__scroll"><ul class="app-snav">';
    NAV.forEach(function (sec, i) {
      if (!allowed(sec)) return;
      var items = sec.items.filter(allowed);
      if (!items.length) return;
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
      if (sec.key === "tools") { list.push({ key: "tools", label: "Tools", menu: sec.items.filter(allowed) }); return; }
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

  function demoHTML() {
    var r = role();
    return '<button class="app-demo-toggle" id="demo-toggle" type="button" aria-expanded="' + state.demoOpen + '" aria-controls="demo-panel">' + icon("sliders-horizontal") +
      "Demo: " + (state.nav === "side" ? "Left sidebar" : "Top nav") + "</button>" +
      '<section class="app-demo" id="demo-panel" aria-labelledby="demo-h"' + (state.demoOpen ? "" : " hidden") + ">" +
      '<div class="app-demo__head"><h2 id="demo-h">Demo controls</h2><button class="app-iconbtn" type="button" id="demo-close">' + icon(ICON_X) + '<span class="wf-sr-only">Close demo controls</span></button></div>' +
      '<fieldset class="wf-fieldset wf-field--sm"><legend class="wf-legend">Navigation layout</legend>' +
      radio("nav", "side", "Left sidebar + center search") + radio("nav", "top", "Top nav (for comparison)") + "</fieldset>" +
      '<fieldset class="wf-fieldset wf-field--sm"' + (state.nav === "top" ? " disabled" : "") + '><legend class="wf-legend">Sidebar</legend>' +
      radio("rail", "expanded", "Expanded") + radio("rail", "collapsed", "Collapsed") + "</fieldset>" +
      '<div class="wf-choice wf-choice--sm"><input class="wf-choice__input" type="checkbox" id="demo-shot"' + (state.shot ? " checked" : "") + ' aria-describedby="demo-shot-d">' +
      '<label class="wf-choice__label" for="demo-shot">Screenshot mode</label><p class="wf-choice__description" id="demo-shot-d">Hides the prototype banner.</p></div>' +
      '<p class="app-demo__note">Shortcuts: <kbd>/</kbd> search · <kbd>[</kbd> collapse sidebar · <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> these controls</p></section>';
  }
  function radio(name, val, label) {
    var id = "demo-" + name + "-" + val;
    return '<div class="wf-choice wf-choice--sm"><input class="wf-choice__input" type="radio" name="demo-' + name + '" id="' + id + '" value="' + val + '"' + (state[name] === val ? " checked" : "") + '><label class="wf-choice__label" for="' + id + '">' + label + "</label></div>";
  }

  function render() {
    body.classList.add("app");
    body.classList.toggle("is-top", state.nav === "top");
    body.classList.toggle("is-shot", state.shot);
    top.innerHTML = bannerHTML() + (state.nav === "side" ? sideHeaderHTML() : topHeaderHTML());
    sidebar.innerHTML = state.nav === "side" ? sidebarHTML() : "";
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
  function labelsShowing() { return bp() === "wide" ? state.rail !== "collapsed" : overlay; }
  function applyLayout() {
    var side = state.nav === "side", b = bp();
    if (b === "wide") overlay = false;
    body.classList.toggle("is-track-rail", side && (b === "medium" || (b === "wide" && state.rail === "collapsed")));
    body.classList.toggle("is-rail", side && ((b === "wide" && state.rail === "collapsed") || (b === "medium" && !overlay)));
    body.classList.toggle("is-overlay", side && overlay);
    var btn = document.getElementById("rail-toggle");
    if (btn) {
      var open = labelsShowing();
      var verb = b === "wide" ? (open ? "Collapse" : "Expand") : (open ? "Close" : "Open");
      btn.setAttribute("aria-expanded", String(open));
      btn.title = verb + " navigation ( [ )";
      btn.innerHTML = icon("sidebar-simple") + '<span class="wf-sr-only">' + verb + " navigation</span>";
    }
  }
  function toggleNav() {
    if (bp() === "wide") { set("rail", state.rail === "collapsed" ? "expanded" : "collapsed"); return; }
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

  // ---------------------------------------------------------------- events
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button, a") : null;
    if (!t) return;
    if (t.id === "rail-toggle") {
      toggleNav();
    } else if (t.id === "tools-toggle") {
      set("toolsOpen", !state.toolsOpen);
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

  render();
  // Let a page prefill the search to show the typeahead (used for screenshots): ?q=whit
  if (params.get("q")) {
    var q0 = document.getElementById("q");
    if (q0) { q0.value = params.get("q"); q0.dispatchEvent(new Event("input")); }
  }
})();
