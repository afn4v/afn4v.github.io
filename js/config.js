/* EDENTEK — общие данные сайта */
(function () {
  "use strict";

  var config = {
    email: "afn4v@mail.ru",
    phone: "+7 (991) 110-92-75",
    site: {
      url: "https://afn4v.github.io"
    },
    contacts: {
      telegram: "https://t.me/afn4v",
      whatsapp: "https://wa.me/79911109275",
      max: "https://max.ru/u/f9LHodD0cOJUKVZlmicA7D6JmQvaKG5pF3UxJzJ7D3vv8TehNF7C0Qa7_Ho"
    },
    integrations: {
      yandexMetrikaId: "XXXXXXXX",
      yandexWebmasterKey: "your-verification-code",
      goals: {
        cta: "cta_click",
        form: "form_submit",
        callback: "callback_submit",
        telegram: "telegram_click",
        whatsapp: "whatsapp_click",
        max: "max_click",
        email: "email_click",
        phone: "phone_click"
      }
    },
    forms: {
      demoMode: true,
      endpoint: "/api/contact",
      callbackEndpoint: "/api/callback",
      notifyManager: true
    },
    stats: {
      projects: 5,
      spheres: "8+",
      warrantyYears: 1
    },
    projects: [
      { id: "greenhouse", title: "Система климат-контроля теплицы", price: 85000, currency: "RUB", term: "15–25 дней", platform: "ESP32" },
      { id: "water-intake", title: "Водозаборные сооружения: скважины и насосные установки", price: 240000, currency: "RUB", term: "20–30 дней", platform: "ESP32" },
      { id: "monitoring", title: "Система мониторинга и дашборда", price: 120000, currency: "RUB", term: "10–15 дней", platform: "Raspberry Pi" },
      { id: "irrigation", title: "Автополив огорода и сада", price: 32000, currency: "RUB", term: "10–15 дней", platform: "Arduino" },
      { id: "security", title: "Система контроля и охраны", price: 130000, currency: "RUB", term: "15–20 дней", platform: "Raspberry Pi" },
      { id: "thermostat", title: "Интеллектуальный термостат", price: 55000, currency: "RUB", term: "10–15 дней", platform: "ESP32" }
    ]
  };

  window.EDENTEK_CONFIG = config;

  var digits = config.phone.replace(/\D/g, "");
  var siteUrl = String(config.site && config.site.url ? config.site.url : "").replace(/\/$/, "");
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
    if (kind === "telegram") return (config.contacts && config.contacts.telegram) || "#";
    if (kind === "whatsapp") return (config.contacts && config.contacts.whatsapp) || "#";
    if (kind === "max") return (config.contacts && config.contacts.max) || "#";
    return "#";
  }

  function isValidMetrikaId(id) {
    return /^\d+$/.test(String(id || ""));
  }

  function initAnalytics() {
    var id = config.integrations && config.integrations.yandexMetrikaId;
    if (!isValidMetrikaId(id)) return;
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      for (var j = 0; j < e.scripts.length; j++) {
        if (e.scripts[j].src === r) return;
      }
      k = e.createElement(t);
      a = e.getElementsByTagName(t)[0];
      k.async = 1;
      k.src = r;
      a.parentNode.insertBefore(k, a);
    })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
    window.ym(id, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
  }

  function trackGoal(key) {
    var id = config.integrations && config.integrations.yandexMetrikaId;
    if (!isValidMetrikaId(id) || typeof window.ym !== "function") return;
    var goals = (config.integrations && config.integrations.goals) || {};
    window.ym(id, "reachGoal", goals[key] || key);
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
    root.querySelectorAll("[data-config-content]").forEach(function (el) {
      var value = getValue(el.getAttribute("data-config-content"));
      if (value !== undefined && value !== null) el.setAttribute("content", String(value));
    });
    root.querySelectorAll("[data-site-url]").forEach(function (el) {
      var attr = el.getAttribute("data-site-url");
      var path = el.getAttribute("data-site-path") || "";
      if (attr && siteUrl) el.setAttribute(attr, siteUrl + path);
    });
    root.querySelectorAll('script[type="application/ld+json"]').forEach(function (script) {
      var text = script.textContent;
      if (text.indexOf("__") === -1) return;
      script.textContent = text
        .replace(/__EMAIL__/g, config.email)
        .replace(/__PHONE_SCHEMA__/g, phoneSchema)
        .replace(/__WARRANTY_PERIOD__/g, config.stats.warrantyYears + " год");
    });
  }

  function bindGoalTracking() {
    if (window.__edentekGoalsBound) return;
    window.__edentekGoalsBound = true;
    document.addEventListener("click", function (event) {
      var target = event.target && event.target.closest ? event.target.closest("[data-goal]") : null;
      if (target) trackGoal(target.getAttribute("data-goal"));
    });
  }

  function applyFormsConfig() {
    var contactForm = document.getElementById("contactForm");
    if (contactForm) {
      contactForm.setAttribute("action", config.forms.endpoint || "");
      contactForm.setAttribute("data-endpoint", config.forms.endpoint || "");
    }
    var callbackForm = document.getElementById("callbackForm");
    if (callbackForm) {
      callbackForm.setAttribute("action", config.forms.callbackEndpoint || "");
      callbackForm.setAttribute("data-endpoint", config.forms.callbackEndpoint || "");
    }
    document.querySelectorAll(".form-note").forEach(function (note) {
      if (!config.forms.demoMode) note.hidden = true;
    });
  }

  function renderProjectsSchema() {
    if (!config.projects || !config.projects.length) return;
    if (document.querySelector('script[data-edentek-projects-schema]')) return;
    var items = config.projects.map(function (project) {
      var item = {
        "@type": "Service",
        "name": project.title,
        "serviceType": project.title,
        "description": project.title +
          (project.term ? ". Срок выполнения: " + project.term : "") +
          (project.platform ? ". Платформа: " + project.platform : ""),
        "provider": { "@type": "Organization", "name": "EDENTEK", "url": siteUrl || undefined },
        "areaServed": "RU",
        "offers": {
          "@type": "Offer",
          "price": String(project.price),
          "priceCurrency": project.currency || "RUB",
          "availability": "https://schema.org/InStock",
          "url": siteUrl ? siteUrl + "/#projects" : undefined
        }
      };
      if (project.id && siteUrl) item["@id"] = siteUrl + "/#service-" + project.id;
      return item;
    });
    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-edentek-projects-schema", "");
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": items });
    document.head.appendChild(script);
  }

  function init() {
    applyConfig(document);
    applyFormsConfig();
    bindGoalTracking();
    renderProjectsSchema();
    initAnalytics();
  }

  if (document.readyState === "loading" && !document.body) {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.EDENTEK_TRACK_GOAL = trackGoal;
})();
