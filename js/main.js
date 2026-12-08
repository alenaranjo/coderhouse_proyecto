/* ==========================================================================
   Ale Naranjo — Portfolio
   One small, dependency-free script shared by every page.
   Each feature checks that its elements exist, so it is safe on all pages.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav__toggle");
  var list = document.getElementById("nav-list");

  if (toggle && list) {
    var setMenu = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      list.dataset.open = String(open);
    };
    setMenu(false);

    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Close after choosing a link, pressing Escape, or clicking outside.
    list.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".nav")) setMenu(false);
    });
    // Reset when growing to desktop width.
    window.matchMedia("(min-width: 900px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* ---------- Scroll reveal (replaces AOS) ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach(function (el) {
        io.observe(el);
      });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }
  }

  /* ---------- Projects: filter + lightbox ---------- */
  var filters = document.querySelectorAll(".filter");
  var cards = document.querySelectorAll(".card[data-category]");

  if (filters.length && cards.length) {
    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.dataset.filter;
        filters.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        cards.forEach(function (card) {
          card.hidden = !(value === "all" || card.dataset.category === value);
        });
      });
    });
  }

  var box = document.getElementById("lightbox");
  if (box && typeof box.showModal === "function") {
    var boxImg = box.querySelector("img");
    var boxTitle = box.querySelector("h3");
    var boxDesc = box.querySelector("p");

    document.querySelectorAll(".card__media").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = btn.closest(".card");
        var img = btn.querySelector("img");
        boxImg.src = img.currentSrc || img.src;
        boxImg.alt = img.alt;
        boxTitle.textContent = card.querySelector(".card__title").textContent;
        boxDesc.textContent = card.querySelector(".card__desc").textContent;
        box.showModal();
      });
    });

    box.querySelector(".lightbox__close").addEventListener("click", function () {
      box.close();
    });
    // Click on the dark backdrop closes the dialog.
    box.addEventListener("click", function (e) {
      if (e.target === box) box.close();
    });
  } else if (box) {
    // Very old browsers without <dialog>: the grid still works, just no zoom.
    document.querySelectorAll(".card__media").forEach(function (btn) {
      btn.style.cursor = "default";
    });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var status = form.querySelector(".form__status");
    var submit = form.querySelector('button[type="submit"]');

    var setStatus = function (text, state) {
      status.textContent = text;
      status.dataset.state = state || "";
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      // Honeypot: real people never fill this hidden field.
      if (form.elements._gotcha && form.elements._gotcha.value) return;

      submit.disabled = true;
      setStatus("Sending…", "loading");

      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          window.location.href = form.dataset.success || "success.html";
        })
        .catch(function () {
          submit.disabled = false;
          setStatus(
            "Sorry, your message could not be sent. Please try again, or write to me on WhatsApp.",
            "error"
          );
        });
    });
  }
})();
