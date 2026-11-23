function Feature({ n, title, text, accent }) {
  return (
    <div className="neo" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: accent,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--title-font)",
            fontWeight: 800,
            fontSize: 30,
            flexShrink: 0,
          }}
        >
          {n}
        </span>
        <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 28, letterSpacing: 0.5 }}>{title}</p>
      </div>
      <p style={{ margin: 0, color: "#1A2333", fontSize: 22 }}>{text}</p>
    </div>
  );
}

function MenuMock() {
  const rows = [
    ["1", "Ordenar con burbuja"],
    ["2", "Mostrar notas"],
    ["3", "Modificar / borrar"],
    ["0", "Salir"],
  ];
  return (
    <div style={{ background: "#0B1220", borderRadius: 18, padding: "20px 22px", color: "#C8F7C5", fontFamily: "var(--mono-font)" }}>
      <p style={{ margin: "0 0 10px", fontSize: 22, fontWeight: 800, color: "#7CFFB2" }}>Burbuja Notas (C++)</p>
      <p style={{ margin: "0 0 12px", fontSize: 21, color: "#fff" }}>Notas [5]: 12, 18, 10, 15, 14</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {rows.map(([k, label]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 21 }}>
            <span style={{ minWidth: 34, textAlign: "center", background: "#16213A", border: "1px solid #7CFFB2", borderRadius: 8, padding: "2px 0", color: "#7CFFB2", fontWeight: 800 }}>{k}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <p style={{ margin: "12px 0 0", fontSize: 21, color: "#fff" }}>
        Opción: 1 → <strong>[10, 12, 14, 15, 18]</strong>
      </p>
    </div>
  );
}

function QuantileStrip() {
  return (
    <div>
      <div style={{ display: "flex", height: 64, borderRadius: 14, overflow: "hidden", border: "2px solid #D9DEE7", fontFamily: "var(--mono-font)", fontWeight: 800, fontSize: 22 }}>
        <div style={{ flex: 1, background: "#EDF0F5", color: "#5B6B82", display: "flex", alignItems: "center", justifyContent: "center" }}>resto</div>
        <div style={{ width: "22%", background: "#2F6BFF", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>⅓</div>
        <div style={{ width: "26%", background: "#FFB020", color: "#1A2333", display: "flex", alignItems: "center", justifyContent: "center" }}>{"⅕"}</div>
      </div>
      <p style={{ margin: "8px 0 0", fontSize: 19, color: "#5B6B82", textAlign: "center" }}>detalle ordenado de menor a mayor → tercio y quinto superior</p>
    </div>
  );
}

export default function Propuesta() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.35fr", gap: 16, alignItems: "stretch", height: "calc(100svh - 280px)", minHeight: 480 }}>
      <div className="neo" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center", background: "#EDF2FF" }}>
        <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 32, letterSpacing: 1, color: "#2F6BFF" }}>
          PROGRAMA C++ · INTERFAZ DE TEXTO
        </p>
        <p style={{ margin: 0, color: "#1A2333", fontSize: 24 }}>
          Un menú para <strong>ordenar, mostrar y modificar</strong> las notas, con burbuja en <strong>arreglo y en lista</strong>.
        </p>
        <MenuMock />
        <QuantileStrip />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 12 }}>
        <Feature n="1" title="Burbuja en arreglo" accent="#2F6BFF" text="Recorre por índices con salida temprana: si una pasada no intercambia, ya está ordenado." />
        <Feature n="2" title="Burbuja en lista" accent="#22C39A" text="Mismo algoritmo por punteros: mueve solo los datos y conserva el invariante del sufijo fijo." />
        <Feature n="3" title="Menú ordenar / mostrar / modificar" accent="#FFB020" text="Ingreso validado, inserción y borrado por casilla, reescritura y vaciado en ambas versiones." />
        <Feature n="4" title="Detalle + cuantiles" accent="#8A7BB8" text="Reporte idéntico en arreglo y lista: detalle ordenado más tercio y quinto superior." />
      </div>
    </div>
  );
}
