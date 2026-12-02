(function () {
  "use strict";

  var BUSINESS = "Joe's Roofing & Building";
  var PHONE_DISPLAY = "07348 426709";
  var PHONE_LINK = "tel:+447348426709";
  var WHATSAPP_NUMBER = "447348426709";
  var EMAIL = "joesrnb@gmail.com";
  var CHAT_ENDPOINT = "";
  var CHAT_TIMEOUT_MS = 12000;

  function sanitizeText(value, maxLength) {
    var text = String(value == null ? "" : value);
    text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
    text = text.replace(/[‪-‮⁦-⁩]/g, "");
    text = text.replace(/[<>]/g, "");
    text = text.replace(/[ \t]+\n/g, "\n").trim();
    if (text.length > maxLength) {
      text = text.slice(0, maxLength).trim();
    }
    return text;
  }

  function allow(value, list) {
    return list.indexOf(value) !== -1 ? value : "";
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text) {
      node.textContent = text;
    }
    return node;
  }

  function whatsAppUrl(message) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
  }

  var CHAT_TOPICS = [
    {
      keys: ["re-roof", "reroof", "re roof", "new roof", "replace", "replacement", "install", "tiles", "tile", "slate", "slates", "whole roof"],
      reply: "We fit new roofs and full re-roofs in tile or slate, including the felt, battens and ridge. After a visit you get a clear price before any work starts.",
      links: [["New roofs and re-roofs", "roof-installations.html"], ["Request a quote", "quote.html?service=roof-installations"]]
    },
    {
      keys: ["leak", "leaking", "leaks", "drip", "water coming", "storm", "damage", "slipped", "missing", "broken tile", "repair", "repairs", "emergency", "urgent", "damp patch"],
      reply: "For a leak or storm damage, the quickest route is to call or WhatsApp with a photo if you have one. We find the cause first, then quote the repair.",
      links: [["Call " + PHONE_DISPLAY, PHONE_LINK], ["WhatsApp", whatsAppUrl("Hello " + BUSINESS + ", I have a roof problem that needs looking at.")], ["Roof repairs", "roof-repairs.html"]]
    },
    {
      keys: ["flat roof", "flat", "garage roof", "extension roof", "dormer", "rubber", "epdm", "felt", "fibreglass", "grp", "ponding"],
      reply: "We fit EPDM rubber flat roofs and repair flat roofs on garages, extensions, dormers and porches.",
      links: [["Flat roofing", "flat-roofing.html"], ["Request a quote", "quote.html?service=flat-roofing"]]
    },
    {
      keys: ["gutter", "gutters", "guttering", "fascia", "fascias", "soffit", "soffits", "downpipe", "roofline", "overflow", "overflowing", "barge"],
      reply: "We replace and repair guttering, fascias and soffits, and clear or re-align gutters that overflow.",
      links: [["Guttering, fascias and soffits", "guttering-fascias-soffits.html"], ["Request a quote", "quote.html?service=guttering-fascias-soffits"]]
    },
    {
      keys: ["chimney", "chimneys", "flashing", "lead", "pointing", "repoint", "pot", "cowl", "stack", "flaunching"],
      reply: "Chimney work covers repointing, rebuilds, lead flashing, pots and cowls, and taking down or capping a stack that is no longer used.",
      links: [["Chimney work", "chimney-work.html"], ["Request a quote", "quote.html?service=chimney-work"]]
    },
    {
      keys: ["exterior", "outside", "porch", "porches", "canopy", "canopies", "conservatory", "patio", "patios", "driveway", "driveways", "drive", "block paving", "paving", "fence", "fencing", "sleeper", "sleepers", "steps", "path", "pathway", "joinery", "renovation", "improvements", "sandstone", "porcelain"],
      reply: "As well as roofing, we take on exterior works: canopies and porches, conservatory roof replacements, steps and pathways, sleepers, fencing, external joinery, exterior renovations, patios and driveways.",
      links: [["Exterior works", "exterior-works.html"], ["Request a quote", "quote.html?service=exterior-works"]]
    },
    {
      keys: ["dry verge", "verge", "verges", "dry ridge", "hip", "hips", "gable"],
      reply: "We fit dry verge and dry ridge systems, which replace the mortar on the edges and top of the roof so nothing cracks, washes out or blows off.",
      links: [["Dry verge and dry ridge", "dry-verge-dry-ridge.html"], ["Request a quote", "quote.html?service=dry-verge-dry-ridge"]]
    },
    {
      keys: ["ridge", "ridges", "ridge tile", "ridge tiles", "repoint ridge", "ridge repointing", "mortar"],
      reply: "We repair loose ridge tiles and repoint whole ridges in fresh mortar. If you would rather not repoint again, a dry ridge is the alternative.",
      links: [["Roof repairs", "roof-repairs.html"], ["Dry verge and dry ridge", "dry-verge-dry-ridge.html"], ["Request a quote", "quote.html?service=roof-repairs"]]
    },
    {
      keys: ["leadwork", "lead work", "lead valley", "valley", "valleys", "flashings", "soakers", "lead flashing"],
      reply: "We fit and replace lead on chimneys, valleys and flashings where a roof meets a wall.",
      links: [["Leadwork", "leadwork.html"], ["Request a quote", "quote.html?service=leadwork"]]
    },
    {
      keys: ["vent", "vents", "ventilation", "condensation", "mould", "mold", "loft", "airflow", "breathable", "damp loft"],
      reply: "Condensation in the loft usually means the air can't get out. We fit vents at the eaves, on the roof and along the ridge to keep it dry.",
      links: [["Roof ventilation", "roof-ventilation.html"], ["Request a quote", "quote.html?service=roof-ventilation"]]
    },
    {
      keys: ["cladding", "clad", "tudor", "mock tudor", "panelling", "paneling", "boarding", "upvc cladding", "shiplap"],
      reply: "We fit replacement, decorative and weatherproof uPVC cladding, new mock Tudor boarding and exterior panelling.",
      links: [["Cladding and mock Tudor", "cladding-mock-tudor.html"], ["Request a quote", "quote.html?service=cladding-mock-tudor"]]
    },
    {
      keys: ["garden", "gardens", "artificial grass", "fake grass", "astro", "lawn", "decorative stone", "gravel", "makeover"],
      reply: "As part of our exterior works we lay artificial grass on a free-draining base, with sleepers and decorative stone borders.",
      links: [["Exterior works", "exterior-works.html"], ["Request a quote", "quote.html?service=exterior-works"]]
    },
    {
      keys: ["window", "windows", "door", "doors", "composite", "upvc window", "double glazing", "glazing", "misted", "french doors", "bifold", "bi-fold", "patio door", "velux", "skylight", "roof window"],
      reply: "We fit uPVC windows, roof windows, composite front doors and French, patio and bi-fold doors, and repair misted glass, locks and hinges.",
      links: [["Windows and doors", "windows-doors.html"], ["Request a quote", "quote.html?service=windows-doors"]]
    },
    {
      keys: ["price", "prices", "cost", "costs", "how much", "quote", "quotes", "estimate", "cheap", "afford", "budget", "charge"],
      reply: "Quotes are free. We pop round to look at the job, or price small jobs from good photos, and the price is agreed before any work starts.",
      links: [["Request a quote", "quote.html"], ["WhatsApp photos", whatsAppUrl("Hello " + BUSINESS + ", I would like a price. I can send photos.")]]
    },
    {
      keys: ["area", "areas", "cover", "where", "location", "locations", "near me", "local", "come out", "travel", "based", "yard", "address", "postcode"],
      reply: "Our yard is in Pemberton, Wigan (WN5 8DH), and we cover the whole North West: Greater Manchester, Merseyside, Lancashire, Cheshire and Cumbria.",
      links: [["Locations", "locations.html"]]
    },
    {
      keys: ["phone", "call", "number", "email", "contact", "whatsapp", "speak", "talk", "human", "person", "someone", "joe"],
      reply: "You can call or WhatsApp " + PHONE_DISPLAY + ", or email " + EMAIL + ".",
      links: [["Call " + PHONE_DISPLAY, PHONE_LINK], ["WhatsApp", whatsAppUrl("Hello " + BUSINESS + ", I would like to ask about some work.")], ["Email", "mailto:" + EMAIL]]
    },
    {
      keys: ["photo", "photos", "pictures", "gallery", "examples", "previous work", "before and after", "portfolio"],
      reply: "There are photos of roofs, flat roofs, chimneys and roofline work in the gallery, including before and after pairs.",
      links: [["Gallery", "gallery.html"]]
    },
    {
      keys: ["review", "reviews", "feedback", "recommend", "rating", "testimonial"],
      reply: "Customer reviews are on the reviews page.",
      links: [["Reviews", "reviews.html"]]
    },
    {
      keys: ["insured", "insurance", "guarantee", "warranty", "accredited", "qualified", "certificate", "vat", "registered", "how long", "when can", "available", "availability", "opening", "hours", "open"],
      reply: "That is one to ask us directly, so you get an exact answer and not a guess from me.",
      links: [["Call " + PHONE_DISPLAY, PHONE_LINK], ["WhatsApp", whatsAppUrl("Hello " + BUSINESS + ", I have a question before booking.")]]
    }
  ];

  var CHAT_TOWNS = [
    "pemberton", "wigan", "manchester", "salford", "stockport", "bolton", "bury", "oldham", "rochdale", "trafford", "tameside",
    "altrincham", "sale", "leigh", "liverpool", "wirral", "birkenhead", "southport", "st helens", "bootle", "knowsley",
    "sefton", "chester", "warrington", "crewe", "macclesfield", "northwich", "widnes", "runcorn", "ellesmere port",
    "preston", "blackburn", "blackpool", "burnley", "lancaster", "chorley", "accrington", "morecambe", "leyland",
    "carlisle", "kendal", "barrow", "penrith", "workington", "whitehaven", "cumbria", "lancashire", "cheshire", "merseyside"
  ];

  var CHAT_FALLBACK = {
    reply: "I can answer questions about our services, the areas we cover and how quotes work. For anything else, a call or WhatsApp will get you a proper answer.",
    links: [["Call " + PHONE_DISPLAY, PHONE_LINK], ["WhatsApp", whatsAppUrl("Hello " + BUSINESS + ", I have a question.")], ["Request a quote", "quote.html"]]
  };

  function localAnswer(question) {
    var text = " " + question.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ") + " ";

    for (var t = 0; t < CHAT_TOWNS.length; t += 1) {
      if (text.indexOf(" " + CHAT_TOWNS[t] + " ") !== -1) {
        var town = CHAT_TOWNS[t].replace(/\b[a-z]/g, function (letter) {
          return letter.toUpperCase();
        });
        return {
          reply: "Yes, we cover " + town + " along with the rest of the North West. Send a postcode with your quote request and we will arrange a visit.",
          links: [["Request a quote", "quote.html"], ["All locations", "locations.html"]]
        };
      }
    }

    var best = null;
    var bestScore = 0;
    CHAT_TOPICS.forEach(function (topic) {
      var score = 0;
      topic.keys.forEach(function (key) {
        if (text.indexOf(" " + key + " ") !== -1 || (key.length > 5 && text.indexOf(key) !== -1)) {
          score += key.indexOf(" ") !== -1 ? 2 : 1;
        }
      });
      if (score > bestScore) {
        best = topic;
        bestScore = score;
      }
    });
    return best || CHAT_FALLBACK;
  }

  function remoteAnswer(history) {
    if (!CHAT_ENDPOINT || typeof fetch !== "function") {
      return Promise.resolve(null);
    }
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (controller) {
        controller.abort();
      }
    }, CHAT_TIMEOUT_MS);

    return fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      signal: controller ? controller.signal : undefined,
      body: JSON.stringify({ messages: history.slice(-10) })
    })
      .then(function (response) {
        return response.ok ? response.json() : null;
      })
      .then(function (data) {
        clearTimeout(timer);

        return data && typeof data.reply === "string" ? sanitizeText(data.reply, 1200) : null;
      })
      .catch(function () {
        clearTimeout(timer);
        return null;
      });
  }

  function initChat() {
    var openers = document.querySelectorAll("[data-chat]");
    if (!openers.length) {
      return;
    }

    var panel = null;
    var log = null;
    var input = null;
    var lastOpener = null;
    var history = [];
    var busy = false;

    function addMessage(role, text, links) {
      var bubble = el("div", "chat__msg chat__msg--" + role);
      bubble.appendChild(el("p", "", text));
      if (links && links.length) {
        var row = el("div", "chat__links");
        links.forEach(function (pair) {
          var link = el("a", "", pair[0]);
          link.href = pair[1];
          if (pair[1].indexOf("https://") === 0) {
            link.target = "_blank";
            link.rel = "noopener noreferrer";
          }
          row.appendChild(link);
        });
        bubble.appendChild(row);
      }
      log.appendChild(bubble);
      log.scrollTop = log.scrollHeight;
      return bubble;
    }

    function ask(raw) {
      var question = sanitizeText(raw, 300);
      if (!question || busy) {
        return;
      }
      busy = true;
      addMessage("user", question);
      history.push({ role: "user", content: question });
      var typing = addMessage("bot", "Typing…");
      typing.classList.add("chat__typing");

      remoteAnswer(history).then(function (remote) {
        var answer = remote ? { reply: remote, links: CHAT_FALLBACK.links.slice(0, 2) } : localAnswer(question);

        setTimeout(function () {
          typing.remove();
          addMessage("bot", answer.reply, answer.links);
          history.push({ role: "assistant", content: answer.reply });
          busy = false;
        }, remote ? 0 : 350);
      });
    }

    function build() {
      panel = el("section", "chat");
      panel.id = "chat-panel";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-labelledby", "chat-title");
      panel.hidden = true;

      var head = el("header", "chat__head");
      var logo = document.createElement("img");
      logo.src = "assets/img/logo-160.png";
      logo.alt = "";
      logo.width = 320;
      logo.height = 186;
      var titles = el("div");
      var title = el("h2", "chat__title", "Ask our assistant");
      title.id = "chat-title";
      titles.appendChild(title);
      titles.appendChild(el("p", "chat__sub", "Automated answers. For a person, call or WhatsApp."));
      var close = el("button", "chat__close");
      close.type = "button";
      close.setAttribute("aria-label", "Close chat");
      close.textContent = "✕";
      head.appendChild(logo);
      head.appendChild(titles);
      head.appendChild(close);

      log = el("div", "chat__log");
      log.setAttribute("role", "log");
      log.setAttribute("aria-live", "polite");
      log.setAttribute("aria-label", "Conversation");
      log.tabIndex = 0;

      var chips = el("div", "chat__chips");
      ["My roof is leaking", "How much is a new roof?", "Which areas do you cover?", "Flat roof options", "Speak to someone"].forEach(function (label) {
        var chip = el("button", "", label);
        chip.type = "button";
        chips.appendChild(chip);
      });

      var form = el("form", "chat__form");
      form.setAttribute("novalidate", "");
      var label = el("label", "visually-hidden", "Your question");
      label.htmlFor = "chat-input";
      input = document.createElement("input");
      input.id = "chat-input";
      input.type = "text";
      input.maxLength = 300;
      input.autocomplete = "off";
      input.placeholder = "Ask about a roof or building job";
      var send = el("button", "btn btn--primary", "Send");
      send.type = "submit";
      form.appendChild(label);
      form.appendChild(input);
      form.appendChild(send);

      panel.appendChild(head);
      panel.appendChild(log);
      panel.appendChild(chips);
      panel.appendChild(form);
      document.body.appendChild(panel);

      addMessage("bot", "Hello. I am an automated assistant for " + BUSINESS + ". Ask me about our roofing and building work, the areas we cover, or how to get a quote.");

      close.addEventListener("click", closeChat);
      chips.addEventListener("click", function (event) {
        var chip = event.target.closest("button");
        if (chip) {
          ask(chip.textContent);
        }
      });
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        ask(input.value);
        input.value = "";
      });
      panel.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          closeChat();
        }
      });
    }

    function setExpanded(open) {
      openers.forEach(function (button) {
        button.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    function openChat(event) {
      if (!panel) {
        build();
      }
      lastOpener = event.currentTarget;
      panel.hidden = false;
      setExpanded(true);
      input.focus();
    }

    function closeChat() {
      panel.hidden = true;
      setExpanded(false);
      if (lastOpener) {
        lastOpener.focus();
      }
    }

    openers.forEach(function (button) {

      button.hidden = false;
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", "chat-panel");
      button.addEventListener("click", function (event) {
        if (panel && !panel.hidden) {
          closeChat();
        } else {
          openChat(event);
        }
      });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-chat]"), function (b) { b.hidden = false; });
  document.documentElement.classList.add("chat-ready");
  initChat();
})();
