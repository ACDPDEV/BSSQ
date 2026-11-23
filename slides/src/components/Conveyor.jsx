import { useRef, useState, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { tapeBoxTexture, rubberTexture } from "./threeText.js";
const BOXES = [
  { c: "#FFB020" },
  { c: "#2F6BFF" },
  { c: "#22C39A" },
];
const SIZE = 0.62;
const DROP_X = 2.0;
const BELT_Y = 0.66;
const SEG_IN = 0.6;
const SEG_BOUNCE = 0.35;
const SEG_RIDE = 4.15;
const SEG_FALL = 0.8;
const TOTAL = 8.0;
const SPEED = 0.62;
const smooth01 = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
function rand99() {
  return 1 + Math.floor(Math.random() * 99);
}
function BeltScene() {
  const boxes = useRef([]);
  const mats = useRef([]);
  const rollerA = useRef(null);
  const rollerB = useRef(null);
  const prevS = useRef(BOXES.map(() => null));
  const nums = useRef(BOXES.map(() => rand99()));
  const texs = useMemo(() => BOXES.map((b, i) => tapeBoxTexture(nums.current[i], { base: b.c })), []);
  const texTop = useMemo(() => {
    const tx = rubberTexture();
    tx.repeat.set(2.174, 2.174);
    return tx;
  }, []);
  const texBot = useMemo(() => {
    const tx = rubberTexture();
    tx.repeat.set(2.174, 2.174);
    return tx;
  }, []);
  const bandGeo = useMemo(() => {
    const mk = (mirror) => {
      const ROUT = 0.39;
      const RIN = 0.27;
      const sh = new THREE.Shape();
      if (!mirror) {
        sh.moveTo(ROUT * Math.cos(Math.PI / 2), ROUT * Math.sin(Math.PI / 2));
        sh.absarc(0, 0, ROUT, Math.PI / 2, Math.PI * 1.5, false);
        sh.lineTo(RIN * Math.cos(Math.PI * 1.5), RIN * Math.sin(Math.PI * 1.5));
        sh.absarc(0, 0, RIN, Math.PI * 1.5, Math.PI / 2, true);
      } else {
        sh.moveTo(ROUT * Math.cos(-Math.PI / 2), ROUT * Math.sin(-Math.PI / 2));
        sh.absarc(0, 0, ROUT, -Math.PI / 2, Math.PI / 2, false);
        sh.lineTo(RIN * Math.cos(Math.PI / 2), RIN * Math.sin(Math.PI / 2));
        sh.absarc(0, 0, RIN, Math.PI / 2, -Math.PI / 2, true);
      }
      sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: false, curveSegments: 20 });
      g.translate(0, 0, -0.5);
      return g;
    };
    return [mk(false), mk(true)];
  }, []);
  const bandGeoL = bandGeo[0];
  const bandGeoR = bandGeo[1];
  useEffect(
    () => () => {
      texs.forEach((t) => t.dispose());
      texTop.dispose();
      texBot.dispose();
      bandGeoL.dispose();
      bandGeoR.dispose();
    },
    [texs, texTop, texBot, bandGeoL, bandGeoR]
  );
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (texTop) texTop.offset.x = t * 1.348;
    if (texBot) texBot.offset.x = -t * 1.348;
    if (rollerA.current) rollerA.current.rotation.y += delta * 2.4;
    if (rollerB.current) rollerB.current.rotation.y += delta * 2.4;
    boxes.current.forEach((m, i) => {
      if (!m) return;
      const s = (t * SPEED + (BOXES.length - 1 - i) * (TOTAL / BOXES.length)) % TOTAL;
      const prev = prevS.current[i];
      if (prev === null) {
        prevS.current[i] = s;
      } else if (s < prev - TOTAL / 2) {
        const n = rand99();
        nums.current[i] = n;
        const nt = tapeBoxTexture(n, { base: BOXES[i].c });
        texs[i].dispose();
        texs[i] = nt;
        if (mats.current[i]) {
          mats.current[i].map = nt;
          mats.current[i].needsUpdate = true;
        }
      }
      prevS.current[i] = s;
      let x = DROP_X;
      let y = BELT_Y;
      let rz = 0;
      let vis = true;
      if (s < SEG_IN) {
        const k = s / SEG_IN;
        x = DROP_X;
        y = BELT_Y + 2.6 * (1 - k) * (1 - k);
      } else if (s < SEG_IN + SEG_BOUNCE) {
        const q = (s - SEG_IN) / SEG_BOUNCE;
        x = DROP_X;
        y = BELT_Y + 0.08 * Math.sin(q * Math.PI) * (1 - q * 0.3);
      } else if (s < SEG_IN + SEG_BOUNCE + SEG_RIDE) {
        x = DROP_X - (s - SEG_IN - SEG_BOUNCE);
        y = BELT_Y;
      } else if (s < SEG_IN + SEG_BOUNCE + SEG_RIDE + SEG_FALL) {
        const dt = s - SEG_IN - SEG_BOUNCE - SEG_RIDE;
        if (dt < 0.4) {
          const wt = dt / 0.4;
          const phi = Math.PI / 2 + wt * 1.309;
          x = -2.15 + 0.71 * Math.cos(phi);
          y = -0.05 + 0.71 * Math.sin(phi);
          rz = wt * 1.309;
        } else {
          const fr = dt - 0.4;
          x = -2.836 - 0.3 * fr;
          y = 0.134 - 0.6 * fr - 16 * fr * fr;
          rz = 1.309;
        }
      } else {
        vis = false;
      }
      m.visible = vis;
      if (!vis) return;
      m.position.set(x, y, 0);
      m.rotation.z = rz;
    });
  });
  return (
    <group position={[2.2, -0.3, 0]} scale={0.87}>
      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#ffffff", "#D9DEE7", 0.3]} />
      <directionalLight
        position={[4, 6, 6]}
        intensity={1.15}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      {[-1.25, 1.25].map((lx) =>
        [-0.35, 0.35].map((lz) => (
          <mesh key={`${lx}${lz}`} position={[lx, -1.61, lz]} castShadow>
            <boxGeometry args={[0.18, 2.52, 0.18]} />
            <meshStandardMaterial color="#5B6B82" roughness={0.45} metalness={0.7} />
          </mesh>
        ))
      )}
      {[-0.35, 0.35].map((lz) => (
        <group key={lz}>
          <mesh position={[0, -2.2, lz]}>
            <boxGeometry args={[2.5, 0.12, 0.12]} />
            <meshStandardMaterial color="#5B6B82" roughness={0.45} metalness={0.7} />
          </mesh>
          {[-1.25, 1.25].map((lx) => (
            <mesh key={lx} position={[lx, -2.84, lz]}>
              <boxGeometry args={[0.5, 0.12, 0.5]} />
              <meshStandardMaterial color="#3A4356" roughness={0.5} metalness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh geometry={bandGeoL} position={[-2.15, -0.04, 0]}>
        <meshStandardMaterial color="#4A5568" roughness={0.9} metalness={0.05} />
      </mesh>
      <mesh geometry={bandGeoR} position={[2.15, -0.04, 0]}>
        <meshStandardMaterial color="#4A5568" roughness={0.9} metalness={0.05} />
      </mesh>
      <group position={[-2.15, -0.05, 0]} rotation-x={Math.PI / 2}>
        <mesh ref={rollerA} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 1.2, 24]} />
          <meshStandardMaterial color="#C7D0DD" roughness={0.25} metalness={1.0} />
        </mesh>
      </group>
      <group position={[2.15, -0.05, 0]} rotation-x={Math.PI / 2}>
        <mesh ref={rollerB} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 1.2, 24]} />
          <meshStandardMaterial color="#C7D0DD" roughness={0.25} metalness={1.0} />
        </mesh>
      </group>
      {[-2.15, 2.15].map((rx) =>
        [-0.66, 0.66].map((rz) => (
          <mesh key={`${rx}${rz}`} position={[rx, -0.05, rz]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.12, 0.12, 0.1, 20]} />
            <meshStandardMaterial color="#3A4356" roughness={0.4} metalness={0.7} />
          </mesh>
        ))
      )}
      <mesh position={[0, 0.29, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.12, 1.0]} />
        <meshStandardMaterial map={texTop} roughness={0.9} metalness={0.05} />
      </mesh>
      <mesh position={[0, -0.37, 0]}>
        <boxGeometry args={[4.4, 0.12, 0.95]} />
        <meshStandardMaterial map={texBot} roughness={0.9} metalness={0.05} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[4.3, 0.16, 0.5]} />
        <meshStandardMaterial color="#3A4356" roughness={0.45} metalness={0.7} />
      </mesh>
      {BOXES.map((b, i) => (
        <mesh
          key={i}
          ref={(m) => {
            boxes.current[i] = m;
          }}
          castShadow
        >
          <boxGeometry args={[SIZE, SIZE, SIZE]} />
          <meshStandardMaterial
            ref={(m) => {
              mats.current[i] = m;
            }}
            map={texs[i]}
            roughness={0.8}
            metalness={0}
          />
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
export default function Conveyor() {
  const [ok] = useState(hasWebGL);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!ok) {
    return (
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
        {BOXES.map((b, i) => (
          <div key={i} style={{ width: 64, height: 64, background: b.c, color: "#fff", display: "grid", placeItems: "center", fontFamily: "var(--mono-font)", fontWeight: 700, fontSize: 26, borderRadius: 10 }}>{i + 1}</div>
        ))}
      </div>
    );
  }
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 1.1, 6.8], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        shadows
        frameloop={reduced ? "never" : "always"}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl, scene }) => {
          const pm = new THREE.PMREMGenerator(gl);
          scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
          scene.environmentIntensity = 0.55;
          pm.dispose();
        }}
      >
        <BeltScene />
      </Canvas>
    </div>
  );
}
