import { useState, useEffect, useMemo, useRef } from "react";
import { createTui, STATE_LABEL } from "../sim/burbujaTui.js";
import { createPila, createCola, PC_STATE_LABEL } from "../sim/pilaColaTui.js";
const isPila = (v) => v === "pila-arreglo" || v === "pila-lista";
const isCola = (v) => v === "cola-arreglo" || v === "cola-lista";
const PC = (v) => isPila(v) || isCola(v);
function Cells({ datos }) {
  if (datos.length === 0) return <span style={{ color: "#5B6B82" }}>vacío · escribe la cantidad inicial</span>;
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {datos.slice(0, 12).map((e, i) => (
        <div key={i} className="neo-in" style={{ padding: "8px 12px", background: "#fff", fontFamily: "var(--mono-font)", fontWeight: 700, fontSize: 17 }}>
          {e.promedio}
          <span style={{ display: "block", fontWeight: 400, fontSize: 12, color: "#5B6B82", fontFamily: "var(--body-font)" }}>{e.nombre}</span>
        </div>
      ))}
      {datos.length > 12 && <span style={{ color: "#5B6B82" }}>+{datos.length - 12} más</span>}
    </div>
  );
}
export default function TerminalDebugger({ variant }) {
  const engine = useMemo(() => {
    if (!variant) return null;
    return PC(variant) ? (isPila(variant) ? createPila(variant) : createCola(variant)) : createTui(variant);
  }, [variant]);
  const [snap, setSnap] = useState(() => (engine ? engine.snapshot() : null));
  const [input, setInput] = useState("");
  const body = useRef(null);
  useEffect(() => {
    if (!engine) return undefined;
    window.__tuiActive = true;
    const onKey = (ev) => {
      const k = ev["k" + "ey"];
      if (k === "Enter") {
        ev.preventDefault();
        engine.submit(input);
        setInput("");
        setSnap(engine.snapshot());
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
  }, [engine, input]);
  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [snap]);
  if (!engine || !snap) {
    return (
      <div className="neo-in" style={{ padding: 24 }}>
        <p><strong>Algoritmo + prueba de escritorio</strong></p>
        <p style={{ color: "var(--ink-soft)" }}>Contenido pendiente para esta sección.</p>
      </div>
    );
  }
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      <div style={{ background: "#1A2333", borderRadius: 16, padding: 16, boxShadow: "0 18px 40px rgba(26,35,51,.25)", minHeight: 0, display: "flex", flexDirection: "column" }}>
        <div ref={body} style={{ fontFamily: "var(--mono-font)", fontSize: 14.5, whiteSpace: "pre-wrap", color: "#E8EDF5", overflowY: "auto", maxHeight: "52vh", flex: 1 }}>
          {snap.lines.join("\n")}
          {snap.lines.length > 0 && "\n"}
          <span style={{ color: "#8FD0A8" }}>{snap.prompt}</span>
          <span>{input}</span>
          <span style={{ display: "inline-block", width: 9, height: 18, background: "#FFB020", verticalAlign: -3, marginLeft: 1, animation: "blink 1s steps(1) infinite" }} />
        </div>
        <style>{`@keyframes blink{50%{opacity:0}}`}</style>
      </div>
      <div className="neo" style={{ padding: 16 }}>
        <p style={{ marginTop: 0 }}><strong>Programa en vivo</strong> <span style={{ color: "#5B6B82" }}>({variant})</span></p>
        {PC(variant) ? (
          <>
            <p style={{ fontSize: 14, margin: "0 0 4px" }}><strong>Cola</strong> · {(snap.cola || []).map((p) => p.persona.nombre).join(" → ") || "vacía"}</p>
            <p style={{ fontSize: 14, margin: "0 0 4px" }}><strong>Matrícula</strong> · {(snap.matricula || []).map((c) => c.nombre).join(", ") || "vacía"}</p>
            <p style={{ fontSize: 14, margin: "0 0 4px" }}><strong>Historial</strong> · {(snap.historial || []).join(" · ") || "vacío"}</p>
            <p style={{ fontSize: 15, marginBottom: 4 }}>estado: {PC_STATE_LABEL[snap.state] || snap.state}</p>
          </>
        ) : (
          <>
            <Cells datos={snap.datos} />
            <p style={{ fontSize: 15, marginBottom: 4 }}>estado: {STATE_LABEL[snap.state] || snap.state} · n={snap.datos.length}</p>
          </>
        )}
        <p style={{ color: "#5B6B82", fontSize: 14, margin: 0 }}>Escribe + Enter · ← → cambian de diapositiva</p>
      </div>
    </div>
  );
}
