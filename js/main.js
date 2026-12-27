/* ===== EDENTEK — main.js ===== */
(function () {
  "use strict";

  /* --- disable context menu (right click) --- */
  document.addEventListener("contextmenu", function (e) { e.preventDefault(); });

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
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* --- mobile menu --- */
  var navToggle = document.getElementById("navToggle");
  var mobileMenu = document.getElementById("mobileMenu");
  function setMenu(open) {
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    mobileMenu.hidden = !open;
  }
  navToggle.addEventListener("click", function () {
    setMenu(navToggle.getAttribute("aria-expanded") !== "true");
  });
  mobileMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !mobileMenu.hidden) setMenu(false);
  });

  /* --- counters --- */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var counters = document.querySelectorAll(".stat-num");
  var runCounter = function (el) {
    var target = parseInt(el.getAttribute("data-target"), 10);
    if (isNaN(target)) return;
    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }
    var dur = 1400, t0 = null, settled = false;
    var finish = function () {
      if (settled) return;
      settled = true;
      el.textContent = String(target);
    };
    el.textContent = "0";
    function step(ts) {
      if (settled) return;
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      el.textContent = String(Math.round(target * p));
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
            counters.forEach(function (el) { el.textContent = "0"; });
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
            el.textContent = el.getAttribute("data-target") || el.textContent;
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
    if (!reduceMotion && typeof hpLine.getTotalLength === "function") {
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
      if (!hpIntroReady) { hpArea.style.opacity = ""; return; }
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
        if (reduceMotion) {
          hpCur = target.slice();
          renderHp(hpCur);
          return;
        }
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
        if (!el || reduceMotion) return;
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
      setInterval(tickHp, 3200);
      setInterval(function () {
        if (!hpUpdated) return;
        var s = Math.floor((Date.now() - lastUpdate) / 1000);
        hpUpdated.textContent = s < 1 ? "Обновлено только что" : "Обновлено " + s + " сек назад";
      }, 1000);
    }
  }

  /* --- reviews carousel --- */
  var rvViewport = document.getElementById("reviewsViewport");
  var rvPrev = document.getElementById("reviewsPrev");
  var rvNext = document.getElementById("reviewsNext");
  var rvTrack = document.getElementById("reviewsTrack");
  if (rvViewport && rvPrev && rvNext && rvTrack) {
    var rvSync = function () {
      var max = Math.max(0, rvViewport.scrollWidth - rvViewport.clientWidth);
      var noScroll = max <= 2;
      rvPrev.disabled = noScroll || rvViewport.scrollLeft <= 2;
      rvNext.disabled = noScroll || rvViewport.scrollLeft >= max - 2;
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
    /* страховка: в фоновой вкладке resize/ResizeObserver могут не сработать */
    setInterval(rvSync, 1200);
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

  /* --- request buttons: prefill the form --- */
  var fieldModel = document.getElementById("fieldModel");
  var fieldMessage = document.getElementById("fieldMessage");
  var form = document.getElementById("contactForm");
  document.querySelectorAll("[data-request]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var name = btn.getAttribute("data-request");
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
      form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      setTimeout(function () {
        var nameInput = document.getElementById("fieldName");
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, 600);
    });
  });

  /* --- contact form --- */
  var nameInput = document.getElementById("fieldName");
  var phoneInput = document.getElementById("fieldPhone");
  var formSuccess = document.getElementById("formSuccess");

  function setError(input, errEl, msg) {
    if (errEl) errEl.textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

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
    return ok;
  }

  [nameInput, phoneInput].forEach(function (input) {
    input.addEventListener("input", function () {
      setError(input, document.getElementById(input.id === "fieldName" ? "errName" : "errPhone"), "");
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) {
      if (formSuccess) formSuccess.hidden = true;
      return;
    }
    var payload = {
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      model: fieldModel ? fieldModel.value : "",
      message: fieldMessage ? fieldMessage.value.trim() : "",
      at: new Date().toISOString()
    };
    try {
      var prev = JSON.parse(localStorage.getItem("edentek.leads") || "[]");
      prev.push(payload);
      localStorage.setItem("edentek.leads", JSON.stringify(prev));
    } catch (err) { /* localStorage недоступен — игнорируем */ }
    if (formSuccess) formSuccess.hidden = false;
    var submitBtn = form.querySelector("button[type=submit]");
    if (submitBtn) {
      submitBtn.textContent = "Заявка отправлена";
      setTimeout(function () { if (submitBtn) submitBtn.textContent = "Отправить заявку"; }, 5000);
    }
  });

})();
