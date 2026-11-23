import { useLoop } from "./ProblemVideo.jsx";
const clamp01 = (x) => Math.max(0, Math.min(1, x));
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
const STEP_T = 0.7, RESET_T = 1.2;
const CYCLE = TRACE.length * STEP_T + RESET_T;
function CartesianChart() {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t = useLoop(3600);
  const now = reduced ? 1e9 : t;
  const X = (n) => 52 + (n / 150) * 396;
  const Y = (v) => 322 - (Math.max(v, 0) / 11500) * 302;
  const F_INS = (n) => (n * n) / 4;
  const F_SEL = (n) => (n * (n - 1)) / 2;
  const F_MEZ = (n) => n * Math.log2(n + 1);
  const F_RAP = (n) => 1.2 * n * Math.log2(n + 1);
  const F_MON = (n) => 2 * n * Math.log2(n + 1);
  const F_BUB = (n) => (n * (n - 1)) / 2;
  const pIns = clamp01(now / 3.2);
  const pMez = clamp01((now - 0.6) / 3.2);
  const pRap = clamp01((now - 1.2) / 3.2);
  const pMon = clamp01((now - 1.8) / 3.2);
  const pBub = clamp01((now - 2.4) / 3.2);
  const fade = reduced ? 1 : clamp01(now / 0.3);
  const line = (f) => {
    let d = "";
    for (let n = 0; n <= 150; n += 3) {
      const v = Math.max(f(n), 0);
      d += `${n === 0 ? "M" : "L"}${X(n).toFixed(1)},${Y(v).toFixed(1)} `;
    }
    return d;
  };
  const dot = (n, f, color) => <circle cx={X(n)} cy={Y(Math.max(f(n), 0))} r="6" fill={color} stroke="#fff" strokeWidth="2.5" />;
  const curve = (f, p, color, w) => (
    <path d={line(f)} fill="none" stroke={color} strokeWidth={w} pathLength={1} strokeDasharray="1" strokeDashoffset={Math.max(0, 1 - p)} />
  );
  return (
    <div className="neo" style={{ padding: "18px 20px", height: "100%" }}>
      <p style={{ margin: "0 0 4px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 22, letterSpacing: 1 }}>COMPLEJIDAD · COMPARACIONES</p>
      <p style={{ margin: "0 0 8px", fontSize: 17, color: "#5B6B82" }}>n = 150 · escala lineal</p>
      <svg viewBox="0 0 700 360" style={{ width: "100%", height: "auto", display: "block" }}>
        {[0, 2000, 4000, 6000, 8000, 10000].map((v) => (
          <g key={v}>
            <line x1="52" y1={Y(v)} x2="448" y2={Y(v)} stroke="#D7DEE8" strokeWidth="1" />
            <text x="46" y={Y(v) + 4} textAnchor="end" fontSize="12" fill="#8A93A8" fontFamily="var(--mono-font)">{v === 0 ? "0" : `${v / 1000}k`}</text>
          </g>
        ))}
        {[0, 50, 100, 150].map((n) => (
          <text key={n} x={X(n)} y="338" textAnchor="middle" fontSize="14" fill="#8A93A8" fontFamily="var(--mono-font)">{n}</text>
        ))}
        <line x1="52" y1="20" x2="52" y2="322" stroke="#8A93A8" strokeWidth="1.5" />
        <line x1="52" y1="322" x2="452" y2="322" stroke="#8A93A8" strokeWidth="1.5" />
        <g opacity={fade}>
          {curve(F_INS, pIns, "#8A93A8", 2.5)}
          {curve(F_MEZ, pMez, "#5B7FA6", 2.5)}
          {curve(F_RAP, pRap, "#22C39A", 2.5)}
          {curve(F_MON, pMon, "#8A7BB8", 2.5)}
          {curve(F_BUB, pBub, "#FFB020", 4)}
          {pIns > 0 && pIns < 0.98 && dot(150 * pIns, F_INS, "#8A93A8")}
          {pMez > 0 && pMez < 0.98 && dot(150 * pMez, F_MEZ, "#5B7FA6")}
          {pRap > 0 && pRap < 0.98 && dot(150 * pRap, F_RAP, "#22C39A")}
          {pMon > 0 && pMon < 0.98 && dot(150 * pMon, F_MON, "#8A7BB8")}
          {pBub > 0 && pBub < 0.98 && dot(150 * pBub, F_BUB, "#FFB020")}
          {pBub > 0 && pBub < 0.98 && dot(Math.min(120, 150 * pBub), F_SEL, "#C06A5A")}
          <g fontFamily="var(--mono-font)" fontSize="16" fontWeight="700">
            <g opacity={pBub > 0.85 ? 1 : 0}><circle cx={482} cy={104} r={6} fill="#FFB020" stroke="#fff" strokeWidth="2" /><text x={496} y={110} fill="#B97E00">★ Burbuja n(n−1)/2</text></g>
            <g opacity={pBub > 0.85 ? 1 : 0}><circle cx={482} cy={130} r={6} fill="#C06A5A" stroke="#fff" strokeWidth="2" /><text x={496} y={136} fill="#C06A5A">Selección n(n−1)/2</text></g>
            <g opacity={pIns > 0.85 ? 1 : 0}><circle cx={482} cy={156} r={6} fill="#8A93A8" stroke="#fff" strokeWidth="2" /><text x={496} y={162} fill="#5B6B82">Inserción ≈n²/4</text></g>
            <g opacity={pMon > 0.85 ? 1 : 0}><circle cx={482} cy={182} r={6} fill="#8A7BB8" stroke="#fff" strokeWidth="2" /><text x={496} y={188} fill="#6A5FA8">Montículo ≈2n·log₂n</text></g>
            <g opacity={pRap > 0.85 ? 1 : 0}><circle cx={482} cy={208} r={6} fill="#22C39A" stroke="#fff" strokeWidth="2" /><text x={496} y={214} fill="#0E7A4F">Rápida ≈1.2n·log₂n</text></g>
            <g opacity={pMez > 0.85 ? 1 : 0}><circle cx={482} cy={234} r={6} fill="#5B7FA6" stroke="#fff" strokeWidth="2" /><text x={496} y={240} fill="#5B7FA6">Mezcla n·log₂n</text></g>
          </g>
        </g>
      </svg>
      <p style={{ margin: "8px 0 0", fontSize: 18, color: "#5B6B82" }}>Burbuja y selección cuentan n(n−1)/2 comparaciones; inserción promedio ≈n²/4; rápida y montículo con constante aproximada.</p>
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
  const fade = reduced ? 1 : inReset ? Math.max(0, 1 - (tt - steps * STEP_T) / (RESET_T * 0.6)) : tt < 0.3 ? tt / 0.3 : 1;
  const vals = inReset ? TRACE[steps - 1].after : st.done ? st.after : st.after;
  const memBarV = () => (
    <div style={{ display: "flex", gap: 5, alignItems: "flex-end", justifyContent: "center" }}>
      {vals.map((v, j) => (
        <div key={j} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <div style={{ width: 20, height: Math.round(10 + v * 0.55), background: "#5B7FA6", borderRadius: 4 }} />
          <span style={{ fontFamily: "var(--mono-font)", fontSize: 14, fontWeight: 700, color: "#1A2333" }}>{v}</span>
        </div>
      ))}
    </div>
  );
  const valBox = {
    minWidth: 30, height: 28, padding: "0 4px", display: "flex", alignItems: "center", justifyContent: "center",
    background: "#fff", border: "2px solid #C9D3E0", borderRadius: 6,
    fontFamily: "var(--mono-font)", fontWeight: 700, fontSize: 14, color: "#1A2333", boxSizing: "border-box",
  };
  const rowArray = () => (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      {vals.map((v, j) => (
        <div key={j} style={{ ...valBox, marginLeft: j ? -2 : 0, borderRadius: j === 0 ? "6px 0 0 6px" : j === vals.length - 1 ? "0 6px 6px 0" : 0 }}>{v}</div>
      ))}
    </div>
  );
  const rowList = () => (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 2 }}>
      {vals.map((v, j) => (
        <span key={j} style={{ display: "flex", alignItems: "center", gap: 2 }}>
          <span style={valBox}>{v}</span>
          {j < vals.length - 1
            ? <span style={{ fontFamily: "var(--mono-font)", fontSize: 16, color: "#C9D3E0" }}>→</span>
            : <span style={{ fontFamily: "var(--mono-font)", fontSize: 16, color: "#8A93A8", marginLeft: 2 }}>∅</span>}
        </span>
      ))}
    </div>
  );
  const cardStyle = { padding: "14px 10px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 8, width: "100%", maxWidth: 300, boxSizing: "border-box", minHeight: 200, flex: "1 1 0" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, height: "100%", width: "100%", maxWidth: 320, margin: "0 auto", justifyContent: "center", alignItems: "center", opacity: fade }}>
      <div className="neo" style={cardStyle}>
        <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 24, letterSpacing: 1, textAlign: "center" }}>ARREGLO</p>
        {rowArray()}
        {memBarV()}
      </div>
      <div className="neo" style={cardStyle}>
        <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 24, letterSpacing: 1, textAlign: "center" }}>LISTA</p>
        {rowList()}
        {memBarV()}
      </div>
    </div>
  );
}
const MATE = { blue: "#5B7FA6", green: "#6FA287", amber: "#C9A227", red: "#C06A5A", purple: "#8A7BB8", teal: "#5E9B9B" };
function CardShell({ title, graphic, a, l }) {
  return (
    <div className="neo" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 96 }}>{graphic}</div>
      <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 17, letterSpacing: 1, textAlign: "center" }}>{title}</p>
      <p style={{ margin: 0, fontSize: 14.5 }}><span style={{ color: MATE.blue, fontWeight: 800 }}>● Arreglo: </span>{a}</p>
      <p style={{ margin: 0, fontSize: 14.5 }}><span style={{ color: MATE.amber, fontWeight: 800 }}>● Lista: </span>{l}</p>
    </div>
  );
}
function StructCard({ codeA, codeL }) {
  const pre = { fontFamily: "var(--mono-font)", fontSize: 13.5, background: "#1A2333", color: "#E8EDF5", borderRadius: 8, padding: "10px 12px", margin: 0, whiteSpace: "pre", overflowX: "auto" };
  return (
    <div className="neo" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 96 }}>
        <span style={{ fontFamily: "var(--mono-font)", fontWeight: 800, fontSize: 64, color: MATE.teal }}>{"{ ; }"}</span>
      </div>
      <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 17, letterSpacing: 1, textAlign: "center" }}>STRUCTS FRENTE A FRENTE</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div><p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 800, color: MATE.blue }}>● ARREGLO</p><pre style={pre}>{codeA}</pre></div>
        <div><p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 800, color: MATE.amber }}>● LISTA</p><pre style={pre}>{codeL}</pre></div>
      </div>
    </div>
  );
}
function CardShellMemoria({ title, graphic, a, l }) {
  return (
    <div className="neo" style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 6, height: "100%", width: "100%", maxWidth: "100%", boxSizing: "border-box", minHeight: 0, minWidth: 0, overflow: "hidden", justifyContent: "center", alignItems: "stretch" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 48, maxHeight: 64, flex: "0 0 auto", overflow: "hidden" }}>{graphic}</div>
      <p style={{ margin: 0, padding: "0 8px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 19, lineHeight: 1.1, letterSpacing: 1, textAlign: "center", overflowWrap: "break-word" }}>{title}</p>
      <p style={{ margin: 0, padding: "0 8px", fontSize: 16, lineHeight: 1.3, textAlign: "center" }}><span style={{ color: MATE.blue, fontWeight: 800 }}>● Arreglo: </span>{a}</p>
      <p style={{ margin: 0, padding: "0 8px", fontSize: 16, lineHeight: 1.3, textAlign: "center" }}><span style={{ color: MATE.amber, fontWeight: 800 }}>● Lista: </span>{l}</p>
    </div>
  );
}
function StructCardMemoria({ codeA, codeL }) {
  const pre = { fontFamily: "var(--mono-font)", fontSize: 12, lineHeight: 1.35, background: "#1A2333", color: "#E8EDF5", borderRadius: 8, padding: "8px 10px", margin: 0, whiteSpace: "pre", overflowX: "auto", maxWidth: "100%" };
  return (
    <div className="neo" style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 6, height: "100%", width: "100%", maxWidth: "100%", boxSizing: "border-box", minHeight: 0, minWidth: 0, overflow: "hidden", justifyContent: "center", alignItems: "stretch" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 36, maxHeight: 48, flex: "0 0 auto", overflow: "hidden" }}>
        <span style={{ fontFamily: "var(--mono-font)", fontWeight: 800, fontSize: 34, color: MATE.teal }}>{"{ ; }"}</span>
      </div>
      <p style={{ margin: 0, padding: "0 8px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 19, lineHeight: 1.1, letterSpacing: 1, textAlign: "center" }}>STRUCTS FRENTE A FRENTE</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
        <div><p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 800, color: MATE.blue }}>● ARREGLO</p><pre style={pre}>{codeA}</pre></div>
        <div><p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 800, color: MATE.amber }}>● LISTA</p><pre style={pre}>{codeL}</pre></div>
      </div>
    </div>
  );
}
function stackSym() {
  return (
    <svg width="90" height="66" viewBox="0 0 120 88">
      <rect x="14" y="8" width="38" height="72" rx="5" fill={MATE.blue} opacity="0.9" />
      <line x1="14" y1="32" x2="52" y2="32" stroke="#fff" strokeWidth="2.5" />
      <line x1="14" y1="56" x2="52" y2="56" stroke="#fff" strokeWidth="2.5" />
      <circle cx="74" cy="18" r="9" fill={MATE.amber} />
      <circle cx="96" cy="38" r="9" fill={MATE.amber} />
      <circle cx="70" cy="58" r="9" fill={MATE.amber} />
      <circle cx="98" cy="74" r="9" fill={MATE.amber} />
    </svg>
  );
}
function sizeSym() {
  return (
    <svg width="110" height="44" viewBox="0 0 150 60">
      <rect x="8" y="14" width="52" height="32" rx="5" fill={MATE.blue} />
      <rect x="72" y="14" width="34" height="32" rx="5" fill={MATE.blue} />
      <rect x="106" y="14" width="34" height="32" rx="5" fill={MATE.amber} />
    </svg>
  );
}
function capSym() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ fontFamily: "var(--title-font)", fontWeight: 800, fontSize: 44, color: MATE.blue }}>64</span>
      <span style={{ fontFamily: "var(--title-font)", fontWeight: 800, fontSize: 44, color: MATE.amber }}>∞</span>
    </div>
  );
}
function capSymBurbuja() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ fontFamily: "var(--title-font)", fontWeight: 800, fontSize: 40, color: MATE.blue }}>5000</span>
      <span style={{ fontFamily: "var(--title-font)", fontWeight: 800, fontSize: 40, color: MATE.amber }}>∞</span>
    </div>
  );
}
function accessSym() {
  return (
    <svg width="110" height="44" viewBox="0 0 150 60">
      <rect x="8" y="12" width="52" height="36" rx="5" fill="none" stroke={MATE.blue} strokeWidth="4" />
      <text x="34" y="38" textAnchor="middle" fontSize="22" fontWeight="800" fill={MATE.blue} fontFamily="var(--mono-font)">i</text>
      <circle cx="96" cy="30" r="6" fill={MATE.amber} />
      <circle cx="118" cy="30" r="6" fill={MATE.amber} />
      <circle cx="140" cy="30" r="6" fill={MATE.amber} />
    </svg>
  );
}
function memSym() {
  return (
    <svg width="120" height="42" viewBox="0 0 170 60">
      <rect x="6" y="20" width="70" height="20" rx="4" fill={MATE.blue} />
      <rect x="94" y="20" width="22" height="20" rx="4" fill={MATE.amber} />
      <rect x="122" y="14" width="14" height="20" rx="4" fill={MATE.amber} />
      <rect x="140" y="26" width="18" height="20" rx="4" fill={MATE.amber} />
    </svg>
  );
}
const PILA_CARDS = [
  { t: "DÓNDE VIVE", g: stackSym(), a: "Un solo bloque reservado de una vez.", l: "Cada nodo se pide al heap con new y vuelve con delete." },
  { t: "TAMAÑO POR ELEMENTO", g: sizeSym(), a: "La casilla guarda solo el valor.", l: "Cada nodo suma su puntero siguiente." },
  { t: "CAPACIDAD MÁXIMA", g: capSym(), a: "Tope fijo de 64: lleno es lleno.", l: "Crece hasta agotar la memoria." },
  { t: "TIPO DE ACCESO", g: accessSym(), a: "Salto directo por índice O(1).", l: "Cima directa O(1); otro nodo cuesta O(n)." },
  { t: "TIPO DE MEMORIA", g: memSym(), a: "Casillas corridas, contiguas.", l: "Nodos repartidos por el heap." },
];
const COLA_CARDS = [
  { t: "DÓNDE VIVE", g: stackSym(), a: "Un solo bloque reservado de una vez.", l: "Cada nodo se pide al heap con new y vuelve con delete." },
  { t: "TAMAÑO POR ELEMENTO", g: sizeSym(), a: "La casilla guarda solo el valor.", l: "Cada nodo suma su puntero siguiente." },
  { t: "CAPACIDAD MÁXIMA", g: capSym(), a: "Tope fijo de 64: lleno es lleno.", l: "Crece hasta agotar la memoria." },
  { t: "TIPO DE ACCESO", g: accessSym(), a: "Salto directo por índice O(1).", l: "Frente y fondo O(1); otro nodo cuesta O(n)." },
  { t: "TIPO DE MEMORIA", g: memSym(), a: "Casillas corridas, contiguas.", l: "Nodos repartidos por el heap." },
];
const PILA_STRUCT_A = "struct Pila {\n  Tipo valores[64];\n  unsigned longitud = 0;\n};";
const PILA_STRUCT_L = "struct Pila {\n  Nodo<Tipo>* cima = nullptr;\n  int cantidad_valores = 0;\n};";
const COLA_STRUCT_A = "struct Cola {\n  Tipo valores[64];\n  unsigned longitud = 0;\n};";
const COLA_STRUCT_L = "struct Cola {\n  Nodo<Tipo>* frente = nullptr;\n  Nodo<Tipo>* fondo = nullptr;\n  int cantidad_guardada = 0;\n};";
const BURBUJA_CARDS = [
  { t: "DÓNDE VIVE", g: stackSym(), a: "Un solo bloque reservado de una vez.", l: "Cada nodo se pide al heap con new y vuelve con delete." },
  { t: "TAMAÑO POR ELEMENTO", g: sizeSym(), a: "La casilla guarda solo el valor.", l: "Cada nodo suma su puntero siguiente." },
  { t: "TIPO DE ACCESO", g: accessSym(), a: "Salto directo por índice O(1).", l: "Recorrido desde la cabeza O(n)." },
  { t: "TIPO DE MEMORIA", g: memSym(), a: "Casillas corridas, contiguas.", l: "Nodos repartidos por el heap." },
  { t: "CAPACIDAD MÁXIMA", g: capSymBurbuja(), a: "Tope fijo de 5000: lleno es lleno.", l: "Crece hasta agotar la memoria." },
];
const BURBUJA_STRUCT_A = "struct Arreglo {\n  Tipo valores[5000];\n  unsigned longitud = 0;\n};";
const BURBUJA_STRUCT_L = "struct Lista {\n  Nodo<Tipo>* cabeza = nullptr;\n  int cantidad_valores = 0;\n};";
function CardsCompare({ kind }) {
  const cards = kind === "pila" ? PILA_CARDS : COLA_CARDS;
  const sa = kind === "pila" ? PILA_STRUCT_A : COLA_STRUCT_A;
  const sl = kind === "pila" ? PILA_STRUCT_L : COLA_STRUCT_L;
  return (
    <div style={{ height: "calc(100svh - 250px)", minHeight: 520, display: "flex", alignItems: "center" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, width: "100%" }}>
        {cards.map((c) => (
          <CardShell key={c.t} title={c.t} graphic={c.g} a={c.a} l={c.l} />
        ))}
        <StructCard codeA={sa} codeL={sl} />
      </div>
    </div>
  );
}
const TABLES = {
  "pilas-comparativa": [PILA_ROWS, PILA_FOOT],
  "colas-comparativa": [COLA_ROWS, COLA_FOOT],
};
export default function CompareTable({ section }) {
  if (section && section.id === "burbuja-comparativa-algoritmos") {
    return (
      <div style={{ height: "calc(100svh - 250px)", minHeight: 520, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: "min(980px, 100%)" }}>
          <CartesianChart />
        </div>
      </div>
    );
  }
  if (section && section.id === "burbuja-comparativa-memoria") {
    return (
      <>
        <style>{`@media (max-width: 900px){.cmp-memoria{flex-direction:column !important;overflow-y:auto !important;}.cmp-memoria-left,.cmp-memoria-right{flex:none !important;width:100% !important;max-width:none !important;height:auto !important;overflow:visible !important;}.cmp-memoria-right-grid{grid-template-columns:1fr !important;grid-template-rows:none !important;height:auto !important;}}.cmp-memoria-right-grid > *{min-height:0;min-width:0;max-width:100%;}`}</style>
        <div className="cmp-memoria" style={{ height: "calc(100svh - 250px)", minHeight: 0, display: "flex", flexDirection: "row", gap: 24, minWidth: 0, width: "100%", maxWidth: 1440, margin: "0 auto", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <div className="cmp-memoria-left" style={{ flex: "0 0 320px", maxWidth: 320, minWidth: 0, minHeight: 0, height: "100%", alignSelf: "center", overflow: "hidden", paddingRight: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", margin: "0 auto" }}>
            <SwapDemo />
          </div>
          <div className="cmp-memoria-right" style={{ flex: "1 1 0", minWidth: 0, maxWidth: "100%", minHeight: 0, height: "100%", overflowY: "auto", overflowX: "hidden", paddingRight: 2, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div className="cmp-memoria-right-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gridTemplateRows: "1fr 1fr", gap: 20, alignContent: "center", alignItems: "stretch", justifyContent: "center", justifyItems: "stretch", height: "100%", minHeight: 0, minWidth: 0, width: "100%", maxWidth: "100%", margin: "0 auto" }}>
              {BURBUJA_CARDS.map((c) => (
                <CardShellMemoria key={c.t} title={c.t} graphic={c.g} a={c.a} l={c.l} />
              ))}
              <StructCardMemoria codeA={BURBUJA_STRUCT_A} codeL={BURBUJA_STRUCT_L} />
            </div>
          </div>
        </div>
      </>
    );
  }
  if (section.id === "pilas-comparativa") return <CardsCompare kind="pila" />;
  if (section.id === "colas-comparativa") return <CardsCompare kind="cola" />;
  const found = section && TABLES[section.id];
  if (!found) {
    return <div className="neo" style={{ padding: 16 }}>Comparativa pendiente para esta sección.</div>;
  }
  const [rows, foot] = found;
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
