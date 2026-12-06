(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var EN = window.I18N_EN || {};
  var root = document.documentElement;
  var AR = {}; // captured from the HTML on load
  var lang = "ar";

  /* ---------- language ---------- */
  var textNodes = document.querySelectorAll("[data-i18n]");
  textNodes.forEach(function (el) { AR[el.getAttribute("data-i18n")] = el.innerHTML; });
  document.querySelectorAll("[data-i18n-alt]").forEach(function (el) { AR[el.getAttribute("data-i18n-alt")] = el.getAttribute("alt"); });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (el) { AR[el.getAttribute("data-i18n-aria")] = el.getAttribute("aria-label"); });
  Object.assign(AR, window.I18N_AR_EXTRA || {});

  function t(key) { var d = lang === "en" ? EN : AR; return d[key] != null ? d[key] : AR[key]; }

  function setLang(next) {
    lang = next === "en" ? "en" : "ar";
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    textNodes.forEach(function (el) {
      var v = t(el.getAttribute("data-i18n"));
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) { el.alt = t(el.getAttribute("data-i18n-alt")); });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });
    var arrow = document.querySelector(".btn-primary .arrow");
    if (arrow) arrow.textContent = "←";
    document.title = lang === "ar" ? "كرم جابر | Karam Jaber" : "Karam Jaber | Media Buyer";
    var btn = document.getElementById("lang-toggle");
    if (btn) { btn.textContent = lang === "ar" ? "EN" : "عربي"; btn.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية"); }
    try { localStorage.setItem("kj-lang", lang); } catch (e) {}
    splitTitle();
  }

  /* Wrap each word of the hero headline so the words can tilt in one by one. */
  function splitTitle() {
    var title = document.querySelector(".hero-title");
    if (!title) return;
    var i = 0, frag = document.createDocumentFragment(), last = null, glued = false;
    Array.prototype.slice.call(title.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { glued = false; frag.appendChild(document.createTextNode(part)); return; }
          // punctuation stuck to the previous word (e.g. the comma after <em>) stays with it
          if (glued && last) { last.appendChild(document.createTextNode(part)); glued = false; return; }
          var s = document.createElement("span");
          s.className = "w"; s.style.setProperty("--i", i++); s.textContent = part;
          frag.appendChild(s); last = s; glued = true;
        });
      } else {
        var w = document.createElement("span");
        w.className = "w"; w.style.setProperty("--i", i++);
        w.appendChild(node);
        frag.appendChild(w); last = w; glued = true;
      }
    });
    title.innerHTML = "";
    title.appendChild(frag);
  }

  var saved = null;
  try { saved = localStorage.getItem("kj-lang"); } catch (e) {}
  setLang(saved || cfg.defaultLang || "ar");

  document.getElementById("lang-toggle").addEventListener("click", function () {
    setLang(lang === "ar" ? "en" : "ar");
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");
  function closeMenu() { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- contact details ---------- */
  // Only show contact details that are real. Placeholder values from the template are ignored,
  // so the live site never sends visitors to a made-up number.
  var PLACEHOLDERS = ["962790000000", "hello@yourdomain.com"];
  var waDigits = String(cfg.whatsapp || "").replace(/\D/g, "");
  var hasWA = waDigits.length >= 8 && PLACEHOLDERS.indexOf(waDigits) === -1;
  var email = String(cfg.email || "").trim();
  var hasEmail = /.+@.+\..+/.test(email) && PLACEHOLDERS.indexOf(email) === -1;
  var waBase = "https://wa.me/" + waDigits;
  if (hasWA) {
    document.getElementById("wa-direct").href = waBase;
    document.getElementById("wa-direct").hidden = false;
    document.getElementById("phone-text").textContent = cfg.whatsappDisplay || ("+" + waDigits);
    document.getElementById("row-whatsapp").hidden = false;
  }
  if (hasEmail) {
    document.getElementById("email-text").textContent = email;
    document.getElementById("row-email").hidden = false;
  }

  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var src = document.getElementById(btn.getAttribute("data-copy"));
      var text = src ? src.textContent : "";
      var done = function () {
        btn.textContent = t("copied");
        setTimeout(function () { btn.textContent = t("copy"); }, 1600);
      };
      var fallback = function () {
        var r = document.createRange(); r.selectNodeContents(src);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else { fallback(); }
    });
  });

  /* ---------- form → WhatsApp message ---------- */
  var form = document.getElementById("contact-form");
  var errorEl = document.getElementById("form-error");
  var resultEl = document.getElementById("form-result");
  var sendLink = document.getElementById("wa-send");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    var required = [f.name, f.phone, f.message];
    var ok = true;
    required.forEach(function (input) {
      var bad = !input.value.trim();
      input.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad) ok = false;
    });
    errorEl.hidden = ok;
    if (!ok) { resultEl.hidden = true; required.filter(function (i) { return !i.value.trim(); })[0].focus(); return; }

    var L = lang === "ar"
      ? ["مرحباً كرم، عندي طلب تواصل:", "الاسم", "المشروع", "الهاتف", "الرابط", "الاحتياج"]
      : ["Hi Karam, I'd like to get in touch:", "Name", "Project", "Phone", "Link", "About the project"];
    var lines = [L[0], L[1] + ": " + f.name.value.trim()];
    if (f.project.value.trim()) lines.push(L[2] + ": " + f.project.value.trim());
    lines.push(L[3] + ": " + f.phone.value.trim());
    if (f.link.value.trim()) lines.push(L[4] + ": " + f.link.value.trim());
    lines.push(L[5] + ": " + f.message.value.trim());

    var text = lines.join("\n");
    var preview = document.getElementById("msg-preview");
    var copyMsg = document.getElementById("copy-msg");
    var ready = document.getElementById("form-ready");
    resultEl.hidden = false;
    if (hasWA) {
      sendLink.href = waBase + "?text=" + encodeURIComponent(text);
      sendLink.hidden = false; preview.hidden = true; copyMsg.hidden = true;
      ready.textContent = t("form.ready");
      sendLink.focus();
    } else {
      // No contact channel configured yet: show the message so the visitor can copy it.
      sendLink.hidden = true;
      preview.textContent = text; preview.hidden = false; copyMsg.hidden = false;
      ready.textContent = t("form.nowa");
      copyMsg.focus();
    }
  });

  document.getElementById("copy-msg").addEventListener("click", function () {
    var btn = this, pre = document.getElementById("msg-preview");
    var done = function () { btn.textContent = t("copied"); setTimeout(function () { btn.textContent = t("form.copymsg"); }, 1600); };
    var fallback = function () { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pre.textContent).then(done, fallback); else fallback();
  });

  /* ---------- angled scroll reveal + count-up ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  // stagger siblings: each item's delay comes from its position in its parent
  items.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.hasAttribute("data-reveal"); });
    el.style.setProperty("--i", Math.min(sibs.indexOf(el), 8));
  });

  function countUp(el) {
    var b = el.querySelector("b");
    if (!b || b.dataset.done) return;
    b.dataset.done = "1";
    var m = b.textContent.match(/(\d+)(.*)/);
    if (!m || reduce) return;
    var end = +m[1], suffix = m[2], t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / 900, 1);
      b.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function show(el) { el.classList.add("in"); if (el.closest(".facts")) countUp(el); }

  if (!reduce && "IntersectionObserver" in window) {
    var vh = window.innerHeight || 800;
    // anything already on screen at load is shown right away, so the first frame is complete
    items.forEach(function (el) { if (el.getBoundingClientRect().top < vh) show(el); });
    root.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { if (!el.classList.contains("in")) io.observe(el); });
  } else {
    items.forEach(show);
  }

  /* ---------- footer year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
