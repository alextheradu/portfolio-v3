(function () {
  // if GSAP doesn't load, we still need to show the page
  var reveal = function () {
    document.documentElement.classList.remove("gsap-loading");
  };

  if (typeof gsap === "undefined") {
    reveal();
    return;
  }

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion) {
    reveal();
    return;
  }

  var hasScrollTrigger = typeof ScrollTrigger !== "undefined";
  if (hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  var lenis;
  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({
      duration: 1.1,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true,
      anchors: true,
    });

    window.__lenis = lenis;

    if (hasScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
    }

    gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // if you change this list, check .gsap-loading in global.css too
  gsap.set(
    [
      ".wordmark",
      "nav a",
      "nav .sep",
      ".eyebrow",
      ".hero h1",
      ".role",
      ".hero p:not(.eyebrow):not(.role)",
      ".tile",
      ".band-head",
      "footer p",
    ],
    { force3D: true }
  );

  var tl = gsap.timeline({
    defaults: { ease: "power1.out", duration: 0.45 },
  });

  tl.from(".wordmark", { opacity: 0, y: 8 })
    .from("nav a, nav .sep", { opacity: 0, y: 8, stagger: 0.02 }, "<0.05")
    .from(".eyebrow", { opacity: 0, y: 10 }, "<0.05")
    .from(".hero h1", { opacity: 0, y: 10 }, "<0.05")
    .from(".role", { opacity: 0, y: 10 }, "<0.06")
    .from(".hero p:not(.eyebrow):not(.role)", { opacity: 0, y: 10 }, "<0.1");

  reveal();

  if (!hasScrollTrigger) return;

  var revealOnEnter = function (selector, vars) {
    gsap.from(
      selector,
      Object.assign(
        {
          opacity: 0,
          y: 14,
          duration: 0.5,
          ease: "power1.out",
          scrollTrigger: {
            trigger: selector,
            start: "top bottom",
            toggleActions: "play none none none",
          },
        },
        vars
      )
    );
  };

  revealOnEnter("#projects", {});
  revealOnEnter("#life", {});
  revealOnEnter("footer p", {});

  var revealRows = function (selector) {
    // hide these early or they'll flash before their turn
    gsap.set(selector, { opacity: 0, y: 14 });
    ScrollTrigger.batch(selector, {
      start: "top bottom",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power1.out",
          stagger: 0.08,
        });
      },
    });
  };

  revealRows(".tile");
})();
