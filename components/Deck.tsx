"use client";

import { Children, CSSProperties, PointerEvent, ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

type Props = {
  /** What one card is, for the buttons: "project" gives "Next project". */
  noun: string;
  /** Screens up to this width get the stack. Wider ones show the cards as a normal list. */
  upTo?: 620 | 900;
  className?: string;
  children: ReactNode;
};

/** A list that turns into a stack of cards on small screens. Swipe left for the next card, right for the one before. */
export default function Deck({ noun, upTo = 620, className = "", children }: Props) {
  const cards = Children.toArray(children);
  const n = cards.length;
  const list = useRef<HTMLUListElement>(null);
  const busy = useRef(false);
  const hand = useRef<{ x: number; y: number; dx: number; held: boolean } | null>(null);
  const swiped = useRef(false);
  const [at, setAt] = useState(0);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const q = window.matchMedia(`(max-width: ${upTo}px)`);
    const sync = () => setStacked(q.matches);
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, [upTo]);

  const push = (x: number) => {
    list.current!.style.setProperty("--x", `${x}px`);
    list.current!.style.setProperty("--tilt", `${x / 34}deg`);
  };

  const turn = (step: 1 | -1) => {
    if (n < 2 || busy.current) return;
    const to = (at + step + n) % n;
    const ul = list.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      push(0);
      setAt(to);
      return;
    }
    const away = -(ul.clientWidth + 70);
    ul.dataset.moving = "";
    if (step === 1) {
      // The front card leaves to the left, then slides back in under the others.
      busy.current = true;
      push(away);
      setTimeout(() => {
        busy.current = false;
        if (!list.current) return;
        flushSync(() => setAt(to));
        push(0);
      }, 240);
    } else {
      // The card before comes back from the left, on top.
      const card = ul.children[to] as HTMLElement;
      flushSync(() => setAt(to));
      card.style.transition = "none";
      push(away);
      void card.offsetWidth;
      card.style.transition = "";
      push(0);
    }
  };

  const down = (e: PointerEvent) => {
    swiped.current = false;
    if (stacked && !busy.current && e.isPrimary && e.button === 0) hand.current = { x: e.clientX, y: e.clientY, dx: 0, held: false };
  };
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h || !e.isPrimary) return;
    const dx = e.clientX - h.x;
    if (!h.held) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(e.clientY - h.y) > Math.abs(dx)) return;
      h.held = true;
      delete list.current!.dataset.moving;
      list.current!.setPointerCapture(e.pointerId);
    }
    h.dx = n > 1 ? dx : dx / 5;
    push(h.dx);
  };
  const up = () => {
    const h = hand.current;
    hand.current = null;
    if (!h?.held) return;
    swiped.current = true;
    if (n > 1 && h.dx < -52) turn(1);
    else if (n > 1 && h.dx > 52) turn(-1);
    else {
      list.current!.dataset.moving = "";
      push(0);
    }
  };

  return (
    <div className={`deck-box upto-${upTo}`}>
      <ul
        ref={list}
        className={`deck ${className}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onDragStart={(e) => stacked && e.preventDefault()}
        onClickCapture={(e) => {
          if (swiped.current) e.preventDefault();
          swiped.current = false;
        }}
      >
        {cards.map((card, k) => {
          const depth = (k - at + n) % n;
          return (
            <li key={k} data-depth={Math.min(depth, 3)} style={{ "--z": n - depth } as CSSProperties} inert={stacked && depth > 0}>
              {card}
            </li>
          );
        })}
      </ul>
      {n > 1 && (
        <div className="deck-nav">
          <button onClick={() => turn(-1)} aria-label={`Previous ${noun}`}><Chevron d="m15 5-7 7 7 7" /></button>
          <p aria-live="polite">{at + 1} of {n}</p>
          <button onClick={() => turn(1)} aria-label={`Next ${noun}`}><Chevron d="m9 5 7 7-7 7" /></button>
        </div>
      )}
    </div>
  );
}

const Chevron = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
