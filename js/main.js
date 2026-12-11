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

  /* ---------- Choisis ton fade : échelle de hauteurs + colonne en dégradé ---------- */
  const fades = Array.prototype.slice.call(document.querySelectorAll(".fade"));
  const desc = document.getElementById("fade-desc");
  const stage = document.querySelector(".fades__stage");
  const fadeInfo = document.getElementById("fade-info");
  const fadeName = fadeInfo ? fadeInfo.querySelector(".fades__name") : null;
  const fadeIndex = fadeInfo ? fadeInfo.querySelector(".fades__index") : null;

  function updateFadeDesc() {
    const active = fades.find(function (f) { return f.getAttribute("aria-pressed") === "true"; });
    if (active && desc) desc.textContent = active.getAttribute("data-desc-" + lang);
  }

  function selectFade(btn) {
    if (btn.getAttribute("aria-pressed") === "true") return;
    fades.forEach(function (f) { f.setAttribute("aria-pressed", String(f === btn)); });
    if (stage) {
      stage.style.setProperty("--fa", btn.style.getPropertyValue("--a").trim());
      stage.style.setProperty("--fb", btn.style.getPropertyValue("--b").trim());
    }
    if (fadeName) fadeName.textContent = btn.querySelector(".fade__name").textContent;
    if (fadeIndex) fadeIndex.textContent = btn.getAttribute("data-index");
    updateFadeDesc();
    if (fadeInfo) {
      fadeInfo.classList.remove("is-swap");
      void fadeInfo.offsetWidth;
      fadeInfo.classList.add("is-swap");
    }
  }

  fades.forEach(function (btn, i) {
    btn.addEventListener("click", function () { selectFade(btn); });
    btn.addEventListener("focus", function () { selectFade(btn); });
    // Flèches haut / bas : monter ou descendre sur l'échelle
    btn.addEventListener("keydown", function (e) {
      let next = null;
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = fades[i - 1];
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = fades[i + 1];
      if (next) {
        e.preventDefault();
        next.focus();
      }
    });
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

  /* ---------- Services : photo qui suit le curseur sur la liste ----------
     Même idée que le hero : la photo apparaît sous le texte et glisse vers
     le curseur. Au toucher, au clavier et avec prefers-reduced-motion,
     chaque ligne garde sa vignette. */
  const servicesSection = document.getElementById("services");
  const serviceList = servicesSection ? servicesSection.querySelector(".services__list") : null;
  const hoverMode = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

  if (serviceList && hoverMode.matches) {
    const rows = Array.prototype.slice.call(serviceList.querySelectorAll(".service"));
    const preview = document.createElement("div");
    preview.className = "services__preview";
    preview.setAttribute("aria-hidden", "true");
    servicesSection.appendChild(preview);
    let shots = [];

    // Les photos ne se chargent qu'au premier survol de la liste.
    function loadShots() {
      if (shots.length) return;
      shots = rows.map(function (row) {
        const source = row.querySelector("source");
        const img = document.createElement("img");
        img.alt = "";
        img.decoding = "async";
        img.src = source ? source.getAttribute("srcset") : row.querySelector("img").getAttribute("src");
        preview.appendChild(img);
        return img;
      });
    }
    serviceList.addEventListener("pointerenter", loadShots);

    let target = null;
    let pos = null;
    let raf = null;
    let current = -1;

    function setRow(index) {
      if (index === current) return;
      current = index;
      rows.forEach(function (r, i) { r.classList.toggle("is-active", i === index); });
      shots.forEach(function (s, i) { s.classList.toggle("is-current", i === index); });
    }

    function tick() {
      if (!pos) pos = { x: target.x, y: target.y };
      pos.x += (target.x - pos.x) * 0.16;
      pos.y += (target.y - pos.y) * 0.16;
      preview.style.transform = "translate(" + pos.x.toFixed(1) + "px," + pos.y.toFixed(1) + "px)";
      if (Math.abs(target.x - pos.x) > 0.3 || Math.abs(target.y - pos.y) > 0.3) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    }

    serviceList.addEventListener("pointermove", function (e) {
      if (!hoverMode.matches || e.pointerType !== "mouse") return;
      loadShots();
      const row = e.target.closest(".service");
      if (!row) return;
      const s = servicesSection.getBoundingClientRect();
      const w = preview.offsetWidth;
      const h = preview.offsetHeight;
      target = { x: e.clientX - s.left - w / 2, y: e.clientY - s.top - h / 2 };
      if (!preview.classList.contains("is-on")) pos = null;
      serviceList.classList.add("is-hovering");
      preview.classList.add("is-on");
      setRow(rows.indexOf(row));
      if (raf === null) raf = requestAnimationFrame(tick);
    });

    serviceList.addEventListener("pointerleave", function () {
      serviceList.classList.remove("is-hovering");
      preview.classList.remove("is-on");
      rows.forEach(function (r) { r.classList.remove("is-active"); });
      current = -1;
    });
  }

  /* ---------- Avis : la jauge se remplit à l'arrivée ---------- */
  const meter = document.querySelector(".meter");
  if (meter) {
    if (!reduceMotion && "IntersectionObserver" in window) {
      const mo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          meter.classList.add("is-in");
          mo.disconnect();
        }
      }, { threshold: 0.6 });
      mo.observe(meter);
    } else {
      meter.classList.add("is-in");
    }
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
    const MIN_GAP = 120;
    const LERP = 0.18;
    const HIDDEN = "inset(100%)";
    const pool = [];
    let next = 0;
    let active = null;
    let last = null;
    let copy = null;
    let raf = null;
    let outgoing = null;
    let inset = null;
    let copyOpacity = 0;
    let z = 0;
    let lastShow = 0;

    for (let i = 1; i <= 7; i++) {
      const img = new Image();
      img.src = "images/trail/trail-" + i + ".webp";
      img.alt = "";
      img.setAttribute("aria-hidden", "true");
      img.decoding = "async";
      img.className = "trail__img";
      const item = { el: img, w: 300, h: 200, outTimer: 0 };
      img.addEventListener("transitionend", function (e) {
        if (e.propertyName === "opacity" && img.classList.contains("is-out")) finishOut(item);
      });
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
        c.style.opacity = copy.style.opacity;
        copy.replaceWith(c);
      } else {
        c.style.clipPath = HIDDEN;
        hero.appendChild(c);
      }
      copy = c;
      placeCopy();
    }

    /* Valeurs de l'inset interpolées à chaque frame vers le rectangle de l'image */
    function targetInset(item) {
      const i = item.el.getBoundingClientRect();
      const c = copy.getBoundingClientRect();
      return [
        Math.max(0, i.top - c.top),
        Math.max(0, c.right - i.right),
        Math.max(0, c.bottom - i.bottom),
        Math.max(0, i.left - c.left)
      ];
    }

    function opacityOf(item) {
      return item ? parseFloat(getComputedStyle(item.el).opacity) || 0 : 0;
    }

    // Boucle rAF : tourne tant qu'une image est à l'écran (suit aussi le scroll).
    function frame() {
      const lead = active || outgoing;
      if (!lead) {
        raf = null;
        inset = null;
        copyOpacity = 0;
        if (copy) {
          copy.style.clipPath = HIDDEN;
          copy.style.opacity = "";
        }
        return;
      }
      if (copy) {
        const target = targetInset(lead);
        if (!inset) inset = target;
        else for (let k = 0; k < 4; k++) inset[k] += (target[k] - inset[k]) * LERP;
        copy.style.clipPath = "inset(" + inset.map(function (v) { return v.toFixed(2) + "px"; }).join(" ") + ")";
        // L'opacité suit l'image : apparition, puis sortie du hero. Pendant un fondu croisé
        // elle ne redescend pas (sinon le texte ivoire clignote entre deux images).
        copyOpacity = active && outgoing
          ? Math.max(copyOpacity, opacityOf(active))
          : opacityOf(lead);
        copy.style.opacity = String(copyOpacity);
      }
      raf = requestAnimationFrame(frame);
    }

    function startLoop() {
      if (raf === null) raf = requestAnimationFrame(frame);
    }

    // Fin du fondu de sortie : l'image est masquée (visibility: hidden).
    function finishOut(item) {
      clearTimeout(item.outTimer);
      item.el.classList.remove("is-out");
      if (outgoing === item) outgoing = null;
    }

    function startOut(item) {
      if (outgoing && outgoing !== item) finishOut(outgoing); // jamais plus de 2 images
      item.el.classList.remove("is-on");
      item.el.classList.add("is-out");
      outgoing = item;
      clearTimeout(item.outTimer);
      item.outTimer = setTimeout(function () { finishOut(item); }, 560); // filet si transitionend ne vient pas
    }

    function show(x, y) {
      const item = pool[next];
      next = (next + 1) % pool.length;

      if (outgoing === item) finishOut(item);
      if (active && active !== item) startOut(active);

      const maxX = Math.max(0, hero.clientWidth - item.w);
      const maxY = Math.max(0, hero.clientHeight - item.h);
      const left = Math.min(maxX, Math.max(0, x - item.w / 2));
      const top = Math.min(maxY, Math.max(0, y - item.h / 2));

      const el = item.el;
      clearTimeout(item.outTimer);
      el.classList.remove("is-on", "is-out");
      el.style.translate = left + "px " + top + "px";
      el.style.zIndex = String(++z); // la nouvelle image est toujours au-dessus
      el.classList.add("is-prep");   // opacité 0, échelle 1.04, sans transition
      void el.offsetWidth;
      el.classList.remove("is-prep");
      el.classList.add("is-on");     // → opacité 1, échelle 1
      active = item;
      startLoop();
    }

    function leave() {
      last = null;
      if (!active) return;
      startOut(active); // image et copie s'effacent ensemble (500 ms)
      active = null;
      startLoop();
    }

    hero.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (!last) { last = { x: x, y: y }; return; }
      if (Math.hypot(x - last.x, y - last.y) < STEP) return;
      const now = performance.now();
      if (now - lastShow < MIN_GAP) return;
      lastShow = now;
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
