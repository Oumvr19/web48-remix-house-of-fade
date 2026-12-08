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
    document.dispatchEvent(new CustomEvent("hof:lang"));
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

  /* ---------- Photos qui suivent le curseur dans le hero ----------
     Calques : photo → texte noir → copie ivoire du texte, découpée (clip-path)
     au rectangle de la photo → bouton. Le texte est noir sur l'ivoire et
     ivoire sur la photo, sans mix-blend-mode. */
  const hero = document.getElementById("top");
  const trail = hero ? hero.querySelector(".trail") : null;
  const content = hero ? hero.querySelector(".hero__content") : null;
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  if (trail && content && !coarse && !reduceMotion) {
    const STEP = 180;
    const HIDDEN = "inset(100%)";
    const pool = [];
    let next = 0;
    let active = null;
    let last = null;
    let copy = null;
    let raf = null;
    let leaveTimer = null;

    for (let i = 1; i <= 7; i++) {
      const img = new Image();
      img.src = "images/trail/trail-" + i + ".webp";
      img.alt = "";
      img.setAttribute("aria-hidden", "true");
      img.decoding = "async";
      img.className = "trail__img";
      const item = { el: img, w: 300, h: 200 };
      const size = function () {
        const portrait = img.naturalHeight > img.naturalWidth;
        item.w = portrait ? 240 : 300;
        item.h = portrait ? 320 : 200;
        img.style.width = item.w + "px";
        img.style.height = item.h + "px";
      };
      img.style.width = "300px";
      img.style.height = "200px";
      if (img.complete && img.naturalWidth) size();
      else img.addEventListener("load", size);
      trail.appendChild(img);
      pool.push(item);
    }

    /* Copie ivoire du conteneur texte, superposée à l'original */
    function placeCopy() {
      if (!copy) return;
      const h = hero.getBoundingClientRect();
      const r = content.getBoundingClientRect();
      copy.style.left = (r.left - h.left) + "px";
      copy.style.top = (r.top - h.top) + "px";
      copy.style.width = r.width + "px";
      copy.style.height = r.height + "px";
    }

    function buildCopy() {
      const c = content.cloneNode(true);
      c.removeAttribute("id");
      c.querySelectorAll("[id]").forEach(function (el) { el.removeAttribute("id"); });

      // Bouton retiré ; un bloc vide de même taille garde la mise en page identique.
      const btn = content.querySelector(".hero__btn");
      c.querySelectorAll(".hero__btn").forEach(function (el) {
        const gap = document.createElement("span");
        gap.style.display = "block";
        gap.style.width = (btn ? btn.offsetWidth : 0) + "px";
        gap.style.height = (btn ? btn.offsetHeight : 0) + "px";
        el.replaceWith(gap);
      });

      // <h1> → <div> avec les mêmes classes : un seul h1 dans la page.
      c.querySelectorAll("h1").forEach(function (h1) {
        const div = document.createElement("div");
        div.className = h1.className;
        div.innerHTML = h1.innerHTML;
        h1.replaceWith(div);
      });

      c.classList.add("hero__copy");
      c.setAttribute("aria-hidden", "true");

      if (copy) {
        c.style.clipPath = copy.style.clipPath || HIDDEN;
        if (copy.classList.contains("is-leaving")) c.classList.add("is-leaving");
        copy.replaceWith(c);
      } else {
        c.style.clipPath = HIDDEN;
        hero.appendChild(c);
      }
      copy = c;
      placeCopy();
    }

    function clip() {
      if (!active || !copy) return;
      const i = active.el.getBoundingClientRect();
      const c = copy.getBoundingClientRect();
      const t = Math.max(0, i.top - c.top);
      const r = Math.max(0, c.right - i.right);
      const b = Math.max(0, c.bottom - i.bottom);
      const l = Math.max(0, i.left - c.left);
      copy.style.clipPath = "inset(" + t + "px " + r + "px " + b + "px " + l + "px)";
    }

    // Boucle rAF : tourne tant qu'une image est visible (suit aussi le scroll).
    function loop() {
      if (!active) { raf = null; return; }
      clip();
      raf = requestAnimationFrame(loop);
    }
    function startLoop() {
      if (raf === null) raf = requestAnimationFrame(loop);
    }

    function cancelLeave() {
      if (leaveTimer === null) return;
      clearTimeout(leaveTimer);
      leaveTimer = null;
      if (active) active.el.classList.remove("is-leaving");
      if (copy) copy.classList.remove("is-leaving");
    }

    function show(x, y) {
      cancelLeave();
      const item = pool[next];
      next = (next + 1) % pool.length;

      // Une seule image : la précédente est masquée avant d'afficher la nouvelle.
      if (active && active !== item) active.el.classList.remove("is-on", "is-leaving");

      const maxX = Math.max(0, hero.clientWidth - item.w);
      const maxY = Math.max(0, hero.clientHeight - item.h);
      const left = Math.min(maxX, Math.max(0, x - item.w / 2));
      const top = Math.min(maxY, Math.max(0, y - item.h / 2));
      item.el.style.transform = "translate3d(" + left + "px," + top + "px,0)";
      item.el.classList.add("is-on");
      active = item;
      clip();
      startLoop();
    }

    function leave() {
      last = null;
      if (!active || leaveTimer !== null) return;
      active.el.classList.add("is-leaving");
      if (copy) copy.classList.add("is-leaving");
      leaveTimer = setTimeout(function () {
        leaveTimer = null;
        if (active) active.el.classList.remove("is-on", "is-leaving");
        active = null;
        if (copy) {
          copy.style.clipPath = HIDDEN;
          copy.classList.remove("is-leaving");
        }
      }, 300);
    }

    hero.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (!last) { last = { x: x, y: y }; return; }
      if (Math.hypot(x - last.x, y - last.y) < STEP) return;
      last = { x: x, y: y };
      show(x, y);
    });
    hero.addEventListener("pointerleave", leave);

    buildCopy();
    document.addEventListener("hof:lang", buildCopy);
    if ("ResizeObserver" in window) new ResizeObserver(buildCopy).observe(content);
    window.addEventListener("resize", placeCopy);
  }

  setLang(lang);
})();
