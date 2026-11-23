import { useRef, useState, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { jellyNumberTexture } from "./threeText.js";
const VALUES = [
  { v: 10, c: "#AECBFF", x: -0.85, z: 0.35 },
  { v: 12, c: "#FFB3C1", x: -0.51, z: -0.35 },
  { v: 14, c: "#FFD6A5", x: -0.17, z: 0.35 },
  { v: 15, c: "#B5EAD7", x: 0.17, z: -0.35 },
  { v: 18, c: "#C7B9FF", x: 0.51, z: 0.35 },
  { v: 20, c: "#F3C6FF", x: 0.85, z: -0.35 },
];
const sizeOf = (v) => (2.2 * Math.log(v / 5)) / Math.log(4);
const periodOf = (v) => 9 - v * 0.25;
function JellyDigit({ v, c, x, z, period, off }) {
  const g = useRef(null);
  const back = useRef(null);
  const front = useRef(null);
  const backMat = useRef(null);
  const frontMat = useRef(null);
  const size = sizeOf(v);
  const tex = useMemo(() => jellyNumberTexture(v, { bg: c }), [v, c]);
  useEffect(() => () => tex.dispose(), [tex]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const cyc = (t / period + off) % 1;
    const y = -3.4 + cyc * 6.8 + Math.sin(t * 1.7 + off * 6.28) * 0.05;
    const fade = Math.min(1, Math.max(0, (2.5 - Math.abs(y)) / 0.9));
    const w1 = Math.sin(t * 3.1 + off * 9.4);
    const w2 = Math.sin(t * 2.3 + off * 5.1);
    if (g.current) {
      g.current.position.set(x, y, z);
      g.current.scale.set(1 + 0.1 * w1, 1 - 0.11 * w1, 1);
      g.current.rotation.z = 0.09 * w2;
    }
    if (back.current) {
      back.current.position.set(0.05 + 0.02 * w1, -0.06 - 0.015 * w1, -0.07);
      back.current.rotation.z = -0.06 * w2;
    }
    if (backMat.current) {
      backMat.current.opacity = fade * 0.95;
    }
    if (frontMat.current) {
      frontMat.current.opacity = fade;
    }
  });
  const plane = size;
  return (
    <group ref={g}>
      <mesh ref={back} renderOrder={4}>
        <planeGeometry args={[plane, plane]} />
        <meshBasicMaterial ref={backMat} map={tex} color="#8A93A8" transparent toneMapped={false} />
      </mesh>
      <mesh renderOrder={5}>
        <planeGeometry args={[plane, plane]} />
        <meshBasicMaterial ref={frontMat} map={tex} transparent depthTest={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}
export default function JellyNumbers() {
  const [ok] = useState(() => {
    // ?static=1 fuerza el fallback estático (para exportar a PDF: el canvas WebGL sale en blanco en headless).
    try {
      if (new URLSearchParams(window.location.search).get("static") === "1") return false;
    } catch { /* noop */ }
    return hasWebGL();
  });
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!ok) {
    return (
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 10, paddingBottom: 40, fontFamily: "var(--mono-font)", fontWeight: 700 }}>
        {VALUES.map(({ v, c }) => (
          <span key={v} style={{ fontSize: 44, color: c, textShadow: "0 2px 0 rgba(0,0,0,0.25)" }}>{v}</span>
        ))}
      </div>
    );
  }
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 7], fov: 40 }} gl={{ antialias: true, alpha: true }} frameloop={reduced ? "never" : "always"} style={{ pointerEvents: "none" }}>
        <group position={[1.7, 0, 0]}>
          {VALUES.map(({ v, c, x, z }, i) => (
            <JellyDigit key={v} v={v} c={c} x={x} z={z} period={reduced ? 1e9 : periodOf(v)} off={i / VALUES.length} />
          ))}
        </group>
      </Canvas>
    </div>
  );
}
