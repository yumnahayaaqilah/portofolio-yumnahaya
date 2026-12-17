"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { EMAIL } from "@/lib/links";
import Mark from "./Mark";

const LINKS = [
  { id: "projects", label: "Projects" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export default function Nav() {
  const path = usePathname();
  const [active, setActive] = useState("");

  useEffect(() => {
    if (path.startsWith("/projects")) {
      setActive("projects");
      return;
    }
    const onScroll = () => {
      let cur = "";
      for (const { id } of LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = id;
      }
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = "contact";
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [path]);

  return (
    <>
    <span className="left-to-read" aria-hidden="true" />
    <header className="nav">
      <div className="nav-in">
        <Link href="/" className="brand" aria-label="Yumna Haya Aqilah, home">
          <Mark />
          <span>Yumna Haya Aqilah</span>
        </Link>
        <nav aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.id} href={`/#${l.id}`} aria-current={active === l.id ? "true" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
        <a className="btn small solid nav-mail" href={`mailto:${EMAIL}`}>Email me</a>
      </div>
    </header>
    </>
  );
}

export function ThemeToggle() {
  const toggle = () => {
    const d = document.documentElement;
    const next = d.dataset.theme === "dark" ? "light" : "dark";
    d.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };
  return (
    <button className="theme" onClick={toggle} aria-label="Switch between light and dark mode">
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
      </svg>
    </button>
  );
}
