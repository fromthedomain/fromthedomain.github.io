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
  // Each app folder also holds two pictures, in Steam's formats:
  //   icon.svg     square, 184 × 184 (Steam community icon): submenu
  //   capsule.svg  1920 × 1080 (16:9): home tiles
  // For other file names (capsule.jpg…), set icon: / capsule: on the entry.
  // Its page shows at least 3 screenshots, 1920 × 1080 (shot-1.svg…), in a
  // gallery: list them in its <div class="tv shots">.
  var MENUS = [
    { en: "Softwares", fr: "Logiciels", apps: [
      { id: "6223", en: "Soon", fr: "Bientôt" }
    ] },
    { en: "Games", fr: "Jeux", apps: [
      { id: "2365", en: "Soon", fr: "Bientôt" },
      { id: "3918", en: "Soon", fr: "Bientôt" },
      { id: "1284", en: "Soon", fr: "Bientôt" },
      { id: "8051", en: "Soon", fr: "Bientôt" },
      { id: "9637", en: "Soon", fr: "Bientôt" }
    ] },
    { en: "Design", fr: "Design", apps: [
      { id: "4817", en: "Soon", fr: "Bientôt" },
      { id: "5170", en: "Soon", fr: "Bientôt" },
      { id: "7402", en: "Soon", fr: "Bientôt" }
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
  function appUrl(app) { return root + "app/" + app.id + "/"; }
  function appImg(app, kind) { return appUrl(app) + (app[kind] || kind + ".svg"); }

  // Home page: one section per menu, in #catalog. One app: a single tile
  // (see .tiles in site.css). Two or more: a gallery like apple.com's TV
  // gallery.
  function catalog(el) {
    el.innerHTML = MENUS.map(function (m) {
      var n = m.apps.length;
      function tile(app) {
        return '<li' + (n > 1 ? ' class="tv-item"' : '') + '>' +
          '<a href="' + appUrl(app) + '">' +
            '<img src="' + appImg(app, "capsule") + '" alt="" loading="lazy">' +
            '<span class="sr-only">' + t(app.en, app.fr) + '</span>' +
          '</a></li>';
      }
      return '<section class="category">' +
        '<h2>' + t(m.en, m.fr) + '</h2>' +
        (n === 1
          ? '<ul class="tiles">' + m.apps.map(tile).join("") + '</ul>'
          : '<div class="tv"><ul class="tv-track">' + m.apps.map(tile).join("") + '</ul></div>') +
      '</section>';
    }).join("");
  }

  // TV gallery: the current slide in the middle, the others on either side
  // in a loop (each slide is moved by its offset from the current one, see
  // .tv-item in site.css). It moves only when asked: dots, swipe, or a
  // click on a slide at the side. Used for every <div class="tv"> holding
  // a <ul class="tv-track"> of <li class="tv-item">; the dots are added
  // here. Slides may be links (home) or plain pictures (app pages).
  function gallery(tv) {
    var track = tv.querySelector(".tv-track");
    var real = track.children.length;
    // With fewer than 5 slides, the ones on either side could not all be
    // in place: hidden copies make up the loop, so the slide leaving one
    // side never has to reappear at once on the other.
    var copies = real ? Math.ceil(5 / real) - 1 : 0;
    for (var c = 0; c < copies; c++) {
      for (var k = 0; k < real; k++) {
        var copy = track.children[k].cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        track.appendChild(copy);
      }
    }
    var items = track.querySelectorAll(".tv-item");
    var n = items.length, cur = 0, offsets = [];

    // Dragging swipes instead of dragging the picture or link.
    tv.querySelectorAll("a, img").forEach(function (el) { el.draggable = false; });

    var dotList = document.createElement("ul");
    dotList.className = "tv-dots";
    for (var i = 0; i < real; i++) {
      dotList.innerHTML += '<li><button type="button" aria-label="' + (i + 1) + ' / ' + real + '"></button></li>';
    }
    tv.appendChild(dotList);
    var dots = dotList.querySelectorAll("button");

    function offset(i) {
      var o = ((i - cur) % n + n) % n;
      return o > n / 2 ? o - n : o;
    }
    function place(dir, steps) {
      items.forEach(function (item, i) {
        var o = offset(i), was = offsets[i];
        // A slide that wraps round to the other end comes in from off
        // screen on that side, instead of crossing the whole gallery.
        if (was !== undefined && (o - was) * dir > 0) {
          item.style.transition = "none";
          item.style.setProperty("--o", o + dir * steps);
          item.offsetWidth;
          item.style.transition = "";
        }
        item.style.setProperty("--o", o);
        offsets[i] = o;
        var current = o === 0;
        item.classList.toggle("current", current);
        var a = item.querySelector("a");
        if (a) a.tabIndex = current ? 0 : -1;
      });
      dots.forEach(function (d, i) {
        var on = i === cur % real;
        d.parentNode.classList.toggle("current", on);
        d.setAttribute("aria-current", on ? "true" : "false");
      });
    }
    function go(target) {
      var d = ((target - cur) % n + n) % n;
      if (d > n / 2) d -= n;
      if (!d) return;
      cur = (target % n + n) % n;
      place(d > 0 ? 1 : -1, Math.abs(d));
    }
    // A dot goes to the nearest copy of its slide.
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        var d = ((i - cur) % real + real) % real;
        go(cur + (d > real / 2 ? d - real : d));
      });
    });
    // A click left or right of the current slide (on a neighbour, the gap
    // or the margin) goes to the previous or next one.
    tv.querySelector(".tv-track").addEventListener("click", function (e) {
      var r = items[cur].getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right) {
        e.preventDefault();
        go(cur + (e.clientX < r.left ? -1 : 1));
      }
    });
    // Swipe, like a native paging scroll view: the slides stick to the
    // finger (or mouse) while it is down. When it lets go they carry on
    // at the finger's speed and slow down into place, on the next or
    // previous slide after a flick that way, or else on whichever is
    // more than half in view. Touching them while they glide stops them
    // under the finger. A vertical move scrolls the page instead
    // (touch-action: pan-y), which cancels the swipe.
    var drag = null, swiped = false, glideTimer = null;
    function setDx(dx) { tv.style.setProperty("--dx", dx + "px"); }
    // From one slide's place to the next: a slide and a gap.
    function step() {
      var gap = parseFloat(getComputedStyle(tv).getPropertyValue("--tv-gap")) || 0;
      return items[cur].offsetWidth + gap;
    }
    // How far the current slide still is from its place, mid-glide.
    function residual() {
      var m = getComputedStyle(items[cur]).transform;
      if (!m || m === "none") return 0;
      return window.DOMMatrix ? new DOMMatrix(m).m41 : parseFloat(m.split(",")[4]) || 0;
    }
    function grab(e, r) {
      drag.on = true;
      drag.step = step();
      drag.x0 = e.clientX - r;
      clearTimeout(glideTimer);
      tv.classList.add("tv-drag");
      setDx(r);
      try { tv.setPointerCapture(e.pointerId); } catch (err) {}
    }
    // Finger speed in px/ms over its last 100ms.
    function sample(e) {
      var s = drag.samples;
      s.push({ x: e.clientX, t: e.timeStamp });
      while (s.length > 2 && e.timeStamp - s[0].t > 100) s.shift();
    }
    function speed(now) {
      var s = drag.samples, a = s[0], b = s[s.length - 1];
      if (s.length < 2 || now - b.t > 100 || b.t <= a.t) return 0;
      return (b.x - a.x) / (b.t - a.t);
    }
    tv.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x0: e.clientX, on: false, step: 0, samples: [] };
      swiped = false;
      sample(e);
      var r = residual();
      if (Math.abs(r) > 1) grab(e, r);
    });
    tv.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on) {
        // Only past a few pixels, so that a plain tap still clicks the
        // link under it.
        if (Math.abs(e.clientX - drag.x0) < 8) return;
        grab(e, 0);
      }
      sample(e);
      // At most one slide either way.
      setDx(Math.max(-drag.step, Math.min(drag.step, e.clientX - drag.x0)));
    });
    function end(e, cancelled) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag;
      if (!d.on) { drag = null; return; }
      swiped = true;
      sample(e);
      var v = cancelled ? 0 : speed(e.timeStamp);
      drag = null;
      var dx = Math.max(-d.step, Math.min(d.step, e.clientX - d.x0));
      // Where the slides are, in slides past the current one, and which
      // one they settle on.
      var p = -dx / d.step, k;
      if (v < -0.3) k = Math.floor(p) + 1;
      else if (v > 0.3) k = Math.ceil(p) - 1;
      else k = Math.round(p);
      k = Math.max(-1, Math.min(1, k));
      // Still without gliding, make that one current and measure the
      // drag from its place instead: nothing moves.
      var to = dx + k * d.step;
      if (k) go(cur + k);
      setDx(to);
      tv.offsetWidth;
      // Then glide back to 0 from there, starting at the finger's speed
      // and slowing down to rest: an ease-out curve whose starting slope
      // matches it (slope y1 / x1 = speed × duration / distance).
      var dist = Math.abs(to), toward = to > 0 ? -v : v;
      var ms = 350, ease = "cubic-bezier(0.25, 0.8, 0.25, 1)";
      if (dist > 1 && toward > 0.05) {
        ms = Math.max(180, Math.min(450, 2.5 * dist / toward));
        ease = "cubic-bezier(0.3, " + Math.min(1, 0.3 * toward * ms / dist).toFixed(3) + ", 0.4, 1)";
      }
      tv.style.setProperty("--tv-dur", ms + "ms");
      tv.style.setProperty("--tv-ease", ease);
      tv.classList.remove("tv-drag");
      setDx(0);
      // Dots and clicks glide at their own pace again afterwards.
      clearTimeout(glideTimer);
      glideTimer = setTimeout(function () {
        tv.style.removeProperty("--tv-dur");
        tv.style.removeProperty("--tv-ease");
      }, ms + 50);
    }
    tv.addEventListener("pointerup", function (e) { end(e, false); });
    tv.addEventListener("pointercancel", function (e) { end(e, true); });
    tv.addEventListener("click", function (e) {
      if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; }
    }, true);
    // Slides glide only when the gallery is moved. When it changes size
    // (window resized, scrollbar appearing as the page loads), they jump
    // to their new places instead.
    var stillTimer = null;
    function still() {
      tv.classList.add("tv-still");
      clearTimeout(stillTimer);
      stillTimer = setTimeout(function () { tv.classList.remove("tv-still"); }, 200);
    }
    if (window.ResizeObserver) new ResizeObserver(still).observe(tv);
    else window.addEventListener("resize", still);

    // First placement, without gliding: slides written in the page (app
    // screenshots) may already have been laid out on top of each other,
    // before their offsets were set.
    tv.classList.add("tv-still");
    place(1, 1);
    tv.offsetWidth;
    tv.classList.remove("tv-still");
  }

  // ---------------------------------------------------------------------
  // Backdrop: a coloured area behind the top of the page, made of soft,
  // slowly drifting clouds of colour, ending on a wavy edge (see .backdrop
  // in site.css). Same recipe on every page: the section gives the colours,
  // the page path seeds the layout, so no two pages look exactly alike.
  var TAU = Math.PI * 2;
  var WAVE = 96; // height of the wavy edge, in px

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

    // Wavy bottom edge, in the band's last WAVE pixels: the colour fills
    // down to the first wave, and a faint echo of it reaches down to a
    // second one. Drawn in pixels, so it keeps its shape at any height.
    function wave(base, amp) {
      return { base: base, amp: amp, k1: 0.004 + r() * 0.003, k2: 0.009 + r() * 0.006, p1: r() * TAU, p2: r() * TAU };
    }
    function path(w, h) {
      var pts = [];
      for (var x = -100; x <= 1300; x += 100) {
        pts.push([x, h + w.base + w.amp * Math.sin(x * w.k1 + w.p1) + w.amp * 0.4 * Math.sin(x * w.k2 + w.p2)]);
      }
      return curve(pts) + "V0H-100Z";
    }
    var echo = wave(-24, 12), edge = wave(-60, 22);

    // Sets the band's height, in pixels, and redraws its edge.
    return function (h) {
      var mask = "url(\"data:image/svg+xml," + encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 " + h + "' preserveAspectRatio='none'>" +
        "<path fill='#fff' fill-opacity='.4' d='" + path(echo, h) + "'/>" +
        "<path fill='#fff' d='" + path(edge, h) + "'/></svg>") + "\")";
      el.style.height = h + "px";
      el.style.webkitMaskImage = mask;
      el.style.maskImage = mask;
    };
  }
  // ---------------------------------------------------------------------

  function build() {
    var bg = document.createElement("div");
    bg.className = "backdrop";
    bg.setAttribute("aria-hidden", "true");
    var sizeBackdrop = backdrop(bg);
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
              '<div class="submenu"><div class="submenu-clip"><ul class="submenu-list">' +
                m.apps.map(function (app, i) {
                  return '<li><a href="' + appUrl(app) + '">' +
                    '<img class="app-icon" src="' + appImg(app, "icon") + '" alt="">' +
                    t(app.en, app.fr) + '</a></li>';
                }).join("") +
              '</ul></div></div>' +
            '</li>';
          }).join("") +
        '</ul></nav>' +
      '</div>';
    document.body.insertBefore(header, document.body.firstChild);

    // Veil over the page while a menu is open (see .curtain in site.css).
    var curtain = document.createElement("div");
    curtain.className = "curtain";
    header.parentNode.insertBefore(curtain, header.nextSibling);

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

    var cat = document.getElementById("catalog");
    if (cat) catalog(cat);
    document.querySelectorAll("main .tv").forEach(gallery);

    // The band ends just below the page's opening block (the part of
    // <main> holding its <h1>), its wavy edge in the space after it. It
    // follows that block when the window is resized or pictures load.
    var main = document.querySelector("main");
    var h1 = main && main.querySelector("h1");
    if (h1) {
      var opening = h1;
      while (opening.parentNode !== main) opening = opening.parentNode;
      var fit = function () {
        sizeBackdrop(Math.round(opening.getBoundingClientRect().bottom + window.scrollY + WAVE));
      };
      fit();
      if (window.ResizeObserver) {
        var watch = new ResizeObserver(fit);
        watch.observe(header);
        watch.observe(main);
      } else {
        window.addEventListener("resize", fit);
        window.addEventListener("load", fit);
      }
    } else {
      sizeBackdrop(512);
    }

    // Opened from disk (file://), folder links need an explicit index.html.
    if (location.protocol === "file:") {
      document.querySelectorAll("a[href]").forEach(function (a) {
        if (a.href.indexOf("file:") === 0 && /\/$/.test(a.href)) a.href += "index.html";
      });
    }

    // Menus: one open at a time, marked .open (see .submenu in site.css).
    // Pointing at a title or tapping it opens its menu; leaving it closes
    // it 120ms later, so the pointer can cross the gap down to the panel.
    // Going from one menu to another swaps them at once, without the
    // closing and opening animations crossing each other.
    var openMenu = null, closeTimer = null;
    function openIt(menu) {
      clearTimeout(closeTimer);
      if (openMenu === menu) return;
      header.classList.toggle("menu-switch", !!openMenu);
      if (openMenu) setOpen(openMenu, false);
      setOpen(menu, true);
    }
    function closeIt() {
      clearTimeout(closeTimer);
      if (!openMenu) return;
      header.classList.remove("menu-switch");
      setOpen(openMenu, false);
    }
    function setOpen(menu, on) {
      menu.classList.toggle("open", on);
      menu.querySelector(".menu-label").setAttribute("aria-expanded", on ? "true" : "false");
      document.body.classList.toggle("menu-open", on);
      openMenu = on ? menu : null;
    }
    header.querySelectorAll(".menu").forEach(function (menu) {
      menu.querySelector(".menu-label").setAttribute("aria-expanded", "false");
      menu.addEventListener("mouseenter", function () { openIt(menu); });
      menu.addEventListener("mouseleave", function () {
        clearTimeout(closeTimer);
        closeTimer = setTimeout(closeIt, 120);
      });
      menu.querySelector(".menu-label").addEventListener("click", function () { openIt(menu); });
      menu.addEventListener("focusin", function () { openIt(menu); });
      menu.addEventListener("focusout", function (e) {
        if (!menu.contains(e.relatedTarget) && openMenu === menu) closeIt();
      });
    });
    document.addEventListener("click", function (e) {
      if (openMenu && !openMenu.contains(e.target)) closeIt();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && openMenu) {
        // Back to its title (which reopens it through focus), then close.
        openMenu.querySelector(".menu-label").focus();
        closeIt();
      }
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
