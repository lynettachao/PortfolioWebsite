/* Lynetta Chao — Portfolio interactions
   - nav background on scroll + mobile menu
   - active section highlight
   - scroll reveal animations
   - contact form (Formspree, with email fallback)
*/
(() => {
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav__toggle");
  const links = document.querySelector(".nav__links");

  /* ---- Footer year ---- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---- Nav: solid background after scrolling ---- */
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- Mobile menu ---- */
  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    links.classList.remove("is-open");
  };
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    links.classList.toggle("is-open", !open);
  });
  links.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---- Active section in nav ---- */
  const navLinks = [...links.querySelectorAll("a")];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* ---- Scroll reveal (stagger siblings slightly) ---- */
  const reveals = document.querySelectorAll(".reveal");
  reveals.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    const i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty("--d", `${Math.min(i, 4) * 0.08}s`);
  });
  const revealer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  reveals.forEach((el) => revealer.observe(el));

  /* ---- Hero mountains: gentle parallax ----
     Each layer has data-depth. Farther layers (the sun) move more as you scroll,
     and the scene drifts slightly toward the pointer on desktop. */
  const scene = document.querySelector(".hero__scene");
  if (scene && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const layers = [...scene.querySelectorAll(".layer")].map((el) => ({ el, depth: parseFloat(el.dataset.depth) || 0 }));
    const hero = document.querySelector(".hero");
    let pointerX = 0, ticking = false;

    const update = () => {
      ticking = false;
      const y = Math.min(window.scrollY, hero.offsetHeight);
      layers.forEach(({ el, depth }) => {
        el.style.transform = `translate(${(pointerX * depth * 40).toFixed(2)}px, ${(y * depth).toFixed(2)}px)`;
      });
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

    window.addEventListener("scroll", request, { passive: true });
    if (window.matchMedia("(pointer: fine)").matches) {
      hero.addEventListener("pointermove", (e) => {
        pointerX = (e.clientX / window.innerWidth - 0.5) * -1;
        request();
      });
    }
  }

  /* ---- Toolkit: hide the separator dot on items that start a new line ---- */
  const markLineStarts = () => {
    document.querySelectorAll(".toolkit__grid dd").forEach((dd) => {
      let prevTop = null;
      dd.querySelectorAll(".item").forEach((item) => {
        const top = item.offsetTop;
        item.classList.toggle("line-start", prevTop !== null && top > prevTop + 2);
        prevTop = top;
      });
    });
  };
  markLineStarts();
  if (document.fonts) document.fonts.ready.then(markLineStarts);
  window.addEventListener("resize", markLineStarts);

  /* ---- Contact form ---- */
  const form = document.querySelector(".form");
  if (!form) return;
  const status = form.querySelector(".form__status");
  const button = form.querySelector("button[type=submit]");
  const EMAIL = "lyc8454@nyu.edu";

  const setStatus = (msg, isError = false) => {
    status.textContent = msg;
    status.classList.toggle("is-error", isError);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Simple validation
    let firstBad = null;
    form.querySelectorAll("[required]").forEach((field) => {
      const bad = !field.value.trim() || (field.type === "email" && !field.checkValidity());
      field.classList.toggle("is-invalid", bad);
      if (bad && !firstBad) firstBad = field;
    });
    if (firstBad) {
      setStatus("Please fill in each field (with a valid email).", true);
      firstBad.focus();
      return;
    }
    if (form._gotcha.value) return; // bot

    const data = new FormData(form);

    // No Formspree ID yet → open the visitor's email app instead
    if (form.action.includes("YOUR_FORM_ID")) {
      const subject = encodeURIComponent(`Portfolio message from ${data.get("name")}`);
      const body = encodeURIComponent(`${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`);
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
      setStatus("Opening your email app…");
      return;
    }

    button.disabled = true;
    setStatus("Sending…");
    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(res.statusText);
      form.reset();
      setStatus("Thank you. Your message is on its way, and I'll be in touch soon.");
    } catch {
      setStatus(`Something went wrong. Please email me directly at ${EMAIL}.`, true);
    } finally {
      button.disabled = false;
    }
  });

  form.addEventListener("input", (e) => e.target.classList.remove("is-invalid"));
})();
