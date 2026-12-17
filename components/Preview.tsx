import type { Project } from "@/lib/projects";
import { SAMPLE } from "@/lib/ames";
import EngineChart from "./EngineChart";

/** The picture that stands for a project on the home page. Decorative: the card text says the same in words. */
export default function Preview({ slug }: { slug: Project["slug"] }) {
  return (
    <div className={`plate plate-${slug}`} aria-hidden="true">
      {slug === "predictive-maintenance" && <EngineChart bare />}
      {slug === "anemify" && (
        <>
          <span className="ph a"><img src="/assets/anemify-camera.webp" alt="" loading="lazy" /></span>
          <span className="ph b"><img src="/assets/anemify-result.webp" alt="" loading="lazy" /></span>
        </>
      )}
      {slug === "streaming" && (
        <>
          <img className="shot back" src="/assets/dash-model.webp" alt="" loading="lazy" />
          <img className="shot" src="/assets/pbi-ringkasan.webp" alt="" loading="lazy" />
        </>
      )}
      {slug === "kostin" && (
        <>
          <img className="shot back" src="/assets/kostin-home.webp" alt="" loading="lazy" />
          <img className="shot" src="/assets/kostin-map.webp" alt="" loading="lazy" />
        </>
      )}
      {slug === "ames" && (
        <svg className="dots" viewBox="0 0 400 270" preserveAspectRatio="xMidYMid meet">
          {SAMPLE.map(([area, price, seg], i) => <circle key={i} cx={(20 + ((area - 300) / 3100) * 360).toFixed(1)} cy={(255 - (price / 520) * 240).toFixed(1)} r="3.4" className={seg ? "b" : "a"} />)}
        </svg>
      )}
    </div>
  );
}
