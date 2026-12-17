"use client";

import Link from "next/link";
import { useState } from "react";
import { Area, AREAS, Project, projects } from "@/lib/projects";
import Deck from "./Deck";
import EngineScene from "./EngineScene";
import Preview from "./Preview";
import Reveal, { Words } from "./Reveal";
import ToolIcon, { hasIcon } from "./ToolIcon";

function Card({ p }: { p: Project }) {
  return (
    <article className={`pcard is-${p.slug}`}>
      <Link href={`/projects/${p.slug}/`}>
        <Preview slug={p.slug} />
        <p className="pname">{p.name}</p>
        <h3><span>{p.question}</span></h3>
        <p className="pline">{p.headline}</p>
        <p className="prole">{p.role}, {p.when}</p>
        <span className="pread">Read the case study</span>
      </Link>
      <ul className="pstack" aria-label="Main tools">
        {p.tags.filter((t) => hasIcon(t) && t !== "TensorFlow Lite").slice(0, 5).map((t) => <li key={t} data-name={t}><ToolIcon name={t} /><span className="sr">{t}</span></li>)}
      </ul>
      {p.live && <a className="live" href={p.live} target="_blank" rel="noopener">Try the live site</a>}
    </article>
  );
}

export default function Projects() {
  const [area, setArea] = useState<Area | "All">("All");
  const all = area === "All";
  const shown = projects.filter((p) => all || p.areas.includes(area));

  return (
    <section id="projects" className="sec">
      <div className="w work-head">
        <Words>Five questions I got to answer with data</Words>
        <Reveal step={1} className="work-side">
          <p>Each one comes with its numbers, a demo you can play with, and the limits I&apos;d want to know before trusting it.</p>
          <div className="filter" role="group" aria-label="Filter projects">
            {(["All", ...AREAS] as const).map((a) => (
              <button key={a} aria-pressed={area === a} onClick={() => setArea(a)}>{a}</button>
            ))}
          </div>
        </Reveal>
      </div>
      <p className="sr" aria-live="polite">{shown.length} projects shown</p>

      {all && <EngineScene />}
      <div className="w plist-box">
        <Deck noun="project" className="plist" key={area}>
        {shown.filter((p) => !all || p.slug !== "predictive-maintenance").map((p, i) => (
          <Reveal key={p.slug} className={`cell cell-${p.slug}`} step={i % 2}>
            <Card p={p} />
          </Reveal>
        ))}
        </Deck>
      </div>
    </section>
  );
}
