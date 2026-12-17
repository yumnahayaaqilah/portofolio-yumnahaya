"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

/**
 * A badge that drops in on a lanyard and swings.
 *
 * The strap is a chain of points (Verlet integration): each point keeps its
 * speed, gravity pulls it down, then the distances between neighbours are
 * corrected. The last point is the middle of the card, so the card turns
 * around the metal clip the way a real badge does.
 */

const SEGMENTS = 12;
const STEP = 1 / 120;
const GRAVITY = 2600;
const DAMPING = 0.986;
const SWAY = 0.98; // sideways swing dies out a little faster
const ITERATIONS = 24;
const SPREAD = 44; // half the gap between the two straps at the top

type P = { x: number; y: number; px: number; py: number };

export default function Lanyard({ front, back }: { front: ReactNode; back: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const frontStrap = useRef<SVGPathElement>(null);
  const backStrap = useRef<SVGPathElement>(null);
  const flip = useRef(false);
  const [flipped, setFlipped] = useState(false);

  const turn = () => {
    flip.current = !flip.current;
    setFlipped(flip.current);
  };

  useEffect(() => {
    const stageEl = stage.current!;
    const badgeEl = badge.current!;
    const innerEl = inner.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cx = 0; // where the strap leaves the top edge
    let drop = 0; // length of the strap
    let arm = 0; // clip to the middle of the card
    let pts: P[] = [];
    let raf = 0;
    let last = 0;
    let debt = 0;
    let visible = true;
    let still = 0;
    let spin = 0;
    let grab: { id: number; dx: number; dy: number; x: number; y: number; moved: number; at: number } | null = null;

    const measure = () => {
      cx = badgeEl.offsetLeft + badgeEl.offsetWidth / 2;
      drop = badgeEl.offsetTop + 24; // the strap starts a little above the edge
      arm = badgeEl.offsetHeight * 0.55;
    };

    const rest = () => {
      pts = [];
      for (let i = 0; i <= SEGMENTS; i++) {
        const y = -24 + (drop * i) / SEGMENTS;
        pts.push({ x: cx, y, px: cx, py: y });
      }
      const y = -24 + drop + arm;
      pts.push({ x: cx, y, px: cx, py: y });
    };

    // The whole lanyard starts above the edge, then the point it hangs from
    // drops into place like a spring, which gives the bounce.
    let fall = 0;
    let fallSpeed = 0;
    const above = () => {
      rest();
      fall = -(badgeEl.offsetTop + badgeEl.offsetHeight + 120);
      fallSpeed = 600;
      for (const p of pts) {
        p.y += fall;
        p.py = p.y - fallSpeed * STEP;
      }
      pts[SEGMENTS + 1].px -= 0.45; // a small push, so it lands with a swing
    };
    const anchor = () => {
      if (Math.abs(fall) < 0.05 && Math.abs(fallSpeed) < 0.5) {
        fall = 0;
        fallSpeed = 0;
      } else {
        fallSpeed += (-fall * 120 - fallSpeed * 15) * STEP;
        fall += fallSpeed * STEP;
      }
      pts[0].x = cx;
      pts[0].y = -24 + fall;
    };

    const simulate = () => {
      anchor();
      const n = pts.length;
      for (let i = 1; i < n; i++) {
        const p = pts[i];
        if (grab && i === n - 1) continue;
        const vx = (p.x - p.px) * SWAY;
        const vy = (p.y - p.py) * DAMPING;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + GRAVITY * STEP * STEP;
      }
      const seg = drop / SEGMENTS;
      for (let k = 0; k < ITERATIONS; k++) {
        for (let i = 0; i < n - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const isCard = i === n - 2;
          const len = isCard ? arm : seg;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          if (!isCard && d < len) continue; // a strap can go slack, it cannot push
          const diff = (d - len) / d;
          // The card is heavy, so the strap gives way to it.
          const wa = i === 0 ? 0 : 1;
          const wb = isCard ? (grab ? 0 : 0.18) : 1;
          const w = wa + wb || 1;
          a.x += dx * diff * (wa / w);
          a.y += dy * diff * (wa / w);
          b.x -= dx * diff * (wb / w);
          b.y -= dy * diff * (wb / w);
        }
      }
    };

    const strap = (side: 1 | -1) => {
      const c = pts.slice(0, SEGMENTS + 1).map((p, i) => {
        const t = i / SEGMENTS;
        return { x: p.x + side * SPREAD * (1 - t) ** 1.15, y: p.y };
      });
      // Start far above the edge, so the strap never shows its end.
      let d = `M${c[0].x.toFixed(1)} ${(c[0].y - 900).toFixed(1)}L${c[0].x.toFixed(1)} ${c[0].y.toFixed(1)}`;
      for (let i = 1; i < c.length - 1; i++) {
        const mx = (c[i].x + c[i + 1].x) / 2;
        const my = (c[i].y + c[i + 1].y) / 2;
        d += `Q${c[i].x.toFixed(1)} ${c[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      const e = c[c.length - 1];
      return `${d}L${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
    };

    const draw = () => {
      const clip = pts[SEGMENTS];
      const mid = pts[SEGMENTS + 1];
      const angle = Math.atan2(clip.x - mid.x, mid.y - clip.y);
      const tx = clip.x - cx;
      const ty = clip.y - (drop - 24);
      badgeEl.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) rotate(${angle.toFixed(4)}rad)`;
      const goal = flip.current ? 180 : 0;
      spin += (goal - spin) * (calm ? 1 : 0.13);
      const lean = calm ? 0 : Math.max(-16, Math.min(16, (mid.x - mid.px) * 3.2));
      innerEl.style.transform = `rotateY(${(spin + lean).toFixed(2)}deg)`;
      frontStrap.current?.setAttribute("d", strap(1));
      backStrap.current?.setAttribute("d", strap(-1));
    };

    const loop = (now: number) => {
      raf = 0;
      debt = Math.min(debt + (now - last) / 1000, 0.05);
      last = now;
      while (debt >= STEP) {
        simulate();
        debt -= STEP;
      }
      draw();
      const mid = pts[SEGMENTS + 1];
      const speed = Math.hypot(mid.x - mid.px, mid.y - mid.py);
      const turning = Math.abs((flip.current ? 180 : 0) - spin) > 0.2;
      still = speed < 0.012 && fall === 0 && !grab && !turning ? still + 1 : 0;
      if (still < 60 && visible) wake();
    };

    const wake = () => {
      if (raf) return;
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      still = 0;
      if (raf) return;
      last = performance.now();
      wake();
    };

    measure();
    if (calm) rest();
    else above();
    draw();
    stageEl.dataset.ready = "true";
    let dropped = calm; // the drop waits until enough of the area is on screen

    const local = (e: PointerEvent) => {
      const r = stageEl.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const hold = (e: PointerEvent) => {
      if (!grab) return;
      const q = local(e);
      const mid = pts[SEGMENTS + 1];
      let x = q.x - grab.dx;
      let y = q.y - grab.dy;
      // Do not let the card leave the length of the strap.
      const max = drop + arm + 26;
      const ax = x - cx;
      const ay = y + 24;
      const d = Math.hypot(ax, ay);
      if (d > max) {
        x = cx + (ax / d) * max;
        y = -24 + (ay / d) * max;
      }
      mid.px = mid.x;
      mid.py = mid.y;
      mid.x = x;
      mid.y = y;
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest("a, button")) return;
      const q = local(e);
      const mid = pts[SEGMENTS + 1];
      grab = { id: e.pointerId, dx: q.x - mid.x, dy: q.y - mid.y, x: e.clientX, y: e.clientY, moved: 0, at: 0 };
      badgeEl.setPointerCapture(e.pointerId);
      badgeEl.dataset.held = "true";
      start();
    };
    const move = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      grab.moved = Math.max(grab.moved, Math.hypot(e.clientX - grab.x, e.clientY - grab.y));
      if (grab.moved > 4) hold(e);
      grab.at = performance.now();
      start();
    };
    const up = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      const tapped = e.type === "pointerup" && grab.moved < 6;
      const mid = pts[SEGMENTS + 1];
      // Pointer events arrive slower than the simulation runs, so scale the throw.
      const k = performance.now() - grab.at > 80 ? 0 : 0.5;
      mid.px = mid.x - Math.max(-9, Math.min(9, (mid.x - mid.px) * k));
      mid.py = mid.y - Math.max(-9, Math.min(9, (mid.y - mid.py) * k));
      grab = null;
      delete badgeEl.dataset.held;
      if (tapped) turn();
      start();
    };
    const resize = () => {
      measure();
      fall = 0;
      fallSpeed = 0;
      dropped = true;
      rest();
      draw();
    };
    const poke = () => start();

    badgeEl.addEventListener("pointerdown", down);
    badgeEl.addEventListener("pointermove", move);
    badgeEl.addEventListener("pointerup", up);
    badgeEl.addEventListener("pointercancel", up);
    badgeEl.addEventListener("badge:turn", poke);
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === width) return; // ignore mobile address bar changes
      width = window.innerWidth;
      resize();
    };
    window.addEventListener("resize", onResize);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (en.intersectionRatio > 0.12) dropped = true;
      if (visible && dropped) start();
    }, { threshold: [0, 0.13] });
    io.observe(stageEl);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      badgeEl.removeEventListener("pointerdown", down);
      badgeEl.removeEventListener("pointermove", move);
      badgeEl.removeEventListener("pointerup", up);
      badgeEl.removeEventListener("pointercancel", up);
      badgeEl.removeEventListener("badge:turn", poke);
    };
  }, []);

  const press = () => {
    turn();
    badge.current?.dispatchEvent(new Event("badge:turn"));
  };

  return (
    <div className="lanyard" ref={stage}>
      <svg className="straps" aria-hidden="true">
        <path ref={backStrap} className="strap-back" />
        <path ref={frontStrap} id="strap-front" className="strap-front" />
        <text className="strap-text" dy="4">
          <textPath href="#strap-front" startOffset="912">
            YUMNA HAYA AQILAH &nbsp;&nbsp; YUMNA HAYA AQILAH &nbsp;&nbsp; YUMNA HAYA AQILAH
          </textPath>
        </text>
      </svg>
      <div className="badge" ref={badge}>
        <svg className="clip" viewBox="0 0 48 58" aria-hidden="true">
          <rect x="9" y="0" width="30" height="13" rx="3" fill="#8c9db5" />
          <rect x="9" y="0" width="30" height="5" rx="2.5" fill="#ccd8e7" />
          <path d="M24 13v8" stroke="#8c9db5" strokeWidth="7" />
          <path d="M24 20c-8 0-11 6-11 13v9c0 7 5 11 11 11s11-4 11-11" fill="none" stroke="#e3ebf5" strokeWidth="5" strokeLinecap="round" />
          <path d="M35 42V31" stroke="#8c9db5" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <div className="badge-inner" ref={inner}>
          <div className="face front" aria-hidden={flipped} inert={flipped}>
            <span className="slot" aria-hidden="true" />
            {front}
            <button className="turn" onClick={press}>Turn over</button>
          </div>
          <div className="face rear" aria-hidden={!flipped} inert={!flipped}>
            <span className="slot" aria-hidden="true" />
            {back}
            <button className="turn" onClick={press}>Turn back</button>
          </div>
        </div>
      </div>
    </div>
  );
}
