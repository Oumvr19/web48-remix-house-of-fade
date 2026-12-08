/* Liens de réservation : remplace "#" par l'adresse de réservation en ligne.
   BOOKING_URL sert de lien général et de valeur par défaut pour les deux salons. */
const BOOKING_URL = "#";
const BOOKING_URL_HUMPHREY = "#";
const BOOKING_URL_MAIN = "#";

(function () {
  "use strict";

  const root = document.documentElement;
  const STORAGE_KEY = "hof-lang";
  const ATTRS = ["alt", "aria-label", "content"];

  /* ---------- Réservation ---------- */
  function real(url) { return url && url !== "#" ? url : null; }

  const booking = {
    general: real(BOOKING_URL) || "#salons",
    humphrey: real(BOOKING_URL_HUMPHREY) || real(BOOKING_URL) || "tel:+15068723233",
    main: real(BOOKING_URL_MAIN) || real(BOOKING_URL) || "#salons"
  };

  document.querySelectorAll("[data-booking]").forEach(function (a) {
    const url = booking[a.getAttribute("data-booking")] || booking.general;
    a.href = url;
    if (/^https?:/.test(url)) {
      a.target = "_blank";
      a.rel = "noopener";
    }
  });

  /* ---------- Langue FR / EN ---------- */
  function getStoredLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function storeLang(value) {
    try { localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* stockage indisponible */ }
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
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.lang = lang === "fr" ? "en" : "fr";
    });

    updateFadeDesc();
  }

  document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const next = lang === "fr" ? "en" : "fr";
      storeLang(next);
      setLang(next);
    });
  });

  /* ---------- Menu mobile (plein écran, focus piégé) ---------- */
  const menuBtn = document.querySelector(".menu-btn");
  const menu = document.getElementById("menu");
  const closeBtn = menu ? menu.querySelector(".menu__close") : null;

  function focusables() {
    return Array.prototype.slice.call(menu.querySelectorAll("a[href], button"));
  }

  function openMenu() {
    menu.hidden = false;
    menuBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeMenu(restoreFocus) {
    menu.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (restoreFocus) menuBtn.focus();
  }

  if (menuBtn && menu && closeBtn) {
    menuBtn.addEventListener("click", openMenu);
    closeBtn.addEventListener("click", function () { closeMenu(true); });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu(false);
    });

    menu.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeMenu(true);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    window.matchMedia("(min-width: 900px)").addEventListener("change", function (mq) {
      if (mq.matches && !menu.hidden) closeMenu(false);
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

  /* ---------- Fondu des photos ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });

    document.querySelectorAll("main .photo").forEach(function (pic) {
      pic.classList.add("reveal");
      io.observe(pic);
    });
  }

  setLang(lang);
})();
