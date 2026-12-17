"use client";

import { CSSProperties, ElementType, Fragment, ReactNode, useEffect, useRef } from "react";

// One observer for the whole page. Content plays its entrance every time it comes up
// from below, and stays in place when the visitor scrolls back up past it.
let observer: IntersectionObserver | null = null;
const watch = (el: Element) => {
  observer ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const node = e.target as HTMLElement;
        if (e.isIntersecting) node.dataset.seen = "";
        else if (e.boundingClientRect.top > window.innerHeight / 2) delete node.dataset.seen;
      }),
    { rootMargin: "0px 0px -14% 0px" }
  );
  observer.observe(el);
  return () => observer?.unobserve(el);
};

type Props = { as?: ElementType; step?: number; className?: string; id?: string };

/** Content that rises into place when it is scrolled to. `step` delays siblings. */
export default function Reveal({ as: Tag = "div", step = 0, className = "", id, children }: Props & { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => watch(ref.current!), []);
  return (
    <Tag ref={ref} id={id} className={`reveal ${className}`} style={step ? ({ "--step": step } as CSSProperties) : undefined}>
      {children}
    </Tag>
  );
}

/** A heading whose words come up one after another. "\n" starts a new line. */
export function Words({ as: Tag = "h2", step = 0, className = "", id, children }: Props & { children: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => watch(ref.current!), []);
  return (
    <Tag ref={ref} id={id} className={`words ${className}`} style={step ? ({ "--step": step } as CSSProperties) : undefined}>
      {children.split(/(?<=\n)| /).map((w, i) => (
        <Fragment key={i}>
          <span>
            <span style={{ "--i": i } as CSSProperties}>{w.trimEnd()}</span>{" "}
          </span>
          {w.endsWith("\n") && <br />}
        </Fragment>
      ))}
    </Tag>
  );
}
