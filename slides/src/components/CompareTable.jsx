import { COMPARE_ROWS } from "../data/burbuja.js";
import { useLoop } from "./ProblemVideo.jsx";
import gsap from "gsap";
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const easeIO = gsap.parseEase("power2.inOut");
import { PILA_ROWS, PILA_FOOT, COLA_ROWS, COLA_FOOT } from "../data/comparar.js";
const INIT = [42, 17, 93, 28, 61];
function buildTrace() {
  const a = [...INIT];
  const steps = [];
  for (let pass = 0; pass < a.length; pass++) {
    let sw = false;
    for (let i = 0; i + 1 < a.length - pass; i++) {
      const before = [...a];
      const swapped = a[i + 1] < a[i];
      if (swapped) {
        const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
        sw = true;
      }
      steps.push({ pair: [i, i + 1], swapped, before, after: [...a] });
    }
    if (!sw) { steps.push({ done: true, after: [...a] }); break; }
  }
  return steps;
}
const TRACE = buildTrace();
const STEP_T = 1.6, RESET_T = 2.0;
const CYCLE = TRACE.length * STEP_T + RESET_T;
function CartesianChart() {
  const X = (n) => 52 + (n / 150) * 396;
  const Y = (v) => 318 - ((Math.log10(Math.max(v, 10)) - 1) / 4) * 278;
  const line = (f) => {
    let d = "";
    for (let n = 0; n <= 150; n += 3) {
      const v = Math.max(f(n), 10);
      d += `${n === 0 ? "M" : "L"}${X(n).toFixed(1)},${Y(v).toFixed(1)} `;
    }
    return d;
  };
  const dot = (n, f, color) => <circle cx={X(n)} cy={Y(Math.max(f(n), 10))} r="6" fill={color} stroke="#fff" strokeWidth="2.5" />;
  return (
    <div className="neo" style={{ padding: "18px 20px", height: "100%" }}>
      <p style={{ margin: "0 0 4px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 19, letterSpacing: 1 }}>COMPLEJIDAD · COMPARACIONES</p>
      <p style={{ margin: "0 0 8px", fontSize: 14, color: "#5B6B82" }}>n = 150 · eje y logarítmico</p>
      <svg viewBox="0 0 480 360" style={{ width: "100%", height: "auto", display: "block" }}>
        {[1, 2, 3, 4, 5].map((e) => (
          <g key={e}>
            <line x1="52" y1={Y(Math.pow(10, e))} x2="448" y2={Y(Math.pow(10, e))} stroke="#D7DEE8" strokeWidth="1" />
            <text x="46" y={Y(Math.pow(10, e)) + 4} textAnchor="end" fontSize="12" fill="#8A93A8" fontFamily="var(--mono-font)">10{e}</text>
          </g>
        ))}
        {[0, 50, 100, 150].map((n) => (
          <text key={n} x={X(n)} y="338" textAnchor="middle" fontSize="12" fill="#8A93A8" fontFamily="var(--mono-font)">{n}</text>
        ))}
        <line x1="52" y1="20" x2="52" y2="322" stroke="#8A93A8" strokeWidth="1.5" />
        <line x1="52" y1="322" x2="452" y2="322" stroke="#8A93A8" strokeWidth="1.5" />
        <path d={line((n) => (n * n) / 4)} fill="none" stroke="#8A93A8" strokeWidth="2.5" />
        <path d={line((n) => n * Math.log2(n + 1))} fill="none" stroke="#5B7FA6" strokeWidth="2.5" />
        <path d={line((n) => (n * (n - 1)) / 2)} fill="none" stroke="#FFB020" strokeWidth="4" />
        {dot(150, (n) => (n * n) / 4, "#8A93A8")}
        {dot(150, (n) => n * Math.log2(n + 1), "#5B7FA6")}
        {dot(150, (n) => (n * (n - 1)) / 2, "#FFB020")}
        <text x={X(150) - 8} y={Y(5625) - 12} textAnchor="end" fontSize="14" fontWeight="700" fill="#5B6B82" fontFamily="var(--mono-font)">Inserción ≈n²/4</text>
        <text x={X(150) - 8} y={Y(1085) + 22} textAnchor="end" fontSize="14" fontWeight="700" fill="#5B7FA6" fontFamily="var(--mono-font)">Mezcla n·log₂n</text>
        <text x={X(96)} y={Y(4000)} textAnchor="middle" fontSize="15" fontWeight="800" fill="#B97E00" fontFamily="var(--mono-font)">★ Burbuja n(n−1)/2</text>
      </svg>
      <p style={{ margin: "8px 0 0", fontSize: 13, color: "#5B6B82" }}>Burbuja cuenta exacta de comparaciones; inserción promedio aproximado.</p>
    </div>
  );
}
function SwapDemo() {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const now = useLoop(3600);
  const t = reduced ? 1e9 : now;
  const steps = TRACE.length;
  const tt = t % CYCLE;
  const siRaw = Math.floor(tt / STEP_T);
  const inReset = Number.isFinite(siRaw) ? siRaw >= steps : true;
  const si = inReset ? steps - 1 : Math.max(0, siRaw);
  const st = TRACE[si] || TRACE[steps - 1];
  const ph = inReset ? 1 : (tt - si * STEP_T) / STEP_T;
  const e = inReset ? 1 : easeIO(clamp01((ph - 0.4) / 0.55));
  const fade = reduced ? 1 : inReset ? Math.max(0, 1 - (tt - steps * STEP_T) / (RESET_T * 0.6)) : tt < 0.3 ? tt / 0.3 : 1;
  const vals = inReset ? TRACE[steps - 1].after : st.done ? st.after : st.after;
  const pair = inReset || st.done ? null : st.pair;
  const swapped = !inReset && !st.done && st.swapped;
  const cellVal = (j) => {
    if (!swapped || !pair) return { v: vals[j], dx: 0, dy: 0 };
    if (j === pair[0]) return { v: vals[j], dx: (1 - e) * 100, dy: -(1 - e) * 0 + -Math.sin(e * Math.PI) * 16 };
    if (j === pair[1]) return { v: vals[j], dx: -(1 - e) * 100, dy: Math.sin(e * Math.PI) * 16 };
    return { v: vals[j], dx: 0, dy: 0 };
  };
  const row = (fixed) => (
    <div style={{ display: "flex", alignItems: "stretch", gap: fixed ? 6 : 0, opacity: fade }}>
      {vals.map((_, j) => {
        const c = cellVal(j);
        const hot = pair && (j === pair[0] || j === pair[1]);
        return (
          <div key={j} style={{ display: "flex", alignItems: "center" }}>
            <div style={{ width: 64, height: 52, display: "flex", alignItems: "center", justifyContent: "center", background: hot ? "#FFF4DE" : "#fff", border: hot ? "2px solid #FFB020" : "2px solid #C9D3E0", borderRadius: 6, overflow: "hidden" }}>
              <span style={{ display: "block", width: "100%", textAlign: "center", fontFamily: "var(--mono-font)", fontWeight: 700, fontSize: 19, transform: `translateX(${c.dx}%) translateY(${c.dy}px)` }}>{c.v}</span>
            </div>
            {!fixed && j < vals.length - 1 && <span style={{ fontFamily: "var(--mono-font)", fontSize: 18, color: hot && pair[1] === j + 1 ? "#FFB020" : "#C9D3E0", margin: "0 2px" }}>→</span>}
          </div>
        );
      })}
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, height: "100%", justifyContent: "center" }}>
      <div className="neo" style={{ padding: "12px 16px" }}>
        <p style={{ margin: "0 0 8px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 16, letterSpacing: 1 }}>ARREGLO · VIAJAN LOS VALORES</p>
        <div style={{ borderLeft: "3px solid #1A2333", borderRight: "3px solid #1A2333", padding: "0 4px" }}>{row(true)}</div>
      </div>
      <div className="neo" style={{ padding: "12px 16px" }}>
        <p style={{ margin: "0 0 8px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 16, letterSpacing: 1 }}>LISTA · NODOS Y → QUIETOS</p>
        {row(false)}
        <p style={{ margin: "8px 0 0", fontSize: 13.5, color: "#5B6B82" }}>Mismo intercambio con <span style={{ fontFamily: "var(--mono-font)" }}>temporal</span>: los punteros no se tocan.</p>
      </div>
      {inReset && <p style={{ margin: 0, fontFamily: "var(--mono-font)", fontWeight: 700, color: "#0E9E6E" }}>✓ corta: sin intercambios</p>}
    </div>
  );
}
const TABLES = {
  "burbuja-comparativa": [COMPARE_ROWS, "Mismo burbuja O(n²) con corte temprano; cambia dónde viven los datos, no el algoritmo."],
  "pilas-comparativa": [PILA_ROWS, PILA_FOOT],
  "colas-comparativa": [COLA_ROWS, COLA_FOOT],
};
export default function CompareTable({ section }) {
  const found = section && TABLES[section.id];
  if (!found) {
    return <div className="neo" style={{ padding: 16 }}>Comparativa pendiente para esta sección.</div>;
  }
  const [rows, foot] = found;
  if (section.id === "burbuja-comparativa") {
    return (
      <div style={{ height: "calc(100svh - 250px)", minHeight: 520, display: "flex", alignItems: "center" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: 16, alignItems: "stretch", width: "100%" }}>
          <CartesianChart />
          <SwapDemo />
        </div>
      </div>
    );
  }
  return (
    <div className="neo" style={{ padding: 8, overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 17 }}>
        <thead>
          <tr style={{ textAlign: "left" }}>
            <th style={{ padding: "12px 14px" }}>Aspecto</th>
            <th style={{ padding: "12px 14px" }}>Arreglo</th>
            <th style={{ padding: "12px 14px" }}>Lista</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, a, b], i) => (
            <tr key={k} style={{ background: i % 2 ? "#F4F6FA" : "#fff" }}>
              <td style={{ padding: "10px 14px", fontWeight: 700 }}>{k}</td>
              <td style={{ padding: "10px 14px" }}>{a}</td>
              <td style={{ padding: "10px 14px" }}>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ color: "#5B6B82", fontSize: 15, padding: "4px 14px 10px", margin: 0 }}>
        {foot}
      </p>
    </div>
  );
}
