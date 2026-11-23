import { useRef, lazy, Suspense } from "react";
import { TEAM } from "../data/deck.js";
import StickerAvatar from "./StickerAvatar.jsx";
import SpeakerBadge from "./SpeakerBadge.jsx";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
const JellyNumbers = lazy(() => import("./JellyNumbers.jsx"));
const RobotArm = lazy(() => import("./RobotArm.jsx"));
const Conveyor = lazy(() => import("./Conveyor.jsx"));
const BLURBS = {
  "portada-burbuja": "Notas UNT por cuantiles: ordenamos promedios y mostramos el tercio y quinto superior.",
  "portada-pilas": "Matricula con historial: apila cada cambio y deshaz lo que sea.",
  "portada-colas": "Sistema de pedidos: el primero que entra es el primero que sale.",
};
const GRAPHICS = {
  "portada-burbuja": JellyNumbers,
  "portada-pilas": RobotArm,
  "portada-colas": Conveyor,
};
export default function SectionCover({ section, full, speaker }) {
  const who = speaker || section.speaker;
  const root = useRef(null);
  useGSAP(() => {
    gsap.fromTo(".cover-anim",
      { y: 24 },
      { y: 0, duration: 0.6, stagger: 0.08, ease: "power2.out", clearProps: "transform" });
  }, { scope: root });
  const Graphic = GRAPHICS[section.id];
  const wrap = full
    ? { flex: 1, width: "100%", minHeight: "100%", padding: "clamp(24px,6vw,72px)", paddingTop: 64, display: "grid", gridTemplateColumns: "1.25fr 0.75fr", gridTemplateRows: "1fr", gap: "clamp(16px,4vw,56px)", alignItems: "end", background: "#fff", position: "relative", overflow: "hidden" }
    : { padding: 40 };
  return (
    <div ref={root} className={full ? "" : "neo"} style={wrap}>
      <SpeakerBadge name={who} light />
      <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        <defs>
          <pattern id="scdots" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="2.4" fill="#C9D4E4" opacity="0.8" />
          </pattern>
          <radialGradient id="scblobB" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#BCD4FF" stopOpacity="1" />
            <stop offset="1" stopColor="#BCD4FF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="scblobM" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#B8EED2" stopOpacity="1" />
            <stop offset="1" stopColor="#B8EED2" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="scblobY" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFE9A8" stopOpacity="1" />
            <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="32%" height="42%" fill="url(#scdots)" />
        <ellipse cx="88%" cy="12%" rx="330" ry="260" fill="url(#scblobB)" style={{ filter: "blur(24px)" }} />
        <ellipse cx="8%" cy="95%" rx="340" ry="240" fill="url(#scblobM)" style={{ filter: "blur(26px)" }} />
        <ellipse cx="26%" cy="72%" rx="300" ry="170" fill="url(#scblobY)" style={{ filter: "blur(24px)" }} />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 360 360" style={{ position: "absolute", left: 0, bottom: 0, width: 360, height: 360, pointerEvents: "none" }}>
        <g fill="none" strokeLinecap="round">
          <circle cx="0" cy="360" r="340" stroke="#D9DEE7" strokeWidth="2" />
          <circle cx="0" cy="360" r="300" stroke="#2F6BFF" strokeWidth="2.5" opacity="0.55" strokeDasharray="6 12" className="drift" />
          <circle cx="0" cy="360" r="260" stroke="#D9DEE7" strokeWidth="2" />
          <circle cx="0" cy="360" r="220" stroke="#D9DEE7" strokeWidth="2" opacity="0.7" />
          <circle cx="300" cy="360" r="7" fill="#fff" stroke="#FFB020" strokeWidth="3" />
          <circle cx="220" cy="360" r="5" fill="#22C39A" />
        </g>
      </svg>
      <div style={{ alignSelf: "end", position: "relative", zIndex: 1 }}>
        <p className="cover-anim" style={{ color: "#5B6B82", fontSize: 20 }}>{section.topic}</p>
        <h1 className="cover-anim" style={{ fontSize: "clamp(64px,9vw,150px)", lineHeight: 0.96, color: "#1A2333", fontWeight: 800 }}>{section.title}</h1>
        <p className="cover-anim" style={{ marginTop: 16, maxWidth: 560, color: "#1A2333", fontSize: 22 }}>{BLURBS[section.id]}</p>
        <div className="cover-anim" style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
            {TEAM.map((m) => (
              <div key={m.key} title={m.name} style={{ width: 44, textAlign: "center" }}>
                <StickerAvatar member={m} />
                <div style={{ fontFamily: "var(--body-font)", fontSize: 13.5, color: "#1A2333" }}>{m.short}</div>
              </div>
            ))}
          </div>
          <img src="/logo-unt.png" alt="UNT" width="54" height="54" style={{ width: 54, height: "auto", flexShrink: 0 }} />
        </div>
        <p className="cover-anim" style={{ marginTop: 14, color: "#5B6B82", fontSize: 20 }}>Expone: {who || "—"}</p>
      </div>
      <div className="cover-anim" style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        {Graphic && (
          <Suspense fallback={<div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#5B6B82" }}>Cargando 3D…</div>}>
            <Graphic />
          </Suspense>
        )}
      </div>
    </div>
  );
}
