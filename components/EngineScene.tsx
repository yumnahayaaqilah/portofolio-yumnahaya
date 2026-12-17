"use client";

import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LAST_FLIGHT } from "@/lib/engine";
import { getProject } from "@/lib/projects";
import { ENGINE_LABEL, ENGINE_VIEW, EngineAxes, EngineShapes, readAt, X, Y } from "./EngineChart";
import { Words } from "./Reveal";

const BEATS = [
  {
    until: 75,
    title: "Early on, there is little to read.",
    text: "For about 70 flights the sensors barely change, so the model stays close to its ceiling of 125.",
  },
  {
    until: 128,
    title: "Then wear shows up, and the estimate wobbles.",
    text: "Around flight 105 the 90% range is about 57 flights wide. One number on its own would be a guess.",
  },
  {
    until: Infinity,
    title: "Near the end, it is sure enough to plan with.",
    text: "By flight 150 the range is down to about 17. The schedule works from its lower end, so doubt brings an engine in sooner, not later.",
  },
];

/** The featured project. Scrolling moves one real engine from its first flight to its last. */
export default function EngineScene() {
  const p = getProject("predictive-maintenance")!;
  const box = useRef<HTMLDivElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const span = useRef<SVGLineElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const still = useReducedMotion();
  const [flight, setFlight] = useState(LAST_FLIGHT);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });

  const draw = useCallback((progress: number) => {
    // The first and last stretch of the scroll hold still, so both ends can be read.
    const t = Math.min(1, Math.max(0, (progress - 0.04) / 0.86));
    const f = 1 + t * (LAST_FLIGHT - 1);
    const [pred, low, high] = readAt(f);
    const x = X(f).toFixed(2);
    clip.current?.setAttribute("width", x);
    dot.current?.setAttribute("cx", x);
    dot.current?.setAttribute("cy", Y(pred).toFixed(2));
    for (const [k, v] of [["x1", x], ["x2", x], ["y1", Y(low).toFixed(2)], ["y2", Y(high).toFixed(2)]]) span.current?.setAttribute(k, v);
    setFlight(Math.round(f));
  }, []);

  useEffect(() => {
    if (still === null) return;
    draw(still ? 1 : scrollYProgress.get());
  }, [still, draw, scrollYProgress]);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!still) draw(v);
  });

  const [pred, low, high] = readAt(flight);
  const beat = BEATS.findIndex((b) => flight < b.until);

  return (
    <div className="scene" ref={box}>
      <article className="scene-stick">
        <div className="scene-text">
          <p className="pname">{p.name}</p>
          <Words as="h3">{p.question}</Words>
          <ol className="beats">
            {BEATS.map((b, i) => (
              <li key={b.title} data-on={still || i === beat ? "" : undefined}>
                <b>{b.title}</b>
                <p>{b.text}</p>
              </li>
            ))}
          </ol>
          <Link className="go" href={`/projects/${p.slug}/`}>Read the case study</Link>
        </div>
        <figure className="scene-chart">
          <dl className="scene-read" aria-hidden="true">
            <div><dt>Flight</dt><dd>{flight}</dd></div>
            <div><dt>Estimate</dt><dd>{Math.round(pred)} left</dd></div>
            <div><dt>90% range</dt><dd>{Math.round(low)} to {Math.round(high)}</dd></div>
          </dl>
          <svg className="engine" viewBox={ENGINE_VIEW} role="img" aria-label={ENGINE_LABEL}>
            <defs>
              <clipPath id="flown"><rect ref={clip} x="0" y="0" width="600" height="300" /></clipPath>
            </defs>
            <EngineAxes />
            <g clipPath="url(#flown)"><EngineShapes /></g>
            <line ref={span} className="span" />
            <circle ref={dot} r="6.5" className="dot" />
          </svg>
          <figcaption>
            <span className="key-pred">Predicted flights left</span>
            <span className="key-true">What really happened</span>
            <span className="key-band">90% range</span>
          </figcaption>
        </figure>
      </article>
    </div>
  );
}
