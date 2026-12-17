"use client";

import { useState } from "react";
import { ROC, STEPS } from "@/lib/roc";
import Reveal from "./Reveal";

type Key = keyof typeof ROC;
const MODELS: Record<Key, { label: string; auc: string; point: [number, number]; text: string }> = {
  palm: { label: "Palm", auc: "0.86", point: [0.33, 0.914], text: "The strongest single photo. At the threshold I chose, sensitivity is 0.91 and specificity 0.67." },
  eye: { label: "Eye", auc: "0.73", point: [0.51, 0.88], text: "Weak on its own: at its threshold, specificity is only 0.49. That is why it is combined with the palm." },
  both: { label: "Both", auc: "0.89", point: [0.26, 0.89], text: "Palm and eye scores combined, on 1,000 simulated pairs. Sensitivity 0.89, specificity 0.74." },
};
// `point` is the threshold used in the app, as [false positive rate, sensitivity] from the report.
const start = (k: Key) => Math.round(MODELS[k].point[0] * STEPS);
const KEYS = Object.keys(MODELS) as Key[];

const S = 320;
const P = { l: 34, t: 10, r: 10, b: 30 };
const X = (v: number) => P.l + v * (S - P.l - P.r);
const Y = (v: number) => P.t + (1 - v) * (S - P.t - P.b);
const PATHS = Object.fromEntries(KEYS.map((k) => [k, ROC[k].map((v, i) => `${i ? "L" : "M"}${X(i / STEPS).toFixed(1)} ${Y(v).toFixed(1)}`).join("")])) as Record<Key, string>;

function People({ filled, kind }: { filled: number; kind: "hit" | "miss" }) {
  return (
    <svg className={`people ${kind}`} viewBox="0 0 200 50" aria-hidden="true">
      {Array.from({ length: 100 }, (_, i) => (
        <circle key={i} cx={5 + (i % 20) * 10} cy={5 + Math.floor(i / 20) * 10} r="3.6" data-on={i < filled ? "" : undefined} />
      ))}
    </svg>
  );
}

export default function RocDemo() {
  const [m, setM] = useState<Key>("palm");
  const [at, setAt] = useState(start("palm"));
  const chosen = at === start(m);
  const [fpr, tpr] = chosen ? MODELS[m].point : [at / STEPS, ROC[m][at]];
  const pick = (k: Key) => {
    setM(k);
    setAt(start(k));
  };
  return (
    <div className="roc">
      <div>
        <div className="seg" role="group" aria-label="Model">
          {KEYS.map((k) => <button key={k} aria-pressed={m === k} onClick={() => pick(k)}>{MODELS[k].label}</button>)}
        </div>
        <p className="bignum">{MODELS[m].auc} <small>test AUC</small></p>
        <p>{MODELS[m].text}</p>
        <label className="strict">
          <span><b>Strict</b><b>Cautious</b></span>
          <input type="range" min={0} max={STEPS} value={at} onChange={(e) => setAt(+e.target.value)} aria-label="How easily the model raises a flag" aria-valuetext={`Catches ${Math.round(tpr * 100)} of 100 with anemia, wrongly flags ${Math.round(fpr * 100)} of 100 without`} />
        </label>
        <button className="reset" disabled={chosen} onClick={() => setAt(start(m))}>{chosen ? "This is the threshold I chose" : "Back to the threshold I chose"}</button>
        <div className="tally">
          <p><b>{Math.round(tpr * 100)}</b> of 100 people with anemia are caught</p>
          <People filled={Math.round(tpr * 100)} kind="hit" />
          <p><b>{Math.round(fpr * 100)}</b> of 100 people without it are flagged anyway</p>
          <People filled={Math.round(fpr * 100)} kind="miss" />
        </div>
      </div>
      <Reveal className="roc-chart">
        <svg viewBox={`0 0 ${S} ${S + 12}`} role="img" aria-label="ROC curves of the palm, eye and combined models on the test set">
          {[0, 0.5, 1].map((v) => (
            <g key={v}>
              <line className="grid" x1={X(0)} x2={X(1)} y1={Y(v)} y2={Y(v)} />
              <line className="grid" y1={Y(0)} y2={Y(1)} x1={X(v)} x2={X(v)} />
              <text x={P.l - 7} y={Y(v) + 4} textAnchor="end">{v}</text>
              <text x={X(v)} y={Y(0) + 15} textAnchor={v === 1 ? "end" : v ? "middle" : "start"}>{v}</text>
            </g>
          ))}
          <line className="chance" x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(1)} />
          <path className="under" key={`u${m}`} d={`${PATHS[m]}L${X(1)} ${Y(0)}L${X(0)} ${Y(0)}Z`} />
          {KEYS.filter((k) => k !== m).map((k) => <path key={k} className="other" d={PATHS[k]} />)}
          <path key={m} className="curve" d={PATHS[m]} pathLength={1} />
          <path className="cross" d={`M${X(fpr)} ${Y(0)}V${Y(tpr)}H${X(0)}`} />
          <circle className="dot" cx={X(fpr)} cy={Y(tpr)} r="6" />
          <text x={X(0.5)} y={S + 8} textAnchor="middle">False alarms</text>
          <text x={X(0) + 6} y={Y(1) + 14}>Caught</text>
        </svg>
        <p className="note">Curves are read from the figure in the project report, so the counts are rounded.</p>
      </Reveal>
    </div>
  );
}
