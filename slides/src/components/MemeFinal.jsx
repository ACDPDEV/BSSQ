import { useEffect, useRef, useState } from "react";
import SpeakerBadge from "./SpeakerBadge.jsx";

export default function MemeFinal({ speaker }) {
  const vid = useRef(null);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    const enable = () => {
      setMuted(false);
      try { vid.current && vid.current.play(); } catch { /* noop */ }
    };
    window.addEventListener("pointerdown", enable);
    window.addEventListener("keydown", enable);
    return () => {
      window.removeEventListener("pointerdown", enable);
      window.removeEventListener("keydown", enable);
    };
  }, []);
  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        minHeight: "100%",
        background: "#000",
        color: "#fff",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <video
        ref={vid}
        src="/memes/final.mp4"
        poster="/memes/final-poster.jpg"
        autoPlay
        loop
        muted={muted}
        playsInline
        aria-label="Video final: profesora apruébenos por favor"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to top, rgba(0,0,0,.65) 0%, rgba(0,0,0,.25) 45%, rgba(0,0,0,.15) 100%)",
        }}
      />
      <SpeakerBadge name={speaker} light />
      {muted && (
        <div
          style={{
            position: "absolute",
            bottom: 20,
            right: 24,
            zIndex: 2,
            padding: "6px 14px",
            borderRadius: 999,
            background: "rgba(0,0,0,.55)",
            color: "#fff",
            fontFamily: "var(--body-font)",
            fontSize: 15,
          }}
        >
          🔊 toca para activar el audio
        </div>
      )}
      <h2
        style={{
          position: "relative",
          zIndex: 1,
          margin: 0,
          padding: "0 clamp(16px,4vw,48px)",
          fontFamily: "var(--title-font)",
          fontWeight: 800,
          fontSize: "clamp(40px,6vw,96px)",
          lineHeight: 1.05,
          letterSpacing: 2,
          color: "#fff",
          textShadow: "0 4px 24px rgba(0,0,0,.8), 0 2px 6px rgba(0,0,0,.9)",
        }}
      >
        PROFESORA APRUÉBENOS POR FAVOR :C
      </h2>
    </div>
  );
}
