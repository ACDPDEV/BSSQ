function ObjCard({ n, title, text, accent, bar }) {
  return (
    <div className="neo" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 60, height: 60, borderRadius: "50%", background: accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--title-font)", fontWeight: 800, fontSize: 30, flexShrink: 0 }}>{n}</span>
        <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 27, letterSpacing: 0.5 }}>{title}</p>
      </div>
      <p style={{ margin: 0, color: "#1A2333", fontSize: 22 }}>{text}</p>
      <div aria-hidden="true" style={{ height: 14, borderRadius: 8, background: "#EDF0F5", overflow: "hidden" }}>
        <div style={{ width: bar, height: "100%", borderRadius: 8, background: `linear-gradient(90deg, ${accent}, ${accent}CC)` }} />
      </div>
    </div>
  );
}

function Objetivos() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 16, alignItems: "stretch", height: "calc(100svh - 280px)", minHeight: 480 }}>
      <div className="neo" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center", background: "#EDF2FF" }}>
        <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 32, letterSpacing: 1, color: "#2F6BFF" }}>OBJETIVO GENERAL</p>
        <p style={{ margin: 0, color: "#1A2333", fontSize: 25 }}>Contar con un programa en C++ con interfaz de texto que <strong>ordene las notas con burbuja</strong> en arreglo y lista enlazada, y reporte el <strong>detalle ordenado + cuantiles</strong> del tercio y quinto superior.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {["C++", "interfaz de texto", "arreglo + lista", "tercio ⅓ · quinto ⅕"].map((chip) => (
            <span key={chip} style={{ fontFamily: "var(--mono-font)", fontSize: 20, fontWeight: 700, background: "#fff", border: "2px solid #2F6BFF", color: "#2F6BFF", borderRadius: 999, padding: "4px 14px" }}>{chip}</span>
          ))}
        </div>
        <div aria-hidden="true" style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 84 }}>
          {[34, 52, 40, 64, 78, 92].map((h, i) => (
            <div key={i} title="nota ordenada" style={{ flex: 1, height: `${h}%`, borderRadius: 6, background: i >= 4 ? "#FFB020" : i >= 3 ? "#2F6BFF" : "#9DB4D8" }} />
          ))}
        </div>
        <p style={{ margin: 0, fontSize: 19, color: "#5B6B82", textAlign: "center" }}>ordenar primero · premiar después</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 12 }}>
        <ObjCard n="1" title="Salida temprana" accent="#FFB020" bar="88%" text="Burbuja moviendo solo los datos: cada pasada deja al mayor en su posición y una pasada sin intercambios detiene el proceso." />
        <ObjCard n="2" title="Gestión validada" accent="#2F6BFF" bar="72%" text="Ingreso validado, inserción y borrado por casilla, reescritura y vaciado, en arreglo y en lista." />
        <ObjCard n="3" title="Mismo resultado" accent="#22C39A" bar="100%" text="Detalle y cuantiles idénticos en ambas versiones: la coincidencia respalda la corrección." />
        <ObjCard n="4" title="Ética y sociedad" accent="#8A7BB8" bar="64%" text="Validar cada dato, liberar memoria y presentar méritos con transparencia." />
      </div>
    </div>
  );
}

function Conclusiones() {
  const items = [
    ["1", "Programa cumplido", "#22C39A", "Ordena en arreglo y lista y reporta detalle + cuantiles. Con la misma entrada simulada ambas llegan al mismo orden: 9, 15 y 18."],
    ["2", "Mismo algoritmo", "#FFB020", "La salida temprana mueve solo datos con el invariante del sufijo fijo. Solo cambia el recorrido: índices en arreglo, punteros en lista."],
    ["3", "Reportes que coinciden", "#2F6BFF", "Gestión completa en las dos versiones y compilación con todos los avisos sin errores ni advertencias."],
    ["4", "Aporte responsable", "#8A7BB8", "Validación que no excluye a nadie, memoria liberada y mérito transparente: herramienta lista para el aula UNT."],
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 16, alignItems: "stretch", height: "calc(100svh - 280px)", minHeight: 480 }}>
      {items.map(([icon, title, accent, text]) => (
        <div key={title} className="neo" style={{ padding: "24px 40px", display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 52, height: 52, borderRadius: "50%", background: accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--title-font)", fontSize: 26, fontWeight: 800, flexShrink: 0 }}>{icon}</span>
            <p style={{ margin: 0, fontWeight: 800, fontFamily: "var(--title-font)", fontSize: 24, letterSpacing: 0.5 }}>{title}</p>
          </div>
          <p style={{ margin: 0, color: "#1A2333", fontSize: 19 }}>{text}</p>
        </div>
      ))}
    </div>
  );
}

export default function Cierre({ variant }) {
  if (variant === "conclusiones") return <Conclusiones />;
  return <Objetivos />;
}
