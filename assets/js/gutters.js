
(function () {
  "use strict";
  var root = document.querySelector("[data-roofline]");
  if (!root) return;
  var stage = root.querySelector(".rl-stage");
  var imgs = root.querySelectorAll(".rl-img");
  var cap = root.querySelector("[data-rl-cap]");
  var note = root.querySelector("[data-rl-note]");
  var wa = root.querySelector("[data-rl-wa]");
  var waBase = root.getAttribute("data-wa").split("?")[0];
  var combos = root.getAttribute("data-combos").split(";").map(function (c) { return c.split("-"); });
  var NAMES = ["rl-fascia", "rl-soffit", "rl-gutter"];
  var shown = "";
  var token = 0;

  function url(c, w) { return "assets/img/gutters/rl-" + c.join("-") + "-" + w + ".webp"; }
  function set(c) { return url(c, 640) + " 640w, " + url(c, 1100) + " 1100w, " + url(c, 1600) + " 1600w"; }
  function input(i, v) { return root.querySelector('input[name="' + NAMES[i] + '"][value="' + v + '"]'); }
  function current() {
    return NAMES.map(function (n) { var el = root.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ""; });
  }
  function norm(c) { return c[0] === "white" ? [c[0], "white", c[2]] : c; }
  function exists(c) {
    c = norm(c);
    return combos.some(function (k) { return k[0] === c[0] && k[1] === c[1] && k[2] === c[2]; });
  }
  function label(i, v) { var el = input(i, v); return el ? el.getAttribute("data-label").toLowerCase() : v; }

  function nearest(want, locked) {
    var w = norm(want), best = null, bestScore = -1;
    var weight = [3, 1, 2];
    combos.forEach(function (k) {
      if (k[locked] !== w[locked]) return;
      var score = 0;
      for (var i = 0; i < 3; i++) if (i !== locked && k[i] === w[i]) score += weight[i];
      if (score > bestScore) { bestScore = score; best = k.slice(); }
    });
    return best;
  }

  function describe(c) {
    var soff = c[1] === "white" ? "white soffit" : label(0, c[0]) + " soffit";
    var t = label(0, c[0]) + " fascia, " + soff + ", " + label(2, c[2]) + " gutters";
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function swap(c) {
    var key = c.join("-");
    if (key === shown) return;
    shown = key;
    var mine = ++token;
    var on = imgs[0].classList.contains("is-on") ? imgs[0] : imgs[1];
    var off = on === imgs[0] ? imgs[1] : imgs[0];
    off.sizes = on.sizes || "(max-width: 900px) 100vw, 60vw";
    off.srcset = set(c);
    off.src = url(c, 1100);
    var alt = "House roofline with " + describe(c).toLowerCase() + " and downpipe";
    var done = function () {
      if (mine !== token) return;
      off.alt = alt;
      off.removeAttribute("aria-hidden");
      on.alt = "";
      on.setAttribute("aria-hidden", "true");
      off.classList.add("is-on");
      on.classList.remove("is-on");
    };
    if (off.decode) off.decode().then(done, done); else off.onload = off.onerror = done;
  }

  function mark(c) {
    NAMES.forEach(function (n, i) {
      Array.prototype.forEach.call(root.querySelectorAll('input[name="' + n + '"]'), function (el) {
        var test = c.slice(); test[i] = el.value;
        el.parentNode.classList.toggle("is-swap", !exists(test));
      });
    });
  }

  function apply(changed) {
    var want = current();
    var c = norm(want);
    var msg = "";
    if (!exists(c)) {
      var got = nearest(want, changed);
      if (got) {
        var parts = [];
        [0, 2, 1].forEach(function (i) {
          if (i !== changed && got[i] !== c[i]) {
            input(i, got[i]).checked = true;
            parts.push(i === 1 ? (got[i] === "match" ? "the soffit to match the fascia" : "the soffit to white")
              : "the " + (i === 0 ? "fascia" : "gutters") + " to " + label(i, got[i]));
          }
        });
        c = got;
        msg = "We don’t have a photo of that combination, so we’ve switched " + parts.join(" and ") + ".";
      }
    }
    if (msg) { note.textContent = msg; note.hidden = false; } else { note.textContent = ""; note.hidden = true; }
    swap(c);
    cap.textContent = describe(c);
    mark(c);
    var text = "Hi Joe's Roofing & Building, I'd like a quote for " + describe(c).toLowerCase() + ". My postcode is ";
    wa.href = waBase + "?text=" + encodeURIComponent(text);
  }

  root.addEventListener("change", function (e) {
    var i = NAMES.indexOf(e.target.name);
    if (i >= 0) apply(i);
  });

  function warm(c) {
    var im = new Image();
    im.sizes = imgs[0].sizes;
    im.srcset = set(c);
    im.src = url(c, 1100);
  }
  Array.prototype.forEach.call(root.querySelectorAll(".rl-chip"), function (lab) {
    lab.addEventListener("pointerenter", function () {
      var inp = lab.querySelector("input");
      var c = current(); c[NAMES.indexOf(inp.name)] = inp.value;
      if (exists(c)) warm(norm(c));
    });
  });

  shown = norm(current()).join("-");
  apply(0);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      var go = function () { combos.forEach(function (c) { if (c[0] === current()[0]) warm(c); }); };
      if ("requestIdleCallback" in window) window.requestIdleCallback(go); else setTimeout(go, 800);
    }, { rootMargin: "300px" });
    io.observe(root);
  }
})();
