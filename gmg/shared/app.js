/* GMG demo: language switch, demo form, social placeholders. Load after content.js, before the page's own script. */
(function () {
  var LANGS = ["uk", "en", "de"];
  function stored() { try { return localStorage.getItem("gmg-lang"); } catch (e) { return null; } }
  var asked = new URLSearchParams(location.search).get("lang");
  var lang = LANGS.indexOf(asked) >= 0 ? asked : (LANGS.indexOf(stored()) >= 0 ? stored() : "uk");
  window.gmgT = function (k) { return window.GMG[lang][k] || window.GMG.uk[k] || ""; };
  window.gmgLang = function () { return lang; };
  function apply() {
    document.documentElement.lang = lang;
    document.title = gmgT("meta_title");
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = gmgT(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) { el.placeholder = gmgT(el.dataset.i18nPh); });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", gmgT(el.dataset.i18nAria)); });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    document.querySelectorAll("[data-soon]").forEach(function (a) { a.title = gmgT("social_soon"); });
    document.dispatchEvent(new CustomEvent("gmg:lang", { detail: lang }));
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-lang]");
    if (b) { lang = b.dataset.lang; try { localStorage.setItem("gmg-lang", lang); } catch (x) {} apply(); return; }
    if (e.target.closest("[data-soon]")) e.preventDefault();
  });
  document.addEventListener("submit", function (e) {
    if (!e.target.matches("[data-demo-form]")) return;
    e.preventDefault();
    var out = e.target.querySelector("[data-form-note]");
    if (out) { out.dataset.i18n = "form_demo"; out.textContent = gmgT("form_demo"); }
  });
  apply();
})();
