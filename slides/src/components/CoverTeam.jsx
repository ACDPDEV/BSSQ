import { useRef, lazy, Suspense } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { TEAM } from "../data/deck.js";
import StickerAvatar from "./StickerAvatar.jsx";
import SpeakerBadge from "./SpeakerBadge.jsx";
import DataLane from "./DataLane.jsx";
const SHOW_LANE = false;
import Sankey from "./Sankey.jsx";
const Bubbles = lazy(() => import("./Bubbles.jsx"));
export default function CoverTeam({ full, speaker }) {
  const root = useRef(null);
  const logoRef = useRef(null);
  useGSAP(() => {
    gsap.fromTo(".cover-anim",
      { y: 24 },
      { y: 0, duration: 0.6, stagger: 0.08, ease: "power2.out", clearProps: "transform" });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      gsap.to(".logo-float", { y: -12, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".logo-float", { rotation: 5, duration: 3.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
      const el = logoRef.current;
      const box = root.current;
      if (el && box) {
        gsap.set(el, { transformPerspective: 900 });
        const rx = gsap.quickTo(el, "rotationX", { duration: 0.4, ease: "power2.out" });
        const ry = gsap.quickTo(el, "rotationY", { duration: 0.4, ease: "power2.out" });
        const rr = gsap.quickTo(el, "rotation", { duration: 0.6, ease: "power2.out" });
        const onMove = (e) => {
          const r = box.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * 40);
          rx(-py * 32);
          rr(px * 10);
        };
        const onLeave = () => { rx(0); ry(0); rr(0); };
        box.addEventListener("mousemove", onMove);
        box.addEventListener("mouseleave", onLeave);
        return () => { box.removeEventListener("mousemove", onMove); box.removeEventListener("mouseleave", onLeave); };
      }
    }
  }, { scope: root });
  const wrap = full
    ? { flex: 1, width: "100%", minHeight: "100%", padding: "clamp(20px,4vw,56px)", paddingTop: 36, display: "grid", gridTemplateColumns: "1.25fr 0.75fr", gridTemplateRows: "1fr", background: "#fff", position: "relative", overflow: "hidden" }
    : { padding: 40, display: "grid", gridTemplateColumns: "1.25fr 0.75fr", gridTemplateRows: "1fr", gap: 24, position: "relative", overflow: "hidden" };
  return (
    <div ref={root} className={full ? "" : "neo"} style={wrap}>
      <SpeakerBadge name={speaker} light />
      <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        <defs>
          <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="2.4" fill="#C9D4E4" opacity="0.8" />
          </pattern>
          <radialGradient id="blobB" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#BCD4FF" stopOpacity="1" />
            <stop offset="1" stopColor="#BCD4FF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="blobM" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#B8EED2" stopOpacity="1" />
            <stop offset="1" stopColor="#B8EED2" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="blobY" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFE9A8" stopOpacity="1" />
            <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="32%" height="42%" fill="url(#dots)" />
        <ellipse cx="88%" cy="12%" rx="330" ry="260" fill="url(#blobB)" style={{ filter: "blur(24px)" }} />
        <ellipse cx="8%" cy="95%" rx="340" ry="240" fill="url(#blobM)" style={{ filter: "blur(26px)" }} />
        <ellipse cx="26%" cy="72%" rx="300" ry="170" fill="url(#blobY)" style={{ filter: "blur(24px)" }} />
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
      {SHOW_LANE && (
        <div className="cover-anim" style={{ position: "relative", zIndex: 1 }}>
          <DataLane />
        </div>
      )}
      <div style={{ position: "absolute", left: 0, top: "2%", width: "46%", zIndex: 0, pointerEvents: "none" }}>
        <Sankey />
      </div>
      <div style={{ gridColumn: 1, gridRow: 1, alignSelf: "end", position: "relative", zIndex: 2 }}>

        <div className="cover-anim" style={{ display: "flex", alignItems: "flex-end", gap: 12, marginBottom: 12 }}>
          {TEAM.map((m, i) => (
            <div key={m.key} title={m.name} className="sticker-float" style={{ width: 62, textAlign: "center", animationDelay: `${i * 0.35}s`, filter: "drop-shadow(0 8px 10px rgba(26,35,51,.22))" }}>
              <StickerAvatar member={m} />
              <div style={{ fontFamily: "var(--body-font)", fontSize: 14, color: "#1A2333", marginTop: 2 }}>{m.short}</div>
            </div>
          ))}
        </div>
        <p className="cover-anim" style={{ margin: "0 0 12px", color: "#5B6B82", fontSize: 18 }}>UNT · Estructuras de Datos · Unidad 3</p>
        <h1 className="cover-anim" style={{ margin: 0, fontSize: "clamp(64px,9vw,150px)", lineHeight: 0.94, color: "#1A2333", fontWeight: 800 }}>ORDENACIÓN<br />BURBUJA</h1>
        <svg className="cover-anim" viewBox="0 0 760 240" role="img" aria-label="Pilas y colas con arreglos" style={{ width: "min(100%,860px)", height: "auto", display: "block" }}>
          <text x="0" y="102" textLength="740" lengthAdjust="spacingAndGlyphs" fontFamily="Nimbus Sans Narrow, Arial Narrow, sans-serif" fontStretch="condensed" fontWeight="700" fontSize="112" letterSpacing="2" fill="none" stroke="#1A2333" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round">PILAS Y COLAS</text>
          <text x="0" y="218" textLength="740" lengthAdjust="spacingAndGlyphs" fontFamily="Nimbus Sans Narrow, Arial Narrow, sans-serif" fontStretch="condensed" fontWeight="700" fontSize="112" letterSpacing="2" fill="none" stroke="#1A2333" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round">CON ARREGLOS</text>
        </svg>
      </div>
      <div style={{ gridColumn: 2, gridRow: 1, alignSelf: "stretch", justifySelf: "stretch", position: "relative", zIndex: 1, paddingRight: "clamp(24px,4vw,72px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}><Suspense fallback={null}><Bubbles /></Suspense></div>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", background: "rgba(255,255,255,.12)" }} />
        <div className="logo-float cover-anim" style={{ transformStyle: "preserve-3d", position: "relative", zIndex: 2, marginRight: "9vw" }}>
          <div ref={logoRef} style={{ transformStyle: "preserve-3d" }}>
            <img src="/logo-unt.png" alt="Escudo de la Universidad Nacional de Trujillo" width="330" height="330" style={{ width: "min(160%,88vh)", height: "auto", display: "block", filter: "drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 12px 0 rgba(217,222,231,.9)) drop-shadow(0 24px 22px rgba(26,35,51,.28)) drop-shadow(0 48px 50px rgba(26,35,51,.18))" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
