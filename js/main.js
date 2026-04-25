(function () {
  "use strict";

  var prefersReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  var heroNumEl = document.getElementById("hero-years");
  if (heroNumEl) {
    if (prefersReduce) {
      heroNumEl.textContent = String(heroNumEl.getAttribute("data-target") || "15");
    }
  }

  // Полоса прогресса скролла
  var progressBar = document.getElementById("scroll-progress-bar");
  function updateScrollProgress() {
    if (!progressBar) return;
    var r = document.documentElement;
    var max = r.scrollHeight - r.clientHeight;
    var t = max > 0 ? r.scrollTop / max : 0;
    t = Math.min(1, Math.max(0, t));
    progressBar.style.transform = "scaleX(" + t + ")";
  }
  if (progressBar) {
    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
  }

  // Счётчик «15» в hero (один раз при появлении)
  if (heroNumEl && !prefersReduce) {
    var targetN = parseInt(heroNumEl.getAttribute("data-target"), 10) || 15;
    if (!isNaN(targetN)) {
      if ("IntersectionObserver" in window) {
        var countDone = false;
        var badge = document.getElementById("hero-badge");
        var ioCount = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting || countDone) return;
              countDone = true;
              ioCount.disconnect();
              var startT = null;
              var duration = 1100;
              function easeOutQuart(t) {
                return 1 - Math.pow(1 - t, 4);
              }
              function step(now) {
                if (startT === null) startT = now;
                var p = Math.min(1, (now - startT) / duration);
                var v = Math.round(easeOutQuart(p) * targetN);
                heroNumEl.textContent = String(v);
                if (p < 1) {
                  requestAnimationFrame(step);
                } else {
                  heroNumEl.textContent = String(targetN);
                }
              }
              requestAnimationFrame(step);
            });
          },
          { root: null, threshold: 0.35, rootMargin: "0px" }
        );
        ioCount.observe(badge || heroNumEl);
      } else {
        heroNumEl.textContent = String(targetN);
      }
    }
  }

  // Магнит к кнопкам/CTA: только тонкий указатель, без тача
  function initMagnetic() {
    if (prefersReduce) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    var nodes = document.querySelectorAll(
      "a.btn--magnetic, button.btn--magnetic, a.header__link--magnetic, a.mobile-nav__link--magnetic"
    );
    function onMove(e) {
      var el = e.currentTarget;
      var rect = el.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      var mx = Math.max(-5, Math.min(5, x * 9));
      var my = Math.max(-5, Math.min(5, y * 9));
      el.style.setProperty("--mx", mx + "px");
      el.style.setProperty("--my", my + "px");
    }
    function onLeave(e) {
      e.currentTarget.style.setProperty("--mx", "0px");
      e.currentTarget.style.setProperty("--my", "0px");
    }
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].addEventListener("pointermove", onMove);
      nodes[i].addEventListener("pointerleave", onLeave);
    }
  }
  initMagnetic();

  // Фиксированный хедер: тень при скролле
  var header = document.querySelector(".header");
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 24) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Мобильное меню
  var menuBtn = document.querySelector(".header__menu-btn");
  var mobileNav = document.getElementById("mobile-nav");
  var mobileLinks = mobileNav ? mobileNav.querySelectorAll("a[href^='#']") : [];

  function setMenuOpen(isOpen) {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (isOpen) {
      mobileNav.removeAttribute("hidden");
    } else {
      mobileNav.setAttribute("hidden", "");
    }
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var isOpen = menuBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });
    mobileLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenuOpen(false);
    });
    window.addEventListener(
      "resize",
      function () {
        if (window.matchMedia("(min-width: 900px)").matches) setMenuOpen(false);
      },
      { passive: true }
    );
  }

  // Плавное появление блоков
  var revealEls = document.querySelectorAll(".reveal");

  if (!prefersReduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var baseDelay = 0;
          var heroText = el.closest ? el.closest(".hero__text") : null;
          if (heroText) {
            var sibs = heroText.querySelectorAll(".reveal");
            var hi = Array.prototype.indexOf.call(sibs, el);
            var heroDel = [0.05, 0.12, 0.2, 0.28];
            if (hi >= 0) baseDelay = heroDel[hi] != null ? heroDel[hi] : hi * 0.08;
          } else if (el.classList.contains("card") || el.classList.contains("project") || el.classList.contains("process__step") || el.classList.contains("features__item") || el.classList.contains("audience__chip")) {
            var parent = el.parentElement;
            if (parent) {
              var siblings = parent.querySelectorAll(
                ".card, .project, .process__step, .features__item, .audience__chip"
              );
              var j = Array.prototype.indexOf.call(siblings, el);
              if (j >= 0) baseDelay = j * 0.06;
            }
          }
          el.style.transitionDelay = baseDelay + "s";
          el.classList.add("is-visible");
          io.unobserve(el);
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Форма заявки: mailto
  var form = document.getElementById("lead-form");
  var formStatus = document.getElementById("form-status");
  var EMAIL = "galileya2008@yandex.ru";

  function setInvalid(input) {
    input.classList.add("is-invalid");
  }
  function clearInvalid(input) {
    input.classList.remove("is-invalid");
  }

  if (form && formStatus) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nameInput = document.getElementById("name");
      var contactInput = document.getElementById("contact");
      if (!nameInput || !contactInput) return;

      var name = (nameInput.value || "").trim();
      var contact = (contactInput.value || "").trim();
      var ok = true;
      if (!name) {
        setInvalid(nameInput);
        ok = false;
      } else clearInvalid(nameInput);
      if (!contact) {
        setInvalid(contactInput);
        ok = false;
      } else clearInvalid(contactInput);
      if (!ok) {
        formStatus.textContent = "Заполните имя и контакт, чтобы я могла ответить.";
        formStatus.className = "form__status is-err";
        return;
      }

      var subject = encodeURIComponent("Заявка с сайта портфолио");
      var body = encodeURIComponent("Имя: " + name + "\nКонтакт: " + contact + "\n\n— отправлено с лендинга");
      var mailto = "mailto:" + EMAIL + "?subject=" + subject + "&body=" + body;
      formStatus.className = "form__status";
      formStatus.textContent =
        "Открываю почтовый клиент… Если окно не появилось, напишите в Telegram — ссылка в шапке и внизу страницы.";
      window.location.href = mailto;
      setTimeout(function () {
        formStatus.className = "form__status is-ok";
        formStatus.textContent = "Заявка сформирована. Проверьте почту или напишите в Telegram.";
      }, 500);
    });

    [document.getElementById("name"), document.getElementById("contact")].forEach(function (inp) {
      if (inp) {
        inp.addEventListener("input", function () {
          clearInvalid(inp);
        });
      }
    });
  }
})();
