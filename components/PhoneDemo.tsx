"use client";

import { useEffect, useRef, useState } from "react";

const SCREENS = [
  { src: "/assets/anemify-camera.webp", w: 497, h: 1500, label: "Take the photo", text: "A guided camera crops the right area and shows a sample photo." },
  { src: "/assets/anemify-reject.webp", w: 488, h: 1800, label: "Turn away a bad one", text: "A keyboard is not a palm. The out-of-distribution check stops it before scoring." },
  { src: "/assets/anemify-result.webp", w: 441, h: 1500, label: "Read the result", text: "A calibrated risk score, the score of each photo, and what to do next." },
];

/** One long scroll: the end of a screen runs straight into the next one, and the steps follow along. */
export default function PhoneDemo() {
  const view = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [done, setDone] = useState(0);

  useEffect(() => {
    const el = view.current!;
    const onScroll = () => {
      const shots = Array.from(el.children) as HTMLElement[];
      const mark = el.scrollTop + el.clientHeight * 0.45;
      const i = Math.max(0, shots.findLastIndex((s) => s.offsetTop <= mark));
      const s = shots[i];
      setAt(i);
      // Share of this screen that has passed; the last one ends when the scroll does.
      const end = i === shots.length - 1 ? el.scrollHeight - el.clientHeight : s.offsetTop + s.offsetHeight - el.clientHeight * 0.45;
      const start = i ? s.offsetTop - el.clientHeight * 0.45 : 0;
      setDone(Math.min(1, Math.max(0, (el.scrollTop - start) / (end - start))));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (i: number) => {
    const el = view.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: (el.children[i] as HTMLElement).offsetTop, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div className="phone-demo">
      <div className="phone" ref={view} tabIndex={0} aria-label="The app, three screens in a row. Scroll inside the phone.">
        {SCREENS.map((s) => <img key={s.src} src={s.src} alt={`${s.label}. ${s.text}`} width={s.w} height={s.h} />)}
      </div>
      <div>
        <div className="opts" role="group" aria-label="App screens">
          {SCREENS.map((s, i) => (
            <button key={s.src} aria-pressed={at === i} onClick={() => go(i)}>
              <b>{s.label}</b>
              <span>{s.text}</span>
              <i style={{ transform: `scaleX(${i < at ? 1 : i === at ? done : 0})` }} />
            </button>
          ))}
        </div>
        <p className="note">Keep scrolling inside the phone, it moves on by itself. The 8.5 MB model scores on the device, with no server and no upload.</p>
      </div>
    </div>
  );
}
