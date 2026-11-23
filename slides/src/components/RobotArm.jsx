import { useRef, useState, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { woodBlockTexture, glowTexture } from "./threeText.js";
const BOXES = [
  { w: 0.66, h: 0.4, c: "#FFB020" },
  { w: 0.6, h: 0.44, c: "#22C39A" },
  { w: 0.7, h: 0.38, c: "#2F6BFF" },
  { w: 0.63, h: 0.42, c: "#7C5CFF" },
];
const MAX = BOXES.length;
const FLOOR_Y = -1.8;
const BASE_Y = FLOOR_Y + 0.5;
const TOP_Y = 4.2;
const PERIOD = 10;
const GAP = 0.45;
const slotCenterY = (i) => {
  let y = BASE_Y;
  for (let k = 0; k < i; k++) y += BOXES[k].h;
  return y + BOXES[i].h / 2;
};
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const palmFor = (lv) => slotCenterY(lv) + BOXES[lv].h / 2 + GAP;
function ClawScene({ root }) {
  const claw = useRef(null);
  const magnet = useRef(null);
  const glow = useRef(null);
  const pool = useRef([]);
  const state = useRef({ count: 2, pushN: 3, action: "push", level: 2, done: false, cyc: -1, carried: -1 });
  const springs = useRef(new Map());
  const glide = useRef({ active: false, mesh: -1, y0: 0, y1: 0 });
  const impacts = useRef([]);
  const texs = useMemo(() => BOXES.map((b, i) => woodBlockTexture(i + 1, { base: b.c })), []);
  const glowTex = useMemo(glowTexture, []);
  useEffect(
    () => () => {
      texs.forEach((t) => t.dispose());
      glowTex.dispose();
    },
    [texs, glowTex]
  );
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const cyc = Math.floor(t / PERIOD);
    const u = (t % PERIOD) / PERIOD;
    const st = state.current;
    if (cyc !== st.cyc) {
      st.cyc = cyc;
      st.done = false;
      if (st.carried >= 0 && pool.current[st.carried]) {
        pool.current[st.carried].visible = false;
        st.carried = -1;
      }
      springs.current.clear();
      glide.current.active = false;
      impacts.current = [];
      if (st.count <= 0) st.action = "push";
      else if (st.count >= MAX) st.action = "pop";
      else st.action = Math.random() < 0.5 ? "push" : "pop";
      st.level = st.action === "push" ? st.count : st.count - 1;
      if (st.action === "push") {
        const lv = st.level;
        const m = pool.current[lv];
        if (m) {
          const nt = woodBlockTexture(st.pushN, { base: BOXES[lv].c });
          texs[lv].dispose();
          texs[lv] = nt;
          m.material.map = nt;
          m.material.needsUpdate = true;
          if (claw.current) {
            claw.current.updateWorldMatrix(true, false);
            claw.current.attach(m);
            m.position.set(0, -0.12 - BOXES[lv].h / 2, 0);
          }
          m.visible = true;
          m.scale.set(1, 1, 1);
          springs.current.delete(lv);
          st.carried = lv;
        }
      }
    }
    const sp = springs.current;
    const gl = glide.current;
    const lv = st.level;
    const target = palmFor(lv);
    let y;
    if (u < 0.3) y = lerp(TOP_Y, target, smooth(0, 1, u / 0.3));
    else if (u < 0.5) y = target;
    else if (u < 0.8) y = lerp(target, TOP_Y, smooth(0, 1, (u - 0.5) / 0.3));
    else y = TOP_Y;
    if (claw.current) claw.current.position.y = y;
    const magTarget = st.action === "push" ? smooth(0.22, 0.3, u) * (1 - smooth(0.5, 0.58, u)) : smooth(0.32, 0.4, u) * (1 - smooth(0.72, 0.8, u));
    if (magnet.current) {
      magnet.current.material.emissiveIntensity = magTarget * 2.4;
    }
    if (glow.current) {
      glow.current.material.opacity = magTarget * 0.6;
    }
    sp.forEach((e, key) => {
      const m = pool.current[key];
      if (!m) {
        sp.delete(key);
        return;
      }
      let sy = m.scale.y;
      e.v += (1 - sy) * 170 * dt;
      e.v *= Math.exp(-8 * dt);
      sy = Math.min(1.8, Math.max(0.4, sy + e.v * dt));
      const sxz = 1 / Math.sqrt(sy);
      m.scale.set(sxz, sy, sxz);
      if (Math.abs(1 - sy) < 0.005 && Math.abs(e.v) < 0.05) {
        m.scale.set(1, 1, 1);
        sp.delete(key);
      }
    });
    impacts.current = impacts.current.filter((im) => {
      if (t >= im.at) {
        const m = pool.current[im.mesh];
        if (m) {
          const sxz = 1 / Math.sqrt(im.amp);
          m.scale.set(sxz, im.amp, sxz);
          sp.set(im.mesh, { v: 0 });
        }
        return false;
      }
      return true;
    });
    if (gl.active && gl.mesh >= 0) {
      const m = pool.current[gl.mesh];
      const tt = Math.min(1, Math.max(0, (u - 0.42) / 0.05));
      const k = tt * tt;
      if (m) {
        if (tt >= 1) {
          m.position.set(0, gl.y1, 0);
          gl.active = false;
          m.scale.set(1.19, 0.72, 1.19);
          sp.set(gl.mesh, { v: 0 });
          for (let j = gl.mesh - 1; j >= 0; j--) {
            impacts.current.push({ mesh: j, amp: 0.72 + 0.09 * (gl.mesh - j), at: t + 0.07 * (gl.mesh - j) });
          }
        } else {
          m.position.set(0, lerp(gl.y0, gl.y1, k), 0);
        }
      } else {
        gl.active = false;
      }
    }
    if (!st.done && u >= 0.42) {
      st.done = true;
      if (st.action === "push") {
        const m = pool.current[lv];
        if (m && root.current) {
          root.current.updateWorldMatrix(true, true);
          root.current.attach(m);
          gl.active = true;
          gl.mesh = lv;
          gl.y0 = m.position.y;
          gl.y1 = slotCenterY(lv);
        }
        st.carried = -1;
        st.count++;
        st.pushN++;
      } else {
        const m = pool.current[lv];
        if (m && claw.current) {
          claw.current.updateWorldMatrix(true, false);
          claw.current.attach(m);
          m.position.set(0, -0.12 - BOXES[lv].h / 2, 0);
          m.scale.set(0.87, 1.32, 0.87);
          sp.set(lv, { v: 0 });
          st.carried = lv;
        }
        st.count--;
      }
    }
    pool.current.forEach((m, i) => {
      if (!m) return;
      if (i === st.carried || (gl.active && i === gl.mesh)) return;
      m.visible = i < st.count;
      if (m.visible && m.parent !== root.current) {
        root.current.updateWorldMatrix(true, true);
        root.current.attach(m);
        m.position.set(0, slotCenterY(i), 0);
      }
    });
  });
  return (
    <group ref={root} position={[1.7, 0, 0]} scale={0.7}>
      <ambientLight intensity={0.85} />
      <hemisphereLight args={["#ffffff", "#D9DEE7", 0.5]} />
      <directionalLight
        position={[4, 6, 6]}
        intensity={1.6}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <mesh position={[0, FLOOR_Y, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[2.9, 48]} />
        <meshStandardMaterial color="#EDF1F7" roughness={0.95} metalness={0} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.17, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.2, 0.34, 32]} />
        <meshStandardMaterial color="#1A2333" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.9, 0.95, 0.16, 32]} />
        <meshStandardMaterial color="#5B6B82" roughness={0.45} metalness={0.7} />
      </mesh>
      <group ref={claw} position={[0, TOP_Y, 0]}>
        <mesh position={[0, 2.5, 0]}>
          <boxGeometry args={[0.22, 5, 0.22]} />
          <meshStandardMaterial color="#9AA7BB" roughness={0.28} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[0.5, 0.36, 0.5]} />
          <meshStandardMaterial color="#C7D0DD" roughness={0.3} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0.34, 0.26]}>
          <boxGeometry args={[0.2, 0.12, 0.02]} />
          <meshStandardMaterial color="#FFB020" roughness={0.5} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.24, 0.16, 24]} />
          <meshStandardMaterial color="#5B6B82" roughness={0.35} metalness={0.85} />
        </mesh>
        <mesh ref={magnet} position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.08, 24]} />
          <meshStandardMaterial color="#3A4356" roughness={0.4} metalness={0.6} emissive="#FFB020" emissiveIntensity={0} />
        </mesh>
        <mesh ref={glow} position={[0, -0.16, 0]} rotation-x={-Math.PI / 2} renderOrder={5}>
          <planeGeometry args={[1.1, 1.1]} />
          <meshBasicMaterial map={glowTex} color="#FFB020" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      </group>
      {BOXES.map((b, i) => (
        <mesh key={i} ref={(m) => { pool.current[i] = m; }} visible={i < 2} position={[0, slotCenterY(i), 0]} castShadow>
          <boxGeometry args={[b.w, b.h, 0.55]} />
          <meshStandardMaterial map={texs[i]} roughness={0.75} metalness={0} />
        </mesh>
      ))}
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
export default function RobotArm() {
  const root = useRef(null);
  const [ok] = useState(hasWebGL);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!ok) {
    return (
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 8, paddingBottom: 60 }}>
        {BOXES.map((b, i) => (
          <div key={i} style={{ width: b.w * 90, height: b.h * 90, background: b.c, color: "#fff", display: "grid", placeItems: "center", fontFamily: "var(--mono-font)", fontWeight: 700, fontSize: 22, borderRadius: 8 }}>{i + 1}</div>
        ))}
      </div>
    );
  }
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, -0.3, 6], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        shadows
        frameloop={reduced ? "never" : "always"}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl, scene }) => {
          const pm = new THREE.PMREMGenerator(gl);
          scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
          pm.dispose();
        }}
      >
        <ClawScene root={root} />
      </Canvas>
    </div>
  );
}
