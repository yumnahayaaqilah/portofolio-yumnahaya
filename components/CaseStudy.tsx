"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getProject, projects } from "@/lib/projects";
import AmesDemo from "./AmesDemo";
import { AnemifyDemo, EngineDemo, KostinDemo, StreamingDemo } from "./Demos";
import Preview from "./Preview";
import Reveal, { Words } from "./Reveal";
import ToolIcon from "./ToolIcon";
import Contact from "./Contact";

const demos = {
  "predictive-maintenance": EngineDemo,
  anemify: AnemifyDemo,
  streaming: StreamingDemo,
  kostin: KostinDemo,
  ames: AmesDemo,
};

const PARTS = [
  { id: "results", label: "Results" },
  { id: "problem", label: "Problem" },
  { id: "demo", label: "Try it" },
  { id: "approach", label: "How I built it" },
  { id: "limits", label: "Limits" },
];

export default function CaseStudy({ slug }: { slug: string }) {
  const p = getProject(slug)!;
  const i = projects.findIndex((x) => x.slug === slug);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const Demo = demos[p.slug];
  const [part, setPart] = useState("results");

  useEffect(() => {
    const onScroll = () => {
      let cur = PARTS[0].id;
      for (const { id } of PARTS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) cur = id;
      }
      setPart(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <article className="cs">
        <header className="cs-head">
          <div className="w cs-top">
            <div>
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/#projects">All projects</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{p.name}</span>
            </nav>
            <Words as="h1">{p.title}</Words>
            <p className="lede">{p.subtitle}</p>
            <div className="btns">
              {p.live && <a className="btn solid" href={p.live} target="_blank" rel="noopener">Open the live site</a>}
              <a className={`btn ${p.live ? "" : "solid"}`} href={p.repo} target="_blank" rel="noopener">View the code</a>
            </div>
            <p className="cs-role">{p.role}, {p.when}</p>
            </div>
            <Preview slug={p.slug} />
          </div>
        </header>

        <div className="w cs-body">
          <nav className="toc" aria-label="On this page">
            {PARTS.map((t) => (
              <a key={t.id} href={`#${t.id}`} aria-current={part === t.id ? "true" : undefined}>{t.label}</a>
            ))}
          </nav>
          <div className="cs-main">
            <section id="results">
              <Words>Results</Words>
              <dl className="results">
                {p.outcome.map((o, i) => (
                  <Reveal step={i} key={o.label}>
                    <dt>{o.label}</dt>
                    <dd>
                      <strong>{o.value}{o.unit && <small>{o.unit}</small>}</strong>
                      <span>{o.note}</span>
                    </dd>
                  </Reveal>
                ))}
              </dl>
              <Reveal as="p" className="insight">{p.insight}</Reveal>
            </section>

            <section id="problem"><Words>The problem</Words><Reveal>
              {p.context.map((t) => <p key={t.slice(0, 24)}>{t}</p>)}
            </Reveal></section>

            <section id="demo"><Words>Try it</Words><Reveal>
              <Demo />
            </Reveal></section>

            <section id="approach"><Words>How I built it</Words>
              <div className="steps">
                {p.approach.map((s) => (
                  <Reveal key={s.title}>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </Reveal>
                ))}
              </div>
              <Reveal>
              <h3 className="with">Built with</h3>
              <ul className="tags">{p.tags.map((t) => <li key={t}><ToolIcon name={t} />{t}</li>)}</ul>
            </Reveal></section>

            <section id="limits"><Words>What to keep in mind</Words><Reveal>
              <ul className="limits">{p.limits.map((l) => <li key={l}>{l}</li>)}</ul>
            </Reveal></section>
          </div>
        </div>

        <nav className="w pager" aria-label="More projects">
          <Link href={`/projects/${prev.slug}/`}><span>Previous project</span><b>{prev.name}</b></Link>
          <Link href="/#projects" className="pager-all"><span>Back to</span><b>All projects</b></Link>
          <Link href={`/projects/${next.slug}/`} className="pager-next"><span>Next project</span><b>{next.name}</b></Link>
        </nav>
      </article>
      <Contact />
    </>
  );
}
