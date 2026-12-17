"use client";

import { useState } from "react";
import { EMAIL, GITHUB, LINKEDIN } from "@/lib/links";
import { ThemeToggle } from "./Nav";
import Cat from "./Cat";
import Reveal, { Words } from "./Reveal";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const t = document.createElement("textarea");
      t.value = EMAIL;
      document.body.append(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <section id="contact" className="contact">
      <Cat />
      <Words>Have a model that needs to work on Monday?</Words>
      <Reveal className="contact-in" step={2}>
        <p>I&apos;m looking for a full-time internship from January 2027 in AI engineering, machine learning or data science.</p>
        <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <div className="btns">
          <button className="btn solid" onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy the address"}</button>
          <a className="btn" href={`https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`} target="_blank" rel="noopener">Write in Gmail</a>
        </div>
      </Reveal>
        <footer>
          <span>© 2026 Yumna Haya Aqilah</span>
          <span className="foot-links">
            <a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
            <a href={GITHUB} target="_blank" rel="noopener">GitHub</a>
            <ThemeToggle />
          </span>
        </footer>
    </section>
  );
}
