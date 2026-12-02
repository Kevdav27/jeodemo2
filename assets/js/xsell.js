(function () {
  "use strict";
  var boxes = Array.prototype.slice.call(document.querySelectorAll("[data-xsell]"));
  if (!boxes.length) return;

  var FIRST_AFTER = 6000;
  var PAUSE = 1200;
  var SHOW_FOR = 9000;
  var GAP = 15000;
  var GAP_AFTER_CLOSE = 40000;
  var GAP_TIRED = 120000;
  var TIRED_AFTER = 3;

  function get(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} }
  function closes() { return parseInt(get("xsell-closes") || "0", 10); }
  function seenCount(box) { return parseInt(get("xsell-seen-" + box.getAttribute("data-xsell")) || "0", 10); }

  var current = null;
  var hideTimer = null;
  var paused = false;
  var tucked = false;
  var lastScroll = Date.now();
  var quietUntil = Date.now() + FIRST_AFTER;
  var shownHere = new Map();
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function chatOpen() { var c = document.querySelector("section.chat"); return !!(c && !c.hidden); }

  function triggers(box) {
    var out = [];
    (box.getAttribute("data-trigger") || "").split(",").forEach(function (sel) {
      sel = sel.trim();
      if (!sel) return;
      var el = document.querySelector(sel);
      if (el) out.push(el);
    });
    return out;
  }
  var trig = new Map();
  boxes.forEach(function (box) { trig.set(box, triggers(box)); });

  function distance(box) {
    var mid = window.innerHeight / 2, best = Infinity;
    trig.get(box).forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
      if (d < best) best = d;
    });
    return best;
  }

  function score(box) {
    return (shownHere.get(box) || 0) * 3 + seenCount(box);
  }

  function pick() {
    var onScreen = boxes.filter(function (b) { return b !== current && distance(b) < Infinity; });
    var pool = onScreen.length ? onScreen : boxes.filter(function (b) { return b !== current; });
    pool.sort(function (a, b) {
      var s = score(a) - score(b);
      return s !== 0 ? s : distance(a) - distance(b);
    });
    return pool[0] || null;
  }

  function canShow() {
    return !current && !tucked && !paused && Date.now() >= quietUntil &&
      Date.now() - lastScroll >= PAUSE && !chatOpen() && !document.hidden;
  }

  function tryShow() {
    if (!canShow()) return;
    var box = pick();
    if (box) show(box);
  }

  function show(box) {
    current = box;
    shownHere.set(box, (shownHere.get(box) || 0) + 1);
    put("xsell-seen-" + box.getAttribute("data-xsell"), String(seenCount(box) + 1));
    var img = box.querySelector("img");
    var go = function () {
      if (current !== box) return;
      box.hidden = false;
      box.classList.remove("is-tucked");
      requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("is-in"); }); });
      armHide(box);
    };
    if (img) {
      img.loading = "eager";
      if (img.decode) img.decode().then(go, go); else go();
    } else go();
  }

  function armHide(box) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      if (paused) { armHide(box); return; }
      hide(box, closes() >= TIRED_AFTER ? GAP_TIRED : GAP);
    }, SHOW_FOR);
  }

  function hide(box, gap) {
    clearTimeout(hideTimer);
    box.classList.remove("is-in");
    setTimeout(function () { if (current !== box) box.hidden = true; }, reduce ? 200 : 360);
    if (current === box) current = null;
    quietUntil = Date.now() + gap;
  }

  boxes.forEach(function (box) {
    box.querySelector(".xsell-close").addEventListener("click", function () {
      put("xsell-closes", String(closes() + 1));
      hide(box, closes() >= TIRED_AFTER ? GAP_TIRED : GAP_AFTER_CLOSE);
    });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape") box.querySelector(".xsell-close").click(); });
    box.addEventListener("pointerenter", function () { paused = true; });
    box.addEventListener("pointerleave", function () { paused = false; });
    box.addEventListener("focusin", function () { paused = true; });
    box.addEventListener("focusout", function () { paused = false; });
  });

  window.addEventListener("scroll", function () { lastScroll = Date.now(); }, { passive: true });

  var stops = document.querySelectorAll(".site-footer, .cta-band");
  if (stops.length && "IntersectionObserver" in window) {
    var atStop = new Set();
    var fo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) atStop.add(en.target); else atStop.delete(en.target); });
      tucked = atStop.size > 0;
      if (current) current.classList.toggle("is-tucked", tucked);
    });
    stops.forEach(function (el) { fo.observe(el); });
  }

  document.addEventListener("click", function (e) {
    if (current && e.target.closest && e.target.closest("[data-chat]")) hide(current, GAP);
  });

  setInterval(tryShow, 500);
})();
