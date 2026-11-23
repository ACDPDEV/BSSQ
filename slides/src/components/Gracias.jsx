// Cierre "Gracias": fondo blanco, burbujas mate + capa de blur, título negro.
const BUBBLES = [
  { left: "4%", top: "12%", size: 120, color: "#F3C6D8", dur: "7s", delay: "0s" },
  { left: "12%", top: "68%", size: 70, color: "#C9E4F6", dur: "9s", delay: "-2s" },
  { left: "22%", top: "30%", size: 46, color: "#F7E3B5", dur: "6s", delay: "-4s" },
  { left: "33%", top: "76%", size: 96, color: "#D9D2F2", dur: "8s", delay: "-1s" },
  { left: "46%", top: "8%", size: 60, color: "#CDEEDA", dur: "7.5s", delay: "-3s" },
  { left: "58%", top: "70%", size: 130, color: "#C9E4F6", dur: "10s", delay: "-5s" },
  { left: "70%", top: "22%", size: 54, color: "#F3C6D8", dur: "6.5s", delay: "-2.5s" },
  { left: "80%", top: "62%", size: 84, color: "#D9D2F2", dur: "8.5s", delay: "-0.5s" },
  { left: "90%", top: "16%", size: 110, color: "#CDEEDA", dur: "9.5s", delay: "-6s" },
  { left: "93%", top: "80%", size: 56, color: "#F7E3B5", dur: "7s", delay: "-3.5s" },
  { left: "63%", top: "42%", size: 36, color: "#F3C6D8", dur: "6s", delay: "-1.5s" },
  { left: "8%", top: "42%", size: 40, color: "#CDEEDA", dur: "7.2s", delay: "-4.5s" },
];

export default function Gracias() {
  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        minHeight: "100%",
        background: "#FFFFFF",
        color: "#1A2333",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "clamp(8px,2vh,20px)",
        padding: "clamp(24px,5vw,64px)",
        textAlign: "center",
      }}
    >
      <style>{`
        @keyframes gracias-float {
          0%, 100% { transform: translate3d(0, 26px, 0) scale(1); }
          50% { transform: translate3d(0, -34px, 0) scale(1.06); }
        }
        .gracias-bubble { animation: gracias-float var(--dur, 8s) ease-in-out infinite; animation-delay: var(--delay, 0s); }
        @media (prefers-reduced-motion: reduce) {
          .gracias-bubble { animation: none !important; }
        }
      `}</style>

      <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {BUBBLES.map((b, i) => (
          <div
            key={i}
            className="gracias-bubble"
            style={{
              ["--dur"]: b.dur,
              ["--delay"]: b.delay,
              position: "absolute",
              left: b.left,
              top: b.top,
              width: b.size,
              height: b.size,
              borderRadius: "50%",
              background: b.color,
              opacity: 0.55,
            }}
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "rgba(255,255,255,.45)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
        }}
      />

      <h2
        style={{
          position: "relative",
          zIndex: 1,
          margin: 0,
          fontFamily: "var(--title-font)",
          fontWeight: 800,
          fontSize: "clamp(84px,12vw,180px)",
          lineHeight: 0.95,
          letterSpacing: 6,
          color: "#111111",
        }}
      >
        Gracias
      </h2>

      <img
        src="/team/equipo.jpg"
        alt="Equipo BSSQ en estilo sticker"
        style={{
          position: "relative",
          zIndex: 1,
          width: "min(760px, 72vw)",
          height: "auto",
          display: "block",
        }}
      />
    </div>
  );
}
