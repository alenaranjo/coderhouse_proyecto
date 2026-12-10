(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* year */
  $$("[data-year]").forEach(e => (e.textContent = new Date().getFullYear()));

  /* header, progress, active link */
  const header = $(".site-header"), bar = $(".progress");
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle("scrolled", y > 20);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* mobile nav */
  const toggle = $(".nav__toggle"), list = $("#nav-list");
  const setNav = open => {
    list.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setNav(!list.classList.contains("open")));
  $$("a", list).forEach(a => a.addEventListener("click", () => setNav(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") setNav(false); });

  /* scroll spy */
  const links = $$(".nav__link");
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("[data-section]").forEach(s => spy.observe(s));

  /* reveal + counters */
  const count = el => {
    const to = +el.dataset.count; if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), d = 1600;
    const tick = t => { const p = Math.min((t - t0) / d, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const rv = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    $$("[data-count]", e.target).forEach(count);
    rv.unobserve(e.target);
  }), { threshold: .15, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach(el => rv.observe(el));

  /* starfield */
  const cv = $(".stars");
  if (cv && !reduce) {
    const ctx = cv.getContext("2d"); let w, h, stars = [], raf, vis = true;
    const init = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, r.width < 760 ? 1 : 2);
      w = cv.width = r.width * dpr; h = cv.height = r.height * dpr;
      stars = Array.from({ length: Math.round(r.width / (r.width < 760 ? 22 : 9)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.4 + .3) * dpr, s: Math.random() * .6 + .1, p: Math.random() * 6.28 }));
    };
    const draw = t => {
      if (!vis) return;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const a = .35 + .65 * Math.abs(Math.sin(t / 1200 * s.s + s.p));
        ctx.fillStyle = `rgba(200,215,255,${a})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
        s.y -= s.s * .1528; if (s.y < 0) s.y = h;
      }
      raf = requestAnimationFrame(draw);
    };
    init(); addEventListener("resize", init);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) raf = requestAnimationFrame(draw); }).observe(cv);
    raf = requestAnimationFrame(draw);
  }

  /* hero + parallax */
  const photo = $(".hero__photo"), pars = $$("[data-parallax]");
  if (!reduce) {
    addEventListener("scroll", () => {
      pars.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        el.style.transform = `translateY(${(r.top - innerHeight / 2) * parseFloat(el.dataset.parallax)}px)`;
      });
    }, { passive: true });
    if (fine && photo) {
      $(".hero").addEventListener("pointermove", e => {
        const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
        photo.style.transform = `translate(${x * -18}px,${y * -12}px)`;
      });
    }
  }

  /* cursor glow, tilt/spotlight, magnetic */
  if (fine && !reduce) {
    const glow = $(".cursor-glow");
    addEventListener("pointermove", e => { glow.classList.add("on"); glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
    $$(".tilt").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", px * 100 + "%"); el.style.setProperty("--my", py * 100 + "%");
        el.style.transform = `perspective(900px) rotateX(${(.5 - py) * 7}deg) rotateY(${(px - .5) * 9}deg) translateY(-4px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
    $$(".magnetic").forEach(el => {
      el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* project filter */
  const projects = $$(".project"), filters = $$(".filter");
  filters.forEach(b => b.addEventListener("click", () => {
    filters.forEach(f => f.setAttribute("aria-pressed", f === b));
    const k = b.dataset.filter;
    projects.forEach(p => {
      const show = k === "all" || p.dataset.category === k || p.dataset.category === "all";
      if (show) { p.hidden = false; requestAnimationFrame(() => p.classList.remove("is-out")); }
      else { p.classList.add("is-out"); setTimeout(() => { if (p.classList.contains("is-out")) p.hidden = true; }, 300); }
    });
  }));

  /* dialogs */
  const open = d => { d.showModal(); };
  $$("dialog").forEach(d => {
    d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  });

  const caseM = $("#case-modal");
  $$(".project__btn").forEach(btn => btn.addEventListener("click", () => {
    const p = btn.closest(".project");
    $(".modal__img", caseM).src = $("img", p).src;
    $(".modal__img", caseM).alt = $("img", p).alt;
    $("#case-title").textContent = $("h3", p).textContent;
    $(".modal__content", caseM).innerHTML = $(".case", p).innerHTML;
    open(caseM); caseM.scrollTop = 0;
  }));

  const reelM = $("#reel-modal"), frame = $("iframe", reelM);
  $$("[data-open-reel]").forEach(b => b.addEventListener("click", () => { frame.src = frame.dataset.src; open(reelM); }));
  reelM.addEventListener("close", () => { frame.src = "about:blank"; });

  const labM = $("#lab-modal"), media = $(".lab-media", labM), cap = $(".lab-caption", labM);
  $$(".tile__btn").forEach(btn => btn.addEventListener("click", () => {
    const v = $("video", btn), i = $("img", btn);
    media.innerHTML = "";
    if (v) {
      const c = document.createElement("video");
      c.src = $("source", v).src; c.poster = v.poster; c.controls = true; c.autoplay = true; c.loop = true; c.muted = true; c.playsInline = true;
      media.append(c);
    } else {
      const c = document.createElement("img"); c.src = i.src; c.alt = i.alt; media.append(c);
    }
    cap.textContent = $("b", btn).textContent + " · " + $("i", btn).textContent;
    open(labM);
  }));
  labM.addEventListener("close", () => { media.innerHTML = ""; });

  /* lab videos: play only when visible */
  const vids = $$(".tile video");
  const vo = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !reduce) { if (v.preload === "none") v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .35 });
  vids.forEach(v => vo.observe(v));

  /* experience accordion */
  $$(".job").forEach(b => {
    const panel = document.getElementById(b.getAttribute("aria-controls"));
    panel.inert = true;
    b.addEventListener("click", () => {
      const o = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", !o); panel.inert = o;
    });
  });

  /* contact form (Web3Forms) */
  const form = $("#contact-form"), status = $(".form__status");
  const rules = {
    name: v => v.trim().length >= 2 || "Please enter your name.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Please enter a valid e-mail.",
    message: v => v.trim().length >= 10 || "Tell me a bit more (10+ characters)."
  };
  const check = name => {
    const f = form.elements[name], wrap = f.closest(".field"), r = rules[name](f.value);
    wrap.classList.toggle("invalid", r !== true);
    let e = $(".err", wrap);
    if (r !== true) { if (!e) { e = document.createElement("span"); e.className = "err"; wrap.append(e); } e.textContent = r; } else if (e) e.remove();
    return r === true;
  };
  Object.keys(rules).forEach(n => form.elements[n].addEventListener("blur", () => check(n)));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    status.className = "form__status";
    if (!Object.keys(rules).map(check).every(Boolean)) { status.textContent = "Please fix the highlighted fields."; status.classList.add("bad"); return; }
    const btn = $("button[type=submit]", form); btn.disabled = true; status.textContent = "Sending…";
    try {
      const res = await fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Error");
      const nm = (form.elements.name.value || "").trim(); form.reset(); status.textContent = `Thanks${nm ? ", " + nm : ""}! Your message was sent — I'll get back to you soon.`; status.classList.add("ok");
    } catch (err) {
      status.textContent = "Something went wrong. Please try again or reach out on LinkedIn / WhatsApp."; status.classList.add("bad");
    } finally { btn.disabled = false; }
  });
})();
