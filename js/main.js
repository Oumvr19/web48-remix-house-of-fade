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


  /* ---------- Navbar : transparente en haut du hero, puis claire ou sombre ---------- */
  const nav = document.querySelector(".nav");
  const themed = document.querySelectorAll("[data-nav]");
  let navTheme = "light";
  let navObserver = null;

  function paintNav() {
    const top = window.scrollY <= 40;
    nav.classList.toggle("is-top", top);
    nav.classList.toggle("is-dark", !top && navTheme === "dark");
  }

  function watchNav() {
    if (navObserver) navObserver.disconnect();
    const h = nav.offsetHeight;
    // bande de 1px juste sous la navbar
    navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) navTheme = entry.target.getAttribute("data-nav");
      });
      paintNav();
    }, { rootMargin: "-" + h + "px 0px -" + Math.max(0, window.innerHeight - h - 1) + "px 0px" });
    themed.forEach(function (el) { navObserver.observe(el); });
  }

  if (nav) {
    paintNav();
    window.addEventListener("scroll", paintNav, { passive: true });
    if ("IntersectionObserver" in window) {
      watchNav();
      let t;
      window.addEventListener("resize", function () {
        clearTimeout(t);
        t = setTimeout(watchNav, 150);
      });
    }
  }

  /* ---------- Traînée de photos dans le hero ---------- */
  const hero = document.getElementById("top");
  const trail = hero ? hero.querySelector(".trail") : null;
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  if (trail && !coarse && !reduceMotion) {
    const STEP = 180;
    const MAX_VISIBLE = 1;
    const pool = [];
    const visible = [];
    let next = 0;
    let z = 0;
    let last = null;
    let pending = null;

    for (let i = 1; i <= 7; i++) {
      const img = new Image();
      img.src = "images/trail/trail-" + i + ".webp";
      img.alt = "";
      img.setAttribute("aria-hidden", "true");
      img.decoding = "async";
      img.className = "trail__img";
      const item = { el: img, w: 300, h: 200 };
      img.addEventListener("load", function () {
        const portrait = img.naturalHeight > img.naturalWidth;
        item.w = portrait ? 240 : 300;
        item.h = portrait ? 320 : 200;
        img.style.width = item.w + "px";
        img.style.height = item.h + "px";
      });
      img.style.width = "300px";
      img.style.height = "200px";
      trail.appendChild(img);
      pool.push(item);
    }

    function hide(item, leaving) {
      item.el.classList.toggle("is-leaving", !!leaving);
      item.el.classList.remove("is-on");
    }

    function show(x, y) {
      const item = pool[next];
      next = (next + 1) % pool.length;
      const i = visible.indexOf(item);
      if (i !== -1) visible.splice(i, 1);
      item.el.style.zIndex = String(++z);
      item.el.style.transform = "translate3d(" + (x - item.w / 2) + "px," + (y - item.h / 2) + "px,0)";
      item.el.classList.remove("is-leaving");
      item.el.classList.add("is-on");
      visible.push(item);
      while (visible.length > MAX_VISIBLE) hide(visible.shift());
    }

    hero.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (!last) { last = { x: x, y: y }; return; }
      if (Math.hypot(x - last.x, y - last.y) < STEP) return;
      last = { x: x, y: y };
      if (pending === null) {
        pending = requestAnimationFrame(function () {
          pending = null;
          show(last.x, last.y);
        });
      }
    });

    hero.addEventListener("pointerleave", function () {
      last = null;
      while (visible.length) hide(visible.shift(), true);
    });
  }

  setLang(lang);
})();
