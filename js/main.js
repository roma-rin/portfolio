/* Rose Fraboulet — portfolio interactions */
(function () {
  var root = document.documentElement;

  /* ---- Footer year ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Mobile nav ---- */
  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest(".nav-link")) {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---- News: older entries ---- */
  var olderToggle = document.querySelector(".news-more"), older = document.getElementById("news-older");
  if (olderToggle && older) olderToggle.addEventListener("click", function () {
    var open = olderToggle.getAttribute("aria-expanded") === "true";
    older.hidden = open;
    olderToggle.setAttribute("aria-expanded", open ? "false" : "true");
    olderToggle.querySelector("span").textContent = open ? "Older news" : "Show less";
  });

  /* ---- News entries: one collapsible per entry ---- */
  document.querySelectorAll(".entry__head").forEach(function (head) {
    var panel = document.getElementById(head.getAttribute("aria-controls"));
    if (!panel) return;
    head.addEventListener("click", function () {
      var open = head.getAttribute("aria-expanded") === "true";
      if (!open) {
        (head.closest("section") || document).querySelectorAll('.entry__head[aria-expanded="true"]').forEach(function (other) {
          other.setAttribute("aria-expanded", "false");
          var p = document.getElementById(other.getAttribute("aria-controls"));
          if (p) p.classList.remove("is-open");
        });
      }
      head.setAttribute("aria-expanded", String(!open));
      panel.classList.toggle("is-open", !open);
    });
  });

  /* ---- Reveal on scroll (opt-in, so a blocked script never hides content) ---- */
  var revealables = document.querySelectorAll("[data-reveal]");
  if (revealables.length && "IntersectionObserver" in window &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("js-ready");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---- Scroll spy on the nav ---- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var targets = links.map(function (l) {
    return document.querySelector(l.getAttribute("href"));
  });
  var ticking = false;
  function spy() {
    var y = window.scrollY + 140;
    var index = 0;
    targets.forEach(function (section, i) {
      if (section && section.offsetTop <= y) index = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) index = targets.length - 1;
    links.forEach(function (l, i) { l.classList.toggle("active", i === index); });
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(spy); }
  }, { passive: true });
  spy();

  /* ---- Background slider: one active step at a time ---- */
  document.querySelectorAll("[data-timeline]").forEach(function (timeline) {
    var trackEl = timeline.querySelector("[data-timeline-track]"), panels = [].slice.call(trackEl.querySelectorAll(".timeline__card")),
        prev = timeline.querySelector("[data-timeline-prev]"), fill = timeline.querySelector("[data-timeline-fill]"), next = timeline.querySelector("[data-timeline-next]"), active = 0, auto = false, timer;
    function setActive(i, scroll) {
      active = Math.max(0, Math.min(panels.length - 1, i));
      panels.forEach(function (p, k) { p.classList.toggle("is-active", k === active); });
      prev.disabled = active === 0; next.disabled = active === panels.length - 1;
      if (fill) fill.style.width = ((active + 1) / panels.length * 100) + "%";
      if (scroll) {
        var p = panels[active], max = trackEl.scrollWidth - trackEl.clientWidth, left = trackEl.scrollLeft;
        if (p.offsetLeft < left) left = p.offsetLeft;
        else if (p.offsetLeft + p.offsetWidth > left + trackEl.clientWidth) left = p.offsetLeft + p.offsetWidth - trackEl.clientWidth;
        auto = true; clearTimeout(timer); timer = setTimeout(function () { auto = false; }, 700);
        trackEl.scrollTo({ left: Math.min(max, Math.max(0, left)) });
      }
    }
    function visible(p) { return p.offsetLeft >= trackEl.scrollLeft - 2 && p.offsetLeft + p.offsetWidth <= trackEl.scrollLeft + trackEl.clientWidth + 2; }
    function onScroll() {
      if (auto || visible(panels[active])) return;
      var max = trackEl.scrollWidth - trackEl.clientWidth;
      if (trackEl.scrollLeft > max - 4) return setActive(panels.length - 1);
      for (var k = 0; k < panels.length; k++) if (visible(panels[k])) return setActive(k);
    }
    prev.addEventListener("click", function () { setActive(active - 1, true); });
    next.addEventListener("click", function () { setActive(active + 1, true); });
    panels.forEach(function (p, k) { p.addEventListener("click", function (e) { if (!e.target.closest("a")) setActive(k, true); }); });
    trackEl.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); setActive(active + 1, true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); setActive(active - 1, true); }
    });
    trackEl.querySelectorAll(".has-sub").forEach(function (p) {
      var btn = p.querySelector(".card__arrow"), main = p.querySelector(".timeline__face--main"), list = p.querySelector(".timeline__face--list");
      if (!btn || !main || !list) return;
      function set(open) {
        p.classList.toggle("is-open", open);
        main.classList.toggle("is-shown", !open); main.setAttribute("aria-hidden", open ? "true" : "false");
        list.classList.toggle("is-shown", open); list.setAttribute("aria-hidden", open ? "false" : "true");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.setAttribute("aria-label", open ? "Back to main experience" : btn.getAttribute("data-label"));
      }
      btn.addEventListener("click", function (e) { e.stopPropagation(); set(!p.classList.contains("is-open")); });
      p.addEventListener("keydown", function (e) { if (e.key === "Escape" && p.classList.contains("is-open")) { set(false); btn.focus(); } });
      set(false);
    });
    trackEl.addEventListener("scroll", onScroll, { passive: true });
    setActive(0);
  });

  /* ---- Contact: Paris time + copy email ---- */
  var clockEl = document.getElementById("contact-time");
  if (clockEl) { var tick = function () { clockEl.textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }); }; tick(); setInterval(tick, 30000); }
  document.querySelectorAll(".contact__copy").forEach(function (b) {
    var txt = b.querySelector(".contact__copy-label");
    b.addEventListener("click", function () {
      var done = function () { b.classList.add("is-done"); txt.textContent = "Copied"; setTimeout(function () { b.classList.remove("is-done"); txt.textContent = "Copy"; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, done); else done();
    });
  });

  /* ---- Back to top ---- */
  document.querySelectorAll(".back-to-top").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); var f = document.querySelector(".site-header a:not(.skip-link)"); if (f) f.focus({ preventScroll: true }); });
  });

  /* ---- Mobile: current section label in closed menu ---- */
  var currentLabel = document.querySelector(".nav-current");
  if (currentLabel && navLinks) {
    var sync = function () { var a = navLinks.querySelector(".nav-link.active"); if (a) currentLabel.textContent = a.textContent; };
    new MutationObserver(sync).observe(navLinks, { subtree: true, attributes: true, attributeFilter: ["class"] });
    sync();
  }

  /* ---- Contact: logo height = text block height ---- */
  var contact = document.querySelector(".contact"), contactInfo = contact && contact.querySelector(".contact__info");
  if (contact && contactInfo && "ResizeObserver" in window) {
    var fitLogo = function () {
      var k = contactInfo.children; if (!k.length) return;
      var h = k[k.length - 1].getBoundingClientRect().bottom - k[0].getBoundingClientRect().top;
      if (h > 0) contact.style.setProperty("--contact-logo-h", Math.round(h * 1.12) + "px");
    };
    new ResizeObserver(fitLogo).observe(contactInfo);
    if (document.fonts) document.fonts.ready.then(fitLogo);
    fitLogo();
  }

  /* ---- Cookie consent toast (index.html reads the choice before starting PostHog) ---- */
  var consentBox = document.getElementById("consent"), CONSENT_KEY = "analytics-consent";
  function storedConsent() { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } }
  if (consentBox) {
    var showConsent = function () { consentBox.classList.add("is-shown"); };
    consentBox.querySelectorAll("[data-consent]").forEach(function (b) {
      b.addEventListener("click", function () {
        var before = storedConsent(), choice = b.getAttribute("data-consent");
        try { localStorage.setItem(CONSENT_KEY, choice); } catch (e) {}
        consentBox.classList.remove("is-shown");
        // "Accept" applies from the next page load; withdrawing it reloads now, so the cookies go at once.
        if (choice === "declined" && before === "accepted") location.reload();
      });
    });
    document.querySelectorAll("[data-consent-open]").forEach(function (b) { b.addEventListener("click", showConsent); });
    // First visit: show it after the first scroll, or after a few seconds.
    if (!storedConsent()) {
      var consentTimer = setTimeout(showConsent, 4000);
      var onFirstScroll = function () { clearTimeout(consentTimer); showConsent(); window.removeEventListener("scroll", onFirstScroll); };
      window.addEventListener("scroll", onFirstScroll, { passive: true });
    }
  }

  /* ---- Analytics: custom PostHog events (no-op if PostHog is blocked) ---- */
  function trackEvent(name, props) { if (window.posthog && posthog.capture) posthog.capture(name, props || {}); }
  function sectionOf(el) { var s = el.closest("section[id]"); return s ? s.id : "other"; }

  // Sections actually seen, once per page load: shows how far people read.
  if ("IntersectionObserver" in window) {
    var seenIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { trackEvent("section_viewed", { section: en.target.id }); seenIo.unobserve(en.target); }
      });
    }, { threshold: 0.3 });
    document.querySelectorAll("main section[id]").forEach(function (s) { seenIo.observe(s); });
  }

  // News entry opened (only on open, not on close).
  document.querySelectorAll(".entry__head").forEach(function (head) {
    head.addEventListener("click", function () {
      if (head.getAttribute("aria-expanded") !== "true") return;
      var title = head.querySelector(".entry__title");
      trackEvent("news_opened", { entry: head.getAttribute("aria-controls").replace(/^entry-/, ""), title: title ? title.textContent.trim() : "" });
    });
  });
  if (olderToggle) olderToggle.addEventListener("click", function () { if (olderToggle.getAttribute("aria-expanded") === "true") trackEvent("older_news_opened"); });

  // Background: other experiences revealed.
  document.querySelectorAll(".has-sub .card__arrow").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.getAttribute("aria-expanded") !== "true") return;
      var role = btn.closest(".timeline__card").querySelector(".timeline__face--main .card__role");
      trackEvent("background_expanded", { experience: role ? role.textContent.trim() : "" });
    });
  });

  // E-mail copied or opened.
  document.querySelectorAll(".contact__copy").forEach(function (b) { b.addEventListener("click", function () { trackEvent("email_copied"); }); });
  document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) { a.addEventListener("click", function () { trackEvent("email_clicked"); }); });

  // Links leaving the page (CV, LinkedIn, GitHub, paper, posters...).
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]"); if (!a) return;
    var href = a.getAttribute("href");
    if (/^(#|mailto:)/.test(href)) return;
    var label = (a.textContent.trim() || a.getAttribute("aria-label") || href).replace(/\s+/g, " ");
    if (/^resume\//.test(href)) trackEvent("resume_opened", { section: sectionOf(a) });
    trackEvent("link_clicked", { label: label, url: a.href, section: sectionOf(a) });
  });
})();
