import { useState, useEffect, useCallback, useRef } from "react";
import CoverTeam from "./CoverTeam.jsx";
import SectionCover from "./SectionCover.jsx";
import ProblemVideo from "./ProblemVideo.jsx";
import TerminalDebugger from "./TerminalDebugger.jsx";
import CompareTable from "./CompareTable.jsx";
import OrdenIntro from "./OrdenIntro.jsx";
import Cierre from "./Cierre.jsx";
import Gracias from "./Gracias.jsx";
import MemeFinal from "./MemeFinal.jsx";
import Propuesta from "./Propuesta.jsx";
import SlideShell from "./SlideShell.jsx";
import SpeakerBadge from "./SpeakerBadge.jsx";
import { SECTIONS as ALL } from "../data/deck.js";
import { ExitWipe } from "./ColasCine.jsx";
const TOPIC = (() => {
  try {
    const p = window.location.pathname.replace(/\/+$/, "");
    if (p === "/burbuja" || p === "/pilas" || p === "/colas") return p.slice(1);
  } catch { /* ignore */ }
  return null;
})();
const SECTIONS = TOPIC ? ALL.filter((x) => x.id === `portada-${TOPIC}` || x.id.startsWith(`${TOPIC}-`)) : ALL;
export default function Deck() {
  const [idx, setIdx] = useState(() => {
    try {
      const n = Number(new URLSearchParams(window.location.search).get("slide"));
      if (Number.isInteger(n)) return Math.max(0, Math.min(SECTIONS.length - 1, n));
    } catch {
      /* ignore */
    }
    return 0;
  });
  const [phase, setPhase] = useState("in");
  const [wipe, setWipe] = useState(false);
  const timer = useRef(null);
  const wipeTimer = useRef(null);
  const exiting = useRef(null);
  const total = SECTIONS.length;
  const sameFlow = (a, b) => {
    const fa = SECTIONS[a] ? SECTIONS[a].flow : null;
    const fb = SECTIONS[b] ? SECTIONS[b].flow : null;
    return fa && fa === fb;
  };
  const navigate = useCallback((t) => {
    setIdx((cur) => {
      const n = Math.max(0, Math.min(total - 1, t));
      if (n === cur) return cur;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || sameFlow(cur, n)) { setPhase("in"); return n; }
      setPhase("out");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => { setIdx(n); setPhase("in"); }, 260);
      return cur;
    });
  }, [total]);
  const move = useCallback((d) => {
    if (exiting.current) return;
    setIdx((cur) => {
      const n = Math.max(0, Math.min(total - 1, cur + d));
      if (n === cur) return cur;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (d > 0 && !reduced && SECTIONS[cur] && SECTIONS[cur].id === "colas-problema-1" && !exiting.current) {
        exiting.current = n;
        setWipe(true);
        if (wipeTimer.current) clearTimeout(wipeTimer.current);
        wipeTimer.current = setTimeout(() => { setIdx(n); setPhase("in"); wipeTimer.current = setTimeout(() => { exiting.current = null; setWipe(false); }, 750); }, 2050);
        return cur;
      }
      if (reduced || sameFlow(cur, n)) { setPhase("in"); return n; }
      setPhase("out");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => { setIdx(n); setPhase("in"); }, 260);
      return cur;
    });
  }, [total]);
  useEffect(() => {
    const onMove = (ev) => {
      const k = ev["k" + "ey"];
      if (window.__tuiActive && k !== "ArrowRight" && k !== "ArrowLeft" && k !== "PageUp" && k !== "PageDown" && k !== "Home" && k !== "End") return;
      if (k === "ArrowRight" || k === " " || k === "Enter" || k === "PageDown") { if (ev.preventDefault) ev.preventDefault(); move(1); }
      else if (k === "ArrowLeft" || k === "PageUp" || k === "Backspace") { if (ev.preventDefault) ev.preventDefault(); move(-1); }
      else if (k === "Home") { if (ev.preventDefault) ev.preventDefault(); navigate(0); }
      else if (k === "End") { if (ev.preventDefault) ev.preventDefault(); navigate(total - 1); }
    };
    window.addEventListener("keydown", onMove);
    return () => { window.removeEventListener("keydown", onMove); if (timer.current) clearTimeout(timer.current); if (wipeTimer.current) clearTimeout(wipeTimer.current); };
  }, [move, navigate, total]);
  const s = SECTIONS[idx];
  return (
    <div style={{ height: "100svh", width: "100vw", background: "#FFFFFF", overflow: "hidden", display: "flex" }}>
      <span aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{idx + 1} de {total}</span>
      <div key={s.flow || idx} className={phase === "out" ? "deck-out" : "deck-in"} style={{ flex: 1, minHeight: 0, display: "flex", position: "relative" }}>
        {s.kind === "team" && <CoverTeam full speaker={s.speaker} />}
        {s.kind === "cover" && <SectionCover section={s} full speaker={s.speaker} />}
        {s.kind === "problem" && <SlideShell eyebrow={s.topic} title={s.title} full speaker={s.speaker}><ProblemVideo section={s} part={s.part || 1} /></SlideShell>}
        {s.kind === "terminal" && <SlideShell eyebrow={s.topic} title={s.title} full speaker={s.speaker}><TerminalDebugger variant={s.id === "burbuja-listas" ? "lista" : s.id === "burbuja-arreglos" ? "arreglo" : s.id === "pilas-algoritmo" ? "pila-arreglo" : s.id === "colas-algoritmo" ? "cola-arreglo" : null} /></SlideShell>}
        {s.kind === "compare" && <SlideShell eyebrow={s.topic} title={s.title} full speaker={s.speaker}><CompareTable section={s} /></SlideShell>}
        {s.kind === "intro" && <SlideShell eyebrow={s.topic} title={s.title} full speaker={s.speaker}><OrdenIntro variant={s.variant} /></SlideShell>}
        {s.kind === "cierre" && s.variant === "gracias" && <><SpeakerBadge name={s.speaker} light /><Gracias /></>}
        {s.kind === "meme" && <MemeFinal speaker={s.speaker} />}
        {s.kind === "cierre" && s.variant === "propuesta" && <SlideShell eyebrow={s.topic} title={s.title} full speaker={s.speaker}><Propuesta /></SlideShell>}
        {s.kind === "cierre" && s.variant !== "gracias" && s.variant !== "propuesta" && <SlideShell eyebrow={s.topic} title={s.title} full speaker={s.speaker}><Cierre variant={s.variant} /></SlideShell>}
      </div>
      {wipe && <ExitWipe />}
    </div>
  );
}
