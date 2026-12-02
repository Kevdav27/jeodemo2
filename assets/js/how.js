(function () {
  "use strict";
  var wrap = document.querySelector(".how-tabs");
  if (!wrap) return;
  var tabs = Array.prototype.slice.call(wrap.querySelectorAll('[role="tab"]'));
  var sec = wrap.closest(".how");
  sec.classList.add("js-tabs");
  function show(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute("aria-selected", on ? "true" : "false");
      x.tabIndex = on ? 0 : -1;
      var p = document.getElementById(x.getAttribute("aria-controls"));
      if (on) p.removeAttribute("hidden"); else p.setAttribute("hidden", "");
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(t); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, j = -1;
      if (k === "ArrowRight") j = (i + 1) % tabs.length;
      else if (k === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      else if (k === "Home") j = 0;
      else if (k === "End") j = tabs.length - 1;
      if (j > -1) { e.preventDefault(); show(tabs[j], true); }
    });
  });
  function fromHash() {
    var id = location.hash.slice(1);
    var t = tabs.filter(function (x) { return x.getAttribute("aria-controls") === id; })[0];
    if (t) { show(t); sec.scrollIntoView(); return true; }
    return false;
  }
  if (!fromHash()) show(tabs[0]);
  window.addEventListener("hashchange", fromHash);
})();
