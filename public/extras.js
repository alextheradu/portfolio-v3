// the dialog still needs to work if the animation CDN flakes out
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lenis = function () { return window.__lenis; };

  var bar = $(".progress");
  var onScroll = function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // canvas-confetti (loaded from the CDN in index.astro), fired from the end of the finished bar
  function confetti(row) {
    var barEl = $(".goal-bar", row);
    if (!barEl || typeof window.confetti !== "function") return;
    var r = barEl.getBoundingClientRect();
    window.confetti({
      particleCount: 70,
      spread: 65,
      startVelocity: 28,
      angle: 110,
      scalar: 0.75,
      ticks: 140,
      origin: { x: r.right / window.innerWidth, y: r.top / window.innerHeight },
      colors: ["#30d158", "#ffffff", "#ffd60a", "#64d2ff", "#ff6482"],
      disableForReducedMotion: true
    });
  }

  var goalRows = $$(".goal-row");
  if (goalRows.length && "IntersectionObserver" in window && !reduced) {
    goalRows.forEach(function (row) {
      $(".goal-bar-fill", row).style.width = "0%";
      row.classList.add("pre");
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var fill = $(".goal-bar-fill", en.target);
        var num = $(".count-num", en.target);
        var to = Number(num.getAttribute("data-to"));
        requestAnimationFrame(function () {
          fill.style.transition = "width 1.1s cubic-bezier(.2,.8,.2,1)";
          fill.style.width = fill.getAttribute("data-percent") + "%";
        });
        var t0 = performance.now();
        (function tick(now) {
          var p = Math.min(1, (now - t0) / 1100);
          num.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
        var row = en.target;
        setTimeout(function () {
          row.classList.remove("pre");
          if (row.classList.contains("done")) {
            row.classList.add("celebrate");
            confetti(row);
          }
        }, 1000);
      });
    }, { threshold: 0.4 });
    goalRows.forEach(function (r) { io.observe(r); });
  }

  var dlg = $("#project-dialog");
  var body = $(".pd-body", dlg);
  var projects = JSON.parse($("#projects-data").textContent);
  var lastFocus = null;

  // grab screenshots early so they're ready when you open a project
  projects.forEach(function (p) { if (p.image) new Image().src = p.image; });

  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function fill(p, index) {
    body.textContent = "";
    var media = el("div", "pd-media");
    // no screenshot: show the name big instead
    var idx = el("span", "pd-index", p.title.toLowerCase());
    if (p.image) {
      var img = el("img");
      img.decoding = "sync";
      img.src = p.image;
      img.alt = p.title + " screenshot";
      img.addEventListener("error", function () { img.remove(); media.appendChild(idx); });
      media.appendChild(img);
    } else {
      media.appendChild(idx);
    }
    body.appendChild(media);

    var main = el("div", "pd-main");
    var head = el("div", "pd-head");
    var title = el("h3", null, p.title);
    title.id = "pd-title";
    var close = el("button", "pd-close", "esc ✕");
    close.type = "button";
    close.setAttribute("aria-label", "close");
    close.addEventListener("click", closeDialog);
    head.appendChild(title);
    head.appendChild(close);
    main.appendChild(head);

    var tags = el("div", "tags");
    p.tags.forEach(function (t) { tags.appendChild(el("span", null, t)); });
    main.appendChild(tags);
    main.appendChild(el("p", "pd-summary", p.summary));

    if (p.highlights && p.highlights.length) {
      var ul = el("ul", "pd-highlights");
      p.highlights.forEach(function (h) { ul.appendChild(el("li", null, h)); });
      main.appendChild(ul);
    }
    var links = el("div", "pd-links");
    (p.links || []).forEach(function (l) {
      var a = el("a", null, l.label);
      a.appendChild(el("i", "arrow-ne"));
      a.href = l.href; a.target = "_blank"; a.rel = "noopener";
      links.appendChild(a);
    });
    main.appendChild(links);
    body.appendChild(main);
  }

  function openDialog(id) {
    var i = projects.findIndex(function (p) { return p.id === id; });
    if (i < 0) return;
    fill(projects[i], i);
    dlg.classList.remove("closing");
    dlg.showModal();
    if (lenis()) lenis().stop();
  }

  function closeDialog() {
    if (!dlg.open || dlg.classList.contains("closing")) return;
    var done = function () {
      dlg.classList.remove("closing");
      dlg.close();
    };
    if (reduced) return done();
    dlg.classList.add("closing");
    setTimeout(done, 220);
  }

  dlg.addEventListener("close", function () {
    if (lenis()) lenis().start();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  });
  dlg.addEventListener("cancel", function (e) { e.preventDefault(); closeDialog(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDialog(); });

  $$("[data-project]").forEach(function (row) {
    var open = function () { lastFocus = row; openDialog(row.getAttribute("data-project")); };
    row.addEventListener("click", open);
    row.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });
})();

(function () {
  var list = document.getElementById("blog-list");
  if (!list || !window.fetch || !window.DOMParser) return;

  var empty = function (msg) {
    list.innerHTML = "";
    var p = document.createElement("p");
    p.className = "blog-empty";
    p.textContent = msg;
    list.appendChild(p);
  };
  var text = function (el, tag) {
    var n = el.getElementsByTagName(tag)[0];
    return n ? n.textContent.trim() : "";
  };

  fetch("/blog/rss.xml")
    .then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    })
    .then(function (xml) {
      var doc = new DOMParser().parseFromString(xml, "application/xml");
      var items = Array.prototype.slice.call(doc.getElementsByTagName("item"), 0, 3);
      if (!items.length) return empty("coming soon™");
      list.innerHTML = "";
      items.forEach(function (it) {
        var a = document.createElement("a");
        a.className = "project-row blog-row";
        a.href = text(it, "link");

        var head = document.createElement("div");
        head.className = "project-head";
        var h3 = document.createElement("h3");
        h3.textContent = text(it, "title") || "untitled";
        var hint = document.createElement("span");
        hint.className = "open-hint";
        hint.setAttribute("aria-hidden", "true");
        hint.innerHTML = '<i class="arrow-ne"></i>';
        var tags = document.createElement("div");
        tags.className = "tags";
        var d = new Date(text(it, "pubDate"));
        if (!isNaN(d)) {
          var s = document.createElement("span");
          s.textContent = d
            .toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
            .toLowerCase();
          tags.appendChild(s);
        }
        head.appendChild(h3);
        head.appendChild(hint);
        head.appendChild(tags);
        a.appendChild(head);

        var desc = text(it, "description");
        if (desc) {
          var p = document.createElement("p");
          p.textContent = desc;
          a.appendChild(p);
        }
        list.appendChild(a);
      });
    })
    .catch(function () {
      empty("couldn't load posts right now.");
    });
})();
