import Link from "next/link";
import Deck from "./Deck";
import Reveal, { Words } from "./Reveal";

const HABITS = [
  {
    title: "Look at the data before the model",
    text: "I profiled 411.7 million raw rows before training the purchase model, then traced 120,714 events that had been sent twice.",
    href: "/projects/streaming/",
    label: "Streaming Purchase Intent",
  },
  {
    title: "Open the test set once",
    text: "Engines never cross from training to validation, and every choice was made before the test engines were touched.",
    href: "/projects/predictive-maintenance/",
    label: "Predictive Maintenance",
  },
  {
    title: "Build for where it will run",
    text: "Anemify had to fit in 8.5 MB, work without a signal, and refuse a photo of a keyboard.",
    href: "/projects/anemify/",
    label: "Anemify",
  },
];

const LOG = [
  {
    when: "2024 to 2028",
    what: "IPB University",
    text: "Software Engineering Technology (D4, applied bachelor). GPA 3.93 out of 4.00.",
  },
  {
    when: "June 2026",
    what: "First author, SINTA 2 journal",
    text: "A requirements engineering article in JASIEK, Vol. 8 No. 1.",
    link: { href: "https://doi.org/10.26905/jasiek.v8i1.16476", label: "Read the article" },
  },
  {
    when: "2026",
    what: "Executive Chair, Micro Technology Education",
    text: "Led 30 committee members to run a 2-day tech training for 64 high school and vocational students.",
  },
  {
    when: "2026",
    what: "Project Manager, TANKEN online store",
    text: "Led a 4-person Scrum team on a clothing brand's own online store and gathered the partner's feedback at the end of every sprint. The team built the site.",
    link: { href: "https://tankenstore.my.id/", label: "Visit the store" },
  },
  {
    when: "2025",
    what: "Project Manager, Bimbel Smart payroll system",
    text: "Led a 5-person Scrum team that replaced a tutoring center's Excel payroll with a web system, on schedule in 5 months. I also built the login page in Next.js. The system is private, so there is no public link.",
  },
  {
    when: "2024 to 2025",
    what: "Karya Salemba Empat scholarship",
    text: "Scholarship recipient for the 2024/2025 academic year.",
  },
];

export default function About() {
  return (
    <>
      <section className="habits" aria-labelledby="habits">
        <Words id="habits">How I work</Words>
        <Deck noun="habit">
          {HABITS.map((h, i) => (
            <Reveal className="habit" step={i} key={h.title}>
              <h3>{h.title}</h3>
              <div>
                <p>{h.text}</p>
                <Link href={h.href}>{h.label}</Link>
              </div>
            </Reveal>
          ))}
        </Deck>
      </section>

      <section id="about" className="sec">
        <div className="w about">
          <div className="about-text">
            <Words>I study software engineering, so a model is never the whole product to me.</Words>
            <Reveal as="p" step={2}>
              Someone still has to call it, wait for it, and decide whether to believe it. That stretch between a trained model and a useful answer gets as much of my attention as the model itself.
            </Reveal>
          </div>
          <ul className="log">
            {LOG.map((l, i) => (
              <Reveal as="li" step={i} key={l.what}>
                <span>{l.when}</span>
                <div>
                  <h3>{l.what}</h3>
                  <p>{l.text}</p>
                  {l.link && <a href={l.link.href} target="_blank" rel="noopener">{l.link.label}</a>}
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
