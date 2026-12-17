import Link from "next/link";
import Cat from "@/components/Cat";

export default function NotFound() {
  return (
    <section className="lost">
      <div className="w">
        <Cat />
        <h1>This page doesn&apos;t exist</h1>
        <p className="lede">The cat looked everywhere. The link may be old, but everything is reachable from the home page.</p>
        <div className="btns">
          <Link className="btn solid" href="/#projects">See my projects</Link>
          <Link className="btn" href="/">Go home</Link>
        </div>
      </div>
    </section>
  );
}
