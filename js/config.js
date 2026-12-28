/* EDENTEK — общие данные сайта */
(function () {
  "use strict";

  var config = {
    email: "afn4v@mail.ru",
    phone: "+7 (991) 110-92-75",
    stats: {
      projects: 5,
      spheres: "8+",
      warrantyYears: 1
    }
  };

  window.EDENTEK_CONFIG = config;

  var digits = config.phone.replace(/\D/g, "");
  var phoneSchema = digits.length === 11
    ? "+" + digits.charAt(0) + "-" + digits.slice(1, 4) + "-" + digits.slice(4, 7) + "-" + digits.slice(7, 9) + "-" + digits.slice(9)
    : config.phone;

  function getValue(path) {
    var parts = String(path || "").split(".");
    var value = config;
    for (var i = 0; i < parts.length; i++) {
      if (value === null || value === undefined) return undefined;
      value = value[parts[i]];
    }
    return value;
  }

  function getHref(kind) {
    if (kind === "email") return "mailto:" + config.email;
    if (kind === "phone") return "tel:+" + digits;
    return "#";
  }

  function applyConfig(root) {
    if (!root) return;
    root.querySelectorAll("[data-config]").forEach(function (el) {
      var value = getValue(el.getAttribute("data-config"));
      if (value !== undefined && value !== null) el.textContent = String(value);
    });
    root.querySelectorAll("[data-config-href]").forEach(function (el) {
      el.setAttribute("href", getHref(el.getAttribute("data-config-href")));
    });
    root.querySelectorAll('script[type="application/ld+json"]').forEach(function (script) {
      var text = script.textContent;
      if (text.indexOf("__") === -1) return;
      script.textContent = text
        .replace(/__EMAIL__/g, config.email)
        .replace(/__PHONE_SCHEMA__/g, phoneSchema)
        .replace(/__PROJECTS__/g, String(config.stats.projects))
        .replace(/__SPHERES__/g, String(config.stats.spheres))
        .replace(/__WARRANTY_PERIOD__/g, config.stats.warrantyYears + " год");
    });
  }

  function init() {
    applyConfig(document);
  }

  if (document.readyState === "loading" && !document.body) {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.EDENTEK_APPLY_CONFIG = applyConfig;
})();
