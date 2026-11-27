import { useEffect, useState } from "react";
import LineSidebar from "./LineSidebar";

interface Section { id: string; label: string }

export default function SectionNav({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const update = () => {
      const vh = window.innerHeight;
      const remaining =
        document.documentElement.scrollHeight - vh - window.scrollY;
      // move the cutoff down near the footer so the last links get a turn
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
