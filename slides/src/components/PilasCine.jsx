import { useMemo, useReducer, useEffect } from "react";
import gsap from "gsap";
const easeOut = gsap.parseEase("power2.out");
const easeInOut = gsap.parseEase("power2.inOut");
const backOut = gsap.parseEase("back.out(1.4)");
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const CATALOGO = [
  { id: "1861", nombre: "Análisis Matemático", prof: "E. Castillo", cr: 4 },
  { id: "1859", nombre: "Cultura investigativa y pensamiento crítico", prof: "R. Salas", cr: 3 },
  { id: "1862", nombre: "Estructura de Datos", prof: "L. Fernández", cr: 4 },
  { id: "3038", nombre: "Estadística General", prof: "M. Rojas", cr: 4 },
  { id: "1857", nombre: "Ética y Convivencia", prof: "C. Quispe", cr: 3 },
  { id: "1858", nombre: "Sociedad Cultura y Ecología", prof: "E. Peláez", cr: 3 },
  { id: "3040", nombre: "Taller de Manejo de TIC", prof: "S. Aguilar", cr: 2 },
  { id: "2001", nombre: "Taller de deporte", prof: "D. Ramos", cr: 1 },
  { id: "3021", nombre: "Algoritmos y Programación", prof: "J. Díaz / J. Polo", cr: 4 },
  { id: "1854", nombre: "Desarrollo Personal", prof: "V. Ríos", cr: null },
  { id: "3023", nombre: "Desarrollo del Pensamiento Lógico Matemático", prof: "J. Castillo", cr: null },
  { id: "3027", nombre: "Física General", prof: "R. Guzmán", cr: 4 },
  { id: "1863", nombre: "Introducción al Análisis Matemático", prof: "C. Mendoza", cr: 4 },
  { id: "2002", nombre: "Lectura Crítica y Redacción de Textos Académicos", prof: "A. Vargas", cr: null },
];
const VISITS = [0, 2, 3, 6];
const FULL = [0, 2, 3, 6];
const IDS = { 0: "AM", 2: "ED", 3: "EG", 6: "TIC" };
const FRAMES = [[], ["AM"], ["AM", "ED"], ["AM", "ED", "EG"], ["AM", "ED", "EG", "TIC"], []];
const CAPTIONS = {
  1: ["1 · SE MATRICULA", "Un estudiante elige del catálogo y cada curso entra a su tabla."],
  2: ["2 · VACIAR", "Presiona vaciar: la tabla queda vacía y tendría que matricularse de nuevo…"],
  3: ["3 · CINTA DE HISTORIAL", "Cada matrícula queda guardada como una tabla en la cinta, incluso la vacía del final."],
  4: ["4 · DESHACER", "Deshacer elimina el estado final y vuelven los cursos del estado anterior."],
};
const cardCenter = (i) => ({ x: ((i % 4) + 0.5) / 4 * 100, y: ((Math.floor(i / 4) + 0.5) / 4) * 100 });
export function Cursor({ x, y, click, flip }) {
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, zIndex: 30, pointerEvents: "none", transform: "translate(-2px,-2px)" }}>
      <svg width="44" height="44" viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 3px 5px rgba(26,35,51,.4))" }}>
        <path d="M6 3l14 7-6.5 1.5L10 18z" fill="#2F6BFF" stroke="#fff" strokeWidth="2" />
        {click && <circle cx="15" cy="15" r="6" fill="none" stroke="#2F6BFF" strokeWidth="2.5" />}
      </svg>
      <span style={flip
        ? { position: "absolute", right: -14, top: -40, background: "#2F6BFF", color: "#fff", fontSize: 14, fontFamily: "var(--mono-font)", letterSpacing: ".06em", padding: "3px 10px", borderRadius: 6, whiteSpace: "nowrap" }
        : { position: "absolute", left: 20, top: -8, background: "#2F6BFF", color: "#fff", fontSize: 14, fontFamily: "var(--mono-font)", letterSpacing: ".06em", padding: "3px 10px", borderRadius: 6, whiteSpace: "nowrap" }}>Estudiante</span>
    </div>
  );
}
function CourseCard({ c, state, lift }) {
  const taken = state === "taken";
  const dim = state === "dim";
  return (
    <div className="neo" style={{ padding: "9px 12px", background: taken ? "#EDF2FF" : "#fff", border: taken ? "2px solid #2F6BFF" : "2px solid #E3E8F0", borderRadius: 6, opacity: dim ? 0.45 : 1, transform: lift || undefined }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontFamily: "var(--mono-font)", fontWeight: 700, fontSize: 15, background: taken ? "#2F6BFF" : "#1A2333", color: "#fff", borderRadius: 4, padding: "2px 8px" }}>{c.id}</span>
        <span style={{ fontFamily: "var(--title-font)", fontWeight: 800, fontSize: 21, letterSpacing: 0.5 }}>{c.nombre}</span>
        <span style={{ marginLeft: "auto", fontFamily: "var(--mono-font)", fontSize: 14, color: "#5B6B82", whiteSpace: "nowrap" }}>{c.cr != null ? `${c.cr}cr` : "—"}</span>
      </div>
      {c.prof ? <div style={{ fontFamily: "var(--mono-font)", fontSize: 15, color: "#5B6B82", marginTop: 2 }}>{c.prof}</div> : null}
    </div>
  );
}
const COLS = "44px 100px 1fr 200px 60px";
function CourseTable({ rows, emptyText, pop, reduced }) {
  return (
    <div className="neo" key={pop ? rows.length : "s"} style={{ background: "#fff", overflow: "hidden", borderRadius: 6, flexShrink: 0, animation: pop && !reduced ? "rowPop .32s ease-out" : undefined }}>
      <div style={{ display: "grid", gridTemplateColumns: COLS, fontFamily: "var(--title-font)", fontWeight: 800, fontSize: 15, letterSpacing: 1, color: "#fff", background: "#1A2333", padding: "8px 14px" }}>
        <span>#</span><span>CÓDIGO</span><span>CURSO</span><span>DOCENTE</span><span>CR</span>
      </div>
      {rows.map((ci, j) => {
        const c = CATALOGO[ci];
        return (
          <div key={`${ci}-${j}`} style={{ display: "grid", gridTemplateColumns: COLS, fontFamily: "var(--mono-font)", fontSize: 17, letterSpacing: ".03em", padding: "8px 14px", borderTop: "1px solid #E3E8F0", background: j % 2 ? "#F6F9FF" : "#fff" }}>
            <strong>[{j}]</strong><span>{c.id}</span><span>{IDS[ci] || c.nombre}</span><span>{c.prof}</span><span>{c.cr}</span>
          </div>
        );
      })}
      {rows.length === 0 && <div style={{ padding: 14, color: "#5B6B82" }}>{emptyText || "Matrícula vacía."}</div>}
    </div>
  );
}
function TrashIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" /><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" />
    </svg>
  );
}
function UndoIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </svg>
  );
}
function IconBtn({ label, color, active, pressK, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      <div style={{ width: 52, height: 52, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, background: active ? "#FFF4DE" : "#fff", border: `2px solid ${color}`, color: active ? "#B97E00" : "#1A2333", transform: pressK != null ? `scale(${1 - 0.15 * pressK})` : undefined, boxShadow: active ? `0 12px 26px ${color}66` : "0 8px 20px rgba(26,35,51,.16)" }}>
        {children}
      </div>
      <span style={{ fontFamily: "var(--mono-font)", fontSize: 12.5, letterSpacing: ".08em", fontWeight: 700, color: active ? "#B97E00" : "#5B6B82" }}>{label}</span>
    </div>
  );
}
function MiniTable({ ids, hl }) {
  return (
    <div style={{ width: 168, background: "#fff", borderRadius: 5, overflow: "hidden", border: hl ? "2px solid #FFB020" : "2px solid #C9D3E0" }}>
      <div style={{ background: "#1A2333", color: "#fff", fontFamily: "var(--mono-font)", fontSize: 11, fontWeight: 700, letterSpacing: ".08em", padding: "3px 8px", display: "flex", justifyContent: "space-between" }}>
        <span>TABLA</span><span>{ids.length}</span>
      </div>
      {ids.length === 0 && <div style={{ fontFamily: "var(--mono-font)", fontSize: 12, color: "#8A93A8", padding: "6px 8px" }}>vacía</div>}
      {ids.map((t, j) => (
        <div key={j} style={{ fontFamily: "var(--mono-font)", fontSize: 13, padding: "4px 10px", borderTop: "1px solid #E3E8F0", background: j % 2 ? "#F6F9FF" : "#fff" }}>[{j}] {t}</div>
      ))}
    </div>
  );
}
function FilmStrip({ highlight, goneLast, frames, enter, now }) {
  return (
    <div style={{ borderRadius: 8, background: "#E3E8F0", border: "2px solid #C9D3E0", padding: "4px 14px 6px", backgroundImage: "radial-gradient(circle, #fff 3.2px, transparent 3.8px), radial-gradient(circle, #fff 3.2px, transparent 3.8px)", backgroundSize: "22px 22px, 22px 22px", backgroundPosition: "8px 1px, 8px calc(100% - 1px)", backgroundRepeat: "repeat-x" }}>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "6px 0" }}>
        {frames.map((ids, i) => {
          const isLast = i === frames.length - 1;
          const gone = isLast && goneLast ? goneLast : 0;
          if (gone >= 1) return null;
          const pop = enter ? backOut(clamp01((now - 0.5 - i * 0.2) / 0.4)) : 1;
          const star = i === highlight;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, opacity: 1 - gone, transform: `scale(${(1 - gone) * pop})` }}>
              <div style={{ fontFamily: "var(--mono-font)", fontSize: 12, fontWeight: 700, color: star ? "#B97E00" : "#5B6B82" }}>{star ? "★ ANTERIOR" : isLast ? "FINAL" : `T${i + 1}`}</div>
              <MiniTable ids={ids} hl={star} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
export function PilasCine({ reduced, part }) {
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => {
    if (reduced) return undefined;
    const id = gsap.ticker.add(() => force());
    return () => gsap.ticker.remove(id);
  }, [reduced, part]);
  const mount = useMemo(() => performance.now(), [part]);
  const now = reduced ? 1e9 : (performance.now() - mount) / 1000;
  const [capTitle, capText] = CAPTIONS[part];
  return (
    <div style={{ display: "flex", gap: 20, height: "calc(100svh - 215px)", minHeight: 520 }}>
      <div style={{ flex: 1, position: "relative", overflow: "hidden", minHeight: 0, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {part === 1 && <P1 now={now} reduced={reduced} />}
        {part === 2 && <P2 now={now} reduced={reduced} />}
        {part === 3 && <P3 now={now} reduced={reduced} />}
        {part === 4 && <P4 now={now} reduced={reduced} />}
      </div>
      <div style={{ width: 340, flexShrink: 0, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
        <div className="neo" style={{ padding: 18, borderRadius: 8 }}>
          <p style={{ margin: "0 0 8px", fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 24, letterSpacing: 1 }}>{capTitle}</p>
          <p style={{ margin: 0, color: "#1A2333", fontSize: 21 }}>{capText}</p>
        </div>
      </div>
    </div>
  );
}
function Catalog({ takenIdx, dim, target, hoverK, clickK }) {
  return (
    <div style={{ position: "relative" }}>
      <div style={{ fontFamily: "var(--mono-font)", color: "#8A93A8", fontSize: 16, marginBottom: 6 }}># Catálogo UNT — clic para matricular</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
        {CATALOGO.map((c, i) => {
          const isT = target === i;
          const lift = isT && (hoverK > 0 || clickK > 0)
            ? `translateY(${-4 * hoverK}px) scale(${1 - 0.08 * clickK})`
            : undefined;
          return <CourseCard key={c.id + i} c={c} state={takenIdx.includes(i) ? "taken" : dim ? "dim" : "idle"} lift={lift} />;
        })}
      </div>
    </div>
  );
}
function Toolbar({ title, cursorX, cursorClick, children }) {
  return (
    <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-start", margin: "8px 0 6px" }}>
      <div style={{ fontFamily: "var(--mono-font)", color: "#8A93A8", fontSize: 16, paddingTop: 12 }}>{title}</div>
      <div style={{ display: "flex", gap: 14 }}>
        {children}
      </div>
      {cursorX != null && <Cursor x={cursorX} y={44} click={cursorClick} flip />}
    </div>
  );
}
function P1({ now, reduced }) {
  const T = 2.6;
  const ci = reduced ? 4 : Math.min(Math.floor(now / T), 4);
  const cur = VISITS[Math.min(ci, 3)];
  const ph = reduced ? 1 : (now % T) / T;
  const from = ci === 0 ? { x: 96, y: 104 } : cardCenter(VISITS[ci - 1]);
  const to = cardCenter(cur);
  const g = reduced ? 1 : easeInOut(clamp01(ph / 0.35));
  let cx = lerp(from.x, to.x, g);
  let cy = lerp(from.y, to.y, g) - Math.sin(g * Math.PI) * 6;
  if (!reduced && ci >= 4) {
    cx = 50 + 33 * Math.sin(now * 0.45) + 8 * Math.sin(now * 1.1);
    cy = 52 + 26 * Math.sin(now * 0.32 + 1.3) + 6 * Math.cos(now * 0.9);
  }
  const hovering = !reduced && ci < 4 && ph > 0.3 && ph < 0.62;
  const clicking = !reduced && ci < 4 && ph > 0.35 && ph < 0.55;
  const hoverK = hovering ? Math.sin(Math.PI * clamp01((ph - 0.3) / 0.32)) : 0;
  const clickK = clicking ? Math.sin(Math.PI * clamp01((ph - 0.35) / 0.2)) : 0;
  const colored = reduced || ci >= 4 || ph > 0.35;
  const table = colored && ci < 4 ? VISITS.slice(0, ci + 1) : VISITS.slice(0, ci);
  return (
    <>
      <div style={{ position: "relative" }}>
        <Catalog takenIdx={colored ? VISITS.slice(0, Math.min(ci + 1, 4)) : VISITS.slice(0, ci)} target={ci < 4 ? cur : -1} hoverK={hoverK} clickK={clickK} />
        {!reduced && (
          <Cursor x={cx} y={cy} click={clicking} flip={cx > 60} />
        )}
      </div>
      <Toolbar title={`# Su tabla (${table.length})`}>
        <IconBtn label="VACIAR" color="#FFB020"><TrashIcon /></IconBtn>
        <IconBtn label="DESHACER" color="#2F6BFF"><UndoIcon /></IconBtn>
      </Toolbar>
      <CourseTable rows={table} pop reduced={reduced} />
    </>
  );
}
function P2({ now, reduced }) {
  const glide = reduced ? 1 : easeInOut(clamp01(now / 1.1));
  const pressK = reduced ? 1 : Math.sin(Math.PI * clamp01((now - 1.1) / 0.5));
  const gone = reduced ? 1 : easeOut(clamp01((now - 1.6) / 1.4));
  const cursorX = lerp(20, 91, glide);
  return (
    <>
      <div style={{ position: "relative" }}>
        <Catalog takenIdx={[]} dim target={-1} hoverK={0} clickK={0} />
      </div>
      <Toolbar title={`# Su tabla (${gone >= 1 ? 0 : FULL.length})`} cursorX={reduced ? null : cursorX} cursorClick={pressK > 0.4}>
        <IconBtn label="VACIAR" color="#FFB020" active={pressK > 0} pressK={pressK}><TrashIcon /></IconBtn>
        <IconBtn label="DESHACER" color="#2F6BFF"><UndoIcon /></IconBtn>
      </Toolbar>
      {gone < 1 ? (
        <div className="neo" style={{ background: "#fff", overflow: "hidden", borderRadius: 6, flexShrink: 0 }}>
          <div style={{ display: "grid", gridTemplateColumns: COLS, fontFamily: "var(--title-font)", fontWeight: 800, fontSize: 15, letterSpacing: 1, color: "#fff", background: "#1A2333", padding: "8px 14px" }}>
            <span>#</span><span>CÓDIGO</span><span>CURSO</span><span>DOCENTE</span><span>CR</span>
          </div>
          {FULL.map((ci, j) => {
            const c = CATALOGO[ci];
            const out = reduced ? 1 : clamp01((now - 1.6 - j * 0.18) / 0.5);
            if (out >= 1) return null;
            return (
              <div key={c.id + j} style={{ display: "grid", gridTemplateColumns: COLS, fontFamily: "var(--mono-font)", fontSize: 17, letterSpacing: ".03em", padding: "8px 14px", borderTop: "1px solid #E3E8F0", opacity: 1 - out, transform: `translateY(${-out * 26}px)` }}>
                <strong>[{j}]</strong><span>{c.id}</span><span>{IDS[ci]}</span><span>{c.prof}</span><span>{c.cr}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <CourseTable rows={[]} />
      )}
    </>
  );
}
function P3({ now, reduced }) {
  const enterK = reduced ? 1 : easeOut(clamp01(now / 1.2));
  return (
    <>
      <div style={{ position: "relative" }}>
        <Catalog takenIdx={[]} dim target={-1} hoverK={0} clickK={0} />
      </div>
      <Toolbar title="# Su tabla (0)">
        <IconBtn label="VACIAR" color="#FFB020"><TrashIcon /></IconBtn>
        <IconBtn label="DESHACER" color="#2F6BFF"><UndoIcon /></IconBtn>
      </Toolbar>
      <CourseTable rows={[]} />
      <div style={{ opacity: enterK, transform: `translateY(${(1 - enterK) * 70}px)` }}>
        <div style={{ fontFamily: "var(--mono-font)", color: "#8A93A8", fontSize: 16, margin: "8px 0 4px" }}># Cinta de historial (pila)</div>
        <FilmStrip frames={FRAMES} highlight={-1} goneLast={0} enter now={now} />
      </div>
    </>
  );
}
function P4({ now, reduced }) {
  const glide = reduced ? 1 : easeInOut(clamp01(now / 1.1));
  const pressK = reduced ? 1 : Math.sin(Math.PI * clamp01((now - 1.1) / 0.5));
  const cursorX = lerp(20, 96.5, glide);
  const goneLast = reduced ? 1 : clamp01((now - 1.8) / 0.5);
  const rows = (reduced || now > 2.0) ? FULL : [];
  return (
    <>
      <div style={{ position: "relative" }}>
        <Catalog takenIdx={[]} dim target={-1} hoverK={0} clickK={0} />
      </div>
      <Toolbar title={`# Su tabla (${rows.length})`} cursorX={reduced ? null : cursorX} cursorClick={pressK > 0.4}>
        <IconBtn label="VACIAR" color="#FFB020"><TrashIcon /></IconBtn>
        <IconBtn label="DESHACER" color="#2F6BFF" active={pressK > 0} pressK={pressK}><UndoIcon /></IconBtn>
      </Toolbar>
      <CourseTable rows={rows} pop reduced={reduced} />
      <div style={{ fontFamily: "var(--mono-font)", color: "#8A93A8", fontSize: 16, margin: "8px 0 4px" }}># Cinta de historial (pila)</div>
      <FilmStrip frames={FRAMES} highlight={4} goneLast={goneLast} />
    </>
  );
}
