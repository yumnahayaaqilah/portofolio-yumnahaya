import Link from "next/link";
import { EMAIL, GITHUB, LINKEDIN } from "@/lib/links";
import Lanyard from "./Lanyard";

const Front = (
  <>
    <img className="portrait" src="/assets/pasfoto.webp" alt="Portrait of Yumna Haya Aqilah" width={720} height={849} draggable={false} />
    <div className="badge-name">
      <b>Yumna Haya Aqilah</b>
      <span>AI, machine learning and data</span>
    </div>
  </>
);

const Back = (
  <div className="badge-back">
    <b>Say hello</b>
    <dl>
      <dt>Email</dt>
      <dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd>
      <dt>Online</dt>
      <dd>
        <a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
        <a href={GITHUB} target="_blank" rel="noopener">GitHub</a>
      </dd>
      <dt>Studying at</dt>
      <dd>IPB University, Bogor</dd>
      <dt>Available</dt>
      <dd>Full-time from January 2027</dd>
    </dl>
  </div>
);

export default function Hero() {
  return (
    <section className="hero" aria-label="Introduction">
      <div className="hero-text">
        <h1>
          <span><span>A good score is</span></span>
          <span><span>where the work starts.</span></span>
        </h1>
        <div className="hero-sub">
          <p className="lede">
            I&apos;m Yumna. I build machine learning systems and stay with them past the metric: into the API, the phone, or the workshop schedule that has to use the answer.
          </p>
          <div className="btns">
            <Link className="btn solid" href="/#projects">See the work</Link>
            <a className="btn" href={`mailto:${EMAIL}`}>Email me</a>
          </div>
          <p className="open">Software Engineering Technology student at IPB University. Open to full-time internships from January 2027.</p>
        </div>
      </div>
      <div className="hero-badge">
        <Lanyard front={Front} back={Back} />
        <p className="hint">Give it a pull, or tap to turn it over</p>
      </div>
    </section>
  );
}
