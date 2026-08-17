(() => {
  "use strict";

  /* ---------------- Footer year ---------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- Mobile nav ---------------- */
  const hamburger = document.getElementById("hamburgerBtn");
  const mainNav = document.getElementById("main-nav");

  function closeNav() {
    hamburger.setAttribute("aria-expanded", "false");
    mainNav.classList.remove("is-open");
    document.body.style.overflow = "";
  }
  function openNav() {
    hamburger.setAttribute("aria-expanded", "true");
    mainNav.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }
  if (hamburger && mainNav) {
    hamburger.addEventListener("click", () => {
      const isOpen = hamburger.getAttribute("aria-expanded") === "true";
      isOpen ? closeNav() : openNav();
    });
    mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeNav(); });
  }

  /* ---------------- Smooth scroll w/ sticky header offset ---------------- */
  const header = document.querySelector(".site-header");
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerH = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.pageYOffset - headerH + 1;
      window.scrollTo({ top, behavior: "smooth" });
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });

  /* ---------------- Scroll reveal (two directions) ---------------- */
  // [data-reveal]        -> fade + rise (default sections)
  // [data-reveal-right]  -> slide in from the right (About Me, Testimonials, Steps —
  //                          matches the reference site's animation on those sections)
  function setupReveal(selector) {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -60px 0px" }
    );
    els.forEach((el, i) => {
      // slight stagger for grouped cards
      el.style.transitionDelay = `${Math.min(i * 90, 360)}ms`;
      observer.observe(el);
    });
  }
  setupReveal("[data-reveal]");
  setupReveal("[data-reveal-right]");

  /* ---------------- FAQ accordion ---------------- */
  const accordionItems = document.querySelectorAll(".accordion-item");
  accordionItems.forEach((item) => {
    const trigger = item.querySelector(".accordion-trigger");
    const panel = item.querySelector(".accordion-panel");
    if (!trigger || !panel) return;
    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      accordionItems.forEach((other) => {
        if (other === item) return;
        other.classList.remove("is-open");
        const otherTrigger = other.querySelector(".accordion-trigger");
        if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
      });
      item.classList.toggle("is-open", !isOpen);
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  /* ---------------- Shared validation helpers ---------------- */
  function setError(form, fieldName, message) {
    const el = form.querySelector(`[data-error-for="${fieldName}"]`);
    const field = form.querySelector(`[name="${fieldName}"]`);
    const row = field ? field.closest(".form-row") : null;
    if (el) el.textContent = message || "";
    if (row) row.classList.toggle("has-error", Boolean(message));
  }

  function showStatus(statusEl, message, type) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.remove("status-info", "status-error");
    statusEl.classList.add("is-visible", type === "error" ? "status-error" : "status-info");
  }

  function validateLead(form, data) {
    let valid = true;
    if (!data.name || !data.name.trim()) {
      setError(form, "name", "Please enter your name.");
      valid = false;
    } else {
      setError(form, "name", "");
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email || !emailPattern.test(data.email)) {
      setError(form, "email", "Please enter a valid email address.");
      valid = false;
    } else {
      setError(form, "email", "");
    }
    if (!data.consent) {
      setError(form, "consent", "Please confirm you consent to be contacted.");
      valid = false;
    } else {
      setError(form, "consent", "");
    }
    return valid;
  }

  /* ---------------- Hero form (frontend-only, backend-ready) ---------------- */
  const heroForm = document.getElementById("heroForm");
  const heroStatus = document.getElementById("heroFormStatus");
  if (heroForm) {
    heroForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(heroForm);
      const data = {
        name: fd.get("name"),
        email: fd.get("email"),
        consent: fd.get("consent") === "on",
      };
      if (!validateLead(heroForm, data)) {
        showStatus(heroStatus, "Please fill in your name and email.", "error");
        return;
      }
      // No backend connected yet — see the contact-section form for the
      // Formspree wiring notes. This hero form mirrors the same pattern.
      showStatus(heroStatus, "Thanks! This form isn't connected to a live inbox yet — see script.js for how to wire it up.", "info");
    });
  }

  /* ---------------- Main lead form (frontend-only, backend-ready) ---------------- */
  const leadForm = document.getElementById("leadForm");
  const formStatus = document.getElementById("formStatus");
  if (leadForm) {
    leadForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(leadForm);
      const data = {
        name: fd.get("name"),
        email: fd.get("email"),
        consent: fd.get("consent") === "on",
      };
      if (!validateLead(leadForm, data)) {
        showStatus(formStatus, "Please fix the highlighted fields and try again.", "error");
        return;
      }

      // NOTE: This site has no backend by design (see comment in index.html).
      // The form is NOT connected to a live endpoint yet, so we never pretend
      // the message was actually sent. Once you connect Formspree (or similar)
      // by setting the <form action="..."> to your endpoint, replace this
      // block with a real fetch()/native submit, e.g.:
      //
      //   fetch(leadForm.action, { method: "POST", body: fd, headers: { Accept: "application/json" } })
      //     .then((res) => {
      //       if (res.ok) showStatus(formStatus, "Thanks — we'll be in touch soon.", "info");
      //       else showStatus(formStatus, "Something went wrong. Please try again.", "error");
      //     })
      //     .catch(() => showStatus(formStatus, "Something went wrong. Please try again.", "error"));

      showStatus(
        formStatus,
        "This form isn't connected to a live inbox yet — see the comments in index.html/script.js for how to wire it up to Formspree (free).",
        "info"
      );
    });

    [leadForm, heroForm].forEach((form) => {
      if (!form) return;
      form.querySelectorAll("input, textarea").forEach((field) => {
        field.addEventListener("input", () => {
          const row = field.closest(".form-row");
          if (row && row.classList.contains("has-error")) {
            row.classList.remove("has-error");
            const errEl = row.querySelector(".field-error");
            if (errEl) errEl.textContent = "";
          }
        });
      });
    });
  }
})();
