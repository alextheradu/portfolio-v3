import { useEffect, useMemo, useRef } from "react";

// adapted from ScrollReveal by React Bits (https://reactbits.dev)
interface ScrollRevealProps {
  // Astro gives us a slot for children, so just pass the text as a prop
  text: string;
  enableBlur?: boolean;
  baseOpacity?: number;
  blurStrength?: number;
  containerClassName?: string;
  textClassName?: string;
}

export default function ScrollReveal({
  text,
  enableBlur = false,
  baseOpacity = 0.1,
  blurStrength = 6,
  containerClassName = "",
  textClassName = "",
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);

  const splitText = useMemo(() => {
    return text.split(/(\s+)/).map((word, index) => {
      if (word.match(/^\s+$/)) return word;
      return (
        <span className="word" key={index}>
          {word}
        </span>
      );
    });
  }, [text]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // use the same ScrollTrigger that main.js hooked up to Lenis
    var gsap = (window as any).gsap;
    var ScrollTrigger = (window as any).ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var wordElements = el.querySelectorAll(".word");
    // blur gets choppy without will-change. drop it once the reveal's done
    var willChange = enableBlur ? "opacity, filter" : "opacity";
    var from: Record<string, any> = { opacity: baseOpacity, willChange: willChange };
    if (enableBlur) from.filter = "blur(" + blurStrength + "px)";

    var tween = gsap.fromTo(wordElements, from, {
      ease: "power1.out",
      opacity: 1,
      filter: "blur(0px)",
      duration: 0.25,
      stagger: 0.03,
      scrollTrigger: {
        trigger: el,
        start: "top bottom",
        // scrubbing made the words blur again if you scrolled up a little
        toggleActions: "play none none none",
      },
      onComplete: function () {
        gsap.set(wordElements, { clearProps: "willChange" });
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [enableBlur, baseOpacity, blurStrength]);

  return (
    <p ref={containerRef} className={containerClassName}>
      <span className={textClassName}>{splitText}</span>
    </p>
  );
}
