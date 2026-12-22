// Shared header, footer and language for every page.
// Load it in <head>, after <title>: <script src="(path to root)/site.js"></script>
// It sets the language before the page is drawn, then adds header and footer
// as soon as the page has been read.
(function () {
  // Site root, worked out from this script's own URL, so pages work at any depth.
  var root = document.currentScript.src.replace(/site\.js([?#].*)?$/, "");

  // Language: the visitor's earlier choice, else the first of the browser's
  // languages we support, else English.
  var supported = ["en", "fr"];
  var lang = null;
  try { lang = localStorage.getItem("lang"); } catch (e) {}
  if (supported.indexOf(lang) === -1) {
    lang = "en";
    var langs = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < langs.length; i++) {
      var code = (langs[i] || "").slice(0, 2).toLowerCase();
      if (supported.indexOf(code) !== -1) { lang = code; break; }
    }
  }

  var titleEl = document.querySelector("title");
  var titles = { en: document.title, fr: titleEl.getAttribute("data-fr") || document.title };

  function setLang(l) {
    lang = l;
    document.documentElement.lang = l;
    document.title = titles[l];
    var button = document.querySelector(".lang-switch");
    if (button) button.setAttribute("aria-label", l === "fr" ? "Français – switch to English" : "English – passer en français");
  }
  setLang(lang);

  function t(en, fr) {
    return '<span lang="en">' + en + '</span><span lang="fr">' + fr + '</span>';
  }

  function build() {
    var header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML =
      '<div class="header-main">' +
        '<a class="brand" href="' + root + '">' +
          '<img class="logo" src="' + root + 'favicon.svg" alt="">' +
          '<span>From the Domain</span>' +
        '</a>' +
        '<nav class="site-nav"><ul>' +
          '<li class="menu">' +
            '<a href="' + root + 'logiciels/">' + t("Softwares", "Logiciels") + '</a>' +
            '<ul class="submenu">' +
              '<li><a href="' + root + 'logiciels/bloc/">' + t("Soon", "Bientôt") + '</a></li>' +
            '</ul>' +
          '</li>' +
          '<li class="menu">' +
            '<a href="' + root + 'jeux/">' + t("Games", "Jeux") + '</a>' +
            '<ul class="submenu">' +
              '<li><a href="' + root + 'jeux/gnome-garden/">' + t("Soon", "Bientôt") + '</a></li>' +
            '</ul>' +
          '</li>' +
          '<li><a href="' + root + 'design/">Design</a></li>' +
        '</ul></nav>' +
      '</div>' +
      '<button type="button" class="lang-switch">' +
        '<span lang="en">🇺🇸</span>' +
        '<span lang="fr">🇫🇷</span>' +
      '</button>';
    document.body.insertBefore(header, document.body.firstChild);

    header.querySelector(".lang-switch").addEventListener("click", function () {
      var next = lang === "fr" ? "en" : "fr";
      try { localStorage.setItem("lang", next); } catch (e) {}
      setLang(next);
    });
    setLang(lang);

    var footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML =
      '<a href="' + root + 'mentions-legales/">' + t("Legal notice", "Mentions légales") + '</a>' +
      '<span>&copy; ' + new Date().getFullYear() + ' From the Domain</span>';
    document.body.appendChild(footer);

    // Opened from disk (file://), folder links need an explicit index.html.
    if (location.protocol === "file:") {
      document.querySelectorAll("a[href]").forEach(function (a) {
        if (a.href.indexOf("file:") === 0 && /\/$/.test(a.href)) a.href += "index.html";
      });
    }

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
