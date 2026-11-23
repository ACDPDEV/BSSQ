import { useState, useEffect, useMemo } from "react";
import { useLoop } from "./ProblemVideo.jsx";

const DEMO_N = 20;
const LOOP = 14; // segundos por vuelta completa
const HOLD = 2.5; // pausa final con todo ordenado antes de repetir
function demoArray() {
  let s = 1234567;
  const rnd = () => {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const arr = [];
  const used = new Set();
  while (arr.length < DEMO_N) {
    const v = 8 + Math.floor(rnd() * 92);
    if (!used.has(v)) { used.add(v); arr.push(v); }
  }
  return arr;
}
function traceBurbuja(src) {
  const a = [...src]; const states = [[...a]]; const hot = [null];
  for (let p = 0; p < a.length; p++) {
    let sw = false;
    for (let i = 0; i + 1 < a.length - p; i++) {
      states.push([...a]); hot.push([i, i + 1]);
      if (a[i + 1] < a[i]) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; sw = true; states.push([...a]); hot.push([i, i + 1]); }
    }
    if (!sw) break;
  }
  states.push([...a]); hot.push(null);
  return { states, hot };
}
function traceInsercion(src) {
  const a = [...src]; const states = [[...a]]; const hot = [null];
  for (let i = 1; i < a.length; i++) {
    const key = a[i]; let j = i - 1;
    while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; states.push([...a]); hot.push([j + 1, i]); }
    a[j + 1] = key; states.push([...a]); hot.push([j + 1, null]);
  }
  states.push([...a]); hot.push(null);
  return { states, hot };
}
function traceSeleccion(src) {
  const a = [...src]; const states = [[...a]]; const hot = [null];
  for (let i = 0; i < a.length; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++) { if (a[j] < a[m]) m = j; states.push([...a]); hot.push([j, m]); }
    if (m !== i) { const t = a[i]; a[i] = a[m]; a[m] = t; states.push([...a]); hot.push([i, m]); }
  }
  states.push([...a]); hot.push(null);
  return { states, hot };
}
function traceMezcla(src) {
  const a = [...src]; const states = [[...a]]; const hot = [null];
  const aux = new Array(a.length);
  (function sort(lo, hi) {
    if (hi - lo < 2) return;
    const mid = (lo + hi) >> 1; sort(lo, mid); sort(mid, hi);
    for (let k = lo; k < hi; k++) aux[k] = a[k];
    let i = lo, j = mid, k = lo;
    while (i < mid && j < hi) { a[k++] = aux[i] <= aux[j] ? aux[i++] : aux[j++]; states.push([...a]); hot.push([k - 1, null]); }
    while (i < mid) { a[k++] = aux[i++]; states.push([...a]); hot.push([k - 1, null]); }
    while (j < hi) { a[k++] = aux[j++]; states.push([...a]); hot.push([k - 1, null]); }
  })(0, a.length);
  states.push([...a]); hot.push(null);
  return { states, hot };
}
function traceRapida(src) {
  const a = [...src]; const states = [[...a]]; const hot = [null];
  function part(lo, hi) {
    const p = a[hi]; let i = lo;
    for (let j = lo; j < hi; j++) {
      states.push([...a]); hot.push([j, hi]);
      if (a[j] < p) { if (i !== j) { const t = a[i]; a[i] = a[j]; a[j] = t; states.push([...a]); hot.push([i, j]); } i++; }
    }
    if (i !== hi) { const t = a[i]; a[i] = a[hi]; a[hi] = t; states.push([...a]); hot.push([i, hi]); }
    return i;
  }
  (function sort(lo, hi) { if (lo >= hi) return; const p = part(lo, hi); sort(lo, p - 1); sort(p + 1, hi); })(0, a.length - 1);
  states.push([...a]); hot.push(null);
  return { states, hot };
}
function traceMonticulo(src) {
  const a = [...src]; const states = [[...a]]; const hot = [null];
  const swap = (i, j) => { const t = a[i]; a[i] = a[j]; a[j] = t; states.push([...a]); hot.push([i, j]); };
  function down(n, i) {
    for (;;) {
      const l = 2 * i + 1, r = l + 1; let m = i;
      if (l < n && a[l] > a[m]) m = l;
      if (r < n && a[r] > a[m]) m = r;
      if (m === i) break;
      swap(i, m); i = m;
    }
  }
  for (let i = (a.length >> 1) - 1; i >= 0; i--) down(a.length, i);
  for (let e = a.length - 1; e > 0; e--) { swap(0, e); down(e, 0); }
  states.push([...a]); hot.push(null);
  return { states, hot };
}
function AlgoCard({ nombre, costo, trace, t, max, cycle, step }) {
  const n = trace.states.length;
  // Mismo tiempo por paso para todas: el índice avanza con el reloj absoluto,
  // así la que tiene menos pasos termina antes y se nota cuál es más rápida.
  const elapsed = t % cycle;
  const si = Math.max(0, Math.min(Math.floor(elapsed / step), n - 1));
  const done = si >= n - 1;
  const vals = trace.states[si];
  const h = done ? null : trace.hot[si];
  return (
    <div className="neo" style={{ padding: "10px 12px", display: "flex", gap: 10, alignItems: "stretch" }}>
      <div style={{ width: 132, flexShrink: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 2 }}>
        <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 30, letterSpacing: 0.5 }}>{nombre}</p>
        <p style={{ margin: 0, fontFamily: "var(--mono-font)", fontSize: 20, color: "#5B6B82" }}>{costo}</p>
        <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: done ? "#0E7A4F" : "#B97E00" }}>{done ? "ordenado ✓" : "ordenando…"}</p>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "flex-end", gap: 2, minHeight: 72 }}>
        {vals.map((v, i) => {
          const isHot = h && (i === h[0] || i === h[1]);
          return <div key={i} title={v} style={{ flex: 1, height: `${Math.max(6, Math.round((v / max) * 100))}%`, borderRadius: 2, background: done ? "#22C39A" : isHot ? "#FFB020" : "#5B7FA6" }} />;
        })}
      </div>
    </div>
  );
}
function AlgoritmosGrid() {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const base = useMemo(() => demoArray(), []);
  const max = useMemo(() => Math.max(...base), [base]);
  const traces = useMemo(() => ({
    burbuja: traceBurbuja(base),
    insercion: traceInsercion(base),
    seleccion: traceSeleccion(base),
    mezcla: traceMezcla(base),
    rapida: traceRapida(base),
    monticulo: traceMonticulo(base),
  }), [base]);
  // El ciclo dura lo que tarde la más lenta; las rápidas esperan en "ordenado ✓".
  const maxSteps = Math.max(...Object.values(traces).map((tr) => tr.states.length));
  const step = (LOOP - HOLD) / maxSteps;
  const cycle = maxSteps * step + HOLD;
  const t = useLoop(cycle);
  const now = reduced ? cycle * 0.999 : t;
  const cards = [
    ["Burbuja", "O(n²)", traces.burbuja],
    ["Inserción", "O(n²)", traces.insercion],
    ["Selección", "O(n²)", traces.seleccion],
    ["Mezcla", "O(n log n)", traces.mezcla],
    ["Rápida", "O(n log n)*", traces.rapida],
    ["Montículo", "O(n log n)", traces.monticulo],
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "440px 1fr", gap: 16, alignItems: "stretch", height: "calc(100svh - 280px)", minHeight: 560 }}>
      <div className="neo" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12, justifyContent: "center" }}>
        <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 36, letterSpacing: 1 }}>¿POR QUÉ TANTOS?</p>
        <p style={{ margin: 0, color: "#1A2333", fontSize: 24 }}>Todos dejan la lista ordenada. Lo que cambia es el <strong>costo</strong>: comparaciones, intercambios y memoria.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {base.map((v, i) => (
            <span key={i} style={{ fontFamily: "var(--mono-font)", fontSize: 22, fontWeight: 700, background: "#F4F6FA", borderRadius: 6, padding: "2px 8px" }}>{v}</span>
          ))}
        </div>
        <p style={{ margin: 0, fontSize: 20, color: "#5B6B82" }}>array aleatorio de 20 · el mismo para las 6 cards · mismo tiempo por paso</p>
        <p style={{ margin: 0, color: "#5B6B82", fontSize: 22 }}>Aquí usamos <strong>burbuja</strong> por claridad. Mismo resultado, distinto costo.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "repeat(3, 1fr)", gap: 12, alignContent: "stretch", height: "100%" }}>
        {cards.map(([nombre, costo, trace]) => (
          <AlgoCard key={nombre} nombre={nombre} costo={costo} trace={trace} t={now} max={max} cycle={cycle} step={step} />
        ))}
      </div>
    </div>
  );
}

function SwapPair() {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [pair, setPair] = useState(() => [72, 35]);
  const [swapped, setSwapped] = useState(false);
  useEffect(() => {
    if (reduced) return undefined;
    const id = setInterval(() => {
      const a = 10 + Math.floor(Math.random() * 90);
      let b = 10 + Math.floor(Math.random() * 90);
      if (b === a) b = ((b + 17) % 90) + 10;
      setSwapped(false);
      setPair([a, b]);
    }, 3400);
    return () => clearInterval(id);
  }, [reduced]);
  useEffect(() => {
    if (reduced || pair[0] <= pair[1]) return undefined;
    const t = setTimeout(() => setSwapped(true), 700);
    return () => clearTimeout(t);
  }, [pair, reduced]);
  const reversed = pair[0] > pair[1];
  const box = (value, i) => {
    const dx = swapped ? (i === 0 ? 96 : -96) : 0;
    return (
      <div
        key={i}
        style={{
          width: 84, height: 56, display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "var(--mono-font)", fontWeight: 800, fontSize: 30, color: "#1A2333",
          background: "#fff", borderRadius: 10,
          border: reversed ? "3px solid #FFB020" : "3px solid #22C39A",
          boxShadow: "0 8px 18px rgba(26,35,51,.16)",
          transform: `translateX(${dx}px)`,
          transition: reduced ? "none" : "transform .55s cubic-bezier(.6,0,.3,1.2)",
          zIndex: i === 0 ? 2 : 1,
        }}
      >
        {value}
      </div>
    );
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "relative", display: "flex", gap: 12, alignItems: "center" }}>
        {box(pair[0], 0)}
        <span style={{ position: "absolute", left: "50%", top: "50%", width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", background: "#fff", border: "2px solid #FFB020", borderRadius: "50%", fontFamily: "var(--mono-font)", fontWeight: 800, fontSize: 20, color: "#B97E00", transform: `translate(-50%,-50%) rotate(${swapped ? 180 : 0}deg)`, transition: reduced ? "none" : "transform .55s ease", zIndex: 3 }}>⇄</span>
        {box(pair[1], 1)}
      </div>
      <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: 17, color: reversed ? (swapped ? "#0E7A4F" : "#B97E00") : "#0E7A4F", fontWeight: 700 }}>
        {reversed ? (swapped ? "¡ordenado ✓!" : "al revés… intercambiando") : "ya está en orden ✓"}
      </p>
    </div>
  );
}

function CuantilBar() {
  return (
    <div>
      <div style={{ display: "flex", gap: 8, alignItems: "stretch", justifyContent: "center" }}>
        <svg width="20" height="200" viewBox="0 0 20 200" fill="none" aria-hidden="true" style={{ flexShrink: 0, order: 2 }}>
          <path d="M3 2 Q14 2 14 14 L14 82 Q14 94 19 100 Q14 106 14 118 L14 186 Q14 198 3 198" stroke="#1A2333" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", width: 72, height: 200, borderRadius: 10, overflow: "hidden", border: "2px solid #D9DEE7", flexShrink: 0, order: 1 }}>
          <div title="Quinto superior" style={{ height: "20%", background: "#FFB020", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mono-font)", fontWeight: 800, fontSize: 18, color: "#1A2333" }}>⅕</div>
          <div title="Tercio superior (sin quinto)" style={{ height: "13.4%", background: "#2F6BFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mono-font)", fontWeight: 800, fontSize: 16, color: "#fff" }}>⅓</div>
          <div title="Resto" style={{ flex: 1, background: "#EDF0F5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#5B6B82" }}>resto</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "2px 0", fontSize: 17, fontWeight: 700, color: "#1A2333", order: 3 }}>
          <span>▲ mayor</span>
          <span style={{ color: "#5B6B82" }}>▼ menor</span>
        </div>
      </div>
      <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: 16, color: "#5B6B82" }}>llave: datos ordenados de menor a mayor</p>
    </div>
  );
}

export default function OrdenIntro({ variant }) {
  if (variant === "algoritmos") {
    return <AlgoritmosGrid />;
  }
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 20, alignItems: "stretch", height: "calc(100svh - 280px)", minHeight: 460 }}>
      <div className="neo" style={{ padding: "20px 36px", display: "flex", flexDirection: "column", gap: 12, justifyContent: "center", alignItems: "center", textAlign: "center" }}>
        <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 29, letterSpacing: 1 }}>ORDENAR = REORDENAR POR CRITERIO</p>
        <p style={{ margin: 0, color: "#1A2333", fontSize: 22 }}>Dada una lista desordenada de promedios, dejarla de <strong>menor a mayor</strong> según el promedio.</p>
        <SwapPair />
        <p style={{ margin: 0, color: "#5B6B82", fontSize: 21 }}>Costo = comparaciones + intercambios. Burbuja: hasta n(n−1)/2 comparaciones, con corte temprano si ya está ordenado.</p>
      </div>
      <div className="neo" style={{ padding: "20px 36px", display: "flex", flexDirection: "column", gap: 12, justifyContent: "center", alignItems: "center", textAlign: "center", background: "#FFFBEB" }}>
        <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 29, letterSpacing: 1 }}>¿POR QUÉ NOS IMPORTA?</p>
        <p style={{ margin: 0, color: "#1A2333", fontSize: 22 }}>Los <strong>cuantiles</strong> (tercio y quinto superior) exigen la lista ordenada: son “los de más arriba”.</p>
        <CuantilBar />
        <p style={{ margin: 0, color: "#5B6B82", fontSize: 21 }}>Con la lista desordenada no sabes a quién darle más créditos. Ordenar primero, premiar después.</p>
      </div>
    </div>
  );
}
