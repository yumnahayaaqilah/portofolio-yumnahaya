"use client";

import { useRef } from "react";

/** Image that opens full-size in a dialog. */
export function Zoom({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <figure className="zoom">
      <button onClick={() => box.current?.showModal()} aria-label={`Enlarge: ${alt}`}>
        <img src={src} alt={alt} loading="lazy" />
      </button>
      {caption && <figcaption>{caption}</figcaption>}
      <dialog ref={box} onClick={() => box.current?.close()} aria-label={alt}>
        <img src={src} alt={alt} loading="lazy" />
        <button className="btn small solid" autoFocus>Close</button>
      </dialog>
    </figure>
  );
}
