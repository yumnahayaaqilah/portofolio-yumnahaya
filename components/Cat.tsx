"use client";

import { useEffect, useRef, useState } from "react";

const LINES = [
  "Meow.",
  "I only predict naps. Recall: 1.00.",
  "Yumna checks the data. I sit on it.",
  "Still here? You should email her.",
];

/** A small blue cat that watches the pointer. Click it and it answers. */
export default function Cat() {
  const svg = useRef<SVGSVGElement>(null);
  const [said, setSaid] = useState(-1);
  const [hop, setHop] = useState(0);

  useEffect(() => {
    const el = svg.current!;
    let raf = 0;
    const look = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.35);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 160);
        el.style.setProperty("--lx", ((dx / d) * k).toFixed(3));
        el.style.setProperty("--ly", ((dy / d) * k).toFixed(3));
      });
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", look);
    };
  }, []);

  useEffect(() => {
    if (said < 0) return;
    const t = setTimeout(() => setSaid(-1), 3600);
    return () => clearTimeout(t);
  }, [said, hop]);

  const pet = () => {
    setSaid(hop % LINES.length);
    setHop(hop + 1);
  };

  return (
    <div className="cat">
      <p className="cat-says" role="status">{said >= 0 && <span key={hop}>{LINES[said]}</span>}</p>
      <button onClick={pet} aria-label="Pet the cat">
        <svg ref={svg} key={hop} className={hop ? "hop" : ""} viewBox="0 0 120 112" aria-hidden="true">
          <path className="cat-tail" d="M88 100c18 2 27-9 24-23-2-9-10-10-12-3" fill="none" stroke="#6fb4de" strokeWidth="9" strokeLinecap="round" />
          <path d="M28 112c-2-32 10-50 32-50s36 18 34 50Z" fill="#8ccaee" />
          <path d="M46 112c0-18 5-29 14-29s14 11 14 29Z" fill="#f4fbff" />
          <g className="cat-head">
            <path d="M28 42 29 9l19 13c8-2 16-2 24 0L91 9l1 33c0 19-14 30-32 30S28 61 28 42Z" fill="#8ccaee" />
            <path d="m35 19 9 7c-4 2-7 5-8 8ZM85 19l-9 7c4 2 7 5 8 8Z" fill="#f4fbff" />
            <g className="cat-eyes">
              <circle cx="46" cy="43" r="7.5" fill="#fff" />
              <circle cx="74" cy="43" r="7.5" fill="#fff" />
              <g className="cat-look">
                <circle cx="46" cy="43" r="4.2" fill="#113463" />
                <circle cx="74" cy="43" r="4.2" fill="#113463" />
              </g>
            </g>
            <path d="M57 53h6l-3 3.5Z" fill="#113463" />
            <path d="M60 56.5c-1 4-6 5-8 2M60 56.5c1 4 6 5 8 2" fill="none" stroke="#113463" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M34 52l-15-3M34 57l-14 2M86 52l15-3M86 57l14 2" stroke="#4f93bf" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </svg>
      </button>
    </div>
  );
}
