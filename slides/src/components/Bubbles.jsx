import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
const BUBBLES = [
  { p: [0.1, 1.6, 0], r: 0.9, c: "#AECBFF", sp: 1.1, ph: 0 },
  { p: [1.0, 0.9, -0.2], r: 0.8, c: "#FFB3C1", sp: 1.4, ph: 1.3 },
  { p: [-0.9, 0.7, -0.1], r: 0.85, c: "#FFD6A5", sp: 0.9, ph: 2.1 },
  { p: [0.3, 0.0, 0.1], r: 0.95, c: "#B5EAD7", sp: 1.2, ph: 3.9 },
  { p: [-0.4, -0.7, -0.3], r: 0.65, c: "#C7B9FF", sp: 1.6, ph: 0.7 },
  { p: [0.9, -1.2, -0.4], r: 0.75, c: "#A0E7E5", sp: 1.0, ph: 5.1 },
  { p: [-0.1, -1.8, -0.2], r: 0.8, c: "#F3C6FF", sp: 1.3, ph: 4.2 },
];
const BLUR_VERT = `
varying vec3 vN;
varying vec3 vV;
void main() {
  vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const BLUR_FRAG = `
uniform vec3 uColor;
varying vec3 vN;
varying vec3 vV;
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(vV);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 1.6);
  vec3 col = mix(uColor, vec3(1.0), 0.38 * (1.0 - fres));
  float alpha = mix(0.95, 0.0, smoothstep(0.55, 1.0, fres));
  gl_FragColor = vec4(col, alpha);
}`;
function NeonBubble({ position, radius, color, speed, phase }) {
  const core = useRef(null);
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color(color) } }), [color]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase;
    const cyc = (((t * 0.1) % 1) + 1) % 1;
    const m = core.current;
    if (!m) return;
    m.position.y = position[1] - 1 + cyc * 2;
    const sx = 1 + 0.12 * Math.sin(t * 3.1);
    m.scale.set(sx, 1 - (sx - 1), 1);
    m.rotation.y = Math.sin(t * 0.4) * 0.5;
  });
  return (
    <group position={[position[0], 0, position[2]]}>
      <mesh ref={core}>
        <sphereGeometry args={[radius, 48, 48]} />
        <shaderMaterial vertexShader={BLUR_VERT} fragmentShader={BLUR_FRAG} uniforms={uniforms} transparent depthWrite={false} />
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
function StaticNeon() {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      {BUBBLES.map((s, i) => (
        <div key={i} style={{ position: "absolute", left: `calc(${50 + s.p[0] * 18}% - 70px)`, top: `calc(${50 - s.p[1] * 18}% - 70px)`, width: 140, height: 140, borderRadius: "50%", background: "rgba(255,255,255,.28)", backdropFilter: "blur(7px)", WebkitBackdropFilter: "blur(7px)", border: "1px solid rgba(255,255,255,.75)", boxShadow: `inset 0 0 22px ${s.c}55, 0 8px 24px rgba(26,35,51,.12)` }} />
      ))}
    </div>
  );
}
export default function Bubbles() {
  const [ok] = useState(hasWebGL);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!ok) return <StaticNeon />;
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <Canvas flat dpr={[1, 2]} camera={{ position: [0, 0, 7], fov: 40 }} gl={{ antialias: true, alpha: true }} frameloop={reduced ? "never" : "always"} style={{ pointerEvents: "none" }}>
        <group position={[0.15, -0.1, 0]} scale={0.72}>
          {BUBBLES.map((s, i) => (
            <NeonBubble key={i} position={s.p} radius={s.r} color={s.c} speed={reduced ? 0 : s.sp} phase={s.ph} />
          ))}
        </group>
      </Canvas>
    </div>
  );
}
