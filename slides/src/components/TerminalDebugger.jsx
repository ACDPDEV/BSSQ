import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { createTui, STATE_LABEL } from "../sim/burbujaTui.js";
import { createPila, createCola, PC_STATE_LABEL } from "../sim/pilaColaTui.js";

const isPila = (v) => v === "pila-arreglo" || v === "pila-lista";
const isCola = (v) => v === "cola-arreglo" || v === "cola-lista";
const PC = (v) => isPila(v) || isCola(v);

const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

/* ---------- algoritmos reales (C++ espejo de operaciones.h) ---------- */
const ALGO_ARREGLO_REAL = [
  "void ordenamiento_burbuja(Arreglo &arreglo) {",
  "  for (pasada = 0; pasada < arreglo.longitud; ++pasada) {",
  "    hubo_intercambio = false;",
  "    for (casilla = 0; casilla + 1 < arreglo.longitud - pasada; ++casilla) {",
  "      if (arreglo.valores[casilla + 1] < arreglo.valores[casilla]) {",
  "        Tipo temporal = arreglo.valores[casilla];",
  "        arreglo.valores[casilla] = arreglo.valores[casilla + 1];",
  "        arreglo.valores[casilla + 1] = temporal;",
  "        hubo_intercambio = true;",
  "      }",
  "    }",
  "    if (!hubo_intercambio) break;",
  "  }",
  "}",
];
const ALGO_LISTA_REAL = [
  "void ordenamiento_burbuja(Lista &lista) {",
  "  if (lista.cabeza == nullptr) return;",
  "  do {",
  "    hubo_intercambio = false;",
  "    for (actual = cabeza; actual->siguiente != nullptr; actual = actual->siguiente) {",
  "      if (actual->siguiente->valor < actual->valor) {",
  "        Tipo temporal = actual->valor;",
  "        actual->valor = actual->siguiente->valor;",
  "        actual->siguiente->valor = temporal;",
  "        hubo_intercambio = true;",
  "      }",
  "    }",
  "  } while (hubo_intercambio);",
  "}",
];
const ALGO_PILA = [
  "1  menú · ver matrícula + historial",
  "2  matricular id → validar + push + historial.push",
  "3  desmatricular casilla → validar + splice + historial.push",
  "4  vaciar (s/n) · deshacer → pop historial",
  "5  FIN · volver al menú",
];
const ALGO_COLA = [
  "1  menú · ver frente / fondo",
  "2  guardar pedido → persona + líneas + push",
  "3  desempaquetar → shift del frente",
  "4  mostrar cola · validar vacía",
  "5  FIN · volver al menú",
];
const algoFor = (variant) => (isPila(variant) ? ALGO_PILA : isCola(variant) ? ALGO_COLA : variant === "lista" ? ALGO_LISTA_REAL : ALGO_ARREGLO_REAL);

function activeLineForState(variant, state) {
  if (isPila(variant)) {
    if (state === "MAT_ID") return 1;
    if (state === "DESMAT_CASILLA") return 2;
    if (state === "VAC_CONFIRM") return 3;
    if (state === "PAUSA" || state === "END") return 4;
    return 0;
  }
  if (isCola(variant)) {
    if ((state || "").startsWith("PED_") || (state || "").startsWith("LIN_")) return 1;
    if (state === "PAUSA" || state === "END") return 4;
    return 0;
  }
  if (variant === "lista") {
    if (state === "MENU" || state === "MOD" || state === "INS_CASILLA" || state === "DEL_CASILLA" || state === "VAC_CONFIRM") return 4;
    if (state === "PAUSA" || state === "END") return 12;
    return 0;
  }
  if (state === "MENU" || state === "MOD" || state === "INS_CASILLA" || state === "DEL_CASILLA" || state === "VAC_CONFIRM") return 1;
  if (state === "PAUSA" || state === "END") return 11;
  return 0;
}

/* ---------- traza burbuja para steps (line → índice real del array C++) ---------- */
function buildBubbleSteps(vals, isLista) {
  const a = [...vals];
  const n = a.length;
  const steps = [];
  const idx = isLista ? "i" : "casilla";
  const aIdx = "a[" + idx + "]";
  const aIdx1 = "a[" + idx + "+1]";
  const vars0 = { n, ...(isLista ? {} : { longitud: n }), pasada: "—", [idx]: "—", [aIdx]: "—", [aIdx1]: "—", hubo_intercambio: "—", temporal: "—", swap: "—" };
  // L0: entrada a ordenamiento_burbuja
  steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: 0, vars: vars0, note: `Estado inicial · n=${n}. Pulsa ▶ para comparar vecinos.` });
  if (n < 2) {
    // lista L1: if (cabeza == nullptr) return · arreglo L11: if (!hubo) break / L13: fin
    steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: isLista ? 1 : 11, vars: { ...vars0 }, note: "n < 2 → FIN directo, nada que ordenar." });
    steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: 13, vars: { ...vars0, pasada: "fin" }, note: "FIN · Enter para volver a la terminal." });
    return steps;
  }
  if (isLista) {
    // ALGO_LISTA_REAL: L2 do{ · L3 hubo=false · L4 for(actual...) · L5 if · L6-L8 intercambio · L9 hubo=true · L12 while
    let pasada = 0;
    let hubo = true;
    while (hubo) {
      steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: 2, vars: { n, pasada, i: "—", "a[i]": "—", "a[i+1]": "—", hubo_intercambio: "true", temporal: "—", swap: "—" }, note: `do { · vuelta ${pasada}: recorre con actual->siguiente.` });
      steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: 3, vars: { n, pasada, i: "—", "a[i]": "—", "a[i+1]": "—", hubo_intercambio: "false", temporal: "—", swap: "—" }, note: `hubo_intercambio = false · vuelta ${pasada}.` });
      steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: 4, vars: { n, pasada, i: 0, "a[i]": a[0], "a[i+1]": a[1], hubo_intercambio: "false", temporal: "—", swap: "—" }, note: `for (actual = cabeza; actual->siguiente != nullptr; ...) · vuelta ${pasada}.` });
      hubo = false;
      for (let i = 0; i + 1 < a.length; i++) {
        const x = a[i];
        const y = a[i + 1];
        const sw = x > y;
        if (sw) {
          const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
          hubo = true;
          steps.push({
            arr: [...a], i, j: i + 1, swapped: true, line: 6,
            vars: { n, pasada, i, "a[i]": x, "a[i+1]": y, hubo_intercambio: "true", temporal: t, swap: "true → intercambio" },
            note: `vuelta ${pasada}: ${x} > ${y} → intercambio en 3 líneas (L6-L8) + hubo_intercambio = true (L9).`,
          });
        } else {
          steps.push({
            arr: [...a], i, j: i + 1, swapped: false, line: 5,
            vars: { n, pasada, i, "a[i]": x, "a[i+1]": y, hubo_intercambio: String(hubo), temporal: "—", swap: "false → en orden" },
            note: `vuelta ${pasada}: ${x} ≤ ${y} → en orden (if L5 false).`,
          });
        }
      }
      steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: 12, vars: { n, pasada, i: "—", "a[i]": "—", "a[i+1]": "—", hubo_intercambio: String(hubo), temporal: "—", swap: String(hubo) }, note: hubo ? `} while (hubo_intercambio); → hubo cambios, otra vuelta.` : `} while (hubo_intercambio); → sin cambios, FIN.` });
      pasada++;
    }
  } else {
    // ALGO_ARREGLO_REAL: L1 for pasada · L2 hubo=false · L3 for casilla · L4 if · L5-L7 intercambio · L8 hubo=true · L11 break · L13 fin
    let pasada = 0;
    for (let lim = n - 1; lim > 0; lim--) {
      steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: 1, vars: { n, longitud: n, pasada, casilla: "—", "a[casilla]": "—", "a[casilla+1]": "—", hubo_intercambio: pasada === 0 ? "—" : "true", temporal: "—", swap: "—" }, note: `for (pasada = ${pasada}; ...) · fija el mayor al final.` });
      steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: 2, vars: { n, longitud: n, pasada, casilla: "—", "a[casilla]": "—", "a[casilla+1]": "—", hubo_intercambio: "false", temporal: "—", swap: "—" }, note: `hubo_intercambio = false · pasada ${pasada}.` });
      steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: 3, vars: { n, longitud: n, pasada, casilla: 0, "a[casilla]": a[0], "a[casilla+1]": a[1], hubo_intercambio: "false", temporal: "—", swap: "—" }, note: `for (casilla = 0; casilla + 1 < n - pasada; ...) · pasada ${pasada}.` });
      let hubo = false;
      for (let i = 0; i < lim; i++) {
        const x = a[i];
        const y = a[i + 1];
        const sw = x > y;
        if (sw) {
          const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
          hubo = true;
          steps.push({
            arr: [...a], i, j: i + 1, swapped: true, line: 5,
            vars: { n, longitud: n, pasada, casilla: i, "a[casilla]": x, "a[casilla+1]": y, hubo_intercambio: "true", temporal: t, swap: "true → intercambio" },
            note: `pasada ${pasada}: ${x} > ${y} → intercambio en 3 líneas (L5-L7) + hubo_intercambio = true (L8).`,
          });
        } else {
          steps.push({
            arr: [...a], i, j: i + 1, swapped: false, line: 4,
            vars: { n, longitud: n, pasada, casilla: i, "a[casilla]": x, "a[casilla+1]": y, hubo_intercambio: String(hubo), temporal: "—", swap: "false → en orden" },
            note: `pasada ${pasada}: ${x} ≤ ${y} → en orden (if L4 false).`,
          });
        }
      }
      if (!hubo) {
        steps.push({ arr: [...a], i: -1, j: -1, swapped: false, line: 11, vars: { n, longitud: n, pasada, casilla: "—", "a[casilla]": "—", "a[casilla+1]": "—", hubo_intercambio: "false", temporal: "—", swap: "false" }, note: `Pasada ${pasada} sin cambios → if (!hubo_intercambio) break (L11).` });
        break;
      }
      pasada++;
    }
  }
  const last = steps[steps.length - 1];
  steps.push({ arr: [...last.arr], i: -1, j: -1, swapped: false, line: 13, vars: { n, ...(isLista ? {} : { longitud: n }), pasada: "fin", [idx]: "—", [aIdx]: "—", [aIdx1]: "—", hubo_intercambio: (last.vars && last.vars.hubo_intercambio) || "—", temporal: "—", swap: "—" }, note: `Ordenado: [${last.arr.join(", ")}]. Enter para volver a la terminal.` });
  return steps;
}

function buildPCSteps(variant, snap) {
  const nombre = isPila(variant) ? "pila" : "cola";
  const base = isPila(variant)
    ? { matrícula: (snap.matricula || []).length, historial: (snap.historial || []).length, estado: snap.state }
    : { pedidos: (snap.cola || []).length, estado: snap.state };
  return [
    { line: 0, vars: base, note: `Estado ${nombre} · lee el menú y la estructura actual.` },
    { line: 1, vars: base, note: "Valida la entrada (id / persona / casilla) antes de mutar." },
    { line: 2, vars: base, note: isPila(variant) ? "push / splice + historial.push: la cima cambia." : "push al fondo / shift del frente: el frente cambia." },
    { line: 4, vars: base, note: "FIN · Enter vuelve al menú." },
  ];
}

/* ---------- piezas UI ---------- */
function MacDots() {
  const c = ["#FF5F57", "#FFBD2E", "#28C840"];
  return (
    <span style={{ display: "inline-flex", gap: 6 }}>
      {c.map((x) => (
        <span key={x} style={{ width: 11, height: 11, borderRadius: "50%", background: x, border: "1px solid rgba(0,0,0,.12)" }} />
      ))}
    </span>
  );
}
function TermIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="1" y="2.5" width="14" height="11" rx="2.5" fill="#0F172A" stroke="#8FD0A8" strokeWidth="1.2" />
      <path d="M4.5 6.5l2 1.8-2 1.8" fill="none" stroke="#8FD0A8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="8" y1="10.4" x2="11.5" y2="10.4" stroke="#FFB020" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
function AlgoIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="1" y="1.5" width="14" height="13" rx="2.5" fill="#FFF7E6" stroke="#B97E00" strokeWidth="1.2" />
      <line x1="4" y1="5.5" x2="12" y2="5.5" stroke="#B97E00" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="4" y1="8" x2="12" y2="8" stroke="#1A2333" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="4" y1="10.5" x2="9" y2="10.5" stroke="#5B6B82" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
function WindowBar({ dark, icon, title, right, onGrab, grabbing, big }) {
  return (
    <div
      onPointerDown={onGrab}
      style={{
        display: "flex", alignItems: "center", gap: 10, padding: "8px 12px",
        background: dark ? "#232F45" : "#EDF0F5",
        borderBottom: dark ? "1px solid #0F172A" : "1px solid #D7DEE8",
        cursor: onGrab ? (grabbing ? "grabbing" : "grab") : "default",
        userSelect: "none", touchAction: "none",
      }}
      title={onGrab ? "Arrastra para mover (zona limitada)" : undefined}
    >
      <MacDots />
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "var(--mono-font)", fontSize: big ? 15 : 12.5, fontWeight: 700, color: dark ? "#E8EDF5" : "#1A2333" }}>
        {icon}
        {title}
      </span>
      <span style={{ flex: 1 }} />
      {right}
    </div>
  );
}
/* SlotStrip/cellBox retirados: el panel debugger se reemplazó por el gráfico a todo ancho. */
function BarChart({ values, hot, tone, tick, big }) {
  const vals = (values || []).map((v) => Number(v) || 0);
  if (vals.length === 0) {
    return <div style={{ color: "#8A93A8", fontSize: big ? 16 : 13.5, padding: "8px 2px" }}>Sin datos para graficar · ingresa valores en la terminal.</div>;
  }
  const maxV = Math.max(1, ...vals);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, width: "100%", minHeight: 110 }}>
      {vals.map((v, k) => {
        const h = Math.round(18 + (v / maxV) * 110);
        const isHot = hot && (k === hot[0] || k === hot[1]);
        return (
          <div key={isHot ? `${tick}-${k}` : k} style={{ flex: "1 1 0", minWidth: 14, maxWidth: 84, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div title={`${v}`} style={{ width: "100%", height: h, borderRadius: "7px 7px 0 0", background: isHot ? (tone === "yellow" ? "#FFB020" : tone === "red" ? "#E5484D" : "#2F6BFF") : "#1A2333", border: isHot ? (tone === "yellow" ? "2px solid #B97E00" : tone === "red" ? "2px solid #A61B1B" : "2px solid #1D4ED8") : "2px solid #1A2333", animation: isHot && tone === "yellow" ? "swapPop .55s ease" : undefined, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 4, color: isHot ? (tone === "red" ? "#fff" : "#1A2333") : "#fff", fontFamily: "var(--mono-font)", fontSize: big ? 13.5 : 11, fontWeight: 700 }}>{v}</div>
          </div>
        );
      })}
    </div>
  );
}
function VarsTable({ rows, prev, tick, big }) {
  const half = Math.ceil(rows.length / 2);
  const halves = [rows.slice(0, half), rows.slice(half)];
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: big ? 18 : 13, fontFamily: "var(--mono-font)" }}>
      <tbody>
        {(() => {
          const len = Math.max(halves[0].length, halves[1].length);
          const trs = [];
          for (let r = 0; r < len; r++) {
            const cells = [];
            for (let c = 0; c < 2; c++) {
              const kv = halves[c][r];
              if (!kv) {
                cells.push(<td key={c + "k" + r} style={{ border: "1px solid #E6E9EF", padding: "5px 8px" }} />);
                cells.push(<td key={c + "v" + r} style={{ border: "1px solid #E6E9EF", padding: "5px 8px" }} />);
                continue;
              }
              const changed = prev && String(prev[kv[0]]) !== String(kv[1]);
              cells.push(<td key={c + kv[0]} style={{ border: "1px solid #E6E9EF", padding: "5px 8px", color: "#5B6B82", width: 90 }}>{kv[0]}</td>);
              cells.push(<td key={tick + "-" + c + kv[0]} style={{ border: "1px solid #E6E9EF", padding: "5px 8px", fontWeight: 700, animation: changed ? "varGlow 1.1s ease" : undefined }}>{String(kv[1])}</td>);
            }
            trs.push(<tr key={r}>{cells}</tr>);
          }
          return trs;
        })()}
      </tbody>
    </table>
  );
}

const ALGO_RE = /(\/\/.*$)|("[^"]*")|\b(for|if|else|while|do|return|break|continue|true|false|nullptr|const|void)\b|\b(Arreglo|Lista|unsigned|bool|int|Tipo)\b|\b(\d+)\b/g;
function hiAlgo(ln) {
  const out = [];
  let last = 0;
  let m;
  let k = 0;
  ALGO_RE.lastIndex = 0;
  while ((m = ALGO_RE.exec(ln))) {
    if (m.index > last) out.push(<span key={k++}>{ln.slice(last, m.index)}</span>);
    const style = m[1]
      ? { color: "#6A737D", fontStyle: "italic" }
      : m[2]
        ? { color: "#8B0000" }
        : m[3]
          ? { color: "#0B3D91", fontWeight: 800 }
          : m[4]
            ? { color: "#006400", fontWeight: 700 }
            : { color: "#B97E00", fontWeight: 700 };
    out.push(<span key={k++} style={style}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  if (last < ln.length) out.push(<span key={k++}>{ln.slice(last)}</span>);
  return out;
}

const LS_KEY = (v) => `bssq:tui:${v}`;
function loadInputs(variant) {
  try {
    const raw = window.localStorage.getItem(LS_KEY(variant));
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string").slice(0, 500) : [];
  } catch { return []; }
}
function saveInputs(variant, list) {
  try { window.localStorage.setItem(LS_KEY(variant), JSON.stringify(list.slice(-500))); } catch { /* sin almacenamiento */ }
}
function clearInputs(variant) {
  try { window.localStorage.removeItem(LS_KEY(variant)); } catch { /* sin almacenamiento */ }
}
function TerminalDebugger({ variant }) {
  const engine = useMemo(() => {
    if (!variant) return null;
    const eng = PC(variant) ? (isPila(variant) ? createPila(variant) : createCola(variant)) : createTui(variant);
    if (typeof window !== "undefined") {
      for (const line of loadInputs(variant)) {
        try { eng.submit(line); } catch { break; }
      }
    }
    return eng;
  }, [variant]);
  const [snap, setSnap] = useState(() => (engine ? engine.snapshot() : null));
  const [input, setInput] = useState("");
  const body = useRef(null);
  const algoBody = useRef(null);
  const activeLn = useRef(null);
  const [histInit] = useState(() => (typeof window !== "undefined" ? loadInputs(variant) : []));
  const histRef = useRef(histInit);
  const zone = useRef(null);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [grabbing, setGrabbing] = useState(false);
  const dragSt = useRef({ sx: 0, sy: 0, ox: 0, oy: 0, on: false });
  const [stepping, setStepping] = useState(false);
  const [steps, setSteps] = useState([]);
  const [si, setSi] = useState(0);
  const [capturing, setCapturing] = useState(false);
  const [braille, setBraille] = useState(0);
  const steppingRef = useRef(false);
  const preRef = useRef(null); // datos previos al Ordenar (desordenados) para armar los steps
  const liveRef = useRef({ steps: [], capturing: false });
  const captureTimer = useRef(null);
  useEffect(() => {
    steppingRef.current = stepping;
  }, [stepping]);
  useEffect(() => {
    const t = setInterval(() => setBraille((v) => (v + 1) % FRAMES.length), 90);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    liveRef.current = { steps, capturing };
  });
  const startSteps = useCallback((baseSnap, preSnap) => {
    const sn = baseSnap || snap;
    // Los steps se arman con los datos previos al Ordenar (desordenados),
    // porque el snapshot post-submit ya viene ordenado y solo daría la última pasada.
    const previos = (preSnap && preSnap.datos && preSnap.datos.length > 0 ? preSnap.datos : sn.datos) || [];
    if (!PC(variant)) preRef.current = previos;
    const st = PC(variant)
      ? buildPCSteps(variant, sn)
      : buildBubbleSteps(previos.map((e) => e.promedio), variant === "lista");
    if (!PC(variant) && previos.length === 0) return;
    const withArr = st.map((s) => (s.arr ? s : { ...s, arr: null }));
    setSteps(withArr);
    setSi(0);
    setStepping(true);
  }, [snap, variant]);
  useEffect(() => () => {
    if (captureTimer.current) clearTimeout(captureTimer.current);
  }, []);

  useEffect(() => {
    if (!engine) return undefined;
    window.__tuiActive = true;
    const onKey = (ev) => {
      const k = ev["k" + "ey"];
      if (steppingRef.current) {
        const last = liveRef.current.steps.length - 1;
        if (k === "a" || k === "A") { ev.preventDefault(); setSi((v) => Math.max(0, v - 1)); }
        else if (k === "d" || k === "D") { ev.preventDefault(); setSi((v) => Math.min(last, v + 1)); }
        else if (k === "e" || k === "E") { ev.preventDefault(); setSi(last); }
        else if (k === "q" || k === "Q") { ev.preventDefault(); setSi(0); }
        else if (k === "Enter") { ev.preventDefault(); stopSteps(); }
        return;
      }
      if (k === "Enter") {
        ev.preventDefault();
        const raw = input;
        const menuOne = snap && snap.state === "MENU" && raw.replace(/^[ \t\r]+|[ \t\r]+$/g, "") === "1";
        const wasEnded = engine.snapshot().ended;
        if (wasEnded) { clearInputs(variant); histRef.current = []; }
        engine.submit(raw);
        const s = engine.snapshot();
        if (s.ended) { clearInputs(variant); histRef.current = []; }
        else if (!wasEnded) { histRef.current = [...histRef.current, raw]; saveInputs(variant, histRef.current); }
        setInput("");
        setSnap(s);
        if (menuOne && !s.ended) startSteps(s, snap);
      } else if (k === "Backspace") {
        ev.preventDefault();
        setInput((s) => s.slice(0, -1));
      } else if (k === " " || (k && k.length === 1)) {
        ev.preventDefault();
        setInput((s) => (s.length < 120 ? s + (k === " " ? " " : k) : s));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.__tuiActive = false;
    };
  }, [engine, input, snap, startSteps, variant]);

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [snap]);
  // Centra la línea activa solo si queda fuera de vista: no estorba el scroll.
  useEffect(() => {
    const box = algoBody.current;
    const el = activeLn.current;
    if (!stepping || !box || !el) return;
    try {
      const b = box.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      if (r.top < b.top || r.bottom > b.bottom) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const top = r.top - b.top + box.scrollTop - box.clientHeight / 2;
        box.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
      }
    } catch { /* noop */ }
  }, [stepping, si]);

  useEffect(() => {
    setSnap(engine ? engine.snapshot() : null);
    setStepping(false);
    preRef.current = null;
    setCapturing(false);
    if (captureTimer.current) clearTimeout(captureTimer.current);
    setSteps([]);
    setSi(0);
    setInput("");
  }, [engine]);

  if (!engine || !snap) {
    return (
      <div className="neo-in" style={{ padding: 24 }}>
        <p><strong>ALGORITMOS Y PRUEBA DE ESCRITORIO</strong></p>
        <p style={{ color: "var(--ink-soft)" }}>Contenido pendiente para esta sección.</p>
      </div>
    );
  }

  const algo = algoFor(variant);
  const stopSteps = () => {
    if (captureTimer.current) clearTimeout(captureTimer.current);
    setCapturing(false);
    setStepping(false);
    setSteps([]);
    setSi(0);
    preRef.current = null;
    if (engine) setSnap(engine.snapshot());
  };

  const cur = stepping && steps.length > 0 ? steps[Math.min(si, steps.length - 1)] : null;
  const nombresPrevios = (stepping && preRef.current) || snap.datos || [];
  const viewDatos = cur && cur.arr
    ? cur.arr.map((promedio, k) => ({ promedio, nombre: (nombresPrevios[k] || {}).nombre || `e${k}` }))
    : snap.datos;
  const hotPair = cur && cur.i >= 0 ? [cur.i, cur.j] : null;
  const activeLine = cur ? cur.line : activeLineForState(variant, snap.state);
  const algoLn = algo[activeLine] || "";
  const isCondLn = /\b(if|while)\b/.test(algoLn);
  const condOk = algoLn.includes("while") ? String(cur && cur.vars && cur.vars.swap) === "true" : !!(cur && cur.swapped);
  const tone = stepping && cur ? (isCondLn ? (condOk ? "yellow" : "red") : "blue") : "idle";
  const barTone = stepping && cur && hotPair ? tone : null;
  const prevVars = stepping && cur && si > 0 && steps[si - 1] ? steps[si - 1].vars : null;
  const varsRows = cur
    ? Object.entries(cur.vars)
    : PC(variant)
      ? isPila(variant)
        ? [["matrícula", (snap.matricula || []).length], ["historial", (snap.historial || []).length], ["estado", PC_STATE_LABEL[snap.state] || snap.state]]
        : [["pedidos", (snap.cola || []).length], ["frente", (snap.cola[0] || {}).persona ? snap.cola[0].persona.nombre : "∅"], ["estado", PC_STATE_LABEL[snap.state] || snap.state]]
      : [["n", (snap.datos || []).length], ["estado", STATE_LABEL[snap.state] || snap.state]];
  const barVals = PC(variant)
    ? isPila(variant)
      ? (snap.matricula || []).map((c) => c.id || 0)
      : (snap.cola || []).map((p) => p.n || (p.lineas || []).length || 0)
    : (viewDatos || []).map((e) => e.promedio);
  const barHot = PC(variant) ? null : hotPair;

  const onGrabDown = (e) => {
    dragSt.current = { sx: e.clientX, sy: e.clientY, ox: drag.x, oy: drag.y, on: true };
    setGrabbing(true);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
  };
  const onGrabMove = (e) => {
    const d = dragSt.current;
    if (!d.on) return;
    const nx = Math.max(-56, Math.min(56, d.ox + (e.clientX - d.sx)));
    const ny = Math.max(-36, Math.min(36, d.oy + (e.clientY - d.sy)));
    setDrag({ x: nx, y: ny });
  };
  const onGrabUp = () => {
    dragSt.current.on = false;
    setGrabbing(false);
  };

  const big = !PC(variant);

  return (
    <div ref={zone} style={{ position: "relative", display: "flex", flexDirection: "column", gap: 12, minHeight: 0, height: "100%", overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.08fr) minmax(0,0.92fr)", gap: 14, alignItems: "stretch", height: "calc(100svh - 300px)", minHeight: 480, maxHeight: "100%", overflow: "hidden" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, minHeight: 0, height: "100%", overflow: "hidden", paddingBottom: 4 }}>
        <div style={{ position: "relative", background: "#1A2333", borderRadius: 14, overflow: "hidden", boxShadow: grabbing ? "0 22px 44px rgba(26,35,51,.28)" : "0 18px 40px rgba(26,35,51,.25)", minHeight: 0, display: "flex", flexDirection: "column", flex: "1 1 0", transform: `translate(${drag.x}px, ${drag.y}px)`, transition: grabbing ? "none" : "transform .15s ease" }}>
          <div onPointerMove={onGrabMove} onPointerUp={onGrabUp} onPointerCancel={onGrabUp} style={{ display: "contents" }}>
          <WindowBar
            dark
            big={big}
            icon={<TermIcon />}
            title={`Terminal — ${variant || ""}`}
            onGrab={onGrabDown}
            grabbing={grabbing}
            right={stepping
              ? <span style={{ fontFamily: "var(--mono-font)", fontSize: big ? 14 : 11.5, fontWeight: 700, color: "#1A2333", background: "#FFB020", borderRadius: 999, padding: "3px 10px" }}>🔒 E fin · Q inicio · Enter salir</span>
              : null}
          />
          </div>
          <div ref={body} style={{ fontFamily: "var(--mono-font)", fontSize: big ? 19 : 14, whiteSpace: "pre-wrap", overflowWrap: "break-word", color: "#E8EDF5", overflowY: "auto", overscrollBehavior: "contain", minHeight: 0, flex: "1 1 0", padding: "12px 14px" }}>
            {stepping ? (
              <>
                <span style={{ color: "#FFB020", fontWeight: 800 }}>{si < steps.length - 1 ? `Ordenando ${FRAMES[braille]} ` : "Recorrido completo ✓ "}</span>
                <span style={{ color: "#8FD0A8" }}>{`paso ${si + 1} de ${steps.length} · E fin · Q inicio · Enter salir`}</span>
              </>
            ) : (
              <>
                {snap.lines.join("\n")}
                {snap.lines.length > 0 && "\n"}
                <span style={{ color: "#8FD0A8" }}>{snap.prompt}</span>
                <span>{input}</span>
                <span style={{ display: "inline-block", width: 9, height: 18, background: "#FFB020", verticalAlign: -3, marginLeft: 1, animation: "blink 1s steps(1) infinite" }} />
              </>
            )}
          </div>
          <style>{`@keyframes blink{50%{opacity:0}}@keyframes swapPop{0%{transform:scaleY(.55)}45%{transform:scaleY(1.12)}100%{transform:scaleY(1)}}@keyframes varGlow{0%{background-color:#FFF3BF;box-shadow:inset 0 0 0 2px #FFB020}100%{background-color:transparent;box-shadow:none}}`}</style>
        </div>

      {/* gráfico debajo de la terminal */}
      <div className="neo" style={{ padding: "12px 14px", flex: "0 0 auto" }}>
        <p style={{ margin: "0 0 6px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: big ? 20 : 15, letterSpacing: 1 }}>GRÁFICO</p>
        <BarChart values={barVals} hot={barHot} tone={barTone} tick={si} big={big} />
      </div>
      </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, minHeight: 0, height: "100%", overflow: "hidden", paddingBottom: 4 }}>
          {/* derecha: variables + algoritmo */}

      {/* tabla de variables */}
      <div className="neo" style={{ padding: "12px 14px", flex: "0 0 auto" }}>
        <p style={{ margin: "0 0 6px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: big ? 20 : 15, letterSpacing: 1 }}>VARIABLES</p>
        <VarsTable rows={varsRows} prev={prevVars} tick={si} big={big} />
      </div>

      {/* algoritmo a la derecha */}
      <div style={{ position: "relative", minHeight: 0, flex: "1 1 0", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div
          style={{
            background: "#fff", borderRadius: 14, overflow: "hidden", border: "1px solid #E6E9EF",
            boxShadow: "0 14px 30px rgba(26,35,51,.16)",
            flex: 1, display: "flex", flexDirection: "column", minHeight: 0,
          }}
        >
            <WindowBar dark={false} big={big} icon={<AlgoIcon />} title="Algoritmo" />
          <div ref={algoBody} style={{ padding: 12, display: "flex", flexDirection: "column", gap: 0, overflowY: "auto", flex: 1, minHeight: 0 }}>
            {algo.map((ln, k) => (
                <div ref={k === activeLine ? activeLn : null} key={k} style={{ padding: "7px 9px", borderRadius: 8, fontFamily: "var(--mono-font)", fontSize: big ? 17 : 12.5, whiteSpace: "pre-wrap", background: k === activeLine ? (tone === "yellow" ? "#FFF9DB" : tone === "red" ? "#FDECEC" : tone === "blue" ? "#EAF1FE" : "#FFF4DE") : "#F4F6FA", border: k === activeLine ? (tone === "yellow" ? "2px solid #FFB020" : tone === "red" ? "2px solid #E5484D" : tone === "blue" ? "2px solid #2F6BFF" : "2px solid #FFB020") : "1px solid #E6E9EF", fontWeight: k === activeLine ? 800 : 400 }}>
                  <span style={{ display: "inline-block", width: 30, color: k === activeLine ? (tone === "red" ? "#C81E1E" : tone === "blue" ? "#2F6BFF" : "#B97E00") : "#8A93A8", fontWeight: 800 }}>{k === activeLine ? "▶" : " "}{k + 1}</span>
                  <span>{hiAlgo(ln)}</span>
                </div>
              ))}
            {stepping && (
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 4 }}>
                <button type="button" onClick={() => setSi((v) => Math.max(0, v - 1))} disabled={capturing || si === 0}>◀</button>
                <button type="button" onClick={() => setSi((v) => Math.min(steps.length - 1, v + 1))} disabled={capturing || si >= steps.length - 1}>▶</button>
                <span style={{ fontSize: big ? 14.5 : 12, fontFamily: "var(--mono-font)" }}>{`paso ${si + 1}/${steps.length}`}</span>
              </div>
            )}
          </div>
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}

export default TerminalDebugger;
