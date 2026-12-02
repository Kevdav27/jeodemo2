(function () {
  "use strict";

  var CONFIG = {
    businessName: "Joe's Roofing & Building",
    phoneDisplay: "07348 426709",
    phoneIntl: "447348426709",
    email: "joesrnb@gmail.com",

    formEndpoint: "",
    minFillMs: 3000
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var toggle = $(".nav-toggle");
  var nav = $("#site-nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });

    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !e.target.closest(".site-header")) setOpen(false);
    });
  }

  $$(".has-sub").forEach(function (item) {
    var btn = $(".sub-toggle", item);
    if (!btn) return;
    var setSub = function (open) {
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Hide services" : "Show services");
    };
    btn.addEventListener("click", function (e) { e.stopPropagation(); setSub(!item.classList.contains("is-open")); });
    document.addEventListener("click", function (e) { if (!item.contains(e.target)) setSub(false); });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && item.classList.contains("is-open")) { setSub(false); btn.focus(); }
    });
  });

  var header = $(".site-header");
  if (header) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        header.classList.toggle("is-scrolled", window.scrollY > 8);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  $$("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$("[data-reveal]").forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("will-reveal");
        io.observe(el);
      }
    });
  }

  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var autoplayOK = !reduceMotion && !saveData;
  var allVideos = [];

  var initReel = function (reelWrap) {
    var video = $("video", reelWrap);
    if (!video || !video.play) return;
    allVideos.push(video);
    var reelBox = $(".reel", reelWrap);
    var chapters = $$(".reel-chapter", reelWrap);
    var toggleBtn = $("[data-reel-toggle]", reelWrap);
    var soundBtn = $("[data-reel-sound]", reelWrap);
    var bigPlay = $(".reel-play", reelWrap);
    var tagEl = $(".reel-tag", reelWrap);
    var strip = $("[data-strip]", reelWrap);
    var userPaused = false, inView = false, rafId = 0, current = -1;
    var starts = chapters.map(function (c) { return parseFloat(c.getAttribute("data-t")) || 0; });

    var phases = (reelWrap.getAttribute("data-phases") || "").split("|").filter(Boolean).map(function (x) {
      var bits = x.split("=");
      return { t: parseFloat(bits[0]) || 0, label: bits[1] || "", style: bits[2] || "" };
    });
    var currentPhase = -1;

    var segs = $$(".hf-seg", reelWrap);

    var phonePoster = video.getAttribute("data-poster-phone");
    if (phonePoster && window.matchMedia && window.matchMedia("(max-width: 640px)").matches) {
      video.setAttribute("poster", phonePoster);
    }

    video.removeAttribute("controls");
    video.muted = true;
    reelWrap.classList.add("is-enhanced", "is-muted");

    var onChapter = function (i) {
      var c = chapters[i];
      if (tagEl && c.getAttribute("data-tag")) {
        tagEl.textContent = c.getAttribute("data-tag");
        tagEl.setAttribute("data-phase", c.getAttribute("data-phase") || "");
      }

      if (strip && strip.scrollWidth > strip.clientWidth + 4) {
        var item = c.closest("li") || c;
        strip.scrollTo({
          left: item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2,
          behavior: reduceMotion ? "auto" : "smooth"
        });
      }
    };

    var tick = function () {
      var t = video.currentTime, end = video.duration || 10, now = -1;
      chapters.forEach(function (c, i) {
        var s = starts[i], e = i + 1 < starts.length ? starts[i + 1] : end;
        var active = t >= s && t < e;
        if (active) now = i;
        c.style.setProperty("--p", Math.max(0, Math.min(1, (t - s) / (e - s))).toFixed(3));
        c.classList.toggle("is-active", active);
        if (active) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current");
      });
      if (now !== -1 && now !== current) { current = now; onChapter(now); }

      segs.forEach(function (seg, i) {
        if (!phases[i]) return;
        var from = phases[i].t, to = phases[i + 1] ? phases[i + 1].t : end;
        seg.style.setProperty("--p", Math.max(0, Math.min(1, (t - from) / (to - from))).toFixed(3));
        seg.classList.toggle("is-current", t >= from && t < to);
      });
      if (tagEl && phases.length) {
        var ph = 0;
        phases.forEach(function (x, i) { if (t >= x.t) ph = i; });
        if (ph !== currentPhase) {
          currentPhase = ph;
          tagEl.textContent = phases[ph].label;
          tagEl.setAttribute("data-phase", phases[ph].style);
        }
      }
      if (!video.paused) rafId = requestAnimationFrame(tick);
    };
    var setPlaying = function (on) {
      reelBox.classList.toggle("is-playing", on);
      reelWrap.classList.toggle("is-playing", on);
      toggleBtn.setAttribute("aria-label", on ? "Pause video" : "Play video");
    };
    var play = function () {
      var p = video.play();
      if (p && p.catch) p.catch(function () { setPlaying(false); });
    };

    var userPlay = function () {
      userPaused = false;
      allVideos.forEach(function (v) { if (v !== video && !v.paused) v.pause(); });
      play();
    };

    video.addEventListener("play", function () { setPlaying(true); cancelAnimationFrame(rafId); tick(); });
    video.addEventListener("pause", function () { setPlaying(false); cancelAnimationFrame(rafId); });
    video.addEventListener("click", function () { if (video.paused) userPlay(); else { userPaused = true; video.pause(); } });
    bigPlay.addEventListener("click", userPlay);
    toggleBtn.addEventListener("click", function () {
      if (video.paused) userPlay(); else { userPaused = true; video.pause(); }
    });
    soundBtn.addEventListener("click", function () {
      video.muted = !video.muted;
      reelWrap.classList.toggle("is-muted", video.muted);
      soundBtn.setAttribute("aria-pressed", String(!video.muted));
      soundBtn.setAttribute("aria-label", video.muted ? "Turn sound on" : "Turn sound off");
      if (video.paused) userPlay();
    });
    chapters.forEach(function (c, i) {
      c.addEventListener("click", function () {
        try { video.currentTime = starts[i] + 0.01; } catch (e) {  }
        userPlay();
        tick();
      });
    });

    var startWatching = function () {
      if (!("IntersectionObserver" in window)) { inView = true; if (autoplayOK) play(); return; }
      new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting;
        if (inView && autoplayOK && !userPaused) play();
        else if (!inView && !video.paused) video.pause();
      }, { threshold: 0.4 }).observe(video);
    };
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (!video.paused) video.pause(); }
      else if (inView && autoplayOK && !userPaused) play();
    });
    if (document.readyState === "complete") startWatching();
    else window.addEventListener("load", startWatching);
  };
  $$("[data-reel]").forEach(initReel);

  var mapBox = $("[data-area-leaflet]");
  if (mapBox) (function () {
    var AREA = [
      [55.05, -3.10], [55.02, -2.70], [54.98, -2.55], [54.85, -2.48], [54.72, -2.35],
      [54.55, -2.25], [54.40, -2.30], [54.22, -2.40], [54.10, -2.30], [53.98, -2.20],
      [53.86, -2.12], [53.72, -2.05], [53.60, -1.95], [53.48, -1.92], [53.36, -1.98],
      [53.24, -2.02], [53.10, -2.05], [52.98, -2.25], [52.95, -2.55], [52.98, -2.80],
      [53.08, -2.95], [53.20, -3.05], [53.32, -3.15], [53.40, -3.20], [53.45, -3.08],
      [53.55, -3.10], [53.66, -3.05], [53.78, -3.06], [53.92, -3.06], [54.05, -2.92],
      [54.15, -3.05], [54.22, -3.25], [54.38, -3.55], [54.55, -3.65], [54.72, -3.50],
      [54.86, -3.38], [54.96, -3.22]
    ];
    var GREEN = "#0D3B66", OLIVE = "#1769AA", BUR = "#1769AA", GOLD = "#D99A32";
    var started = false;

    function smooth(pts, rounds) {
      for (var r = 0; r < rounds; r++) {
        var out = [];
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i], q = pts[(i + 1) % pts.length];
          out.push([0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]]);
          out.push([0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]]);
        }
        pts = out;
      }
      return pts;
    }

    function start() {
      if (started || !window.L) return;
      started = true;
      var L = window.L;
      var map = L.map(mapBox, {
        scrollWheelZoom: false,
        dragging: !L.Browser.mobile,
        tap: false,
        zoomSnap: 0.25
      });
      map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      var area = L.polygon(smooth(AREA, 3), {
        color: GREEN, weight: 3, opacity: 0.9, fillColor: OLIVE, fillOpacity: 0.28, interactive: false
      }).addTo(map);

      var pins = $$(".town-pin[data-ll]");
      var dots = [], allPoints = AREA.slice();
      pins.forEach(function (btn) {
        var ll = btn.getAttribute("data-ll").split(",").map(Number);
        var far = btn.hasAttribute("data-far");
        var dot = L.circleMarker(ll, {
          radius: far ? 7 : 5.5, color: "#fff", weight: 2,
          fillColor: far ? GOLD : BUR, fillOpacity: 1
        }).addTo(map).bindTooltip(btn.textContent.trim(), { direction: "top", offset: [0, -6] });
        btn._dot = dot; dots.push(dot);
        allPoints.push(ll);
      });
      var homeBounds = area.getBounds();
      var allBounds = L.latLngBounds(allPoints);
      map.fitBounds(homeBounds, { padding: [14, 14] });

      var nowLabel = $(".area-map-now");
      var openLinks = $$("[data-map-open], .area-map-fallback a");
      var views = $$("[data-map-view]");
      function pressed(el) {
        views.concat(pins).forEach(function (b) { b.setAttribute("aria-pressed", String(b === el)); });
        if (nowLabel) nowLabel.textContent = el.getAttribute("data-map-label") || "Showing: " + el.textContent.trim();
        openLinks.forEach(function (l) { l.href = el.href; });
      }
      function act(el, fn) {
        el.setAttribute("role", "button");
        el.removeAttribute("target");
        el.addEventListener("click", function (e) { e.preventDefault(); fn(); pressed(el); });
        el.addEventListener("keydown", function (e) { if (e.key === " ") { e.preventDefault(); el.click(); } });
      }
      var anim = { animate: !reduceMotion, duration: 0.8 };
      views.forEach(function (v) {
        act(v, function () {
          dots.forEach(function (d) { d.closeTooltip(); });
          if (v.getAttribute("data-map-view") === "all") map.flyToBounds(allBounds, { padding: [24, 24], animate: !reduceMotion, duration: 0.8 });
          else map.flyToBounds(homeBounds, { padding: [14, 14], animate: !reduceMotion, duration: 0.8 });
        });
      });
      pins.forEach(function (btn) {
        act(btn, function () {
          map.flyTo(btn._dot.getLatLng(), 11, anim);
          dots.forEach(function (d) { d.closeTooltip(); });
          map.once("moveend", function () { btn._dot.openTooltip(); });

          if (window.matchMedia && window.matchMedia("(max-width: 640px)").matches) {
            mapBox.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
          }
        });
      });
      pressed(views[0]);
      mapBox.classList.add("is-ready");
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); }
      }, { rootMargin: "400px 0px" });
      io.observe(mapBox);
    } else start();
  })();

  var cal = $(".calendar");
  if (cal) {
    var markMonth = function () {
      var m = new Date().getMonth() + 1;
      $$(".is-now", cal).forEach(function (el) { el.classList.remove("is-now"); el.removeAttribute("aria-current"); });
      $$('[data-m="' + m + '"]', cal).forEach(function (el) { el.classList.add("is-now"); });
      var head = $('.cal-month[data-m="' + m + '"]', cal);
      if (head) head.setAttribute("aria-current", "date");
      var nm = $("[data-now-month]"), nt = $("[data-now-tip]");
      if (nm) nm.textContent = monthNames[m - 1];
      if (nt) nt.textContent = tips[m];

      var wrap = cal.parentElement;
      if (head && wrap && wrap.scrollWidth > wrap.clientWidth) {
        wrap.scrollLeft = Math.max(0, head.offsetLeft - wrap.clientWidth / 2 + head.offsetWidth / 2);
      }
    };
    var tips = {
      1: "Trees are dormant, so it's prime time for pruning, crown reductions and safe removals. Storm-damaged fence panels are worth fixing now.",
      2: "The last few weeks for heavier hedge cutting before bird-nesting season starts in March. Tree work and path or gravel prep carry on.",
      3: "Nesting season begins: only light hedge trims, always after a nest check. Spring tidy-ups and the first lawn cuts of the year.",
      4: "Borders wake up. A good month to plant, lay decorative gravel and book regular maintenance visits.",
      5: "Growth is fastest now. Regular mowing, edging and weeding keep a garden ahead of itself. Light, nest-checked hedge trims only.",
      6: "Long dry spells suit fencing and gravel projects. Keep lawns and borders on a regular maintenance rhythm.",
      7: "Summer maintenance: mowing, deadheading and weeding. We keep hedge work light while birds may still be nesting.",
      8: "Nesting season winds down at the end of the month, so the main hedge trimming season is about to start.",
      9: "The best month for a proper hedge cut. Autumn tidy-ups, planting and turf repairs go in well too.",
      10: "Cut hedges back, clear leaves and check fences before the winter winds arrive.",
      11: "Tree work season is here as leaves drop. Garden clearances and leaf collection keep lawns healthy.",
      12: "Dormant-season tree work, fence repairs after storms, and a good time to plan next year's garden design."
    };
    var monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    markMonth();
    document.addEventListener("visibilitychange", function () { if (!document.hidden) markMonth(); });
    var d = new Date(), midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 5);
    setTimeout(markMonth, midnight - d);
  }

  var thanks = $("[data-thanks]");
  if (thanks) {
    var mode = "", waText = "";
    try { mode = sessionStorage.getItem("mg-lead-mode") || ""; waText = sessionStorage.getItem("mg-lead-text") || ""; } catch (e) {  }
    if (mode === "whatsapp" && waText) {
      var waBtn = $("[data-thanks-wa]", thanks);
      if (waBtn) { waBtn.href = "https://wa.me/" + CONFIG.phoneIntl + "?text=" + encodeURIComponent(waText); waBtn.hidden = false; }
      var tt = $("[data-thanks-title]", thanks), tx = $("[data-thanks-text]", thanks);
      if (tt) tt.textContent = "Thanks, one last step";
      if (tx) tx.textContent = "Your enquiry is written and ready. Tap Send on WhatsApp to send it to us, or give us a call.";
    }
  }

  $$(".bas-tabs").forEach(function (list) {
    var tabs = $$("[role=tab]", list);
    var show = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(t); });
      t.addEventListener("keydown", function (e) {
        var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!n) return;
        e.preventDefault();
        show(tabs[(i + n + tabs.length) % tabs.length], true);
      });
    });
    show(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0]);
  });

  $$(".ba").forEach(function (ba) {
    var range = $("input[type=range]", ba);
    if (!range) return;
    var update = function () { ba.style.setProperty("--pos", range.value + "%"); };
    range.addEventListener("input", update);
    update();
  });

  var filterBtns = $$(".filter-btn");
  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        $$(".g-item").forEach(function (item) {
          item.hidden = !(f === "all" || item.getAttribute("data-cat") === f);
        });
      });
    });
  }
  var lightbox = $("#lightbox");
  if (lightbox && typeof lightbox.showModal === "function") {
    var lbImg = $("img", lightbox), lbCap = $("p", lightbox);
    $$(".g-item button").forEach(function (b) {
      b.addEventListener("click", function () {
        var img = $("img", b);

        lbImg.src = b.getAttribute("data-full") || img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = b.getAttribute("data-caption") || img.alt;
        lightbox.showModal();
      });
    });
    $(".lightbox-close", lightbox).addEventListener("click", function () { lightbox.close(); });

    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) lightbox.close(); });
  }

  var clean = function (value, max) {
    return String(value || "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .replace(/[ \t]+/g, " ")
      .trim()
      .slice(0, max || 500);
  };
  var RULES = {
    name: function (v) { return v.length >= 2 || "Please tell us your name."; },
    phone: function (v) {
      var d = v.replace(/[\s()-]/g, "");
      return /^(?:\+44|0)\d{9,10}$/.test(d) || "Please enter a UK phone number, e.g. 07123 456789.";
    },
    email: function (v) { return v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "That email address doesn't look right."; },
    postcode: function (v) { return v === "" || /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v) || "Please enter a full UK postcode, e.g. WN1 1AA."; },
    message: function (v) { return v.length >= 10 || "A few words about the job helps us quote (10 characters or more)."; }
  };

  var setError = function (field, msg) {
    var wrap = field.closest(".field");
    if (!wrap) return;
    var out = $(".error-msg", wrap);
    wrap.classList.toggle("has-error", !!msg);
    field.setAttribute("aria-invalid", msg ? "true" : "false");
    if (out) out.textContent = msg || "";
  };
  var validateFields = function (fields) {
    var firstBad = null;
    fields.forEach(function (f) {
      var rule = RULES[f.getAttribute("data-rule")];
      var v = clean(f.value, 2000);
      var res = true;
      if (f.required && v === "") res = "This field is required.";
      else if (rule) res = rule(v);
      if (res !== true) { setError(f, res); if (!firstBad) firstBad = f; }
      else setError(f, "");
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  };

  var summarise = function (form, title) {
    var lines = [title, ""];
    $$("[data-summary]", form).forEach(function (el) {
      var label = el.getAttribute("data-summary");
      var val;
      if (el.tagName === "FIELDSET") {
        val = $$("input:checked", el).map(function (i) { return i.value; }).join(", ");
      } else { val = clean(el.value, 1500); }
      if (val) lines.push(label + ": " + val);
    });
    return lines.join("\n");
  };

  var showStatus = function (form, type, heading, text, waText) {
    var box = $(".form-status", form) || $(".form-status", form.parentNode);
    if (!box) return;
    box.hidden = false;
    box.className = "form-status " + (type === "ok" ? "is-success" : "is-error");
    box.textContent = "";
    var h = document.createElement("strong"); h.textContent = heading;
    var p = document.createElement("p"); p.textContent = text; p.style.margin = "6px 0 0";
    box.appendChild(h); box.appendChild(p);
    if (waText) {
      var row = document.createElement("div"); row.className = "btn-row";
      var wa = document.createElement("a");
      wa.className = "btn btn--green";
      wa.href = "https://wa.me/" + CONFIG.phoneIntl + "?text=" + encodeURIComponent(waText);
      wa.target = "_blank"; wa.rel = "noopener noreferrer";
      wa.textContent = "Send on WhatsApp";
      var call = document.createElement("a");
      call.className = "btn btn--ghost"; call.href = "tel:+" + CONFIG.phoneIntl;
      call.textContent = "Call " + CONFIG.phoneDisplay;
      row.appendChild(wa); row.appendChild(call);
      if (CONFIG.email) {
        var em = document.createElement("a");
        em.className = "btn btn--ghost";
        em.href = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent("Roofing enquiry") + "&body=" + encodeURIComponent(waText);
        em.textContent = "Send by email";
        row.appendChild(em);
      }
      box.appendChild(row);
    }
    box.setAttribute("tabindex", "-1");
    box.focus();
  };

  var goToThanks = function (mode, text) {
    try {
      sessionStorage.setItem("mg-lead-mode", mode);
      sessionStorage.setItem("mg-lead-text", text || "");
      sessionStorage.setItem("mg-lead-convert", "1");
    } catch (e) { return false; }
    window.location.href = "thanks.html";
    return true;
  };

  var handleSubmit = function (form, title) {
    var started = Date.now();
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var hp = $(".hp input", form);
      if ((hp && hp.value) || Date.now() - started < CONFIG.minFillMs) {
        showStatus(form, "ok", "Thanks!", "Your message has been received.");
        return;
      }
      if (!validateFields($$("[data-rule], [required]", form))) return;
      var consent = $("input[name=consent]", form);
      if (consent && !consent.checked) {
        showStatus(form, "err", "One more thing", "Please tick the box to agree that we can use your details to reply.");
        consent.focus();
        return;
      }
      var text = summarise(form, title);
      var btn = $("button[type=submit]", form);

      if (!CONFIG.formEndpoint) {

        if (goToThanks("whatsapp", text)) return;
        document.dispatchEvent(new CustomEvent("mg:lead"));
        showStatus(form, "ok", "Your enquiry is ready to send",
          "Tap the button to open WhatsApp with your details already filled in, or give us a call.", text);
        return;
      }

      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
      fetch(CONFIG.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ subject: title, message: text })
      }).then(function (r) {
        if (!r.ok) throw new Error("bad status");
        form.reset();
        if (goToThanks("sent")) return;
        document.dispatchEvent(new CustomEvent("mg:lead"));
        showStatus(form, "ok", "Thank you, we've got it", "We'll be in touch shortly. For anything urgent, call " + CONFIG.phoneDisplay + ".");
      }).catch(function () {
        showStatus(form, "err", "That didn't send", "Please try WhatsApp or call us instead. Your details are below, ready to go.", text);
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = btn.getAttribute("data-label") || "Send"; }
      });
    });

    form.addEventListener("input", function (e) {
      if (e.target.matches("[aria-invalid=true]")) setError(e.target, "");
    });
  };

  var contactForm = $("#contact-form");
  if (contactForm) handleSubmit(contactForm, "New enquiry from the website");

  var quoteForm = $("#quote-form");
  if (quoteForm) {
    var steps = $$(".q-step", quoteForm);
    var dots = $$(".stepper li");
    var current = 0;
    var show = function (i) {
      current = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      dots.forEach(function (d, k) {
        d.classList.toggle("is-active", k === i);
        d.classList.toggle("is-done", k < i);
        if (k === i) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
      });
      var h = $("h2", steps[i]);
      if (h && i > 0) { h.setAttribute("tabindex", "-1"); h.focus(); }
    };
    $$("[data-next]", quoteForm).forEach(function (b) {
      b.addEventListener("click", function () {
        var step = steps[current];

        var group = $("fieldset[data-need-one]", step);
        if (group && !$("input:checked", group)) {
          var err = $(".error-msg", group);
          if (err) err.textContent = "Pick at least one service so we know what you need.";
          $("input", group).focus();
          return;
        }
        if (validateFields($$("[data-rule], [required]", step))) show(current + 1);
      });
    });
    $$("[data-back]", quoteForm).forEach(function (b) {
      b.addEventListener("click", function () { show(Math.max(0, current - 1)); });
    });
    quoteForm.addEventListener("change", function (e) {
      var g = e.target.closest("fieldset[data-need-one]");
      if (g) { var er = $(".error-msg", g); if (er) er.textContent = ""; }
    });

    try {
      var pre = new URLSearchParams(window.location.search).get("service");
      if (pre && /^[a-z-]{3,40}$/.test(pre)) {
        var box = $('input[name="services"][data-slug="' + pre + '"]', quoteForm);
        if (box) box.checked = true;
      }
    } catch (err) {  }
    show(0);
    handleSubmit(quoteForm, "Quote request from the website");
  }

  (function () {
    var frames = $$("[data-vreel]");
    if (!frames.length) return;
    var vids = frames.map(function (f) { return $("video", f); });
    function pauseOthers(v) { vids.forEach(function (o) { if (o !== v && !o.paused) o.pause(); }); }
    frames.forEach(function (frame) {
      var v = $("video", frame), play = $(".vreel-play", frame), snd = $(".vreel-sound", frame);
      var bar = $(".vreel-bar span", frame);
      var autoLoop = v.hasAttribute("data-vreel-loop") && !reduceMotion;
      var userStarted = false;
      function toggle() {
        if (v.paused) { userStarted = true; pauseOthers(v); var p = v.play(); if (p && p.catch) p.catch(function () { }); }
        else v.pause();
      }
      frame.addEventListener("click", function (e) { if (!e.target.closest(".vreel-sound")) toggle(); });
      play.addEventListener("click", function (e) { e.stopPropagation(); toggle(); });
      snd.addEventListener("click", function (e) {
        e.stopPropagation();
        v.muted = !v.muted;
        snd.setAttribute("aria-pressed", String(!v.muted));
        snd.setAttribute("aria-label", v.muted ? "Turn sound on" : "Turn sound off");
        if (!v.muted) { pauseOthers(v); if (v.paused) toggle(); }
      });
      v.addEventListener("play", function () { frame.classList.add("is-playing"); snd.hidden = false; play.setAttribute("aria-label", "Pause video"); });
      v.addEventListener("pause", function () { frame.classList.remove("is-playing"); play.setAttribute("aria-label", "Play video"); });
      v.addEventListener("ended", function () { v.currentTime = 0; });
      v.addEventListener("timeupdate", function () { if (v.duration) bar.style.width = (100 * v.currentTime / v.duration) + "%"; });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (!en.isIntersecting) { if (!v.paused) v.pause(); }
            else if (autoLoop && !userStarted && v.paused && vids.every(function (o) { return o === v || o.paused; })) {
              var p = v.play(); if (p && p.catch) p.catch(function () { });
            }
          });
        }, { threshold: 0.6 }).observe(frame);
      }
    });
  })();

  var SOCIAL = {
    facebook: "",
    instagram: "",
    tiktok: ""
  };
  $$("a[data-social]").forEach(function (a) {
    var url = SOCIAL[a.getAttribute("data-social")];
    if (url && /^https:\/\//.test(url)) a.href = url;
  });
})();

(function () {
  "use strict";
  var groups = Array.prototype.slice.call(document.querySelectorAll(".sub-group"));
  if (!groups.length) return;
  var wide = window.matchMedia("(min-width: 1021px)");
  var setGroup = function (g, open) {
    var b = g.querySelector(".sub-group-toggle");
    g.classList.toggle("is-open", open);
    b.setAttribute("aria-expanded", String(open));
  };
  var sync = function () {
    groups.forEach(function (g) {
      var b = g.querySelector(".sub-group-toggle");
      if (wide.matches) { b.disabled = true; b.setAttribute("aria-expanded", "true"); }
      else {
        b.disabled = false;
        setGroup(g, !!g.querySelector("a[aria-current]") || g.classList.contains("is-open"));
      }
    });
  };
  groups.forEach(function (g) {
    g.querySelector(".sub-group-toggle").addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !g.classList.contains("is-open");
      groups.forEach(function (o) { if (o !== g) setGroup(o, false); });
      setGroup(g, open);
    });
  });
  if (wide.addEventListener) wide.addEventListener("change", sync); else wide.addListener(sync);
  sync();
  var cur = document.querySelector(".sub-group a[aria-current]");
  var item = document.querySelector(".has-sub");
  if (cur && item && !wide.matches) {
    item.classList.add("is-open");
    var t = item.querySelector(".sub-toggle");
    if (t) t.setAttribute("aria-expanded", "true");
  }
})();

(function () {
  "use strict";
  var cards = Array.prototype.slice.call(document.querySelectorAll(".cat-card[data-gcat]"));
  var grid = document.getElementById("gallery-photos");
  if (!cards.length || !grid) return;
  var head = document.querySelector(".g-head");
  var title = document.getElementById("g-title");
  var link = head.querySelector(".g-link");
  var hint = document.querySelector(".g-hint");
  var items = Array.prototype.slice.call(grid.querySelectorAll(".g-item"));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var show = function (key, scroll) {
    var card = cards.filter(function (c) { return c.getAttribute("data-gcat") === key; })[0];
    if (!card) return;
    var label = card.getAttribute("data-label");
    var n = 0;
    cards.forEach(function (c) { c.setAttribute("aria-pressed", String(c === card)); });
    items.forEach(function (it) {
      var on = (" " + it.getAttribute("data-cat") + " ").indexOf(" " + key + " ") > -1;
      it.hidden = !on;
      if (on) {
        n += 1;
        var tag = it.querySelector("figcaption span");
        if (tag) tag.textContent = label;
      }
    });
    grid.hidden = false;
    head.hidden = false;
    if (hint) hint.hidden = true;
    title.textContent = label + ": " + n + " photo" + (n === 1 ? "" : "s");
    link.href = key + ".html";
    link.textContent = "About our " + label.charAt(0).toLowerCase() + label.slice(1);
    if (window.history && history.replaceState) history.replaceState(null, "", "#" + key);
    if (scroll) {
      var top = head.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.55) head.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      title.focus({ preventScroll: true });
    }
  };
  cards.forEach(function (c) {
    c.addEventListener("click", function () { show(c.getAttribute("data-gcat"), true); });
  });
  var fromHash = function () {
    var key = window.location.hash.slice(1);
    if (key) show(key, true);
  };
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
