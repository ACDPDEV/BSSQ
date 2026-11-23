import { useMemo, useReducer, useEffect, useRef } from "react";
import gsap from "gsap";
const easeOut = gsap.parseEase("power2.out");
const easeInOut = gsap.parseEase("power2.inOut");
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const DISHES = ["Caldo verde", "Papa a la huancaína", "Arroz con pollo", "Lomo saltado", "Ají de gallina", "Tallarín saltado", "Pollo a la brasa", "Causa rellena", "Salchipapa", "Chaufa de pollo", "Seco de res", "Carapulcra", "Ocopa arequipeña", "Rocoto relleno", "Cuy chactado", "Adobo de cerdo"];
const NAMES = ["Ana Torres", "Bruno Díaz", "Carla Ruiz", "Diego Flores", "Elena Vargas", "Fabio Castillo", "Gaby Mendoza", "Hugo Aguilar", "Iris Ríos", "Julio Paredes", "Karla Paredes", "Luis Núñez", "Marta Salas", "Nilo Ramos", "Olga Torres", "Pablo Vega"];
const CAPTIONS = {
  1: ["1 · LLEGAN PEDIDOS", "Los pedidos del comedor llegan y se esparcen por la mesa."],
  2: ["2 · COLAS LARGAS", "Tres colas largas avanzan lento: un pedido cada ~6.5 s y los clientes se molestan."],
  3: ["3 · A LA FILA", "Los papeles cuelgan en orden en la cinta y avanzan: el frente sale primero."],
  4: ["4 · COLAS CORTAS", "Con la cola en orden cada cliente sale rápido y contento por la salida libre."],
};
export function Paper({ nombre, plato, tint, border, badge, reclamo, w = 150 }) {
  return (
    <div style={{ width: w, background: tint || "#fff", borderRadius: 0, border: border || "2px solid #C9D3E0", position: "relative", boxShadow: "0 10px 22px rgba(26,35,51,.18)" }}>
      {reclamo && (
        <div style={{ position: "absolute", top: -34, left: "50%", transform: "translateX(-50%)", background: "#E05D5D", color: "#fff", fontSize: 12, fontFamily: "var(--mono-font)", padding: "3px 10px", borderRadius: 10, whiteSpace: "nowrap", zIndex: 5 }}>{reclamo}</div>
      )}
      <div style={{ display: "flex", justifyContent: "center", gap: 12, padding: "7px 0 3px" }}>
        {[0, 1, 2, 3].map((h) => (
          <div key={h} style={{ width: 13, height: 13, borderRadius: "50%", background: "#D7DEE8", boxShadow: "inset 0 2px 3px rgba(26,35,51,.35)" }} />
        ))}
      </div>
      <div style={{ position: "relative", padding: "6px 12px 10px 34px", minHeight: 64, backgroundImage: "repeating-linear-gradient(transparent 0 21px, #DCE7F5 21px 22px)" }}>
        <div style={{ position: "absolute", left: 24, top: 0, bottom: 0, width: 2, background: "#F0A3A3", opacity: 0.85 }} />
        <div style={{ fontFamily: "var(--mono-font)", letterSpacing: ".04em", fontWeight: 700, fontSize: 16, lineHeight: "22px", color: "#1A2333" }}>{plato}</div>
        <div style={{ fontFamily: "var(--mono-font)", letterSpacing: ".04em", fontSize: 13, lineHeight: "22px", color: "#3A4356" }}>{nombre}</div>
        {badge && (
          <div style={{ display: "inline-block", marginTop: 6, background: "#22C39A", color: "#fff", fontSize: 12, fontFamily: "var(--mono-font)", fontWeight: 700, padding: "2px 10px", borderRadius: 0 }}>{badge}</div>
        )}
      </div>
    </div>
  );
}
function rnd(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const WOOD_SVG = `<svg xmlns='http://www.w3.org/2000/svg' width='340' height='340'><filter id='w'><feTurbulence type='fractalNoise' baseFrequency='0.014 0.11' numOctaves='3' seed='7'/><feColorMatrix values='0 0 0 0 0.42 0 0 0 0 0.27 0 0 0 0 0.13 0 0 0 0.5 0'/></filter><rect width='340' height='340' filter='url(%23w)'/></svg>`;
const WOOD_BG = `url("data:image/svg+xml,${WOOD_SVG.replace(/#/g, "%23").replace(/\n/g, "")}")`;
export function ChefHat({ bob }) {
  return (
    <div style={{ position: "relative", width: 220, transform: `translateY(${bob}px) scale(1.5)` }}>
      <svg width="220" height="180" viewBox="0 0 220 180">
        <ellipse cx="110" cy="168" rx="72" ry="10" fill="#D9E0EA" opacity="0.8" />
        <circle cx="72" cy="72" r="40" fill="#fff" />
        <circle cx="148" cy="72" r="40" fill="#fff" />
        <circle cx="110" cy="54" r="44" fill="#fff" />
        <path d="M34,104 C18,84 26,52 52,44 C60,18 94,8 110,8 C126,8 160,18 168,44 C194,52 202,84 186,104 Z" fill="#fff" stroke="#C9D3E0" strokeWidth="3" strokeLinejoin="round" />
        <path d="M92 60 q6 14 0 26" fill="none" stroke="#D7DEE8" strokeWidth="3" strokeLinecap="round" />
        <path d="M128 60 q-6 14 0 26" fill="none" stroke="#D7DEE8" strokeWidth="3" strokeLinecap="round" />
        <rect x="48" y="98" width="124" height="52" rx="8" fill="#fff" stroke="#C9D3E0" strokeWidth="3" />
        <rect x="52" y="102" width="116" height="9" rx="4.5" fill="#EDF2FF" />
      </svg>
      <img src="/logo-unt.png" alt="UNT" width="56" height="56" style={{ position: "absolute", left: "50%", top: 97, transform: "translateX(-50%)", width: 56, height: "auto" }} />
    </div>
  );
}
export function ColasCine({ reduced, part }) {
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => {
    if (reduced) return undefined;
    const id = gsap.ticker.add(() => force());
    return () => gsap.ticker.remove(id);
  }, [reduced, part]);
  const mount = useMemo(() => performance.now(), [part]);
  const now = reduced ? 1e9 : (performance.now() - mount) / 1000;
  const papers = useMemo(() => {
    const r = rnd(7);
    return DISHES.map((plato, i) => ({ plato, nombre: NAMES[i], sx: r() * 100, sy: r() * 100, rot: (r() - 0.5) * 36, drift: r() * 6.28 }));
  }, []);
  const [capTitle, capText] = CAPTIONS[part];
  return (
    <div style={{ display: "flex", gap: 24, height: "calc(100svh - 300px)", minHeight: 500 }}>
      <div style={{ flex: "1.2", position: "relative", overflow: "hidden", minHeight: 0, padding: 20, borderRadius: 12, backgroundColor: part === 1 ? "#C69A68" : "#fff", backgroundImage: part === 1 ? `${WOOD_BG}, repeating-linear-gradient(90deg, rgba(60,35,10,.28) 0 3px, transparent 3px 170px)` : undefined }}>
        {part === 1 && <C1 now={now} reduced={reduced} papers={papers} />}
        {part === 2 && <C2 now={now} reduced={reduced} papers={papers} />}
        {part === 3 && <C3 now={now} reduced={reduced} papers={papers} />}
        {part === 4 && <C4 now={now} reduced={reduced} papers={papers} />}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(#fff 0%, transparent 12%, transparent 88%, #fff 100%), linear-gradient(90deg, #fff 0%, transparent 8%, transparent 92%, #fff 100%)" }} />
      </div>
      <div style={{ flex: "0.8", display: "flex", flexDirection: "column", gap: 16, justifyContent: "flex-end", minWidth: 0, paddingBottom: 8 }}>
        {part === 1 && !reduced && (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ChefHat bob={Math.sin(now * 1.2) * 5} />
          </div>
        )}
        {part === 1 && reduced && (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ChefHat bob={0} />
          </div>
        )}
        <div className="neo" style={{ padding: 16 }}>
          <p style={{ margin: "0 0 8px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 20, letterSpacing: 1 }}>{capTitle}</p>
          <p style={{ margin: 0, color: "#1A2333", fontSize: 17 }}>{capText}</p>
          {part === 3 && (
            <p style={{ margin: "12px 0 0", fontSize: 15, color: "#5B6B82" }}>El frente sale primero; los nuevos entran atrás. Atendidos: {reduced ? 12 : Math.floor(now / 2.8)}</p>
          )}
          {part === 2 && (
            <p style={{ margin: "12px 0 0", fontSize: 15, color: "#5B6B82" }}>Ritmo: 1 pedido cada ~6.5 s · 3 colas largas, clientes molestos.</p>
          )}
          {part === 4 && (
            <p style={{ margin: "12px 0 0", fontSize: 15, color: "#5B6B82" }}>Ritmo: 1 pedido cada ~2 s · colas cortas, clientes contentos.</p>
          )}
        </div>
      </div>
    </div>
  );
}
function C1({ now, reduced, papers }) {
  const t = reduced ? 1e9 : now;
  return (
    <>
      {papers.map((p, i) => {
        const born = 0.3 + i * 0.3;
        const age = t - born;
        if (!reduced && age < 0) return null;
        const pop = reduced ? 1 : easeOut(clamp01(age / 0.45));
        const gx = 10 + (i % 4) * 27 + (p.sx / 100 - 0.5) * 8;
        const gy = 10 + Math.floor(i / 4) * 22 + (p.sy / 100 - 0.5) * 8;
        const x = gx + (!reduced && age > 1 ? Math.sin(t * 0.8 + p.drift) * 1.6 : 0);
        const y = gy + (!reduced && age > 1 ? Math.cos(t * 0.6 + p.drift) * 1.6 : 0);
        return (
          <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) rotate(${p.rot}deg) scale(${Math.max(0.01, pop)})` }}>
            <Paper nombre={p.nombre} plato={p.plato} w={150} />
          </div>
        );
      })}
    </>
  );
}
export function ExitWipe() {
  const t0 = useMemo(() => performance.now(), []);
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => {
    const id = gsap.ticker.add(() => force());
    return () => gsap.ticker.remove(id);
  }, []);
  const t = (performance.now() - t0) / 1000;
  const coverK = t < 1.35 ? 0 : easeOut(clamp01((t - 1.35) / 0.7));
  const liftK = t < 2.05 ? 0 : easeInOut(clamp01((t - 2.05) / 0.7));
  const sheetY = coverK < 1 ? (1 - coverK) * -104 : -liftK * 104;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 90, pointerEvents: "none", overflow: "hidden" }}>
      {DISHES.slice(0, 12).map((plato, i) => {
        const start = 0.05 + i * 0.05;
        const lt = clamp01((t - start) / 0.85);
        if (lt <= 0) return null;
        const ex0 = 42 + ((i * 53) % 16);
        const land = 38 + ((i * 37) % 18);
        const yy = -18 + (land + 18) * (lt * lt);
        const sk = clamp01((t - 1.0 - i * 0.03) / 0.5);
        const ox = (ex0 - 50) * sk * 0.9;
        const oy = -sk * 12;
        const fade = coverK > 0.8 ? Math.max(0, 1 - (coverK - 0.8) * 5) : 1;
        return (
          <div key={i} style={{ position: "absolute", left: `${ex0 + ox}%`, top: `${yy + oy}%`, transform: `translate(-50%,-50%) rotate(${(i * 37) % 30 - 15 + lt * 50 + sk * 30}deg)`, opacity: fade }}>
            <Paper nombre={NAMES[i]} plato={plato} w={150} />
          </div>
        );
      })}
      {(coverK > 0 || liftK > 0) && liftK < 1 && (
        <div style={{ position: "absolute", left: "-2%", right: "-2%", top: 0, bottom: 0, transform: `translateY(${sheetY}%)`, background: "#fff", border: "3px solid #C9D3E0", backgroundImage: "repeating-linear-gradient(transparent 0 34px, #DCE7F5 34px 35px)" }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 18, padding: "16px 0 6px" }}>
            {Array.from({ length: 24 }, (_, h) => (
              <div key={h} style={{ width: 20, height: 20, borderRadius: "50%", background: "#D7DEE8", boxShadow: "inset 0 3px 5px rgba(26,35,51,.35)" }} />
            ))}
          </div>
          <div style={{ position: "absolute", left: 90, top: 0, bottom: 0, width: 4, background: "#F0A3A3", opacity: 0.85 }} />
          <div style={{ textAlign: "center", fontFamily: "var(--mono-font)", fontWeight: 700, fontSize: 44, letterSpacing: ".1em", color: "#1A2333", marginTop: 60 }}>PEDIDOS · COMEDOR UNT</div>
        </div>
      )}
    </div>
  );
}
const SKIN = ["#F2C9A0", "#E8B98F", "#D9A066", "#A66A3F"];
const SHIRT = ["#2F6BFF", "#FFB020", "#22C39A", "#E05D5D", "#8A5BC7", "#0EA5E9"];
const LANES = [22, 50, 78];
const Q_FRONT = 27, Q_BACK = 76, Q_EXIT = 88;
function Client({ x, y, o, mood, plato, nombre, seed, serve }) {
  const skin = SKIN[seed % SKIN.length];
  const shirt = SHIRT[(seed * 3 + 1) % SHIRT.length];
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-100%) scale(${serve ? 1.12 : 1})`, opacity: o, zIndex: 5 }}>
      <div style={{ display: "flex", gap: 4, alignItems: "flex-end" }}>
        <svg width="44" height="52" viewBox="0 0 56 66" style={{ display: "block", flexShrink: 0 }}>
          <rect x="13" y="26" width="30" height="34" rx="9" fill={shirt} />
          <circle cx="28" cy="14" r="12" fill={skin} stroke="#1A2333" strokeWidth="1.5" />
          <circle cx="23.5" cy="13" r="1.7" fill="#1A2333" />
          <circle cx="32.5" cy="13" r="1.7" fill="#1A2333" />
          {mood === "angry" ? (
            <g>
              <path d="M19 7 l7 2.5 M37 7 l-7 2.5" stroke="#1A2333" strokeWidth="2" strokeLinecap="round" />
              <path d="M22 20 q6 -4.5 12 0" fill="none" stroke="#1A2333" strokeWidth="2" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <path d="M22 15 q6 5 12 0" fill="none" stroke="#1A2333" strokeWidth="2" strokeLinecap="round" />
              <circle cx="20" cy="16.5" r="2" fill="#F0A3A3" opacity="0.8" />
              <circle cx="36" cy="16.5" r="2" fill="#F0A3A3" opacity="0.8" />
            </g>
          )}
        </svg>
        <div style={{ width: 84, height: 64, overflow: "hidden", background: serve ? "#E9FBF3" : "#fff", border: serve ? "2px solid #22C39A" : "2px solid #C9D3E0", padding: "2px 4px", textAlign: "center", flexShrink: 0 }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 4, marginBottom: 1 }}>
            {[0, 1, 2].map((h) => <div key={h} style={{ width: 6, height: 6, borderRadius: "50%", background: "#D7DEE8" }} />)}
          </div>
          <div style={{ fontFamily: "var(--mono-font)", fontWeight: 700, fontSize: 10, lineHeight: 1.25, color: "#1A2333" }}>{plato}</div>
          <div style={{ fontFamily: "var(--mono-font)", fontSize: 8.5, lineHeight: 1.25, color: "#5B6B82" }}>{nombre}</div>
          {serve && <div style={{ fontFamily: "var(--mono-font)", fontWeight: 700, fontSize: 9, color: "#0E9E6E" }}>✓ LISTO</div>}
        </div>
      </div>
    </div>
  );
}
function Comedor({ now, reduced, papers, mood, T, perLane }) {
  const figs = [];
  LANES.forEach((lx, L) => {
    for (let f = 0; f < perLane; f++) {
      const seed = L * 31 + f * 7 + (mood === "happy" ? 3 : 0);
      const pi = (L * perLane + f) % papers.length;
      let x = lx, y = Q_BACK, o = 1, serve = false;
      if (!reduced) {
        const p = ((((now / T) + f / perLane + L * 0.13) % 1) + 1) % 1;
        if (p < 0.72) {
          const st = p / 0.72;
          y = Q_BACK + (Q_FRONT - Q_BACK) * st;
          o = clamp01(st / 0.06);
          x = lx + Math.sin(now * 1.3 + seed) * 0.5;
        } else if (p < 0.84) {
          y = Q_FRONT;
          serve = true;
        } else {
          const e = (p - 0.84) / 0.16;
          x = lx + (106 - lx) * e;
          y = Q_FRONT + (Q_EXIT - Q_FRONT) * Math.min(1, e * 4);
          o = 1 - clamp01((e - 0.8) / 0.2);
          serve = true;
        }
      } else {
        const st = (((f / perLane) + L * 0.13) % 1) * 0.8;
        if (st < 0.72) {
          y = Q_BACK + (Q_FRONT - Q_BACK) * (st / 0.72);
        } else {
          y = Q_FRONT;
          serve = f === 0;
        }
      }
      figs.push({ x, y, o, serve, seed, pi, key: `${L}-${f}` });
    }
  });
  return (
    <>
      <div style={{ position: "absolute", left: "6%", right: "6%", top: "7%", height: "13%", borderRadius: 6, background: "#8B5E34", border: "2px solid #5E3A1A", boxShadow: "0 8px 18px rgba(26,35,51,.2)" }}>
        <div style={{ position: "absolute", left: "50%", top: -16, transform: "translateX(-50%)", background: "#1A2333", color: "#fff", fontFamily: "var(--title-font)", fontWeight: 800, letterSpacing: 2, fontSize: 17, padding: "4px 22px", borderRadius: 6, whiteSpace: "nowrap" }}>COMEDOR UNT</div>
      </div>
      <div style={{ position: "absolute", left: "50%", top: "0.5%", transform: "translateX(-50%)" }}>
        <svg width="64" height="60" viewBox="0 0 64 60">
          <circle cx="22" cy="20" r="11" fill="#fff" stroke="#C9D3E0" strokeWidth="2.5" />
          <circle cx="42" cy="20" r="11" fill="#fff" stroke="#C9D3E0" strokeWidth="2.5" />
          <circle cx="32" cy="15" r="12" fill="#fff" stroke="#C9D3E0" strokeWidth="2.5" />
          <rect x="20" y="28" width="24" height="12" rx="3" fill="#fff" stroke="#C9D3E0" strokeWidth="2.5" />
          <circle cx="32" cy="48" r="9" fill="#E8B98F" stroke="#1A2333" strokeWidth="1.5" />
          <circle cx="29" cy="47" r="1.4" fill="#1A2333" />
          <circle cx="35" cy="47" r="1.4" fill="#1A2333" />
          <path d="M28 51 q4 3 8 0" fill="none" stroke="#1A2333" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
      {LANES.map((lx) => (
        <div key={lx} style={{ position: "absolute", left: `${lx}%`, top: "24%", bottom: "16%", width: 3, transform: "translateX(-50%)", background: "repeating-linear-gradient(transparent 0 10px, #D7DEE8 10px 18px)", opacity: 0.9 }} />
      ))}
      <div style={{ position: "absolute", left: "6%", right: "2%", top: `${Q_EXIT}%`, borderTop: "3px dashed #22C39A", opacity: 0.7 }} />
      <div style={{ position: "absolute", right: "3%", top: `${Q_EXIT - 5}%`, fontFamily: "var(--mono-font)", fontSize: 12, fontWeight: 700, color: "#0E9E6E" }}>salida →</div>
      {figs.map((fg) => {
        const pi = papers[fg.pi % papers.length];
        return <Client key={fg.key} x={fg.x} y={fg.y} o={fg.o} mood={mood} plato={pi.plato} nombre={pi.nombre} seed={fg.seed} serve={fg.serve} />;
      })}
    </>
  );
}
function C2({ now, reduced, papers }) {
  return <Comedor now={now} reduced={reduced} papers={papers} mood="angry" T={6.5} perLane={6} />;
}
function Tape({ peel }) {
  return (
    <div style={{ width: 24, height: 70, margin: "0 auto -14px", position: "relative", zIndex: 3, opacity: 1 - peel, transform: `translateY(${-peel * 14}px)`, filter: "drop-shadow(0 2px 3px rgba(26,35,51,.25))" }}>
      <svg width="70" height="24" viewBox="0 0 70 24" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%) rotate(90deg)" }}>
        <path d="M10,2 H60 l6,3 -6,3 6,3 -6,3 6,3 -6,2 V22 H10 l-6,-3 6,-3 -6,-3 6,-3 -6,-3 6,-2 Z" fill="rgba(255,255,255,.32)" stroke="#9AA5B5" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
function C3({ now, reduced, papers }) {
  const Q = 2.8;
  const q = reduced ? 0 : Math.floor(now / Q);
  const slide = reduced ? 0 : (now % Q) / Q;
  const opIn = reduced ? 1 : clamp01(slide / 0.25);
  const barRef = useRef(null);
  const barW = (barRef.current && barRef.current.clientWidth) || 1000;
  const RK = 331;
  const paperPx = barW * 0.0485;
  const ropeOff = reduced ? 0 : -RK + ((now * paperPx) % RK);
  const knotXs = [];
  for (let x = 60; x < barW + RK; x += RK) knotXs.push(Math.round(x));
  const frayXs = [];
  for (let x = 300; x < barW + RK; x += RK) frayXs.push(Math.round(x));
  const win = (qq) => Array.from({ length: 6 }, (_, k) => (((-qq + k) % 16) + 16) % 16);
  const cur = win(q);
  const items = [];
  cur.forEach((pi, i) => {
    items.push({ pi, i, entering: q > 0 && i === 0, leaving: q > 0 && i === 5 });
  });
  return (
    <>
      <div ref={barRef} style={{ position: "absolute", left: "4%", right: "4%", top: "30%", height: 9, overflow: "hidden", borderRadius: 5, boxShadow: "0 3px 6px rgba(26,35,51,.3)" }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: `calc(100% + ${RK}px)`, background: "repeating-linear-gradient(115deg, #7A4E26 0 5px, #A9743F 5px 10px, #8B5E34 10px 15px)", transform: `translateX(${ropeOff}px)` }}>
          {knotXs.map((x, k) => (
            <div key={k} style={{ position: "absolute", left: x, top: -2, width: k % 2 ? 12 : 11, height: k % 2 ? 14 : 13, borderRadius: "50%", background: k % 2 ? "#5E3A1A" : "#6B4423", transform: `rotate(${k % 2 ? -12 : 18}deg)` }} />
          ))}
          {frayXs.map((x, k) => (
            <div key={`f${k}`} style={{ position: "absolute", left: x, top: -9, width: 2, height: 9, background: "#C49A6C", transform: "rotate(30deg)" }} />
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: "4%", top: "24%", fontFamily: "var(--mono-font)", fontSize: 13, color: "#5B6B82" }}>nuevos atrás</div>
      <div style={{ position: "absolute", right: "4%", top: "24%", fontFamily: "var(--mono-font)", fontSize: 13, color: "#2F6BFF", fontWeight: 700 }}>frente → sale primero</div>
      {items.map(({ pi, i, entering, leaving }, k) => {
        const p = papers[pi];
        const baseX = 6 + i * 12.5;
        const xx = q === 0 ? baseX : leaving ? baseX + slide * 9 : entering ? -14 + slide * 32.5 : baseX + slide * 12.5;
        const fl = leaving ? clamp01(slide / 0.55) : 0;
        const peel = leaving ? clamp01(slide * 4) : 0;
        return (
          <div
            key={`${q}-${pi}-${k}`}
            style={{
              position: "absolute", left: `${xx}%`, top: "29%",
              transform: `translate(-50%,0)`,
              opacity: q === 0 ? opIn : entering ? opIn : 1,
            }}
          >
            <Tape peel={entering ? 1 - opIn : peel} />
            <div style={{ transform: leaving ? `translateY(${fl * fl * 175}px) rotate(${fl * 20}deg)` : undefined, opacity: leaving ? 1 - clamp01((fl - 0.55) / 0.45) : 1 }}>
              <Paper nombre={p.nombre} plato={p.plato} w={118} />
            </div>
          </div>
        );
      })}
    </>
  );
}
function C4({ now, reduced, papers }) {
  return <Comedor now={now} reduced={reduced} papers={papers} mood="happy" T={2.2} perLane={4} />;
}
