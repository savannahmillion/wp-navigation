/* ==========================================================================
   Optional progressive enhancement. Everything works without this file.
   <script src="js/wireframe.js" defer></script>

   - Dropdown menus (.wf-menu): close on outside click, on Escape
     (returning focus to the toggle), and when another menu opens.
   ========================================================================== */
(function () {
  "use strict";

  function menus() {
    return document.querySelectorAll("details.wf-menu[open]");
  }

  document.addEventListener("click", function (event) {
    menus().forEach(function (menu) {
      if (!menu.contains(event.target)) menu.removeAttribute("open");
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    menus().forEach(function (menu) {
      if (menu.contains(document.activeElement)) {
        menu.removeAttribute("open");
        var summary = menu.querySelector("summary");
        if (summary) summary.focus();
      }
    });
  });

  document.addEventListener(
    "toggle",
    function (event) {
      var opened = event.target;
      if (!opened.matches || !opened.matches("details.wf-menu") || !opened.open) return;
      menus().forEach(function (menu) {
        if (menu !== opened) menu.removeAttribute("open");
      });
    },
    true
  );
})();
