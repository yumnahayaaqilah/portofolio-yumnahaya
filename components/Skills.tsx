"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { projects } from "@/lib/projects";
import { SKILLS } from "@/lib/skills";
import Deck from "./Deck";
import Preview from "./Preview";
import Reveal, { Words } from "./Reveal";
import ToolIcon from "./ToolIcon";

export default function Skills() {
  const [name, setName] = useState("scikit-learn");
  const [slug, setSlug] = useState("");
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const group = SKILLS.find((g) => g.tools.some((t) => t.name === name))!;
  const tool = group.tools.find((t) => t.name === name)!;
  const used = projects.filter((p) => tool.used.includes(p.slug));
  const shown = used.find((p) => p.slug === slug) ?? used[0];

  const pick = (t: string) => {
    clearTimeout(wait.current);
    setName(t);
    setSlug("");
  };

  return (
    <section id="skills" className="sec">
      <div className="w">
        <div className="skills-head">
          <Words>{"Tools, and\nwhere I used them"}</Words>
          <Reveal as="p" step={2}>Pick a tool to see the project behind it.</Reveal>
        </div>
        <div className="skills">
          <div>
            <div className="tabs" role="group" aria-label="Kind of tool">
              {SKILLS.map((g) => (
                <button
                  key={g.group}
                  aria-pressed={g === group}
                  onClick={(e) => {
                    pick(g.tools[0].name);
                    const b = e.currentTarget;
                    const bar = b.parentElement!;
                    bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
                  }}
                >
                  {g.short}
                </button>
              ))}
            </div>
            {SKILLS.map((g, i) => (
              <Reveal className={g === group ? "group picked" : "group"} key={g.group} step={i ? 1 : 0}>
                <h3 id={`tools-${i}`}>{g.group}</h3>
                <div role="group" aria-labelledby={`tools-${i}`}>
                  {g.tools.map((t) => (
                    <button
                      key={t.name}
                      aria-pressed={t.name === name}
                      onClick={() => pick(t.name)}
                      // A short wait, so that crossing other tools on the way to the picture doesn't change it.
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") wait.current = setTimeout(() => pick(t.name), 110);
                      }}
                      onPointerLeave={() => clearTimeout(wait.current)}
                    >
                      <ToolIcon name={t.name} />{t.name}
                    </button>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>

          <aside className="used" aria-live="polite" aria-label="Projects that use this tool">
            {shown ? (
              <>
                <Link className="used-pic" key={shown.slug} href={`/projects/${shown.slug}/`} tabIndex={-1} aria-hidden="true">
                  <Preview slug={shown.slug} />
                </Link>
                <ul>
                  {used.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/projects/${p.slug}/`}
                        data-on={p === shown ? "" : undefined}
                        onPointerEnter={() => setSlug(p.slug)}
                        onFocus={() => setSlug(p.slug)}
                      >
                        <b>{p.name}</b>
                        <span>{p.question}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="used-none">Used in team projects that are not shown on this site.</p>
            )}
          </aside>

          <div className="used-deck">
            {shown ? (
              <>
                <p>{used.length > 1 ? `${name}, used in ${used.length} projects` : `${name}, used in`}</p>
                <Deck noun="project" upTo={900} key={name}>
                  {used.map((p) => (
                    <Link className="ucard" key={p.slug} href={`/projects/${p.slug}/`}>
                      <Preview slug={p.slug} />
                      <b>{p.name}</b>
                      <span>{p.question}</span>
                    </Link>
                  ))}
                </Deck>
              </>
            ) : (
              <p className="used-none">{name} was used in team projects that are not shown on this site.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
