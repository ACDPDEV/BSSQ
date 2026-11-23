export const STUDENTS = [
  { nombre: "Ana", codigo: "2025000001", promedio: 12 },
  { nombre: "Bruno", codigo: "2025000002", promedio: 18 },
  { nombre: "Carla", codigo: "2025000003", promedio: 10 },
  { nombre: "Diego", codigo: "2025000004", promedio: 15 },
  { nombre: "Elena", codigo: "2025000005", promedio: 14 },
];
export const SORTED = [10, 12, 14, 15, 18];
export const STEPS = [
  { arr: [12, 18, 10, 15, 14], j: 0, pasada: 0, swap: false, text: "12 vs 18 · no se mueven" },
  { arr: [12, 10, 18, 15, 14], j: 1, pasada: 0, swap: true, text: "18 vs 10 · intercambian" },
  { arr: [12, 10, 15, 18, 14], j: 2, pasada: 0, swap: true, text: "18 vs 15 · intercambian" },
  { arr: [12, 10, 15, 14, 18], j: 3, pasada: 0, swap: true, text: "18 vs 14 · intercambian" },
  { arr: [10, 12, 15, 14, 18], j: 0, pasada: 1, swap: true, text: "12 vs 10 · intercambian" },
  { arr: [10, 12, 15, 14, 18], j: 1, pasada: 1, swap: false, text: "12 vs 15 · no se mueven" },
  { arr: [10, 12, 14, 15, 18], j: 2, pasada: 1, swap: true, text: "15 vs 14 · intercambian" },
  { arr: [10, 12, 14, 15, 18], j: 0, pasada: 2, swap: false, text: "10 vs 12 · no se mueven" },
  { arr: [10, 12, 14, 15, 18], j: 1, pasada: 2, swap: false, text: "12 vs 14 · sin cambios: termina" },
];
const BAR = "###########################";
export const TRANSCRIPT_ARREGLO = [
  "",
  BAR,
  "# Burbuja Notas (arreglo) #",
  BAR,
  "  Notas [5]: 12, 18, 10, 15, 14",
  "  1 Ordenar",
  "  2 Mostrar",
  "  3 Modificar",
  "  0 Salir",
  "Opcion: 1",
  "",
  "# Tercio superior (1):",
  "# --------------------",
  "  - Bruno | 18",
  "",
  "# Quinto superior (1):",
  "# -----------------------------",
  "  - Bruno | 18",
  "Presione Enter para regresar al menu...",
].join("\n");
export const TRANSCRIPT_LISTA = TRANSCRIPT_ARREGLO.replaceAll("Burbuja Notas (arreglo)", "Burbuja Notas (lista)");
export const COMPARE_ROWS = [
  ["Acceso", "Índice directo O(1)", "Secuencial O(n)"],
  ["Inserción", "Desplaza a la derecha O(n)", "Recorre y enlaza O(n)"],
  ["Borrado", "Desplaza a la izquierda O(n)", "Recorre y reenlaza O(n)"],
  ["Memoria", "Contigua con tope fijo", "Nodos dinámicos"],
  ["Ordenar", "Burbuja O(n²), corta si ordenado", "Burbuja O(n²), corta si ordenado"],
];
