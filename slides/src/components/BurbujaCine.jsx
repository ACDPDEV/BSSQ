import { useMemo, useReducer, useEffect } from "react";
import gsap from "gsap";
const FIRST = ["Ana", "Bruno", "Carla", "Diego", "Elena", "Fabio", "Gaby", "Hugo", "Iris", "Julio", "Karen", "Luis", "María", "Nilo", "Olga", "Pablo", "Quilla", "Rosa", "Saúl", "Tania", "Ubaldo", "Vera", "Waldo", "Xena", "Yuri", "Zoe"];
const LAST = ["Torres", "Quispe", "Ramos", "Flores", "Vargas", "Castillo", "Mendoza", "Aguilar", "Ríos", "Paredes", "Soto", "Chávez", "Ruiz", "Díaz", "Morales"];
export function mulberry(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const N = 150;
export const shared = { off: 0, envs: null };
const VMAX = 720;
const ROW_H = 64;
const easeInOut = gsap.parseEase("power2.inOut");
const easeOut = gsap.parseEase("power2.out");
const easeBack = gsap.parseEase("back.out(1.7)");
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const wrap100 = (x) => ((x % 100) + 100) % 100;
export function makeStudents() {
  const rnd = mulberry(42);
  const arr = [];
  for (let i = 0; i < N; i++) {
    arr.push({
      nombre: `${FIRST[Math.floor(rnd() * FIRST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]}`,
      promedio: 5 + Math.floor(rnd() * 16),
      sx: rnd() * 100,
      sy: rnd() * 100,
      rot: (rnd() - 0.5) * 36,
      vx: (rnd() - 0.5) * 21,
      vy: (rnd() - 0.5) * 21,
      drift: rnd() * 6.28,
    });
  }
  return arr;
}
export function Envelope({ nombre, promedio, tint, border, w = 150 }) {
  return (
    <div
      style={{
        width: w, height: w * 0.64, background: tint || "#fff",
        borderRadius: 10, border: border || "2px solid #E3E8F0", position: "relative", overflow: "hidden",
        boxShadow: "0 10px 22px rgba(26,35,51,.18)",
        padding: "10px 12px",
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "34%", background: "#E3E8F0", clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
      <div style={{ position: "relative", fontFamily: "var(--mono-font)", letterSpacing: ".05em", fontWeight: 700, fontSize: 28, color: "#1A2333" }}>{promedio}</div>
      <div style={{ position: "relative", fontFamily: "var(--mono-font)", letterSpacing: ".05em", fontSize: 19, color: "#3A4356", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{nombre}</div>
    </div>
  );
}
const CAPTIONS = {
  1: ["1 · LLEGAN MÁS Y MÁS", "Cientos de promedios llegan desordenados a la UNT y cada vez se agregan más."],
  2: ["2 · ¿A QUIÉNES LES DAMOS MÁS?", "¿Cómo identificamos a qué estudiantes darles más créditos de manera eficiente si tenemos una lista desordenada?"],
  3: ["3 · SE ORDENAN", "Burbuja los acomoda de menor a mayor, intercambio por intercambio."],
  4: ["4 · LOS DE ARRIBA", "Azul el tercio superior, dorado el quinto: los mejores promedios."],
};
function T0() {
  return performance.now();
}
export function BurbujaCine({ reduced, part }) {
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => {
    if (reduced) return undefined;
    const id = gsap.ticker.add(() => force());
    return () => gsap.ticker.remove(id);
  }, [reduced, part]);
  const mount = useMemo(T0, [part]);
  const now = reduced ? 1e9 : (performance.now() - mount) / 1000;
  // Reloj continuo del flow 1-2: no se reinicia al pasar de 1 a 2 para empalmar sin salto.
  // El div de Deck usa key por flow, así que este mount persiste entre parts del mismo flow.
  const flowMount = useMemo(T0, []);
  const flowNow = reduced ? 1e9 : (performance.now() - flowMount) / 1000;
  const students = useMemo(makeStudents, []);
  const sorted = useMemo(() => students.map((s, i) => ({ ...s, from: i })).sort((a, b) => a.promedio - b.promedio), [students]);
  const tercio = Math.floor(N / 3);
  const quinto = Math.floor(N / 5);
  const sample = useMemo(() => sorted.filter((_, i) => i % 5 === 0), [sorted]);
  const vh = typeof window !== "undefined" ? window.innerHeight : 900;

  const clsOf = (slot) => (slot >= N - quinto ? "gold" : slot >= N - tercio ? "blue" : "white");
  const tintOf = (c) => (c === "gold" ? { tint: "#FFF4DE", border: "2px solid #FFB020" } : c === "blue" ? { tint: "#EDF2FF", border: "2px solid #2F6BFF" } : {});
  let table, envs, legend;
  if (part === 1 || part === 2) {
    const T = N * ROW_H;
    const off = (flowNow < 7 ? (VMAX * flowNow * flowNow * flowNow) / 147 : (VMAX * 7) / 3 + VMAX * (flowNow - 7)) % T;
    shared.off = off;
    table = [...students.map((s, i) => ({ ...s, slot: i })), ...students.map((s, i) => ({ ...s, slot: i + N }))]
      .map((r) => ({ ...r, y: r.slot * ROW_H - off }))
      .filter((r) => r.y > -ROW_H && r.y < vh)
      .map((r) => ({ ...r, bg: "#fff", border: undefined }));
    envs = sample.map((s, i) => {
      const born = 0.4 + i * 0.22;
      const age = flowNow - born;
      if (age < 0) return null;
      const pop = easeBack(clamp01(age / 0.5));
      const drifted = age > 1.2;
      const dx = drifted ? (s.vx * (age - 1.2)) % 120 : 0;
      const dy = drifted ? (s.vy * (age - 1.2)) % 120 : 0;
      return {
        ...s, i,
        x: wrap100(s.sx * 0.8 + dx),
        y: wrap100(s.sy * 0.8 + dy),
        rot: s.rot,
        scale: Math.max(0.01, pop),
        mode: "drift",
      };
    }).filter(Boolean);
    shared.envs = envs.map((e) => ({ x: e.x, y: e.y }));
    legend = null;
  } else if (part === 3) {
    const k = reduced ? 1 : easeInOut(clamp01(now / 2.8));
    const startOff = reduced ? 0 : shared.off;
    const target = (N - 9) * ROW_H;
    const scroll = reduced ? target : k >= 1 ? Math.min(target, 90 * (now - 2.8)) : 0;
    shared.p2off = scroll;
    table = sorted.map((s, to) => ({
      ...s, slot: to,
      y: (s.from * ROW_H - startOff) + (to * ROW_H - (s.from * ROW_H - startOff)) * k - scroll,
      bg: k > 0 && k < 1 && Math.abs(to - s.from) > 4 ? "#FFF4DE" : "#fff",
      border: undefined,
    })).filter((r) => r.y > -ROW_H && r.y < vh + ROW_H);
    envs = sample.map((s, i) => {
      const to = sample.indexOf(s);
      const col = to % 2;
      const gx = 50 + (col ? 3 : -3);
      const gy = 70 - to * 2.1;
      const se = !reduced && shared.envs && shared.envs[i];
      const px = se ? se.x : s.sx * 0.8;
      const py = se ? se.y : s.sy * 0.8;
      const x = px + (gx - px) * k;
      const y = py + (gy - py) * k;
      return { ...s, i, x, y, rot: s.rot * (1 - k) + (col ? 2 : -2) * k, mode: "stack", zi: to };
    });
    legend = null;
  } else {
    const k = reduced ? 1 : easeOut(clamp01(now / 2));
    const target = (N - 9) * ROW_H;
    const off0 = reduced ? target : (shared.p2off ?? 0);
    const off = reduced ? target : off0 + (target - off0) * easeInOut(Math.min(1, now / 4));
    table = sorted.map((s, to) => ({ ...s, slot: to, y: to * ROW_H - off }))
      .filter((r) => r.y > -ROW_H && r.y < vh)
      .map((r) => {
        const c = clsOf(r.slot);
        return { ...r, bg: c === "gold" ? "#FFF4DE" : c === "blue" ? "#EDF2FF" : "#fff", border: c === "gold" ? "2px solid #FFB020" : c === "blue" ? "2px solid #2F6BFF" : undefined };
      });
    envs = sample.map((s, i) => {
      const to = sample.indexOf(s);
      const ang = (to - 14.5) / 14.5;
      const c = clsOf(sorted.indexOf(s));
      const sway = k >= 1 && !reduced ? Math.sin(now * 0.8 + i) * 1.1 : 0;
      return {
        ...s, i,
        cx: 50, cy: 88,
        ang: ang * 30 * k + sway,
        mode: "fan",
        fi: to,
        k,
        cls: c,
      };
    });
    legend = true;
  }
  const [capTitle, capText] = CAPTIONS[part];
  return (
    <div style={{ display: "flex", gap: 24, height: "calc(100svh - 300px)", minHeight: 500 }}>
      <div style={{ flex: "1.1", position: "relative", overflow: "hidden", perspective: 900, minHeight: 0, padding: 20 }}>
        <div style={{ position: "absolute", inset: 20, transform: "rotateX(7deg)", transformOrigin: "50% 0%" }}>
          {table.map((r) => (
            <div key={r.nombre + r.promedio + r.from + (r.slot ?? "")} className="neo" style={{ position: "absolute", top: r.y, left: 0, right: 0, height: ROW_H - 8, display: "flex", alignItems: "center", gap: 12, padding: "0 16px", background: r.bg, border: r.border }}>
              <span style={{ fontFamily: "var(--mono-font)", letterSpacing: ".05em", fontSize: 25, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.nombre}</span>
              <span style={{ fontFamily: "var(--mono-font)", letterSpacing: ".05em", fontWeight: 700, fontSize: 28, background: "#F4F6FA", borderRadius: 8, padding: "2px 12px" }}>{r.promedio}</span>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(#fff 0%, transparent 12%, transparent 88%, #fff 100%), linear-gradient(90deg, #fff 0%, transparent 8%, transparent 92%, #fff 100%)" }} />
      </div>
      <div style={{ flex: "0.9", display: "flex", flexDirection: "column", gap: 16, minHeight: 0, minWidth: 0 }}>
        <div style={{ flex: 1, position: "relative", overflow: "hidden", minHeight: 0, padding: 24 }}>
          {envs.map((c, i) => {
            if (c.mode === "fan") {
              const tt = tintOf(c.cls);
              return (
                <div key={c.nombre + c.promedio + i} style={{ position: "absolute", left: `${c.cx}%`, top: `${c.cy}%`, transform: `rotate(${c.ang}deg)`, opacity: c.k, zIndex: 30 - Math.abs(c.fi - 14.5) }}>
                  <div style={{ transform: `translate(-50%,-260px)` }}>
                    <Envelope nombre={c.nombre} promedio={c.promedio} w={160} tint={tt.tint} border={tt.border} />
                  </div>
                </div>
              );
            }
            if (c.mode === "stack") {
              return (
                <div key={c.nombre + c.promedio + i} style={{ position: "absolute", left: `${c.x}%`, top: `${c.y}%`, transform: `translate(-50%,0) rotate(${c.rot}deg)`, zIndex: c.zi }}>
                  <Envelope nombre={c.nombre} promedio={c.promedio} w={150} />
                </div>
              );
            }
            return (
              <div key={c.nombre + c.promedio + i} style={{ position: "absolute", left: `${c.x}%`, top: `${c.y}%`, transform: `translate(-50%,-50%) rotate(${c.rot}deg) scale(${c.scale})` }}>
                <Envelope nombre={c.nombre} promedio={c.promedio} w={136} />
              </div>
            );
          })}
          {part === 2 && (() => {
            const sweep = reduced ? 0.5 : (flowNow * 0.22) % 2;
            const ping = sweep < 1 ? sweep : 2 - sweep;
            const lupaX = reduced ? 50 : 50 + Math.sin(flowNow * 1.1) * 24;
            const lupaY = 18 + ping * 52;
            const qs = [
              { left: "18%", top: "4%", rot: -12, s: 76 },
              { left: "60%", top: "2%", rot: 10, s: 88 },
              { left: "40%", top: "10%", rot: -4, s: 68 },
            ];
            return (
              <>
                {qs.map((q, qi) => {
                  const float = reduced ? 0 : Math.sin(flowNow * 2 + qi * 2.1) * 6;
                  return (
                    <div key={qi} style={{ position: "absolute", left: q.left, top: `calc(${q.top} + ${float}px)`, transform: `rotate(${q.rot}deg)`, zIndex: 98, pointerEvents: "none" }}>
                      <div style={{ fontWeight: 900, fontSize: q.s, lineHeight: 1, color: "#E03131", fontFamily: "var(--title-font)", textShadow: "-3px -3px 0 #fff, 3px -3px 0 #fff, -3px 3px 0 #fff, 3px 3px 0 #fff, 0 -3px 0 #fff, 0 3px 0 #fff, -3px 0 0 #fff, 3px 0 0 #fff, 0 10px 18px rgba(26,35,51,.35)" }}>?</div>
                    </div>
                  );
                })}
                <div style={{ position: "absolute", left: `${lupaX}%`, top: `${lupaY}%`, transform: "translate(-50%,-50%)", zIndex: 99, pointerEvents: "none", filter: "drop-shadow(0 10px 18px rgba(26,35,51,.30))" }}>
                  <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
                    <circle cx="38" cy="38" r="26" fill="rgba(255,255,255,.18)" stroke="#1A2333" strokeWidth="7" />
                    <circle cx="30" cy="30" r="6" fill="rgba(255,255,255,.7)" />
                    <line x1="57" y1="57" x2="84" y2="84" stroke="#1A2333" strokeWidth="12" strokeLinecap="round" />
                  </svg>
                </div>
              </>
            );
          })()}
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(#fff 0%, transparent 12%, transparent 88%, #fff 100%), linear-gradient(90deg, #fff 0%, transparent 8%, transparent 92%, #fff 100%)" }} />
        </div>
        <div className="neo" style={{ padding: 16 }}>
          <p style={{ margin: "0 0 8px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 29, letterSpacing: 1 }}>{capTitle}</p>
          <p style={{ margin: 0, color: "#1A2333", fontSize: 25 }}>{capText}</p>
          {legend && (
            <div style={{ display: "flex", gap: 14, marginTop: 12, fontSize: 21, flexWrap: "wrap" }}>
              <span><span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 4, background: "#fff", border: "2px solid #D9DEE7", marginRight: 6 }} />Resto (100)</span>
              <span><span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 4, background: "#2F6BFF", marginRight: 6 }} />Tercio superior ({Math.floor(N / 3)})</span>
              <span><span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 4, background: "#FFB020", marginRight: 6 }} />Quinto superior ({Math.floor(N / 5)})</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
