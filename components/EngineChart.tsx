import { CAP, ENGINE_LIFE, LAST_FLIGHT, trueLife } from "@/lib/engine";

const W = 600;
const H = 300;
const PAD = { l: 44, r: 14, t: 14, b: 40 };
export const X = (f: number) => PAD.l + ((f - 1) / (LAST_FLIGHT - 1)) * (W - PAD.l - PAD.r);
export const Y = (v: number) => PAD.t + (1 - v / 130) * (H - PAD.t - PAD.b);
const path = (get: (d: [number, number, number], f: number) => number) =>
  ENGINE_LIFE.map((d, i) => `${i ? "L" : "M"}${X(i + 1).toFixed(1)} ${Y(get(d, i + 1)).toFixed(1)}`).join("");

const line = path((d) => d[0]);
const truth = path((_, f) => trueLife(f));
const band = `${path((d) => d[2])}${ENGINE_LIFE.map((_, i) => {
  const k = ENGINE_LIFE.length - 1 - i;
  return `L${X(k + 1).toFixed(1)} ${Y(ENGINE_LIFE[k][1]).toFixed(1)}`;
}).join("")}Z`;

/** Reading at any point between two flights. */
export const readAt = (flight: number) => {
  const i = Math.min(LAST_FLIGHT - 1, Math.max(0, flight - 1));
  const a = ENGINE_LIFE[Math.floor(i)];
  const b = ENGINE_LIFE[Math.min(LAST_FLIGHT - 1, Math.floor(i) + 1)];
  const t = i - Math.floor(i);
  return a.map((v, k) => v + (b[k] - v) * t) as [number, number, number];
};

/** The three shapes of the chart: the interval, what really happened, and the prediction. */
export function EngineShapes() {
  return (
    <>
      <path d={band} className="band" />
      <path d={truth} className="truth" />
      <path d={line} className="pred" />
    </>
  );
}

export function EngineAxes() {
  return (
    <>
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={Y(v)} y2={Y(v)} className="grid" />
          <text x={PAD.l - 10} y={Y(v) + 4} textAnchor="end">{v}</text>
        </g>
      ))}
      {[1, 50, 100, 150].map((f) => (
        <text key={f} x={X(f)} y={H - PAD.b + 20} textAnchor="middle">{f}</text>
      ))}
      <text x={W - PAD.r} y={H - 4} textAnchor="end" className="axis-name">Flights completed</text>
    </>
  );
}

export const ENGINE_LABEL = "Predicted and true flights left for one engine, from first flight to failure, with a 90% interval";
export const ENGINE_VIEW = `0 0 ${W} ${H}`;

export default function EngineChart({ at, bare = false }: { at?: number; bare?: boolean }) {
  const d = at ? ENGINE_LIFE[at - 1] : null;
  return (
    <svg className="engine" viewBox={bare ? `${PAD.l - 6} 4 ${W - PAD.l} ${H - PAD.b + 4}` : ENGINE_VIEW} role="img" aria-label={ENGINE_LABEL}>
      {!bare && <EngineAxes />}
      <EngineShapes />
      {bare && (
        <>
          <text x={X(92)} y={Y(40)} textAnchor="end" className="tag-pred">Predicted flights left</text>
          <text x={X(92)} y={Y(27)} textAnchor="end" className="tag-true">What really happened</text>
        </>
      )}
      {at && d && (
        <g>
          <line x1={X(at)} x2={X(at)} y1={Y(CAP + 5)} y2={Y(0)} className="cursor" />
          <line x1={X(at)} x2={X(at)} y1={Y(d[1])} y2={Y(d[2])} className="span" />
          <circle cx={X(at)} cy={Y(d[0])} r="7" className="dot" />
        </g>
      )}
    </svg>
  );
}
