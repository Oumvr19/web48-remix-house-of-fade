const BOOKING_URL = "#";

(function () {
  "use strict";

  const root = document.documentElement;
  const STORAGE_KEY = "hof-lang";
  const ATTRS = ["alt", "aria-label", "content"];

  /* ---------- Réservation ---------- */
  const external = BOOKING_URL && BOOKING_URL !== "#";
  document.querySelectorAll("[data-booking]").forEach(function (a) {
    if (!external) return;
    a.href = BOOKING_URL;
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* ---------- Langue FR / EN ---------- */
  function getStoredLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function storeLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* stockage indisponible */ }
  }

  let lang = getStoredLang() === "en" ? "en" : "fr";

  function setLang(next) {
    lang = next;
    root.lang = lang;

    document.querySelectorAll("[data-" + lang + "]").forEach(function (el) {
      el.textContent = el.getAttribute("data-" + lang);
    });

    ATTRS.forEach(function (attr) {
      document.querySelectorAll("[data-" + lang + "-" + attr + "]").forEach(function (el) {
        el.setAttribute(attr, el.getAttribute("data-" + lang + "-" + attr));
      });
    });

    const toggle = document.querySelector("[data-lang-toggle]");
    if (toggle) toggle.lang = lang === "fr" ? "en" : "fr";

    updateFadeDesc();
  }

  document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const next = lang === "fr" ? "en" : "fr";
      storeLang(next);
      setLang(next);
    });
  });

  /* ---------- Menu mobile ---------- */
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("nav-menu");

  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  /* ---------- Choisis ton fade ---------- */
  const fades = Array.prototype.slice.call(document.querySelectorAll(".fade"));
  const desc = document.getElementById("fade-desc");

  function updateFadeDesc() {
    const active = fades.find(function (f) { return f.getAttribute("aria-pressed") === "true"; });
    if (active && desc) desc.textContent = active.getAttribute("data-desc-" + lang);
  }

  function selectFade(btn) {
    if (btn.getAttribute("aria-pressed") === "true") return;
    fades.forEach(function (f) { f.setAttribute("aria-pressed", String(f === btn)); });
    updateFadeDesc();
  }

  fades.forEach(function (btn) {
    btn.addEventListener("click", function () { selectFade(btn); });
    btn.addEventListener("focus", function () { selectFade(btn); });
  });

  /* ---------- Fondu des images ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const images = document.querySelectorAll("main picture:not(.hero__media)");

  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });

    images.forEach(function (pic) {
      pic.classList.add("reveal");
      io.observe(pic);
    });
  }

  /* ---------- Bouton fixe mobile ---------- */
  const sticky = document.querySelector(".sticky-book");
  const zones = document.querySelectorAll(".hero__text, #reserver");

  if (sticky && "IntersectionObserver" in window) {
    const visible = new Set();
    const zoneObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      sticky.classList.toggle("is-hidden", visible.size > 0);
    });
    zones.forEach(function (z) { zoneObserver.observe(z); });
  }

  setLang(lang);
})();
