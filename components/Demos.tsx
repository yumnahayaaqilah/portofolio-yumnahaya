"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ENGINE_LIFE, LAST_FLIGHT, trueLife } from "@/lib/engine";
import EngineChart from "./EngineChart";
import PhoneDemo from "./PhoneDemo";
import RocDemo from "./RocDemo";
import { Zoom } from "./ui";

function Seg<T extends string>({ label, options, value, onChange }: { label: string; options: { key: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.key} aria-pressed={value === o.key} onClick={() => onChange(o.key)}>{o.label}</button>
      ))}
    </div>
  );
}

/* ---------- Predictive maintenance ---------- */
export function EngineDemo() {
  const [at, setAt] = useState(130);
  const [pred, low, high] = ENGINE_LIFE[at - 1];
  return (
    <>
      <div className="demo">
        <h3>Follow one engine to the end of its life</h3>
        <p>Move the slider. The estimate gets sharper as failure comes closer. The model never saw this engine during training.</p>
        <EngineChart at={at} />
        <input type="range" min={1} max={LAST_FLIGHT} value={at} onChange={(e) => setAt(+e.target.value)} aria-label="Flights completed" />
        <dl className="reads">
          <div><dt>Flights completed</dt><dd>{at}</dd></div>
          <div><dt>Predicted flights left</dt><dd>{Math.round(pred)}</dd></div>
          <div><dt>90% interval</dt><dd>{Math.round(low)} to {Math.round(high)}</dd></div>
          <div><dt>True flights left</dt><dd>{trueLife(at)}{trueLife(at) === 125 && "+"}</dd></div>
        </dl>
        <p className="note">Engine 99, the middle one of 100 when ranked by error. Life is capped at 125 flights, because engines show little wear before that. Values are read from the chart in the repository, so they are rounded.</p>
      </div>
      <Savings />
    </>
  );
}

/* The markers of the chart in the repository: [assumption, OR-Tools plan, simple rule], saving in percent. */
const SAVINGS = {
  failure: {
    label: "Cost of a failure",
    points: [["5 services", 33, 31], ["10 services", 35, 31], ["20 services", 35, 31]],
    text: "Making a failure twice or half as expensive barely moves the saving.",
  },
  life: {
    label: "Value of unused engine life",
    points: [["0.005 a flight", 23, 21], ["0.01 a flight", 35, 31], ["0.02 a flight", 46, 43]],
    text: "This is the assumption that matters. The more an unused flight is worth, the more there is to save by not servicing early.",
  },
} as const;

function Savings() {
  const [k, setK] = useState<keyof typeof SAVINGS>("life");
  const [i, setI] = useState(1);
  const [, plan, rule] = SAVINGS[k].points[i];
  return (
    <div className="demo">
      <h3>How much the saving depends on my assumptions</h3>
      <Seg label="Assumption to change" value={k} onChange={(v) => { setK(v); setI(1); }} options={[{ key: "life", label: SAVINGS.life.label }, { key: "failure", label: SAVINGS.failure.label }]} />
      <div className="savings">
        <div>
          <input type="range" min={0} max={2} step={1} value={i} onChange={(e) => setI(+e.target.value)} aria-label={SAVINGS[k].label} aria-valuetext={SAVINGS[k].points[i][0]} />
          <p className="ticks">{SAVINGS[k].points.map(([t], n) => <button key={t} aria-pressed={i === n} onClick={() => setI(n)}>{t}</button>)}</p>
          <p className="savings-text">{SAVINGS[k].text}</p>
        </div>
        <dl aria-live="polite">
          <div><dt>OR-Tools plan</dt><dd>{plan}%</dd><i style={{ transform: `scaleX(${plan / 50})` }} /></div>
          <div className="second"><dt>Simple threshold rule</dt><dd>{rule}%</dd><i style={{ transform: `scaleX(${rule / 50})` }} /></div>
        </dl>
      </div>
      <p className="note">Saved against servicing at a fixed age, in simulation. Costs are counted in services: one service costs 1.</p>
    </div>
  );
}

/* ---------- Kost.in ---------- */
type House = { name: string; walk: number; price: number; extras: number };
const HOUSES: House[] = [
  { name: "House A", walk: 300, price: 1400, extras: 8 },
  { name: "House B", walk: 700, price: 800, extras: 11 },
  { name: "House C", walk: 1500, price: 550, extras: 7 },
  { name: "House D", walk: 900, price: 1800, extras: 17 },
];
const WEIGHTS = [
  { key: "walk", label: "Short walk" },
  { key: "price", label: "Low price" },
  { key: "extras", label: "Facilities" },
] as const;
type Key = (typeof WEIGHTS)[number]["key"];
const START: Record<Key, number> = { walk: 50, price: 30, extras: 20 };

const range = (k: Key) => {
  const v = HOUSES.map((h) => h[k]);
  return [Math.min(...v), Math.max(...v)];
};
const part = (h: House, k: Key) => {
  const [min, max] = range(k);
  return k === "extras" ? (h[k] - min) / (max - min) : (max - h[k]) / (max - min);
};

export function KostinDemo() {
  const [w, setW] = useState(START);
  const total = w.walk + w.price + w.extras || 1;
  const ranked = HOUSES.map((h) => ({ ...h, score: WEIGHTS.reduce((s, { key }) => s + (w[key] / total) * part(h, key), 0) })).sort((a, b) => b.score - a.score);
  const same = WEIGHTS.every(({ key }) => w[key] === START[key]);
  return (
    <>
      <div className="demo">
        <h3>Change what matters and watch the ranking</h3>
        <p>This is the scoring formula from the app, on four made-up houses.</p>
        <div className="rank">
          <div className="weights">
            {WEIGHTS.map(({ key, label }) => (
              <label key={key}>
                <span>{label}<b>{Math.round((w[key] / total) * 100)}%</b></span>
                <input type="range" min={0} max={100} step={5} value={w[key]} onChange={(e) => setW({ ...w, [key]: +e.target.value })} />
              </label>
            ))}
            <button className="btn small" disabled={same} onClick={() => setW(START)}>Use the weights from the app</button>
          </div>
          <ol className="ranked">
            {ranked.map((h) => (
              <motion.li layout key={h.name} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}>
                <div>
                  <b>{h.name}</b>
                  <span>{h.walk.toLocaleString("en-US")} m walk, Rp{h.price.toLocaleString("en-US")},000 a month, {h.extras} facilities</span>
                </div>
                <strong>{h.score.toFixed(2)}</strong>
                <i style={{ transform: `scaleX(${h.score})` }} />
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
      <div className="demo">
        <h3>The live map</h3>
        <Zoom src="/assets/kostin-map.webp" alt="Kost.in map page with search filters, a walking route drawn from a boarding house to campus, and the details of that house" caption="A walking route of 1.5 km, drawn along the real roads. The interface is in Indonesian." />
      </div>
    </>
  );
}

/* ---------- Streaming ---------- */
const STAGES = [
  { name: "Producer", text: "Replays the stored events as a stream, in order." },
  { name: "Kafka", text: "The event log. It feeds a mirror job into the lake and the streaming job." },
  { name: "HDFS lake", text: "Parquet archive. It can replay events into the same streaming job to recompute. 0 duplicate offsets, 0 gaps." },
  { name: "Spark Streaming", text: "Online logistic regression (River) scores each session at its third event and learns as outcomes arrive." },
  { name: "PostgreSQL", text: "Idempotent writes: each micro-batch is stored with its batch ID in one transaction, and replayed batches are skipped." },
  { name: "Streamlit", text: "The dashboard tracks daily ROC-AUC, Precision@5% and purchase rate by score decile." },
];

export function StreamingDemo() {
  const [s, setS] = useState(0);
  const [auto, setAuto] = useState(false);
  const flow = useRef<HTMLDivElement>(null);
  // Plays through once when it comes into view, and stops as soon as someone takes over.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setAuto(true);
    }, { threshold: 1 });
    io.observe(flow.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || s === STAGES.length - 1) return;
    const t = setTimeout(() => setS(s + 1), 2400);
    return () => clearTimeout(t);
  }, [auto, s]);
  return (
    <>
      <div className="demo">
        <h3>Follow an event through the pipeline</h3>
        <div className="pipe" role="group" aria-label="Pipeline stages" ref={flow} style={{ "--at": s / (STAGES.length - 1) } as React.CSSProperties}>
          {STAGES.map((st, i) => (
            <button key={st.name} aria-pressed={s === i} data-past={i <= s ? "" : undefined} onClick={() => { setAuto(false); setS(i); }}>{st.name}</button>
          ))}
        </div>
        <p className="flow-text" aria-live="polite" key={s}>{STAGES[s].text}</p>
      </div>
      <div className="demo">
        <h3>Power BI report</h3>
        <ImgSlider label="Power BI pages" items={PBI} />
      </div>
      <div className="demo">
        <h3>Streamlit dashboard</h3>
        <ImgSlider label="Dashboard tabs" items={DASH} dark />
      </div>
    </>
  );
}

const DASH: readonly Slide[] = [
  { key: "pipeline", label: "Pipeline", src: "/assets/dash-pipeline.webp", alt: "Pipeline tab: pipeline status, latest scored sessions, and daily volume and purchase rate with anomalies", cap: "Pipeline status, latest scored sessions, and daily volume with anomaly flags." },
  { key: "model", label: "Model", src: "/assets/dash-model.webp", alt: "Model tab: daily AUC and Precision at 5 percent, model weights over time, purchase rate by score decile, and a flagging simulation", cap: "Across all seven months, including the model's warm-up weeks: the top 10% of scores buy at 35% vs 8.4% overall, and flagging the top 11% gives the best F1 (0.39, lift 4.1x). On the test period alone the best F1 is 0.42." },
  { key: "customers", label: "Customers", src: "/assets/dash-customers.webp", alt: "Customer tab: purchase rate by cart and price, shopping funnel, purchases by category, abandoned carts and purchase rate by hour", cap: "Shopping funnel, purchase rate by cart and price, abandoned carts and purchase rate by hour." },
];

const PBI = [
  { key: "summary", label: "Summary", src: "/assets/pbi-ringkasan.webp", alt: "Power BI summary page: KPI cards, daily purchase rate trend and purchase rate by score segment", cap: "9.2% of test-period sessions buy; the top 5% of scores buy at 42.0% (lift 4.6x)." },
  { key: "model", label: "Model", src: "/assets/pbi-model.webp", alt: "Power BI model page: ROC-AUC and PR-AUC per model, calibration by score decile, precision and recall trade-off, and daily ROC-AUC", cap: "Online LR matches batch LR (0.735 vs 0.734), scores are calibrated, and flagging about 10% of sessions balances precision and recall." },
  { key: "segments", label: "Segments", src: "/assets/pbi-segmen.webp", alt: "Power BI segment page: segment table, share of sessions vs buyers, and purchase rate by cart count and price", cap: "The top 5% of sessions bring 22.9% of buyers; price matters mainly when the session has a cart." },
  { key: "categories", label: "Categories & time", src: "/assets/pbi-kategori.webp", alt: "Power BI category and time page: purchase rate heatmap by hour and weekday, purchase to cart ratio by category, and category volumes", cap: "Purchase rate peaks around 07 to 10 UTC and on Sundays; electronics make up 71.7% of carts." },
];

type Slide = { key: string; label: string; src: string; alt: string; cap: string };

function ImgSlider({ label, items, dark = false }: { label: string; items: readonly Slide[]; dark?: boolean }) {
  const [i, setI] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  // The strip is a normal scroll container, so swiping works without extra code.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setI(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);
  const go = (n: number) => {
    const el = track.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: n * el.clientWidth, behavior: calm ? "auto" : "smooth" });
  };
  return (
    <>
      <Seg label={label} value={items[i].key} onChange={(k) => go(items.findIndex((d) => d.key === k))} options={items.map((d) => ({ key: d.key, label: d.label }))} />
      <div className={`slider ${dark ? "dark" : ""}`} ref={track} tabIndex={0} aria-label={label}>
        {items.map((d) => <img key={d.key} src={d.src} alt={d.alt} loading="lazy" />)}
      </div>
      <p className="slider-cap">
        {items[i].cap} <a href={items[i].src} target="_blank" rel="noopener">Open full size</a>
      </p>
    </>
  );
}

/* ---------- Anemify ---------- */
export function AnemifyDemo() {
  return (
    <>
      <div className="demo">
        <h3>On the phone</h3>
        <PhoneDemo />
      </div>
      <div className="demo">
        <h3>How careful should it be?</h3>
        <p>Every screening tool trades missed cases for false alarms. Move the slider to feel that trade.</p>
        <RocDemo />
      </div>
    </>
  );
}
