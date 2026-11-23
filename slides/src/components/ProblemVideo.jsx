import { useState, useEffect } from "react";
import { BurbujaCine } from "./BurbujaCine.jsx";
import { PilasCine } from "./PilasCine.jsx";
import { ColasCine } from "./ColasCine.jsx";
export function useLoop(ms) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t) => {
      setNow(((t - t0) / 1000) % ms);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ms]);
  return now;
}
export default function ProblemVideo({ section, part }) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (section && String(section.id).startsWith("pilas-problema")) return <PilasCine reduced={reduced} part={part || 1} />;
  if (section && String(section.id).startsWith("colas-problema")) return <ColasCine reduced={reduced} part={part || 1} />;
  if (section && String(section.id).startsWith("burbuja-problema")) return <BurbujaCine reduced={reduced} part={part || 1} />;
  return (
    <div className="neo-in" style={{ padding: 24 }}>
      <p><strong>{section ? section.topic : "Problema"}</strong></p>
      <p style={{ color: "var(--ink-soft)" }}>Video HyperFrames pendiente: animación por partes. Slot para mp4 en slides/videos-hf.</p>
    </div>
  );
}
