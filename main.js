/* C.F.C.P Marchica v2. JavaScript clásico, sin librerías. */
(function () {
  "use strict";

  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var SVGNS = "http://www.w3.org/2000/svg";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var captura = /[?&]captura\b/.test(location.search);
  if (captura) root.classList.add("captura");
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }
  function fill(str, map) { return String(str).replace(/\{(\w+)\}/g, function (_, k) { return map[k] != null ? map[k] : ""; }); }
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* modo privado */ } }
  };
  function el(tag, attrs, parent) {
    var n = doc.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  var WA = "212755846785";
  var HOURS = { open: 9, close: 17, days: [1, 2, 3, 4, 5, 6] };

  /* ---------- Textos que pinta el JavaScript ---------- */
  var FR = {
    "open": "Ouvert",
    "closed": "Fermé",
    "closes": "Ferme à {h} h",
    "opens": "Ouvre à {h} h",
    "opensTomorrow": "Ouvre demain à {h} h",
    "opensDay": "Ouvre {d} à {h} h",
    "days": ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
    "docs.1": "Un document, c'est un début.",
    "docs.2": "La moitié du chemin.",
    "docs.3": "Plus qu'un document.",
    "docs.4": "Dossier prêt : passez nous voir.",
    "map.back": "Revenir à la photo",
    "map.title": "Carte : C.F.C.P Marchica, Nador",
    "today.open": "ouvert",
    "today.closed": "fermé"
  };
  var MSG_FR = {
    hello: "Bonjour C.F.C.P Marchica",
    me: ", je m'appelle {n}",
    want: "Je souhaite {o}",
    forma: " pour la formation « {f} »",
    nsp: " ; je ne sais pas encore quelle formation choisir",
    objets: {
      inscription: "m'inscrire",
      infos: "avoir des informations",
      session: "connaître la date de la prochaine session",
      tarifs: "connaître vos tarifs"
    },
    formations: {
      taxi: "taxi",
      minibus: "minibus (transport touristique et du personnel)",
      autocar: "autocar (voyageurs)",
      poids: "poids lourd (marchandises)"
    }
  };
  var AR = window.CFC_AR || null;
  if (AR && AR.js) { AR.js["today.open"] = "مفتوح"; AR.js["today.closed"] = "مغلق"; }

  var lang = root.lang === "ar" && AR ? "ar" : "fr";
  var listeners = [];
  function t(key, map) {
    var src = lang === "ar" && AR ? AR.js : FR;
    var v = src[key] != null ? src[key] : FR[key];
    return map ? fill(v, map) : v;
  }
  function msgPack() { return lang === "ar" && AR ? AR.msg : MSG_FR; }
  function onLang(fn) { listeners.push(fn); }

  /* ---------- Idioma: francés (original del HTML) y árabe ---------- */
  var frTitle = doc.title;
  function captureFr() {
    $$("[data-i18n]").forEach(function (n) { n.__fr = n.innerHTML; });
    $$("[data-i18n-attr]").forEach(function (n) {
      n.__frAttr = {};
      n.getAttribute("data-i18n-attr").split(",").forEach(function (pair) {
        var a = pair.split(":")[0];
        n.__frAttr[a] = n.getAttribute(a);
      });
    });
  }
  function loadArFonts() {
    if ($("link[data-ar-fonts]")) return;
    var l = doc.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@500;600;700&family=Noto+Sans+Arabic:wght@400;500;600&display=swap";
    l.setAttribute("data-ar-fonts", "");
    doc.head.appendChild(l);
  }
  function applyLang(next, animate) {
    lang = next === "ar" && AR ? "ar" : "fr";
    if (lang === "ar") loadArFonts();
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    var page = lang === "ar" ? AR.page : null;
    $$("[data-i18n]").forEach(function (n) {
      var k = n.getAttribute("data-i18n");
      n.innerHTML = page && page[k] != null ? page[k] : n.__fr;
    });
    $$("[data-i18n-attr]").forEach(function (n) {
      n.getAttribute("data-i18n-attr").split(",").forEach(function (pair) {
        var p = pair.split(":"), a = p[0], k = p[1];
        n.setAttribute(a, page && page[k] != null ? page[k] : n.__frAttr[a]);
      });
    });
    doc.title = lang === "ar" ? AR.title : frTitle;
    $$("[data-set-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-set-lang") === lang ? "true" : "false"); });
    listeners.forEach(function (fn) { safe(fn, "lang"); });
    if (animate && !reduced) recompose();
  }
  /* Al cambiar de idioma, los titulares visibles se recomponen fila a fila */
  function recompose() {
    var vh = window.innerHeight, r = 0;
    $$("[data-recompose], .chapter__btn, .vehicle h3, .step h3").forEach(function (n) {
      var b = n.getBoundingClientRect();
      if (b.bottom < 0 || b.top > vh) return;
      n.classList.remove("recompose");
      void n.offsetWidth;
      n.style.setProperty("--r", r++);
      n.classList.add("recompose");
    });
    $$("main p, .hdr__nav a").forEach(function (n) {
      var b = n.getBoundingClientRect();
      if (b.bottom < 0 || b.top > vh) return;
      n.classList.remove("refade"); void n.offsetWidth; n.classList.add("refade");
    });
  }
  function initI18n() {
    captureFr();
    if (lang === "ar") applyLang("ar", false);
    $$("[data-set-lang]").forEach(function (b) {
      b.addEventListener("click", function () {
        var next = b.getAttribute("data-set-lang");
        if (next === lang) return;
        store.set("cfc-lang", next);
        applyLang(next, true);
      });
    });
  }

  /* ---------- Hora de Nador ---------- */
  var DAYMAP = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function nadorNow() {
    var d = new Date();
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Casablanca", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      return { day: DAYMAP[o.weekday], h: parseInt(o.hour, 10) % 24, m: parseInt(o.minute, 10) };
    } catch (e) {
      return { day: d.getDay(), h: d.getHours(), m: d.getMinutes() };
    }
  }
  function status(now) {
    var mins = now.h * 60 + now.m;
    var openToday = HOURS.days.indexOf(now.day) !== -1;
    if (openToday && mins >= HOURS.open * 60 && mins < HOURS.close * 60) {
      return { open: true, detail: t("closes", { h: HOURS.close }) };
    }
    if (openToday && mins < HOURS.open * 60) return { open: false, detail: t("opens", { h: HOURS.open }) };
    for (var i = 1; i <= 7; i++) {
      var d = (now.day + i) % 7;
      if (HOURS.days.indexOf(d) !== -1) {
        return { open: false, detail: i === 1 ? t("opensTomorrow", { h: HOURS.open }) : t("opensDay", { d: t("days")[d], h: HOURS.open }) };
      }
    }
    return { open: false, detail: "" };
  }
  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };

  /* ---------- Disco de la portada ---------- */
  function polar(r, hours) {
    var a = (hours / 24) * Math.PI * 2 - Math.PI / 2;
    return [200 + r * Math.cos(a), 200 + r * Math.sin(a)];
  }
  function arcPath(r, h0, h1) {
    var p0 = polar(r, h0), p1 = polar(r, h1);
    var large = (h1 - h0) > 12 ? 1 : 0;
    return "M" + p0[0].toFixed(2) + " " + p0[1].toFixed(2) + " A" + r + " " + r + " 0 " + large + " 1 " + p1[0].toFixed(2) + " " + p1[1].toFixed(2);
  }
  function initDisc() {
    var svg = $("[data-disc-svg]");
    if (!svg) return;
    el("circle", { "class": "d-bezel", cx: 200, cy: 200, r: 194 }, svg);
    var ticks = el("g", {}, svg);
    for (var q = 0; q < 96; q++) {
      var hour = q / 4, isH = q % 4 === 0;
      var a = polar(186, hour), b = polar(isH ? 172 : 179, hour);
      el("line", { "class": "d-tick" + (isH ? " d-tick--h" : ""), x1: a[0].toFixed(2), y1: a[1].toFixed(2), x2: b[0].toFixed(2), y2: b[1].toFixed(2) }, ticks);
    }
    for (var h = 0; h < 24; h += 2) {
      var p = polar(158, h);
      var tx = el("text", { "class": "d-num", x: p[0].toFixed(2), y: p[1].toFixed(2) }, svg);
      tx.textContent = h;
    }
    el("circle", { "class": "d-track", cx: 200, cy: 200, r: 133 }, svg);
    var openArc = el("path", { "class": "d-open", d: arcPath(133, HOURS.open, HOURS.close), pathLength: 1, "stroke-dasharray": "1 1" }, svg);
    var closedArc = el("path", { "class": "d-closed", d: arcPath(133, HOURS.open, HOURS.close) }, svg);
    var trace = el("path", { "class": "d-trace", d: "", pathLength: 1, "stroke-dasharray": "1 1" }, svg);
    el("circle", { "class": "d-face", cx: 200, cy: 200, r: 106 }, svg);
    var hand = el("g", { "class": "d-hand", style: "transform-origin:200px 200px" }, svg);
    el("line", { "class": "d-needle", x1: 200, y1: 92, x2: 200, y2: 18 }, hand);
    el("circle", { "class": "d-pulse", cx: 200, cy: 67, r: 6 }, hand);
    el("circle", { "class": "d-needle-tip", cx: 200, cy: 67, r: 6 }, hand);
    var sec = el("g", { "class": "d-sec" }, svg);
    el("circle", { "class": "d-sec-dot", cx: 200, cy: 10, r: 3.2 }, sec);
    sec.style.animationDelay = "-" + new Date().getSeconds() + "s";

    var stateEl = $("[data-disc-state]"), detailEl = $("[data-disc-detail]"), clockEl = $("[data-disc-clock]"), clockWrap = $("[data-disc-clock-wrap]");
    stateEl.removeAttribute("data-i18n");
    detailEl.removeAttribute("data-i18n");
    var first = true;

    function update() {
      var now = nadorNow();
      var st = status(now);
      var openToday = HOURS.days.indexOf(now.day) !== -1;
      var hNow = now.h + now.m / 60;
      stateEl.textContent = st.open ? t("open") : t("closed");
      stateEl.classList.toggle("is-open", st.open);
      detailEl.textContent = st.detail;
      clockEl.textContent = pad2(now.h) + ":" + pad2(now.m);
      clockWrap.hidden = false;
      openArc.style.display = openToday ? "" : "none";
      closedArc.style.display = openToday ? "none" : "";
      trace.setAttribute("d", hNow > 0.05 ? arcPath(118, 0, Math.min(hNow, 23.99)) : "");
      var deg = (hNow / 24) * 360;
      if (first && !reduced && !captura) {
        hand.style.transform = "rotate(0deg)";
        openArc.style.strokeDashoffset = "1";
        trace.style.strokeDashoffset = "1";
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            hand.style.transform = "rotate(" + deg + "deg)";
            openArc.style.strokeDashoffset = "0";
            trace.style.strokeDashoffset = "0";
          });
        });
      } else {
        hand.style.transform = "rotate(" + deg + "deg)";
        openArc.style.strokeDashoffset = "0";
        trace.style.strokeDashoffset = "0";
      }
      first = false;
    }
    update();
    setInterval(update, 30000);
    onLang(update);

    /* tabla de horarios: el día de hoy */
    var rows = $$("[data-hours] tr");
    function today() {
      var now = nadorNow(), st = status(now);
      rows.forEach(function (r) {
        var on = Number(r.getAttribute("data-day")) === now.day;
        var th = r.querySelector("th");
        r.classList.toggle("is-today", on);
        r.classList.toggle("is-open", on && st.open);
        if (on) { r.setAttribute("aria-current", "date"); th.setAttribute("data-now", st.open ? t("today.open") : t("today.closed")); }
        else { r.removeAttribute("aria-current"); th.removeAttribute("data-now"); }
      });
    }
    today();
    setInterval(today, 60000);
    onLang(today);
  }

  /* ---------- Vídeo de la portada: solo si se ve y sin ahorro de datos ---------- */
  function initVideo() {
    var v = $("[data-hero-video]");
    if (!v) return;
    var saveData = navigator.connection && navigator.connection.saveData;
    if (reduced || saveData || captura) return;
    var visible = false;
    function inView() { var r = v.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight; }
    function sync() {
      if ((visible || inView()) && !doc.hidden) {
        if (v.preload !== "auto") { v.preload = "auto"; v.load(); }
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) v.pause();
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); }, { threshold: .15 }).observe(v);
    } else { visible = true; sync(); }
    doc.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", sync);
  }

  /* ---------- Cabecera: menú en móvil y sección actual ---------- */
  function initHeader() {
    var btn = $("[data-menu-btn]"), menu = $("[data-menu]");
    function close(focus) {
      menu.hidden = true; btn.setAttribute("aria-expanded", "false");
      if (focus) btn.focus();
    }
    btn.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open; btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) { var f = $("a", menu); if (f) f.focus(); }
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(false); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) close(true); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1080 && !menu.hidden) close(false); });

    if (!("IntersectionObserver" in window)) return;
    var links = $$(".hdr__nav a");
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        var a = map[e.target.id];
        if (a) a.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["accueil", "formations", "programme", "centre", "inscription", "contact"].forEach(function (id) { var s = doc.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- Lámina de vehículos: resaltar el que se mira ---------- */
  function initPlate() {
    var items = $$("[data-vehicle]");
    function set(v) {
      $$(".plate__v").forEach(function (g) { g.classList.toggle("is-on", g.getAttribute("data-v") === v); });
      $$(".plate__leaders [data-l]").forEach(function (l) { l.classList.toggle("is-on", l.getAttribute("data-l") === v); });
      items.forEach(function (li) { li.classList.toggle("is-on", li.getAttribute("data-vehicle") === v); });
    }
    items.forEach(function (li) {
      var v = li.getAttribute("data-vehicle");
      li.addEventListener("pointerenter", function () { set(v); });
      li.addEventListener("pointerleave", function () { set(null); });
      li.addEventListener("focusin", function () { set(v); });
      li.addEventListener("focusout", function () { set(null); });
    });
  }

  /* ---------- Disco del programa: cuatro sectores, cuatro capítulos ---------- */
  function initProgramme() {
    var svg = $("[data-pdisc]");
    var btns = $$("[data-chap]");
    if (!svg || !btns.length) return;
    var ICONS = ["#i-check-list", "#i-wrench", "#i-road", "#i-aid"];
    function sector(r, a0, a1) {
      var toXY = function (deg) { var a = (deg - 90) * Math.PI / 180; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; };
      var p0 = toXY(a0), p1 = toXY(a1);
      return "M" + p0[0].toFixed(2) + " " + p0[1].toFixed(2) + " A" + r + " " + r + " 0 0 1 " + p1[0].toFixed(2) + " " + p1[1].toFixed(2);
    }
    el("circle", { "class": "p-ring", cx: 200, cy: 200, r: 196 }, svg);
    var sectors = [], icons = [];
    for (var i = 0; i < 4; i++) {
      var s = el("path", { "class": "p-sector", d: sector(160, i * 90 + 2.5, i * 90 + 87.5), "data-i": i }, svg);
      sectors.push(s);
      var mid = (i * 90 + 45 - 90) * Math.PI / 180;
      var cx = 200 + 160 * Math.cos(mid), cy = 200 + 160 * Math.sin(mid);
      var u = el("use", { href: ICONS[i], x: (cx - 13).toFixed(2), y: (cy - 13).toFixed(2), width: 26, height: 26, "class": "p-ico" }, svg);
      icons.push(u);
    }
    el("circle", { "class": "p-face", cx: 200, cy: 200, r: 126 }, svg);
    for (var k = 0; k < 96; k++) {
      var deg = k * 3.75, isQ = k % 24 === 0;
      var a = (deg - 90) * Math.PI / 180;
      el("line", { "class": "p-tick" + (isQ ? " p-tick--q" : ""), x1: (200 + 120 * Math.cos(a)).toFixed(2), y1: (200 + 120 * Math.sin(a)).toFixed(2), x2: (200 + (isQ ? 106 : 113) * Math.cos(a)).toFixed(2), y2: (200 + (isQ ? 106 : 113) * Math.sin(a)).toFixed(2) }, svg);
    }
    var hand = el("g", { "class": "p-hand" }, svg);
    el("path", { "class": "p-index", d: "M200 82 L193 96 L207 96 Z" }, hand);

    var face = doc.createElement("div");
    face.className = "pdisc-face";
    face.innerHTML = '<svg class="ico" aria-hidden="true"><use href="' + ICONS[0] + '"/></svg><span></span>';
    svg.parentNode.appendChild(face);
    var faceUse = $("use", face), faceTxt = $("span", face);
    var current = 0, turns = 0;

    function select(n, focus) {
      var prev = current;
      current = n;
      btns.forEach(function (b, j) {
        var on = j === n;
        b.setAttribute("aria-expanded", on ? "true" : "false");
        var panel = doc.getElementById(b.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      sectors.forEach(function (s, j) { s.classList.toggle("is-on", j === n); });
      icons.forEach(function (u, j) { u.classList.toggle("is-on", j === n); });
      /* la aguja siempre gira hacia delante, como en el disco */
      if (n < prev) turns++;
      hand.style.transform = "rotate(" + (turns * 360 + n * 90 + 45) + "deg)";
      faceUse.setAttribute("href", ICONS[n]);
      face.classList.remove("is-swap"); void face.offsetWidth; face.classList.add("is-swap");
      faceTxt.textContent = $("span", btns[n]).textContent;
      if (focus) btns[n].focus();
    }
    btns.forEach(function (b, j) { b.addEventListener("click", function () { select(j); }); });
    sectors.forEach(function (s, j) { s.addEventListener("click", function () { select(j); }); });
    onLang(function () { faceTxt.textContent = $("span", btns[current]).textContent; });
    select(0);
  }

  /* ---------- Expediente: lo que ya tiene ---------- */
  function initDocs() {
    var box = $("[data-docs]");
    if (!box) return;
    var inputs = $$("input[type=checkbox]", box), count = $("[data-docs-count]", box), msg = $("[data-docs-msg]", box);
    function update() {
      var n = inputs.filter(function (i) { return i.checked; }).length;
      count.textContent = n;
      $$(".gauge i", box).forEach(function (s, k) { s.classList.toggle("is-on", k < n); });
      box.classList.toggle("is-complete", n === 4);
      if (n === 0) {
        msg.setAttribute("data-i18n", "docs.0");
        msg.innerHTML = lang === "ar" && AR ? AR.page["docs.0"] : msg.__fr;
      } else {
        msg.removeAttribute("data-i18n");
        msg.textContent = t("docs." + n);
      }
    }
    inputs.forEach(function (i) { i.addEventListener("change", update); });
    onLang(update);
  }

  /* ---------- Mensaje de WhatsApp ---------- */
  function initComposer() {
    var form = $("[data-composer]");
    if (!form) return;
    var select = $("[data-formation-select]", form), name = $("[data-name-input]", form), extra = $("[data-wa-msg]", form), preview = $("[data-wa-preview]", form);
    function build() {
      var M = msgPack();
      var objet = (($("input[name=objet]:checked", form) || {}).value) || "inscription";
      var f = select.value;
      var n = name.value.trim();
      var txt = M.hello + (n ? fill(M.me, { n: n }) : "") + ". " + fill(M.want, { o: M.objets[objet] });
      txt += f === "nsp" ? M.nsp : fill(M.forma, { f: M.formations[f] });
      txt += ".";
      var x = extra.value.trim();
      if (x) txt += "\n\n" + x;
      return txt;
    }
    function render() { preview.textContent = build(); }
    form.addEventListener("input", render);
    form.addEventListener("change", render);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(build());
      var w = window.open(url, "_blank", "noopener");
      if (!w) location.href = url;
    });
    $$("[data-choose]").forEach(function (a) {
      a.addEventListener("click", function () {
        select.value = a.getAttribute("data-choose");
        var r = $("input[name=objet][value=" + (select.value === "nsp" ? "infos" : "inscription") + "]", form);
        if (r) r.checked = true;
        render();
      });
    });
    onLang(render);
    render();
  }

  /* ---------- Mapa bajo demanda en lugar de la foto del edificio ---------- */
  function initMap() {
    var btn = $("[data-map-btn]"), slot = $("[data-map-slot]");
    if (!btn || !slot) return;
    var img = $("img", slot), frame = null, label = $("span", btn), showing = false;
    btn.addEventListener("click", function () {
      showing = !showing;
      if (showing) {
        if (!frame) {
          frame = doc.createElement("iframe");
          frame.src = "https://www.google.com/maps?q=35.1509418,-2.9121367&z=16&output=embed";
          frame.loading = "lazy";
          frame.referrerPolicy = "no-referrer-when-downgrade";
          slot.insertBefore(frame, img);
        }
        frame.title = t("map.title");
        frame.hidden = false; img.hidden = true;
        label.removeAttribute("data-i18n");
        label.textContent = t("map.back");
      } else {
        frame.hidden = true; img.hidden = false;
        label.setAttribute("data-i18n", "c.map");
        label.innerHTML = lang === "ar" && AR ? AR.page["c.map"] : label.__fr;
      }
      btn.setAttribute("aria-pressed", showing ? "true" : "false");
    });
    onLang(function () { if (showing) { label.textContent = t("map.back"); frame.title = t("map.title"); } });
  }

  /* ---------- Visor de fotos ---------- */
  function initLightbox() {
    var dlg = $("[data-lightbox-dialog]");
    var btns = $$("[data-lightbox]");
    if (!dlg || !btns.length || typeof dlg.showModal !== "function") return;
    var img = $("[data-lightbox-img]", dlg), cap = $("[data-lightbox-cap]", dlg), idx = 0, opener = null;
    function big(i) {
      var im = $("img", btns[i]);
      var set = (im.getAttribute("srcset") || "").split(",").map(function (s) { return s.trim().split(" ")[0]; }).filter(Boolean);
      return set.length ? set[set.length - 1] : im.src;
    }
    function show(i) {
      idx = (i + btns.length) % btns.length;
      var im = $("img", btns[idx]);
      img.src = big(idx);
      img.alt = im.alt;
      cap.textContent = $("figcaption", btns[idx].parentNode).textContent;
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { opener = b; show(i); dlg.showModal(); });
    });
    $("[data-lightbox-prev]", dlg).addEventListener("click", function () { show(idx - 1); });
    $("[data-lightbox-next]", dlg).addEventListener("click", function () { show(idx + 1); });
    $("[data-lightbox-close]", dlg).addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", function (e) {
      var rtl = root.dir === "rtl";
      if (e.key === "ArrowLeft") show(idx + (rtl ? 1 : -1));
      if (e.key === "ArrowRight") show(idx + (rtl ? -1 : 1));
    });
    dlg.addEventListener("close", function () { if (opener) opener.focus(); });
  }

  /* ---------- Apariciones al hacer scroll ---------- */
  function initReveal() {
    var groups = [
      [".sec__head", 0], [".vehicle", 1], [".formations__help", 0], [".programme__disc", 0], [".programme__body > *", 1],
      [".mosaic__intro", 0], [".ph", 1], [".dossier", 0], [".regles h2", 0], [".rule", 1], [".regles .link", 0],
      [".contact__visual", 0], [".contact__info > *", 1], [".composer", 0], [".write__photo", 0], [".foot__grid > *", 1]
    ];
    var targets = [];
    groups.forEach(function (g) {
      $$(g[0]).forEach(function (n, i) {
        n.setAttribute("data-reveal", "");
        if (g[1]) n.style.setProperty("--i", i % 6);
        targets.push(n);
      });
    });
    var special = $$(".plate, .axis, .steps, .ruler, .rule, .contact__photo, .dossier");
    if (reduced || captura || !("IntersectionObserver" in window)) {
      targets.concat(special).forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
      /* solo se esconde lo que está fuera de pantalla cuando el observador ya ha respondido:
         si nunca responde, todo queda visible */
      root.classList.add("reveal-on");
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.05 });
    var all = targets.concat(special);
    all.forEach(function (n) { io.observe(n); });
    /* respaldo: si el observador no avisa (pestaña en segundo plano, navegador antiguo),
       se muestra lo que ya está a la vista */
    var timer = setInterval(function () {
      var pending = all.filter(function (n) { return !n.classList.contains("is-in"); });
      if (!pending.length) { clearInterval(timer); return; }
      var vh = window.innerHeight;
      pending.forEach(function (n) {
        var b = n.getBoundingClientRect();
        if (b.bottom > 0 && b.top < vh * 0.92) { n.classList.add("is-in"); io.unobserve(n); }
      });
    }, 700);
  }

  /* ---------- Eje de la inscripción (escala como la del disco) ---------- */
  function initAxis() {
    var svg = $("[data-axis-svg]");
    if (!svg) return;
    el("line", { "class": "a-base", x1: 0, y1: 12, x2: 1000, y2: 12 }, svg);
    for (var i = 0; i <= 48; i++) {
      var x = i * (1000 / 48);
      el("line", { "class": "a-tick", x1: x.toFixed(2), y1: 12, x2: x.toFixed(2), y2: i % 4 === 0 ? 4 : 8 }, svg);
    }
    el("line", { "class": "a-run", x1: 125, y1: 12, x2: 875, y2: 12 }, svg);
    [125, 375, 625, 875].forEach(function (x) {
      el("line", { "class": "a-tick a-tick--h", x1: x, y1: 0, x2: x, y2: 24 }, svg);
    });
  }

  safe(initI18n, "i18n");
  safe(initDisc, "disc");
  safe(initVideo, "video");
  safe(initHeader, "header");
  safe(initPlate, "plate");
  safe(initProgramme, "programme");
  safe(initDocs, "docs");
  safe(initComposer, "composer");
  safe(initMap, "map");
  safe(initLightbox, "lightbox");
  safe(initAxis, "axis");
  safe(initReveal, "reveal");
  safe(function () { $$("[data-year]").forEach(function (n) { n.textContent = new Date().getFullYear(); }); }, "year");
})();
