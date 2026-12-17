"use client";

import { useEffect, useRef, useState } from "react";
import { BY_QUALITY, COEF, MEAN, PC1, PC2, SD } from "@/lib/ames";
import Reveal from "./Reveal";

const usd = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const short = (v: number) => `$${Math.round(v / 1000)}k`;

/* ---------- Every sale as a dot ---------- */
type Homes = { area: number[]; price: number[]; quality: string; segment: string };
type View = "size" | "cluster";
const SEGMENTS = [
  { key: "all", label: "All 2,930" },
  { key: "0", label: "Mid-range" },
  { key: "1", label: "Premium" },
] as const;
const ABOUT = {
  all: { price: 180796, text: "K-Means found two groups from price, living area and build quality." },
  "0": { price: 139818, text: "1,985 houses, averaging 1,273 sq ft and a build quality of 5.4 out of 10." },
  "1": { price: 266872, text: "945 houses, averaging 1,977 sq ft and a build quality of 7.6 out of 10." },
};
const M = { l: 50, r: 12, t: 12, b: 34 };
const VIEWS = {
  size: { x: [0, 5800], y: [0, 780000], xt: [1000, 2000, 3000, 4000, 5000], yt: [200000, 400000, 600000] },
  cluster: { x: [-5, 11.5], y: [-5.6, 4.6], xt: [-4, 0, 4, 8], yt: [-4, 0, 4] },
};

function Scatter() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ set: (view: View, seg: string) => void } | null>(null);
  const [view, setView] = useState<View>("size");
  const [seg, setSeg] = useState<"all" | "0" | "1">("all");
  const [tip, setTip] = useState<{ x: number; y: number; i: number } | null>(null);
  const homes = useRef<Homes | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, n = 0, dead = false;
    let cur: View = "size", pick = "all", hot = -1;
    let mix = 0, grow = calm ? 1 : 0; // mix: 0 = size view, 1 = cluster view
    let base: Record<View, Float32Array> | null = null;

    const place = (v: View, i: number, k: 0 | 1) => {
      const r = k ? VIEWS[v].y : VIEWS[v].x;
      const t = (base![v][i * 2 + k] - r[0]) / (r[1] - r[0]);
      return k ? M.t + (1 - t) * (H - M.t - M.b) : M.l + t * (W - M.l - M.r);
    };
    const at = (i: number, k: 0 | 1) => {
      const v = place("size", i, k) * (1 - mix) + place("cluster", i, k) * mix;
      return k ? H - M.b + (v - (H - M.b)) * grow : v;
    };
    const draw = () => {
      if (!base) return;
      const css = getComputedStyle(el);
      const col = (name: string) => css.getPropertyValue(name).trim();
      ctx.clearRect(0, 0, W, H);
      ctx.font = `12px ${css.fontFamily}`;
      const r = VIEWS[cur];
      ctx.strokeStyle = col("--line");
      ctx.fillStyle = col("--mute");
      for (const t of r.yt) {
        const y = M.t + (1 - (t - r.y[0]) / (r.y[1] - r.y[0])) * (H - M.t - M.b);
        ctx.beginPath(); ctx.moveTo(M.l, y); ctx.lineTo(W - M.r, y); ctx.stroke();
        ctx.textAlign = "right"; ctx.fillText(cur === "size" ? short(t) : String(t), M.l - 8, y + 4);
      }
      ctx.textAlign = "center";
      for (const t of r.xt) ctx.fillText(t.toLocaleString("en-US"), M.l + ((t - r.x[0]) / (r.x[1] - r.x[0])) * (W - M.l - M.r), H - M.b + 18);
      ctx.textAlign = "right";
      ctx.fillText(cur === "size" ? "Living area, sq ft" : "Bigger, better and pricier to the right", W - M.r, H - 2);
      const tint = [col("--dot-a"), col("--dot-b")];
      for (const g of ["0", "1"]) {
        ctx.fillStyle = tint[+g];
        ctx.globalAlpha = pick === "all" || pick === g ? 0.5 : 0.06;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          if (homes.current!.segment[i] !== g) continue;
          const x = at(i, 0), y = at(i, 1);
          ctx.moveTo(x + 2.4, y); ctx.arc(x, y, 2.4, 0, 6.283);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (hot >= 0) {
        ctx.beginPath(); ctx.arc(at(hot, 0), at(hot, 1), 6.5, 0, 6.283);
        ctx.fillStyle = col("--warm-line"); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = col("--sheet"); ctx.stroke(); ctx.lineWidth = 1;
      }
    };
    const ease = (t: number) => 1 - (1 - t) ** 3;
    const tween = (ms: number, step: (t: number) => void) => {
      cancelAnimationFrame(raf);
      if (calm) { step(1); draw(); return; }
      const t0 = performance.now();
      const f = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        step(ease(t)); draw();
        if (t < 1) raf = requestAnimationFrame(f);
      };
      raf = requestAnimationFrame(f);
    };
    const fit = () => {
      const r = el.getBoundingClientRect();
      const d = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      el.width = W * d; el.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      draw();
    };
    const near = (e: PointerEvent) => {
      if (!base || grow < 1) return;
      const r = el.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      let best = 24 ** 2; hot = -1;
      for (let i = 0; i < n; i++) {
        if (pick !== "all" && homes.current!.segment[i] !== pick) continue;
        const d = (at(i, 0) - mx) ** 2 + (at(i, 1) - my) ** 2;
        if (d < best) { best = d; hot = i; }
      }
      setTip(hot < 0 ? null : { x: at(hot, 0), y: at(hot, 1), i: hot });
      draw();
    };
    const leave = () => { hot = -1; setTip(null); draw(); };

    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      fetch("/assets/ames.json").then((r) => r.json()).then((h: Homes) => {
        if (dead) return;
        homes.current = h; n = h.area.length;
        const size = new Float32Array(n * 2), cluster = new Float32Array(n * 2);
        for (let i = 0; i < n; i++) {
          const v = [h.price[i], h.area[i], parseInt(h.quality[i], 16)].map((x, k) => (x - MEAN[k]) / SD[k]);
          size[i * 2] = h.area[i]; size[i * 2 + 1] = h.price[i];
          cluster[i * 2] = v[0] * PC1[0] + v[1] * PC1[1] + v[2] * PC1[2];
          cluster[i * 2 + 1] = v[0] * PC2[0] + v[1] * PC2[1] + v[2] * PC2[2];
        }
        base = { size, cluster };
        fit();
        tween(1100, (t) => (grow = t));
      }).catch(() => {});
    }, { threshold: 0.3 });
    io.observe(el);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    el.addEventListener("pointermove", near);
    el.addEventListener("pointerdown", near);
    el.addEventListener("pointerleave", leave);
    api.current = {
      set(v, s) {
        hot = -1; setTip(null);
        pick = s;
        if (v === cur) { draw(); return; }
        cur = v;
        const from = mix, to = v === "cluster" ? 1 : 0;
        tween(900, (t) => { mix = from + (to - from) * t; grow = 1; });
      },
    };
    return () => {
      dead = true;
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); mo.disconnect();
      el.removeEventListener("pointermove", near); el.removeEventListener("pointerdown", near); el.removeEventListener("pointerleave", leave);
    };
  }, []);
  useEffect(() => api.current?.set(view, seg), [view, seg]);

  const h = homes.current;
  return (
    <div className="demo">
      <h3>2,930 sales, two kinds of house</h3>
      <div className="scatter-top">
        <div className="seg" role="group" aria-label="Segment">
          {SEGMENTS.map((s) => <button key={s.key} aria-pressed={seg === s.key} onClick={() => setSeg(s.key)}>{s.label}</button>)}
        </div>
        <div className="seg" role="group" aria-label="View">
          <button aria-pressed={view === "size"} onClick={() => setView("size")}>Size and price</button>
          <button aria-pressed={view === "cluster"} onClick={() => setView("cluster")}>How K-Means sees it</button>
        </div>
      </div>
      <div className="scatter">
        <canvas ref={canvas} role="img" aria-label={view === "size" ? "Every house by living area and sale price, colored by segment" : "The same houses on the first two principal components, colored by segment"} />
        {tip && h && (
          <p className="tip" style={{ left: tip.x, top: tip.y }} data-side={tip.x > 260 ? "left" : "right"}>
            <b>{usd(h.price[tip.i])}</b>
            {h.area[tip.i].toLocaleString("en-US")} sq ft, quality {parseInt(h.quality[tip.i], 16)} of 10
          </p>
        )}
      </div>
      <p className="scatter-text"><b>{usd(ABOUT[seg].price)} on average.</b> {ABOUT[seg].text}</p>
    </div>
  );
}

/* ---------- Price at each quality level ---------- */
const TOP = 620000;
function Quality() {
  const [q, setQ] = useState(7);
  const [, count, low, mid, high] = BY_QUALITY[q - 1];
  const y = (v: number) => 100 - (v / TOP) * 100;
  return (
    <div className="demo">
      <h3>What one more point of quality is worth</h3>
      <p className="q-read" aria-live="polite">
        <b>Quality {q} of 10.</b> {count.toLocaleString("en-US")} {count === 1 ? "house" : "houses"}, typically {usd(mid)}. The middle half sold for {short(low)} to {short(high)}.
      </p>
      <Reveal className="q-chart">
        {BY_QUALITY.map(([k, , a, b, c, min, max]) => (
          <button key={k} aria-pressed={q === k} aria-label={`Quality ${k}, median ${usd(b)}`} onClick={() => setQ(k)} onPointerEnter={(e) => e.pointerType === "mouse" && setQ(k)} style={{ "--i": k } as React.CSSProperties}>
            <span className="q-col">
              <i className="q-line" style={{ top: `${Math.max(0, y(max))}%`, bottom: `${100 - y(min)}%` }} />
              <i className="q-box" style={{ top: `${y(c)}%`, bottom: `${100 - y(a)}%` }} />
              <i className="q-mid" style={{ top: `${y(b)}%` }} />
            </span>
            <span>{k}</span>
          </button>
        ))}
      </Reveal>
      <p className="note">Each box holds the middle half of the houses. The line inside is the median, and the thin line runs from the cheapest to the most expensive, cut off at {short(TOP)}.</p>
    </div>
  );
}

/* ---------- The regression as a calculator ---------- */
const FIELDS = [
  { key: "quality", label: "Build quality", min: 3, max: 10, step: 1, show: (v: number) => `${v} of 10` },
  { key: "area", label: "Living area", min: 800, max: 3000, step: 50, show: (v: number) => `${v.toLocaleString("en-US")} sq ft` },
  { key: "built", label: "Year built", min: 1900, max: 2010, step: 1, show: (v: number) => String(v) },
  { key: "garage", label: "Garage", min: 0, max: 3, step: 1, show: (v: number) => (v ? `${v} ${v === 1 ? "car" : "cars"}` : "None") },
] as const;
type House = Record<(typeof FIELDS)[number]["key"], number>;
const TYPICAL: House = { quality: 6, area: 1450, built: 1973, garage: 2 };
// Everything else stays at the median house: 990 sq ft basement, 1,084 sq ft first floor, two bathrooms, no stone veneer.
const estimate = (h: House) =>
  COEF.intercept + COEF.quality * h.quality + COEF.area * h.area + COEF.garage * h.garage + COEF.built * h.built +
  COEF.remodel * Math.max(h.built, 1950) + COEF.basement * 990 + COEF.firstFloor * 1084 + COEF.baths * 2;

function Estimator() {
  const [h, setH] = useState(TYPICAL);
  const price = estimate(h);
  return (
    <div className="demo">
      <h3>Build a house, ask the model</h3>
      <div className="estimate">
        <div className="weights">
          {FIELDS.map((f) => (
            <label key={f.key}>
              <span>{f.label}<b>{f.show(h[f.key])}</b></span>
              <input type="range" min={f.min} max={f.max} step={f.step} value={h[f.key]} onChange={(e) => setH({ ...h, [f.key]: +e.target.value })} />
            </label>
          ))}
        </div>
        <div className="answer" aria-live="polite">
          <p>The model says about</p>
          <p className="bignum">{usd(Math.round(price / 1000) * 1000)}</p>
          <div className="ruler">
            <i style={{ left: `${Math.min(100, Math.max(0, ((price - 23088) / 500000) * 100))}%`, width: `${(46176 / 500000) * 100}%` }} />
            <span>$0</span><span>$500k</span>
          </div>
          <p>It misses by $23,088 on average, shown as the band. {h.quality < TYPICAL.quality || h.area < 1000 ? "For cheap houses that miss is large next to the price." : "One more quality point adds about $19,100."}</p>
        </div>
      </div>
      <p className="note">Runs the coefficients from my report. Basement, first floor, bathrooms and veneer stay at the typical house, and the remodel year follows the year built.</p>
    </div>
  );
}

export default function AmesDemo() {
  return (
    <>
      <Scatter />
      <Quality />
      <Estimator />
    </>
  );
}
