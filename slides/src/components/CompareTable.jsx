import { COMPARE_ROWS } from "../data/burbuja.js";
import { PILA_ROWS, PILA_FOOT, COLA_ROWS, COLA_FOOT } from "../data/comparar.js";
const TABLES = {
  "burbuja-comparativa": [COMPARE_ROWS, "Mismo burbuja O(n²) con corte temprano; cambia dónde viven los datos, no el algoritmo."],
  "pilas-comparativa": [PILA_ROWS, PILA_FOOT],
  "colas-comparativa": [COLA_ROWS, COLA_FOOT],
};
export default function CompareTable({ section }) {
  const found = section && TABLES[section.id];
  if (!found) {
    return <div className="neo" style={{ padding: 16 }}>Comparativa pendiente para esta sección.</div>;
  }
  const [rows, foot] = found;
  return (
    <div className="neo" style={{ padding: 8, overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 17 }}>
        <thead>
          <tr style={{ textAlign: "left" }}>
            <th style={{ padding: "12px 14px" }}>Aspecto</th>
            <th style={{ padding: "12px 14px" }}>Arreglo</th>
            <th style={{ padding: "12px 14px" }}>Lista</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, a, b], i) => (
            <tr key={k} style={{ background: i % 2 ? "#F4F6FA" : "#fff" }}>
              <td style={{ padding: "10px 14px", fontWeight: 700 }}>{k}</td>
              <td style={{ padding: "10px 14px" }}>{a}</td>
              <td style={{ padding: "10px 14px" }}>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ color: "#5B6B82", fontSize: 15, padding: "4px 14px 10px", margin: 0 }}>
        {foot}
      </p>
    </div>
  );
}
