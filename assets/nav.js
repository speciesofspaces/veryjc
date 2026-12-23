// The menu.
//
// A section that is not a page of its own is a button: pointing at it opens
// its list (site.css), and on a touch screen tapping it opens and closes it.
//
// On a phone held upright the menu has one line per section. A section with
// pages under it (Projects, Studies) shows on its line only the page or
// series you are on, in pink with a small arrow, beside the section's word.
// Tapping that name or the word opens a list of all of them under the line
// (.nav-pick, made afresh from the menu's own links each time it opens, so
// on the Studies page it follows the series being shown). Choosing from the
// list does what tapping that link in the menu would: on the Studies page
// wall.js shows that series, and choosing the series already shown goes back
// to all of Studies. A tap anywhere else, or Esc, closes the list. Only one
// list is open at a time.

(function () {
  [].forEach.call(document.querySelectorAll("#nav button.nav-top"), function (button) {
    button.addEventListener("click", function () {
      var group = button.closest(".nav-group");
      var open = !group.classList.contains("open");
      group.classList.toggle("open", open);
      button.setAttribute("aria-expanded", String(open));
    });
  });

  var upright = window.matchMedia("(max-width: 820px) and (orientation: portrait)");
  var passing = false;   // true while a choice from a list is handed on to its menu link
  var groups = [].filter.call(document.querySelectorAll("#nav .nav-group"), function (g) {
    return g.querySelector(":scope > a.nav-top") && g.querySelector(".nav-sub a");
  });

  function closeAll(except) {
    groups.forEach(function (g) { if (g !== except) setOpen(g, false); });
  }

  function setOpen(group, open) {
    var top = group.querySelector(":scope > a.nav-top");
    var list = group.querySelector(":scope > .nav-pick");
    group.classList.toggle("listing", open);
    if (open) {
      if (!list) {
        list = document.createElement("div");
        list.className = "nav-pick";
        list.id = "nav-pick-" + groups.indexOf(group);
        group.appendChild(list);
      }
      list.textContent = "";
      [].forEach.call(group.querySelectorAll(".nav-sub a"), function (a) {
        var copy = a.cloneNode(true);
        copy.removeAttribute("id");
        copy.addEventListener("click", function (e) {
          e.preventDefault();
          setOpen(group, false);
          // The project you are already on: nothing to open.
          if (a.classList.contains("on") && !a.dataset.g) return;
          passing = true;
          try { a.click(); } finally { passing = false; }
        });
        list.appendChild(copy);
      });
    }
    if (upright.matches && top) {
      top.setAttribute("aria-expanded", String(open));
      top.setAttribute("aria-controls", "nav-pick-" + groups.indexOf(group));
    }
  }

  groups.forEach(function (group) {
    // Caught on the way down, before wall.js sees it: on an upright phone the
    // word and the name beside it only open and close the list.
    group.addEventListener("click", function (e) {
      if (!upright.matches || passing) return;
      var a = e.target.closest("a");
      if (!a || a.closest(".nav-pick")) return;
      var isTop = a.classList.contains("nav-top");
      var isShown = a.closest(".nav-sub") && a.classList.contains("on");
      if (!isTop && !isShown) return;
      e.preventDefault();
      e.stopPropagation();
      var open = !group.classList.contains("listing");
      closeAll(group);
      setOpen(group, open);
    }, true);
  });

  document.addEventListener("click", function (e) {
    groups.forEach(function (g) {
      if (g.classList.contains("listing") && !g.contains(e.target)) setOpen(g, false);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    groups.forEach(function (g) {
      if (!g.classList.contains("listing")) return;
      setOpen(g, false);
      var top = g.querySelector(":scope > a.nav-top");
      if (top) top.focus();
    });
  });
  if (upright.addEventListener) upright.addEventListener("change", function () {
    closeAll(null);
    groups.forEach(function (g) {
      var top = g.querySelector(":scope > a.nav-top");
      if (top && !upright.matches) { top.removeAttribute("aria-expanded"); top.removeAttribute("aria-controls"); }
    });
  });
})();
