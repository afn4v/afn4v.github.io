/* ===== EDENTEK — main.js ===== */
(function () {
  "use strict";

  /* --- sticky header --- */
  var header = document.getElementById("siteHeader");
  var toTop = document.getElementById("toTop");
  function onScroll() {
    if (window.scrollY > 12) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
    if (toTop) toTop.hidden = window.scrollY < 700;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* --- mobile menu --- */
  var navToggle = document.getElementById("navToggle");
  var mobileMenu = document.getElementById("mobileMenu");
  var menuBackdrop = document.getElementById("menuBackdrop");
  var lastFocused = null;
  function setMenu(open) {
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    mobileMenu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    if (menuBackdrop) menuBackdrop.hidden = !open;
    if (open) {
      lastFocused = document.activeElement;
      var firstLink = mobileMenu.querySelector("a, button");
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
      lastFocused = null;
    }
  }
  navToggle.addEventListener("click", function () {
    setMenu(navToggle.getAttribute("aria-expanded") !== "true");
  });
  mobileMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });
  if (menuBackdrop) menuBackdrop.addEventListener("click", function () { setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (mobileMenu.hidden) return;
    if (e.key === "Escape") { setMenu(false); return; }
    if (e.key === "Tab") {
      var items = [navToggle].concat(Array.prototype.slice.call(mobileMenu.querySelectorAll("a, button")));
      items = items.filter(function (el) { return el.offsetParent !== null; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 900 && !mobileMenu.hidden) setMenu(false);
  });

  /* --- scrollspy: активный раздел в навигации --- */
  var navLinks = document.querySelectorAll('.main-nav a[href^="#"], .mobile-menu a[href^="#"]');
  var spySections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      var on = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function updateSpy() {
    if (!spySections.length) return;
    var current = spySections[0].id;
    for (var i = 0; i < spySections.length; i++) {
      if (spySections[i].getBoundingClientRect().top <= 150) current = spySections[i].id;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = spySections[spySections.length - 1].id;
    }
    setActiveNav(current);
  }
  var mobileCtaTop = document.getElementById("mobileCta");
  var contactsTopSection = document.getElementById("contacts");
  var siteFooter = document.querySelector(".site-footer");
  function updateMobileCta() {
    if (!mobileCtaTop || !contactsTopSection) return;
    var rect = contactsTopSection.getBoundingClientRect();
    var footerRect = siteFooter ? siteFooter.getBoundingClientRect() : null;
    var inContacts = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
    var inFooter = footerRect ? footerRect.top < window.innerHeight : false;
    mobileCtaTop.hidden = inContacts || inFooter;
  }
  window.addEventListener("scroll", function () { updateSpy(); updateMobileCta(); }, { passive: true });
  window.addEventListener("resize", function () { updateSpy(); updateMobileCta(); });
  if (mobileCtaTop && "IntersectionObserver" in window) {
    var ctaObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) mobileCtaTop.hidden = true;
        else updateMobileCta();
      });
    }, { threshold: 0.01 });
    if (contactsTopSection) ctaObserver.observe(contactsTopSection);
    if (siteFooter) ctaObserver.observe(siteFooter);
  }
  updateSpy();
  updateMobileCta();

  /* --- counters --- */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var counters = document.querySelectorAll(".stat-num");
  var parseCounterValue = function (value) {
    if (value === null || value === undefined) return null;
    var match = String(value).trim().match(/^(-?\d+)(\D*)$/);
    if (!match) return null;
    return { target: parseInt(match[1], 10), suffix: match[2] || "" };
  };
  var getCounterData = function (el) {
    var raw = el.getAttribute("data-target");
    if (raw !== null && raw !== "") {
      var direct = parseCounterValue(raw);
      if (direct) return direct;
    }
    var path = (el.getAttribute("data-config") || "").split(".");
    var value = window.EDENTEK_CONFIG;
    for (var i = 0; i < path.length && value !== undefined; i++) {
      value = value ? value[path[i]] : undefined;
    }
    return parseCounterValue(value);
  };
  var runCounter = function (el) {
    var counter = getCounterData(el);
    if (!counter) return;
    var target = counter.target;
    var suffix = counter.suffix;
    if (reduceMotion) { el.textContent = String(target) + suffix; return; }
    var dur = 1400, t0 = null, settled = false;
    var finish = function () {
      if (settled) return;
      settled = true;
      el.textContent = String(target) + suffix;
    };
    el.textContent = "0" + suffix;
    function step(ts) {
      if (settled) return;
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      el.textContent = String(Math.round(target * p)) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else finish();
    }
    requestAnimationFrame(step);
    /* fallback: значение всегда показывается, если rAF заморожен */
    setTimeout(finish, dur + 250);
  };
  if (counters.length) {
    var statsRoot = document.querySelector(".hero-stats") || counters[0];
    if (!("IntersectionObserver" in window)) {
      counters.forEach(runCounter);
    } else {
      var countersStarted = false;
      var countersResponded = false;
      var startCounters = function () {
        if (countersStarted) return;
        countersStarted = true;
        counters.forEach(runCounter);
      };
      var statsObserver = new IntersectionObserver(function (entries, observer) {
        countersResponded = true;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            startCounters();
            observer.disconnect();
          } else {
            /* блок ещё вне экрана — держим стартовый ноль, чтобы не мигнуло итоговое число */
            counters.forEach(function (el) {
              var counter = getCounterData(el);
              el.textContent = counter ? "0" + counter.suffix : "";
            });
          }
        });
      }, { threshold: 0.4 });
      statsObserver.observe(statsRoot);
      /* страховка: если IntersectionObserver вообще не ответил, возвращаем итоговые значения */
      setTimeout(function () {
        if (!countersResponded && !countersStarted) {
          countersStarted = true;
          statsObserver.disconnect();
          counters.forEach(function (el) {
            var counter = getCounterData(el);
            el.textContent = counter ? String(counter.target) + counter.suffix : "";
          });
        }
      }, 2000);
    }
  }

  /* --- hero monitoring panel: live data --- */
  var hpLine = document.getElementById("hpLine");
  var hpArea = document.getElementById("hpArea");
  var hpPoint = document.getElementById("hpPoint");
  var hpPing = document.getElementById("hpPing");
  var hpTempLabel = document.getElementById("hpTempLabel");
  var hpUpdated = document.getElementById("hpUpdated");
  var kpiTemp = document.querySelector('[data-kpi="temp"]');
  var kpiHum = document.querySelector('[data-kpi="hum"]');
  var kpiPress = document.querySelector('[data-kpi="press"]');
  if (hpLine && hpArea) {
    /* линия рисуется по реальной длине пути: pathLength в мобильном Safari не поддерживается */
    var hpIntroReady = false;
    if (typeof hpLine.getTotalLength === "function") {
      var hpLen = 0;
      try { hpLen = hpLine.getTotalLength(); } catch (err) { hpLen = 0; }
      if (hpLen > 0) {
        var hpDash = Math.ceil(hpLen * 1.2);
        hpLine.style.strokeDasharray = hpDash + "px";
        hpLine.style.strokeDashoffset = hpDash + "px";
        hpArea.style.opacity = "0";
        hpIntroReady = true;
      }
    }
    var hpIntroStarted = false;
    var startHpIntro = function () {
      if (hpIntroStarted) return;
      hpIntroStarted = true;
      if (reduceMotion || !hpIntroReady) {
        hpLine.style.strokeDasharray = "";
        hpLine.style.strokeDashoffset = "0";
        hpArea.style.opacity = "1";
        return;
      }
      hpLine.classList.add("is-draw");
      hpArea.classList.add("is-draw");
      /* страховка: если анимация штриха не сработала, показываем линию и заливку целиком */
      setTimeout(function () {
        if (parseFloat(getComputedStyle(hpLine).strokeDashoffset) > 1) {
          hpLine.style.strokeDasharray = "";
          hpLine.style.strokeDashoffset = "0";
        }
        if (parseFloat(getComputedStyle(hpArea).opacity) < 0.99) {
          hpArea.style.opacity = "1";
        }
      }, 4200);
    };
    var heroPanel = document.querySelector(".hero-panel");
    var hpChart = document.querySelector(".hp-chart") || heroPanel;
    if (!hpIntroReady || !hpChart || !("IntersectionObserver" in window)) {
      startHpIntro();
    } else {
      var hpIntroObserved = false;
      var hpObserver = new IntersectionObserver(function (entries, observer) {
        hpIntroObserved = true;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            startHpIntro();
            observer.disconnect();
          }
        });
      }, { threshold: 0.4 });
      hpObserver.observe(hpChart);
      /* страховка: если IntersectionObserver не ответил, показываем статичный график */
      setTimeout(function () {
        if (!hpIntroObserved && !hpIntroStarted) {
          hpObserver.disconnect();
          hpIntroStarted = true;
          hpLine.style.strokeDasharray = "";
          hpLine.style.strokeDashoffset = "0";
          hpArea.style.opacity = "1";
        }
      }, 2000);
    }
    {
      var hpXs = [0, 30, 62, 94, 128, 160, 196, 232, 268, 320];
      var hpCur = [68, 58, 62, 46, 54, 36, 40, 24, 30, 14];
      var tempVal = 22.4, humVal = 58, pressVal = 1.42;
      var lastUpdate = Date.now();

      var toHpPath = function (arr) {
        return arr.map(function (y, i) { return (i ? "L" : "M") + hpXs[i] + " " + y.toFixed(1); }).join(" ");
      };
      var renderHp = function (arr) {
        var line = toHpPath(arr);
        hpLine.setAttribute("d", line);
        hpArea.setAttribute("d", line + " L320 92 L0 92 Z");
        if (hpPoint) hpPoint.setAttribute("cy", arr[7].toFixed(1));
        if (hpPing) hpPing.setAttribute("cy", arr[7].toFixed(1));
      };
      var animateHp = function (target) {
        var from = hpCur.slice();
        var dur = 700, t0 = null, settled = false;
        var finish = function () {
          if (settled) return;
          settled = true;
          hpCur = target.slice();
          renderHp(hpCur);
        };
        var frame = function (ts) {
          if (settled) return;
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / dur, 1);
          var e = 1 - Math.pow(1 - p, 3);
          hpCur = from.map(function (v, i) { return v + (target[i] - v) * e; });
          renderHp(hpCur);
          if (p < 1) requestAnimationFrame(frame);
          else { settled = true; hpCur = target.slice(); renderHp(hpCur); }
        };
        requestAnimationFrame(frame);
        /* fallback: если rAF заморожен (фоновая вкладка), данные всё равно обновятся */
        setTimeout(finish, dur + 250);
      };
      var bumpKpi = function (el) {
        if (!el) return;
        var card = el.closest(".hp-kpi");
        if (!card) return;
        card.classList.remove("is-bump");
        void card.offsetWidth;
        card.classList.add("is-bump");
        clearTimeout(card._bumpTimer);
        card._bumpTimer = setTimeout(function () { card.classList.remove("is-bump"); }, 700);
      };
      var feedStates = [
        { el: "hpState1", led: "hpLed1", states: [["активен", true], ["ожидание", false], ["цикл 45 с", true]] },
        { el: "hpState2", led: "hpLed2", states: [["норма", true], ["проветривание", true], ["норма", true]] },
        { el: "hpState3", led: "hpLed3", states: [["Wi-Fi", true], ["Wi-Fi", true], ["MQTT", true]] }
      ];
      var feedIdx = 0;
      var applyFeed = function () {
        feedIdx++;
        feedStates.forEach(function (item, n) {
          var st = item.states[(feedIdx + n) % item.states.length];
          var el = document.getElementById(item.el);
          var led = document.getElementById(item.led);
          if (el) el.textContent = st[0];
          if (led) led.classList.toggle("is-off", !st[1]);
        });
      };
      var tickHp = function () {
        if (document.hidden) return;
        animateHp(hpCur.map(function (v) {
          var next = v + (Math.random() * 16 - 8);
          return Math.max(16, Math.min(72, next));
        }));
        tempVal = Math.max(21.6, Math.min(23.2, tempVal + (Math.random() * 1.2 - 0.6)));
        humVal = Math.max(52, Math.min(64, Math.round(humVal + (Math.random() * 4 - 2))));
        pressVal = Math.max(1.34, Math.min(1.5, pressVal + (Math.random() * 0.06 - 0.03)));
        if (kpiTemp) { kpiTemp.textContent = tempVal.toFixed(1); bumpKpi(kpiTemp); }
        if (kpiHum) { kpiHum.textContent = String(humVal); bumpKpi(kpiHum); }
        if (kpiPress) { kpiPress.textContent = pressVal.toFixed(2); bumpKpi(kpiPress); }
        if (hpTempLabel) hpTempLabel.textContent = tempVal.toFixed(1) + " °C";
        applyFeed();
        lastUpdate = Date.now();
        if (hpUpdated) hpUpdated.textContent = "Обновлено только что";
      };
      if (!reduceMotion) {
        setInterval(tickHp, 3200);
        setInterval(function () {
          if (!hpUpdated || document.hidden) return;
          var s = Math.floor((Date.now() - lastUpdate) / 1000);
          hpUpdated.textContent = s < 1 ? "Обновлено только что" : "Обновлено " + s + " сек назад";
        }, 1000);
      }
    }
  }

  /* --- reviews carousel --- */
  var rvViewport = document.getElementById("reviewsViewport");
  var rvPrev = document.getElementById("reviewsPrev");
  var rvNext = document.getElementById("reviewsNext");
  var rvTrack = document.getElementById("reviewsTrack");
  var rvDots = document.getElementById("reviewsDots");
  var rvCards = rvTrack ? rvTrack.querySelectorAll(".review-card") : [];
  if (rvViewport && rvPrev && rvNext && rvTrack) {
    if (rvDots && rvCards.length) {
      rvCards.forEach(function (card, index) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "Отзыв " + (index + 1));
        dot.addEventListener("click", function () {
          var left = card.getBoundingClientRect().left - rvTrack.getBoundingClientRect().left + rvViewport.scrollLeft;
          rvViewport.scrollTo({ left: left, behavior: reduceMotion ? "auto" : "smooth" });
          if (!reduceMotion) {
            setTimeout(function () {
              if (Math.abs(rvViewport.scrollLeft - left) > 2) {
                rvViewport.scrollLeft = left;
                rvSync();
              }
            }, 700);
          }
        });
        rvDots.appendChild(dot);
      });
    }
    var rvSync = function () {
      var max = Math.max(0, rvViewport.scrollWidth - rvViewport.clientWidth);
      var noScroll = max <= 2;
      rvPrev.disabled = noScroll || rvViewport.scrollLeft <= 2;
      rvNext.disabled = noScroll || rvViewport.scrollLeft >= max - 2;
      if (rvDots) {
        rvDots.hidden = noScroll;
        var active = Math.round(rvViewport.scrollLeft / rvStep());
        rvDots.querySelectorAll("button").forEach(function (dot, index) {
          var on = index === active;
          dot.classList.toggle("is-active", on);
          dot.setAttribute("aria-pressed", String(on));
        });
      }
    };
    var rvStep = function () {
      var card = rvTrack.querySelector(".review-card");
      if (!card) return 300;
      var gap = parseFloat(getComputedStyle(rvTrack).columnGap) || 16;
      return card.getBoundingClientRect().width + gap;
    };
    var rvScroll = function (dir) {
      var start = rvViewport.scrollLeft;
      var delta = dir * rvStep();
      rvViewport.scrollBy({ left: delta, behavior: reduceMotion ? "auto" : "smooth" });
      /* fallback: если плавная прокрутка не сработала (фоновая вкладка, старый браузер) */
      setTimeout(function () {
        if (Math.abs(rvViewport.scrollLeft - start) < 2) {
          rvViewport.scrollLeft = start + delta;
          rvSync();
        }
      }, 600);
    };
    rvPrev.addEventListener("click", function () { rvScroll(-1); });
    rvNext.addEventListener("click", function () { rvScroll(1); });
    rvViewport.addEventListener("scroll", rvSync, { passive: true });
    window.addEventListener("resize", rvSync);
    if (window.ResizeObserver) new ResizeObserver(rvSync).observe(rvViewport);
    rvSync();
    setTimeout(rvSync, 400);
  }

  /* --- project filter --- */
  var chips = document.querySelectorAll(".filter-chip");
  var cards = document.querySelectorAll(".project-card");
  var emptyState = document.getElementById("emptyState");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("is-active");
      chip.setAttribute("aria-pressed", "true");
      var f = chip.getAttribute("data-filter");
      var visible = 0;
      cards.forEach(function (card) {
        var show = f === "all" || card.getAttribute("data-platform") === f;
        card.classList.toggle("is-hidden", !show);
        if (show) visible++;
      });
      if (emptyState) emptyState.hidden = visible !== 0;
    });
  });

  /* --- services group filter --- */
  var svcChips = document.querySelectorAll("[data-svc-filter]");
  var svcCards = document.querySelectorAll(".svc-card");
  var servicesEmpty = document.getElementById("servicesEmpty");
  svcChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      svcChips.forEach(function (c) {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("is-active");
      chip.setAttribute("aria-pressed", "true");
      var group = chip.getAttribute("data-svc-filter");
      var visible = 0;
      svcCards.forEach(function (card) {
        var groups = (card.getAttribute("data-groups") || "").split(/\s+/);
        var show = group === "all" || groups.indexOf(group) !== -1;
        card.classList.toggle("is-hidden", !show);
        if (show) visible++;
      });
      if (servicesEmpty) servicesEmpty.hidden = visible !== 0;
    });
  });

  /* --- contact form tabs --- */
  var formTabs = document.querySelectorAll(".form-tab");
  function showFormPanel(name) {
    if (!formTabs.length) return;
    formTabs.forEach(function (tab) {
      var active = tab.id === (name === "callback" ? "tabCallback" : "tabContact");
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });
    var contactPanel = document.getElementById("contactPanel");
    var callbackPanel = document.getElementById("callbackPanel");
    if (contactPanel) contactPanel.hidden = name === "callback";
    if (callbackPanel) callbackPanel.hidden = name !== "callback";
  }
  formTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      showFormPanel(tab.id === "tabCallback" ? "callback" : "contact");
    });
    tab.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      var nextId = tab.id === "tabContact" ? "tabCallback" : "tabContact";
      var next = document.getElementById(nextId);
      if (!next) return;
      showFormPanel(nextId === "tabCallback" ? "callback" : "contact");
      next.focus();
    });
  });

  /* --- request buttons: prefill the form --- */
  var fieldModel = document.getElementById("fieldModel");
  var fieldMessage = document.getElementById("fieldMessage");
  var form = document.getElementById("contactForm");
  document.querySelectorAll("[data-request]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var name = btn.getAttribute("data-request");
      showFormPanel("contact");
      if (fieldModel) {
        var found = false;
        Array.prototype.forEach.call(fieldModel.options, function (opt) {
          if (opt.value === name || opt.textContent === name) { fieldModel.value = opt.value || opt.textContent; found = true; }
        });
        if (!found) fieldModel.value = "";
      }
      if (fieldMessage && !fieldMessage.value.trim()) {
        fieldMessage.value = "Здравствуйте! Интересует «" + name + "». Пожалуйста, рассчитайте стоимость.";
      }
      document.getElementById("contacts").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      setTimeout(function () {
        var nameInput = document.getElementById("fieldName");
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, reduceMotion ? 50 : 600);
    });
  });

  /* --- contact form --- */
  var nameInput = document.getElementById("fieldName");
  var phoneInput = document.getElementById("fieldPhone");
  var consentInput = document.getElementById("fieldConsent");
  var FORM_ENDPOINT = form ? (form.getAttribute("data-endpoint") || "/api/contact") : "/api/contact";
  var FORM_RESET_KEY = "edentek.form.reset";

  function setError(input, errEl, msg) {
    if (errEl) errEl.textContent = msg || "";
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function resetFormFields() {
    if (form) form.reset();
    [nameInput, phoneInput, consentInput].forEach(function (input) {
      if (input) input.setAttribute("aria-invalid", "false");
    });
    ["errName", "errPhone", "errConsent"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = "";
    });
  }

  function consumeFormReset() {
    var shouldReset = false;
    try {
      if (sessionStorage.getItem(FORM_RESET_KEY) === "1") shouldReset = true;
    } catch (err) { /* sessionStorage недоступен */ }
    try {
      if (new URLSearchParams(window.location.search).get("reset") === "form") shouldReset = true;
    } catch (err) { /* URLSearchParams недоступен */ }
    if (!shouldReset) return;
    resetFormFields();
    try { sessionStorage.removeItem(FORM_RESET_KEY); } catch (err) { /* ignore */ }
    try {
      if (window.history && history.replaceState && window.location.search) {
        history.replaceState(null, "", window.location.pathname + window.location.hash);
      }
    } catch (err) { /* file:// может запрещать replaceState */ }
  }

  function goToStatus(status) {
    try { sessionStorage.setItem(FORM_RESET_KEY, "1"); } catch (err) { /* ignore */ }
    resetFormFields();
    window.location.href = "status.html?status=" + encodeURIComponent(status);
  }

  consumeFormReset();
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) consumeFormReset();
  });

  function validate() {
    var ok = true;
    var name = nameInput.value.trim();
    if (name.length < 2) {
      setError(nameInput, document.getElementById("errName"), "Введите имя (минимум 2 символа).");
      ok = false;
    } else {
      setError(nameInput, document.getElementById("errName"), "");
    }
    var phone = phoneInput.value.trim();
    var phoneOk = /^\+?[\d\s\-()]{6,}$/.test(phone) || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(phone);
    if (!phone) {
      setError(phoneInput, document.getElementById("errPhone"), "Укажите телефон или email.");
      ok = false;
    } else if (!phoneOk) {
      setError(phoneInput, document.getElementById("errPhone"), "Проверьте формат: телефон или email.");
      ok = false;
    } else {
      setError(phoneInput, document.getElementById("errPhone"), "");
    }
    if (consentInput && !consentInput.checked) {
      setError(consentInput, document.getElementById("errConsent"), "Нужно согласие на обработку персональных данных.");
      ok = false;
    } else if (consentInput) {
      setError(consentInput, document.getElementById("errConsent"), "");
    }
    return ok;
  }

  [nameInput, phoneInput].forEach(function (input) {
    input.addEventListener("input", function () {
      setError(input, document.getElementById(input.id === "fieldName" ? "errName" : "errPhone"), "");
    });
  });
  if (consentInput) {
    consentInput.addEventListener("change", function () {
      setError(consentInput, document.getElementById("errConsent"), "");
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;
    var cfg = window.EDENTEK_CONFIG || {};
    var payload = {
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      model: fieldModel ? fieldModel.value : "",
      message: fieldMessage ? fieldMessage.value.trim() : "",
      consent: true,
      notifyManager: !!(cfg.forms && cfg.forms.notifyManager),
      at: new Date().toISOString()
    };
    var submitBtn = form.querySelector("button[type=submit]");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Отправляем…";
    }
    if (!window.fetch) {
      goToStatus("error");
      return;
    }
    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res;
    }).then(function () {
      if (window.EDENTEK_TRACK_GOAL) window.EDENTEK_TRACK_GOAL("form");
      goToStatus("success");
    }).catch(function () {
      goToStatus("error");
    });
  });

  /* --- callback form --- */
  var callbackForm = document.getElementById("callbackForm");
  if (callbackForm) {
    var cbName = document.getElementById("cbName");
    var cbPhone = document.getElementById("cbPhone");
    var cbConsent = document.getElementById("cbConsent");
    var cbStatus = document.getElementById("callbackStatus");
    var CB_ENDPOINT = callbackForm.getAttribute("data-endpoint") || "/api/callback";
    [cbName, cbPhone].forEach(function (input) {
      if (!input) return;
      input.addEventListener("input", function () {
        setError(input, document.getElementById(input.id === "cbName" ? "errCbName" : "errCbPhone"), "");
      });
    });
    if (cbConsent) {
      cbConsent.addEventListener("change", function () {
        setError(cbConsent, document.getElementById("errCbConsent"), "");
      });
    }
    callbackForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      if (!cbName || cbName.value.trim().length < 2) {
        setError(cbName, document.getElementById("errCbName"), "Введите имя (минимум 2 символа).");
        ok = false;
      } else {
        setError(cbName, document.getElementById("errCbName"), "");
      }
      var cbPhoneValue = cbPhone ? cbPhone.value.trim() : "";
      if (!/^\+?[\d\s\-()]{6,}$/.test(cbPhoneValue)) {
        setError(cbPhone, document.getElementById("errCbPhone"), "Укажите телефон в формате +7 …");
        ok = false;
      } else {
        setError(cbPhone, document.getElementById("errCbPhone"), "");
      }
      if (cbConsent && !cbConsent.checked) {
        setError(cbConsent, document.getElementById("errCbConsent"), "Нужно согласие на обработку персональных данных.");
        ok = false;
      } else if (cbConsent) {
        setError(cbConsent, document.getElementById("errCbConsent"), "");
      }
      if (!ok) return;
      var cfg = window.EDENTEK_CONFIG || {};
      var submitBtn = callbackForm.querySelector("button[type=submit]");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Отправляем…";
      }
      if (cbStatus) {
        cbStatus.textContent = "Отправляем…";
        cbStatus.classList.remove("is-success", "is-error");
      }
      var finishCallback = function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Жду звонка";
        }
      };
      if (!window.fetch) {
        if (cbStatus) {
          cbStatus.textContent = "Не удалось отправить. Позвоните нам или напишите в Telegram.";
          cbStatus.classList.add("is-error");
        }
        finishCallback();
        return;
      }
      fetch(CB_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name: cbName ? cbName.value.trim() : "",
          phone: cbPhoneValue,
          consent: true,
          notifyManager: !!(cfg.forms && cfg.forms.notifyManager),
          at: new Date().toISOString()
        })
      }).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res;
      }).then(function () {
        if (cbStatus) {
          cbStatus.textContent = "Спасибо! Заявка принята — перезвоним в течение рабочего дня.";
          cbStatus.classList.add("is-success");
        }
        callbackForm.reset();
        if (window.EDENTEK_TRACK_GOAL) window.EDENTEK_TRACK_GOAL("callback");
        finishCallback();
      }).catch(function () {
        if (cbStatus) {
          cbStatus.textContent = "Не удалось отправить. Позвоните нам или напишите в Telegram.";
          cbStatus.classList.add("is-error");
        }
        finishCallback();
      });
    });
  }

  updateMobileCta();

})();
