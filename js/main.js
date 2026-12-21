/* =========================================================
   Hassaman State — Page « Bientôt disponible »
   Langues, logos des membres, particules dorées, animations
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Traductions (FR / EN) ---------- */
  var I18N = {
    fr: {
      pageTitle: "Hassaman State — Site bientôt disponible",
      brand: "Hassaman State",
      badge: "Consortium · Club d'affaires Le Diadème",
      headline: "Notre site sera bientôt disponible",
      intro: "Hassaman State réunit des entreprises partenaires au sein du club d'affaires Le Diadème. Nous préparons un nouvel espace pour vous présenter le consortium, ses membres et ses projets. Merci de votre patience.",
      status: "Site en préparation",
      scroll: "Découvrir nos membres",
      membersKicker: "Les entreprises du consortium",
      membersTitle: "Nos membres",
      membersAria: "Logos des entreprises membres",
      contactKicker: "Une question ? Écrivez-nous",
      contactTitle: "Nous contacter",
      phone: "Téléphone",
      email: "E-mail",
      address: "Adresse",
      addressValue: "Almadies, Rue Coris Bank, Dakar — Sénégal",
      rights: "Tous droits réservés.",
      logoAlt: "Logo Hassaman State",
      memberLogoAlt: "Logo de "
    },
    en: {
      pageTitle: "Hassaman State — Website coming soon",
      brand: "Hassaman State",
      badge: "Consortium · Le Diadème Business Club",
      headline: "Our website is coming soon",
      intro: "Hassaman State brings together partner companies within Le Diadème business club. We are preparing a new space to present the consortium, its members and its projects. Thank you for your patience.",
      status: "Website in progress",
      scroll: "Discover our members",
      membersKicker: "The companies of the consortium",
      membersTitle: "Our members",
      membersAria: "Logos of the member companies",
      contactKicker: "Any questions? Write to us",
      contactTitle: "Contact us",
      phone: "Phone",
      email: "Email",
      address: "Address",
      addressValue: "Almadies, Rue Coris Bank, Dakar — Senegal",
      rights: "All rights reserved.",
      logoAlt: "Hassaman State logo",
      memberLogoAlt: "Logo of "
    }
  };

  var currentLang = "fr";

  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* stockage indisponible */ }
  }

  function detectLang() {
    var params = new URLSearchParams(window.location.search);
    var fromUrl = params.get("lang");
    if (fromUrl === "fr" || fromUrl === "en") return fromUrl;
    var saved = storageGet("hs-lang");
    if (saved === "fr" || saved === "en") return saved;
    var nav = (navigator.language || "fr").toLowerCase();
    return nav.indexOf("fr") === 0 ? "fr" : "en";
  }

  function applyLang(lang) {
    var dict = I18N[lang] || I18N.fr;
    currentLang = lang;
    document.documentElement.lang = lang;
    document.title = dict.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      if (dict[key]) el.setAttribute("aria-label", dict[key]);
    });
    document.querySelectorAll(".lang__btn").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });

    var logo = document.querySelector(".hero__logo");
    if (logo) logo.alt = dict.logoAlt;
    document.querySelectorAll(".member__logo").forEach(function (img) {
      img.alt = dict.memberLogoAlt + img.getAttribute("data-name");
    });

    storageSet("hs-lang", lang);
  }

  function initLang() {
    document.querySelectorAll(".lang__btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-lang"));
      });
    });
    applyLang(detectLang());
  }

  /* ---------- Logo principal (repli si absent) ---------- */
  function initHeroLogo() {
    var logo = document.querySelector(".hero__logo");
    var wrap = document.querySelector(".hero__logo-wrap");
    if (!logo || !wrap) return;
    function fail() { wrap.classList.add("is-fallback"); }
    if (logo.complete && logo.naturalWidth === 0) fail();
    logo.addEventListener("error", fail);
  }

  /* ---------- Logos des membres (défilement) ---------- */
  function buildMember(member, hidden) {
    var item = document.createElement("div");
    item.className = "member";
    if (hidden) item.setAttribute("aria-hidden", "true");

    var frame = document.createElement("div");
    frame.className = "member__frame";

    var img = document.createElement("img");
    img.className = "member__logo";
    img.src = "./assets/membres/" + member.logo;
    img.alt = I18N[currentLang].memberLogoAlt + member.nom;
    img.setAttribute("data-name", member.nom);
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", function () {
      item.classList.add("is-fallback");
    });

    var fallback = document.createElement("span");
    fallback.className = "member__fallback";
    fallback.textContent = member.nom;

    frame.appendChild(img);
    frame.appendChild(fallback);

    var name = document.createElement("span");
    name.className = "member__name";
    name.textContent = member.nom;

    item.appendChild(frame);
    item.appendChild(name);
    return item;
  }

  function initMembers() {
    var track = document.getElementById("members-track");
    var list = document.getElementById("members-list");
    var members = window.HS_MEMBRES || [];
    if (!track || !members.length) return;

    // Deux passages identiques pour une boucle continue sans coupure.
    [false, true].forEach(function (hidden) {
      members.forEach(function (m) { track.appendChild(buildMember(m, hidden)); });
    });

    // Liste textuelle pour les lecteurs d'écran et le référencement.
    members.forEach(function (m) {
      var li = document.createElement("li");
      li.textContent = m.nom;
      list.appendChild(li);
    });

    // Vitesse constante quel que soit le nombre de membres.
    track.style.animationDuration = Math.max(30, members.length * 3.2) + "s";
  }

  /* ---------- Apparition au défilement ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    els.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i * 0.08, 0.6) + "s";
      io.observe(el);
    });
  }

  /* ---------- Particules dorées ---------- */
  function initParticles() {
    var canvas = document.getElementById("particles");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, particles = [], running = true, raf = null;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(90, Math.max(35, (w * h) / 22000)));
      particles = [];
      for (var i = 0; i < count; i++) particles.push(spawn(true));
    }

    function spawn(anywhere) {
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : h + 10,
        r: Math.random() * 1.6 + 0.4,
        vy: -(Math.random() * 0.35 + 0.08),
        vx: (Math.random() - 0.5) * 0.15,
        a: Math.random() * 0.6 + 0.2,
        t: Math.random() * Math.PI * 2
      };
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (!reduce) {
          p.t += 0.02;
          p.x += p.vx + Math.sin(p.t) * 0.12;
          p.y += p.vy;
          if (p.y < -10) particles[i] = p = spawn(false);
        }
        var flicker = reduce ? p.a : p.a * (0.7 + Math.sin(p.t * 2) * 0.3);
        ctx.beginPath();
        ctx.fillStyle = "rgba(232, 196, 108," + flicker.toFixed(3) + ")";
        ctx.shadowColor = "rgba(241, 213, 138, 0.8)";
        ctx.shadowBlur = p.r * 6;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce && running) raf = window.requestAnimationFrame(draw);
    }

    window.addEventListener("resize", function () { resize(); if (reduce) draw(); });
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running && !reduce) { window.cancelAnimationFrame(raf); raf = window.requestAnimationFrame(draw); }
    });

    resize();
    draw();
  }

  /* ---------- Année du pied de page ---------- */
  function initYear() {
    var y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  /* ---------- Application installable (service worker) ---------- */
  function initServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    var secure = window.location.protocol === "https:" || window.location.hostname === "localhost";
    if (!secure) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () { /* ignoré */ });
    });
  }

  initLang();
  initHeroLogo();
  initMembers();
  initReveal();
  initParticles();
  initYear();
  initServiceWorker();
})();
