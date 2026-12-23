// The menu.
//
// A section that is not a page of its own is a button: pointing at it opens
// its list (site.css), and on a touch screen tapping it opens and closes it.
//
// On a phone held upright the menu has one line per section and opens
// sideways: tapping Projects or Studies lays its pages out on that line
// (site.css greys the word) and tapping again folds them away. The page
// itself does not change — only choosing a project or a series opens one.
// The section you are in stays open.
//
// Projects works differently there: its line shows only the project you are
// on, with an arrow, and tapping that name or the word opens a list of every
// project below the line (.nav-pick, made here from the menu's own links).
// A tap anywhere else, or Esc, closes it.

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

  var pick = document.querySelector('#nav a.nav-top[href="projects.html"]');
  var pickGroup = pick && pick.closest(".nav-group");
  if (pickGroup && pickGroup.querySelector(".nav-sub a")) {
    var current = pickGroup.querySelector(".nav-sub a.on");
    var list = document.createElement("div");
    list.className = "nav-pick";
    list.id = "nav-pick";
    [].forEach.call(pickGroup.querySelectorAll(".nav-sub a"), function (a) {
      list.appendChild(a.cloneNode(true));
    });
    pickGroup.appendChild(list);
    var toggles = current ? [pick, current] : [pick];
    var setOpen = function (open) {
      pickGroup.classList.toggle("listing", open);
      toggles.forEach(function (el) {
        if (upright.matches) {
          el.setAttribute("aria-expanded", String(open));
          el.setAttribute("aria-controls", "nav-pick");
        } else {
          el.removeAttribute("aria-expanded");
          el.removeAttribute("aria-controls");
        }
      });
    };
    toggles.forEach(function (el) {
      el.addEventListener("click", function (e) {
        if (!upright.matches) return;
        e.preventDefault();
        var open = !pickGroup.classList.contains("listing");
        if (open) {
          [].forEach.call(document.querySelectorAll("#nav .nav-group.tapped"), function (g) {
            g.classList.remove("open", "tapped");
          });
        }
        setOpen(open);
      });
    });
    document.addEventListener("click", function (e) {
      if (pickGroup.classList.contains("listing") && !pickGroup.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && pickGroup.classList.contains("listing")) { setOpen(false); pick.focus(); }
    });
    var reset = function () { setOpen(false); };
    if (upright.addEventListener) upright.addEventListener("change", reset);
    setOpen(false);
  }

  [].forEach.call(document.querySelectorAll("#nav a.nav-top"), function (link) {
    var group = link.closest(".nav-group");
    if (group === pickGroup) return;
    if (!group.querySelector(".nav-sub a")) return;
    link.addEventListener("click", function (e) {
      if (!upright.matches) return;
      e.preventDefault();
      if (group.classList.contains("open") && !group.classList.contains("tapped")) return;
      var opening = !group.classList.contains("open");
      // Only one section opened by a tap at a time.
      [].forEach.call(document.querySelectorAll("#nav .nav-group.tapped"), function (g) {
        g.classList.remove("open", "tapped");
      });
      group.classList.toggle("open", opening);
      group.classList.toggle("tapped", opening);
    });
  });
})();
