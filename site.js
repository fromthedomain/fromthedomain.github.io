// Shared header, footer and language for every page.
// Load it in <head>, after <title>: <script src="(path to root)/site.js"></script>
// It sets the language before the page is drawn, then adds header and footer
// as soon as the page has been read.
(function () {
  // Site root, worked out from this script's own URL, so pages work at any depth.
  var root = document.currentScript.src.replace(/site\.js([?#].*)?$/, "");

  // Language: the first of the browser's languages we support, else English.
  var supported = ["en", "fr"];
  var lang = "en";
  var langs = navigator.languages || [navigator.language || "en"];
  for (var i = 0; i < langs.length; i++) {
    var code = (langs[i] || "").slice(0, 2).toLowerCase();
    if (supported.indexOf(code) !== -1) { lang = code; break; }
  }
  document.documentElement.lang = lang;
  var titleFr = document.querySelector("title").getAttribute("data-fr");
  if (lang === "fr" && titleFr) document.title = titleFr;

  // Section: the first folder of the page's path ("legal"…), or
  // "home". site.css picks the backdrop colour from it. A page can choose
  // its own by setting data-section on <html>, as app pages do.
  var html = document.documentElement;
  var rel = location.href.indexOf(root) === 0 ? location.href.slice(root.length) : "";
  rel = rel.replace(/[?#].*$/, "").replace(/(^|\/)index\.html$/, "$1");
  if (!html.hasAttribute("data-section")) {
    var seg = rel.split("/")[0];
    html.setAttribute("data-section", !seg || seg === "index.html" ? "home" : seg);
  }

  // Favicon: browsers read the dark-mode rule inside favicon.svg only when
  // they load it, so the icon keeps its old colour after a theme change.
  // Point the link at the same file again under a new URL to make them
  // reload it; the SVG still picks its own colour.
  var darkQuery = window.matchMedia && matchMedia("(prefers-color-scheme: dark)");
  if (darkQuery) {
    var reloadIcon = function () {
      var link = document.querySelector('link[rel~="icon"][type="image/svg+xml"]');
      if (!link) return;
      var fresh = link.cloneNode();
      fresh.href = link.href.replace(/\?.*$/, "") + (darkQuery.matches ? "?dark" : "?light");
      link.parentNode.replaceChild(fresh, link);
    };
    if (darkQuery.addEventListener) darkQuery.addEventListener("change", reloadIcon);
    else if (darkQuery.addListener) darkQuery.addListener(reloadIcon);
  }

  // Menu: each app has its own page at app/<id>/. To add one, create
  // app/<id>/index.html (with data-section="logiciels", "jeux" or "design"
  // on <html>, for its colours) and list it here.
  var MENUS = [
    { en: "Softwares", fr: "Logiciels", apps: [
      { id: "6223", en: "Soon", fr: "Bientôt" }
    ] },
    { en: "Games", fr: "Jeux", apps: [
      { id: "2365", en: "Soon", fr: "Bientôt" }
    ] },
    { en: "Design", fr: "Design", apps: [
      { id: "4817", en: "Soon", fr: "Bientôt" }
    ] }
  ];

  // Social links in the footer.
  var SOCIAL = [
    { name: "YouTube", href: "https://www.youtube.com/@fromthedomain",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M2.5 7.2c.2-1.6 1.4-2.7 3-2.8C7.6 4.2 9.8 4.1 12 4.1s4.4.1 6.5.3c1.6.1 2.8 1.2 3 2.8.2 1.6.3 3.2.3 4.8s-.1 3.2-.3 4.8c-.2 1.6-1.4 2.7-3 2.8-2.1.2-4.3.3-6.5.3s-4.4-.1-6.5-.3c-1.6-.1-2.8-1.2-3-2.8-.2-1.6-.3-3.2-.3-4.8s.1-3.2.3-4.8ZM10 8.8v6.4l5.5-3.2Z"/></svg>' },
    { name: "Instagram", href: "https://www.instagram.com/fromthedomain/",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>' }
  ];

  function t(en, fr) {
    return '<span lang="en">' + en + '</span><span lang="fr">' + fr + '</span>';
  }

  // ---------------------------------------------------------------------
  // Backdrop: a coloured area behind the top of the page, made of soft,
  // slowly drifting clouds of colour, ending on a wavy edge (see .backdrop
  // in site.css). Same recipe on every page: the section gives the colours,
  // the page path seeds the layout, so no two pages look exactly alike.
  var TAU = Math.PI * 2;

  // Small seeded random generator (mulberry32), seeded from the page path.
  function random(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h;
  }
  function n(x) { return Math.round(x * 10) / 10; }

  // Smooth curve through points (Catmull-Rom turned into cubic Béziers).
  function curve(pts) {
    var d = "M" + n(pts[0][0]) + "," + n(pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
      d += "C" + n(p1[0] + (p2[0] - p0[0]) / 6) + "," + n(p1[1] + (p2[1] - p0[1]) / 6) +
        " " + n(p2[0] - (p3[0] - p1[0]) / 6) + "," + n(p2[1] - (p3[1] - p1[1]) / 6) +
        " " + n(p2[0]) + "," + n(p2[1]);
    }
    return d;
  }

  function backdrop(el) {
    var r = random(hash(rel || "home"));

    // Clouds of colour, spread across the width, each with its own drift.
    var markup = "";
    for (var i = 0; i < 7; i++) {
      var radii = [];
      for (var k = 0; k < 8; k++) radii.push(Math.round(30 + r() * 40) + "%");
      markup += '<div class="cloud c' + (i % 4 + 1) + '" style="' +
        "left:" + n((i + r()) / 7 * 100) + "%;" +
        "top:" + n(-10 + r() * 65) + "%;" +
        "width:" + n(30 + r() * 30) + "%;" +
        "border-radius:" + radii.slice(0, 4).join(" ") + " / " + radii.slice(4).join(" ") + ";" +
        "--r:" + n(r() * 360) + "deg;" +
        "--dx:" + n((r() - 0.5) * 18) + "vw;" +
        "--dy:" + n((r() - 0.5) * 8) + "rem;" +
        "animation-duration:" + n(35 + r() * 30) + "s;" +
        "animation-delay:-" + n(r() * 40) + "s" +
        '"></div>';
    }
    el.innerHTML = markup + '<div class="grain"></div>';

    // Wavy bottom edge: the colour fills down to the first wave, and a faint
    // echo of it reaches down to a second one.
    function wave(base, amp) {
      var pts = [], k1 = 0.004 + r() * 0.003, k2 = 0.009 + r() * 0.006, p1 = r() * TAU, p2 = r() * TAU;
      for (var x = -100; x <= 1300; x += 100) {
        pts.push([x, base + amp * Math.sin(x * k1 + p1) + amp * 0.4 * Math.sin(x * k2 + p2)]);
      }
      return curve(pts) + "V0H-100Z";
    }
    var mask = "url(\"data:image/svg+xml," + encodeURIComponent(
      "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 500' preserveAspectRatio='none'>" +
      "<path fill='#fff' fill-opacity='.4' d='" + wave(420, 30) + "'/>" +
      "<path fill='#fff' d='" + wave(340, 45) + "'/></svg>") + "\")";
    el.style.webkitMaskImage = mask;
    el.style.maskImage = mask;
  }
  // ---------------------------------------------------------------------

  function build() {
    var bg = document.createElement("div");
    bg.className = "backdrop";
    bg.setAttribute("aria-hidden", "true");
    backdrop(bg);
    document.body.insertBefore(bg, document.body.firstChild);

    var header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML =
      '<div class="header-main">' +
        '<a class="brand" href="' + root + '">' +
          '<img class="logo" src="' + root + 'favicon.svg" alt="">' +
          '<span>From the Domain</span>' +
        '</a>' +
        '<nav class="site-nav"><ul>' +
          MENUS.map(function (m) {
            return '<li class="menu">' +
              '<button type="button" class="menu-label">' + t(m.en, m.fr) + '</button>' +
              '<ul class="submenu">' +
                m.apps.map(function (app) {
                  return '<li><a href="' + root + 'app/' + app.id + '/">' + t(app.en, app.fr) + '</a></li>';
                }).join("") +
              '</ul>' +
            '</li>';
          }).join("") +
        '</ul></nav>' +
      '</div>';
    document.body.insertBefore(header, document.body.firstChild);

    var footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML =
      '<div class="footer-info">' +
        '<a href="' + root + 'legal/">' + t("Legal notice", "Mentions légales") + '</a>' +
        '<a href="' + root + 'security/">' + t("Security", "Sécurité") + '</a>' +
        '<span>&copy; ' + new Date().getFullYear() + ' From the Domain</span>' +
      '</div>' +
      '<div class="social">' +
        SOCIAL.map(function (s) {
          return '<a href="' + s.href + '" aria-label="' + s.name + '" title="' + s.name + '">' + s.icon + '</a>';
        }).join("") +
      '</div>';
    document.body.appendChild(footer);

    // Opened from disk (file://), folder links need an explicit index.html.
    if (location.protocol === "file:") {
      document.querySelectorAll("a[href]").forEach(function (a) {
        if (a.href.indexOf("file:") === 0 && /\/$/.test(a.href)) a.href += "index.html";
      });
    }

    // A menu clicked open stays open through focus. Pointing at another
    // menu takes that focus away, so the first one closes for good.
    header.querySelectorAll(".menu").forEach(function (menu) {
      menu.addEventListener("mouseenter", function () {
        var active = document.activeElement;
        var open = active && active.closest && active.closest(".menu");
        if (open && open !== menu) active.blur();
      });
    });

    // Mark the current page in the menu (for screen readers).
    header.querySelectorAll("nav a").forEach(function (a) {
      if (a.href === location.href) a.setAttribute("aria-current", "page");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
