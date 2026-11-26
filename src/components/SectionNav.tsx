import { useEffect, useState } from "react";
import LineSidebar from "./LineSidebar";

interface Section { id: string; label: string }

// scroll-spy wrapper: highlights the section nearest the top third of the
// viewport and scrolls via Lenis (exposed on window by main.js) when clicked.
export default function SectionNav({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const update = () => {
      // normally a section counts as "current" once its top passes a line
      // 35% down the viewport. the last sections are too short to ever get
      // there — the page runs out of scroll first — so over the final stretch
      // the line slides down toward the bottom edge, in step with how little
      // scroll is left. the highlight then moves on as you scroll, instead of
      // jumping only once the page has fully settled at the bottom.
      const vh = window.innerHeight;
      const remaining =
        document.documentElement.scrollHeight - vh - window.scrollY;
      const line = vh * 0.35 + Math.max(0, vh * 0.65 - remaining);
      let idx: number | null = null;
      sections.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) idx = i;
      });
      setActive(idx);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  return (
    <LineSidebar
      items={sections.map((s) => s.label)}
      active={active}
      onItemClick={(i) => {
        const el = document.getElementById(sections[i].id);
        if (!el) return;
        const lenis = (window as any).__lenis;
        if (lenis) lenis.scrollTo(el, { offset: -24 });
        else el.scrollIntoView({ behavior: "smooth" });
      }}
    />
  );
}
