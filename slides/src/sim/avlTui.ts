// Motor TUI AVL — espejo JS de arbol/avl/operaciones.h + arbol/vista.h +
// menú de arbol/avl/main.cpp (1 Insertar, 2 Buscar por nombre, 3 Eliminar,
// 4 Mostrar ordenado, 0 Salir) sobre Estudiantes UNT (por nombre).
//
// Cada variante (avl-insertar, avl-buscar, avl-eliminar, avl-rotaciones)
// comparte la misma terminal interactiva; lo que cambia es la traza que
// deja la última operación en `instantanea().traza`, que TerminalDebugger
// convierte en pasos de prueba de escritorio (atrapar el loop):
// - insertar: comparar_texto baja izq/der + crear_nodo + balancear
// - buscar: while actual != nullptr con comparar_texto
// - eliminar: bajar + casos 0/1/2 hijos con minimo_nodo + balancear
// - rotaciones: LL/RR/LR/RL con actualizar_altura (fase balancear)
import { STUDENTS_AVL } from "../data/avl";
import type { EstudianteAvl } from "../data/avl";

// Precarga en desorden fijo: Elena, Bruno, Iris, Ana, Carla, Gaby, Julio,
// Diego, Fabio, Hugo. Reparte ambas ramas desde el inicio.
const ORDEN_PREACARGA = [4, 1, 8, 0, 2, 6, 9, 3, 5, 7];

export type EstadoAvl =
  | "MENU"
  | "ESTUDIANTE_NOMBRE"
  | "ESTUDIANTE_CODIGO"
  | "ESTUDIANTE_FACULTAD"
  | "ESTUDIANTE_ESCUELA"
  | "ESTUDIANTE_CICLO"
  | "BUSCAR_NOMBRE"
  | "ELIMINAR_NOMBRE"
  | "PAUSA"
  | "FIN";
export type OperacionAvl = "menu" | "insertar" | "buscar" | "eliminar" | "rotación";

export interface NodoAvl {
  valor: EstudianteAvl;
  izq: NodoAvl | null;
  der: NodoAvl | null;
  altura: number;
}

export interface PasoTraza {
  paso: string;
  actual: string;
  comparaciones: number;
  altura: number;
  factor: number;
  rotacion: string;
  nota: string;
}

export interface ContextoAvl {
  traza: PasoTraza[];
  comparaciones: number;
  insertado: boolean;
  eliminado: boolean;
  rotacion: string;
  simple: boolean; // ABB puro: sin balancear (el extra de balanceo viene después)
}

export interface ResumenAvl {
  actual: string;
  comparaciones: number;
  altura: number;
  factor: number;
  rotacion: string;
}

export interface NodoEstudiante extends EstudianteAvl {
  altura: number;
}

export interface EslabonAvl {
  nombre: string;
  izq: string | null;
  der: string | null;
}

export interface InstantaneaAvl {
  lineas: string[];
  indicacion: string;
  estado: EstadoAvl;
  datos: NodoEstudiante[];
  terminado: boolean;
  operacion: OperacionAvl;
  arbol: ResumenAvl & { total: number };
  traza: PasoTraza[];
  estructura: EslabonAvl[];
}

interface MotorAvl {
  lineas: string[];
  indicacion: string;
  estado: EstadoAvl;
  operacion: OperacionAvl;
  raiz: NodoAvl | null;
  estudiante: EstudianteAvl | null;
  continuacion: (() => void) | null;
  terminado: boolean;
  traza: PasoTraza[];
  resumen: ResumenAvl;
}

const recortar = (texto: string): string => texto.replace(/^[ \t\r]+|[ \t\r]+$/g, "");
function leerEntero(texto: string): number | null {
  if (!/^[+-]?\d+$/.test(texto)) return null;
  const valor = Number(texto);
  if (!Number.isSafeInteger(valor)) return null;
  return valor;
}
const soloLetras = (texto: string): boolean =>
  texto.length > 0 &&
  [...texto].every((letra) => letra === " " || /\p{L}/u.test(letra)) &&
  [...texto].some((letra) => /\p{L}/u.test(letra));
const esCodigoValido = (codigo: string): boolean => codigo.length === 10 && /^[0-9]+$/.test(codigo);

/* ---------- operaciones.h en JS ---------- */
function compararTexto(primero: string, segundo: string): number {
  const largoPrimero = primero.length;
  const largoSegundo = segundo.length;
  const limite = largoPrimero < largoSegundo ? largoPrimero : largoSegundo;
  for (let i = 0; i !== limite; ++i) {
    const simboloPrimero = primero.charCodeAt(i);
    const simboloSegundo = segundo.charCodeAt(i);
    if (simboloPrimero !== simboloSegundo) return simboloPrimero > simboloSegundo ? 1 : -1;
  }
  if (largoPrimero !== largoSegundo) return largoPrimero > largoSegundo ? 1 : -1;
  return 0;
}
function alturaNodo(nodo: NodoAvl | null): number {
  return nodo === null ? -1 : nodo.altura;
}
function factorEquilibrio(nodo: NodoAvl | null): number {
  if (nodo === null) return 0;
  return alturaNodo(nodo.izq) - alturaNodo(nodo.der);
}
function actualizarAltura(nodo: NodoAvl | null): void {
  if (nodo === null) return;
  const alturaIzquierda = alturaNodo(nodo.izq);
  const alturaDerecha = alturaNodo(nodo.der);
  nodo.altura = (alturaDerecha > alturaIzquierda ? alturaDerecha : alturaIzquierda) + 1;
}
function rotarDerecha(nodo: NodoAvl | null): NodoAvl | null {
  if (nodo === null || nodo.izq === null) return nodo;
  const pivote = nodo.izq;
  const intermedio = pivote.der;
  pivote.der = nodo;
  nodo.izq = intermedio;
  actualizarAltura(nodo);
  actualizarAltura(pivote);
  return pivote;
}
function rotarIzquierda(nodo: NodoAvl | null): NodoAvl | null {
  if (nodo === null || nodo.der === null) return nodo;
  const pivote = nodo.der;
  const intermedio = pivote.izq;
  pivote.izq = nodo;
  nodo.der = intermedio;
  actualizarAltura(nodo);
  actualizarAltura(pivote);
  return pivote;
}
function crearNodo(valor: EstudianteAvl): NodoAvl {
  return { valor: { ...valor }, izq: null, der: null, altura: 0 };
}
function minimoNodo(nodo: NodoAvl | null, contexto: ContextoAvl | null): NodoAvl | null {
  let actual = nodo;
  while (actual !== null && actual.izq !== null) {
    if (contexto) {
      contexto.traza.push({
        paso: "minimo", actual: actual.valor.nombre, comparaciones: contexto.comparaciones,
        altura: actual.altura, factor: factorEquilibrio(actual), rotacion: "—",
        nota: `minimo_nodo: ${actual.valor.nombre} tiene izq → bajar a ${actual.izq.valor.nombre}.`,
      });
    }
    actual = actual.izq;
  }
  return actual;
}
// Cada entrada de contexto.traza: { paso, actual, comparaciones, altura, factor, rotacion, nota }
function balancear(nodo: NodoAvl | null, contexto: ContextoAvl): NodoAvl | null {
  if (nodo === null) return null;
  actualizarAltura(nodo);
  const desequilibrio = factorEquilibrio(nodo);
  if (desequilibrio > 1) {
    if (factorEquilibrio(nodo.izq) < 0) {
      contexto.traza.push({
        paso: "factor", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
        altura: nodo.altura, factor: desequilibrio, rotacion: "—",
        nota: `balancear(${nodo.valor.nombre}): desequilibrio=${desequilibrio} > 1 y factor(izq)<0 → caso LR.`,
      });
      nodo.izq = rotarIzquierda(nodo.izq);
      contexto.rotacion = "LR";
      contexto.traza.push({
        paso: "giroLR", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
        altura: nodo.altura, factor: desequilibrio, rotacion: "LR",
        nota: `LR: rotar_izquierda(izq) + actualizar_altura, luego rotar_derecha(${nodo.valor.nombre}).`,
      });
    } else {
      contexto.traza.push({
        paso: "factor", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
        altura: nodo.altura, factor: desequilibrio, rotacion: "—",
        nota: `balancear(${nodo.valor.nombre}): desequilibrio=${desequilibrio} > 1 y factor(izq)>=0 → caso LL.`,
      });
      contexto.rotacion = "LL";
      contexto.traza.push({
        paso: "giroLL", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
        altura: nodo.altura, factor: desequilibrio, rotacion: "LL",
        nota: `LL: rotar_derecha(${nodo.valor.nombre}) + actualizar_altura en ambos.`,
      });
    }
    return rotarDerecha(nodo);
  }
  if (desequilibrio < -1) {
    if (factorEquilibrio(nodo.der) > 0) {
      contexto.traza.push({
        paso: "factor", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
        altura: nodo.altura, factor: desequilibrio, rotacion: "—",
        nota: `balancear(${nodo.valor.nombre}): desequilibrio=${desequilibrio} < -1 y factor(der)>0 → caso RL.`,
      });
      nodo.der = rotarDerecha(nodo.der);
      contexto.rotacion = "RL";
      contexto.traza.push({
        paso: "giroRL", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
        altura: nodo.altura, factor: desequilibrio, rotacion: "RL",
        nota: `RL: rotar_derecha(der) + actualizar_altura, luego rotar_izquierda(${nodo.valor.nombre}).`,
      });
    } else {
      contexto.traza.push({
        paso: "factor", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
        altura: nodo.altura, factor: desequilibrio, rotacion: "—",
        nota: `balancear(${nodo.valor.nombre}): desequilibrio=${desequilibrio} < -1 y factor(der)<=0 → caso RR.`,
      });
      contexto.rotacion = "RR";
      contexto.traza.push({
        paso: "giroRR", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
        altura: nodo.altura, factor: desequilibrio, rotacion: "RR",
        nota: `RR: rotar_izquierda(${nodo.valor.nombre}) + actualizar_altura en ambos.`,
      });
    }
    return rotarIzquierda(nodo);
  }
  contexto.traza.push({
    paso: "equilibrado", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
    altura: nodo.altura, factor: desequilibrio, rotacion: contexto.rotacion,
    nota: `balancear(${nodo.valor.nombre}): desequilibrio=${desequilibrio} en [-1,1] → sin rotación.`,
  });
  return nodo;
}
function insertarNodo(nodo: NodoAvl | null, valor: EstudianteAvl, contexto: ContextoAvl): NodoAvl | null {
  if (nodo === null) {
    contexto.traza.push({
      paso: "crear", actual: valor.nombre, comparaciones: contexto.comparaciones,
      altura: 0, factor: 0, rotacion: "—",
      nota: `nodo == nullptr → crear_nodo(${valor.nombre}) con altura=0.`,
    });
    contexto.insertado = true;
    return crearNodo(valor);
  }
  const comparacion = compararTexto(valor.nombre, nodo.valor.nombre);
  contexto.comparaciones += 1;
  contexto.traza.push({
    paso: "comparar", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
    altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
    nota: `comparar_texto("${valor.nombre}", "${nodo.valor.nombre}") = ${comparacion}.`,
  });
  if (comparacion === 0) {
    contexto.traza.push({
      paso: "duplicado", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
      altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
      nota: `comparacion == 0 → nombre duplicado, no se inserta.`,
    });
    contexto.insertado = false;
    return nodo;
  }
  if (comparacion < 0) {
    contexto.traza.push({
      paso: "izquierda", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
      altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
      nota: `comparacion < 0 → bajar a izq de ${nodo.valor.nombre}.`,
    });
    nodo.izq = insertarNodo(nodo.izq, valor, contexto);
  } else {
    contexto.traza.push({
      paso: "derecha", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
      altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
      nota: `comparacion > 0 → bajar a der de ${nodo.valor.nombre}.`,
    });
    nodo.der = insertarNodo(nodo.der, valor, contexto);
  }
  if (!contexto.insertado) return nodo;
  if (!contexto.simple) return balancear(nodo, contexto);
  actualizarAltura(nodo);
  return nodo;
}
function buscarPorNombre(raiz: NodoAvl | null, nombre: string, contexto: ContextoAvl): NodoAvl | null {
  contexto.traza.push({
    paso: "inicio", actual: raiz ? raiz.valor.nombre : "∅", comparaciones: contexto.comparaciones,
    altura: raiz ? raiz.altura : -1, factor: raiz ? factorEquilibrio(raiz) : 0, rotacion: "—",
    nota: `actual = raiz${raiz ? ` (${raiz.valor.nombre})` : " (árbol vacío)"}.`,
  });
  let actual = raiz;
  while (actual !== null) {
    const comparacion = compararTexto(nombre, actual.valor.nombre);
    contexto.comparaciones += 1;
    contexto.traza.push({
      paso: "comparar", actual: actual.valor.nombre, comparaciones: contexto.comparaciones,
      altura: actual.altura, factor: factorEquilibrio(actual), rotacion: "—",
      nota: `while actual != nullptr: comparar_texto("${nombre}", "${actual.valor.nombre}") = ${comparacion}.`,
    });
    if (comparacion === 0) {
      contexto.traza.push({
        paso: "hallado", actual: actual.valor.nombre, comparaciones: contexto.comparaciones,
        altura: actual.altura, factor: factorEquilibrio(actual), rotacion: "—",
        nota: `comparacion == 0 → encontrado ${actual.valor.nombre}.`,
      });
      return actual;
    }
    if (comparacion < 0) {
      contexto.traza.push({
        paso: "izquierda", actual: actual.valor.nombre, comparaciones: contexto.comparaciones,
        altura: actual.altura, factor: factorEquilibrio(actual), rotacion: "—",
        nota: `comparacion < 0 → actual = izq de ${actual.valor.nombre}.`,
      });
      actual = actual.izq;
    } else {
      contexto.traza.push({
        paso: "derecha", actual: actual.valor.nombre, comparaciones: contexto.comparaciones,
        altura: actual.altura, factor: factorEquilibrio(actual), rotacion: "—",
        nota: `comparacion > 0 → actual = der de ${actual.valor.nombre}.`,
      });
      actual = actual.der;
    }
  }
  contexto.traza.push({
    paso: "nulo", actual: "∅", comparaciones: contexto.comparaciones,
    altura: -1, factor: 0, rotacion: "—",
    nota: `actual == nullptr → return nullptr (no encontrado).`,
  });
  return null;
}
function eliminarNodo(nodo: NodoAvl | null, nombre: string, contexto: ContextoAvl): NodoAvl | null {
  if (nodo === null) {
    contexto.traza.push({
      paso: "nulo", actual: "∅", comparaciones: contexto.comparaciones,
      altura: -1, factor: 0, rotacion: "—",
      nota: `nodo == nullptr → eliminado = false, return nullptr.`,
    });
    contexto.eliminado = false;
    return null;
  }
  const comparacion = compararTexto(nombre, nodo.valor.nombre);
  contexto.comparaciones += 1;
  contexto.traza.push({
    paso: "comparar", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
    altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
    nota: `comparar_texto("${nombre}", "${nodo.valor.nombre}") = ${comparacion}.`,
  });
  if (comparacion < 0) {
    contexto.traza.push({
      paso: "izquierda", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
      altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
      nota: `comparacion < 0 → bajar a izq de ${nodo.valor.nombre}.`,
    });
    nodo.izq = eliminarNodo(nodo.izq, nombre, contexto);
    if (!contexto.eliminado) return nodo;
    if (!contexto.simple) return balancear(nodo, contexto);
  actualizarAltura(nodo);
  return nodo;
  }
  if (comparacion > 0) {
    contexto.traza.push({
      paso: "derecha", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
      altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
      nota: `comparacion > 0 → bajar a der de ${nodo.valor.nombre}.`,
    });
    nodo.der = eliminarNodo(nodo.der, nombre, contexto);
    if (!contexto.eliminado) return nodo;
    if (!contexto.simple) return balancear(nodo, contexto);
  actualizarAltura(nodo);
  return nodo;
  }
  contexto.eliminado = true;
  if (nodo.izq === null) {
    contexto.traza.push({
      paso: "caso0", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
      altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
      nota: `hallado ${nodo.valor.nombre} con 0/1 hijo (izq nulo) → delete, subir der.`,
    });
    return nodo.der;
  }
  if (nodo.der === null) {
    contexto.traza.push({
      paso: "caso1", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
      altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
      nota: `hallado ${nodo.valor.nombre} con 1 hijo (der nulo) → delete, subir izq.`,
    });
    return nodo.izq;
  }
  contexto.traza.push({
    paso: "caso2", actual: nodo.valor.nombre, comparaciones: contexto.comparaciones,
    altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
    nota: `hallado ${nodo.valor.nombre} con 2 hijos → sucesor = minimo_nodo(der).`,
  });
  const sucesor = minimoNodo(nodo.der, contexto);
  // der no es nulo aquí: el mínimo siempre existe (inalcanzable el retorno).
  if (sucesor === null) return nodo;
  contexto.traza.push({
    paso: "copia", actual: sucesor.valor.nombre, comparaciones: contexto.comparaciones,
    altura: nodo.altura, factor: factorEquilibrio(nodo), rotacion: "—",
    nota: `nodo->valor = sucesor ${sucesor.valor.nombre}; eliminar duplicado en der.`,
  });
  nodo.valor = { ...sucesor.valor };
  nodo.der = eliminarNodo(nodo.der, sucesor.valor.nombre, contexto);
  if (!contexto.simple) return balancear(nodo, contexto);
  actualizarAltura(nodo);
  return nodo;
}
function enOrden(nodo: NodoAvl | null, destino: NodoAvl[]): void {
  if (nodo === null) return;
  enOrden(nodo.izq, destino);
  destino.push(nodo);
  enOrden(nodo.der, destino);
}
function contarNodos(nodo: NodoAvl | null): number {
  if (nodo === null) return 0;
  return 1 + contarNodos(nodo.izq) + contarNodos(nodo.der);
}
function serializarEstructura(nodo: NodoAvl | null): EslabonAvl[] {
  if (nodo === null) return [];
  return [
    { nombre: nodo.valor.nombre, izq: nodo.izq ? nodo.izq.valor.nombre : null, der: nodo.der ? nodo.der.valor.nombre : null },
    ...serializarEstructura(nodo.izq),
    ...serializarEstructura(nodo.der),
  ];
}
const repetir = (pieza: string, veces: number): string => {
  let salida = "";
  for (let k = 0; k < veces; ++k) salida += pieza;
  return salida;
};
const rellenar = (texto: string, ancho: number): string => {
  if (texto.length >= ancho) return texto;
  return texto + repetir(" ", ancho - texto.length);
};
const bordeTabla = (izq: string, medio: string, der: string, anchos: number[]): string => {
  let salida = "  " + izq;
  for (let i = 0; i < anchos.length; ++i) {
    if (i > 0) salida += medio;
    salida += repetir("─", anchos[i] + 2);
  }
  return salida + der;
};
const filaTabla = (celdas: string[], anchos: number[]): string => {
  let salida = "  │";
  for (let i = 0; i < celdas.length; ++i) {
    salida += " " + rellenar(celdas[i], anchos[i]) + " │";
  }
  return salida;
};
const cajaTexto = (texto: string): string[] => {
  const anchos = [texto.length];
  return [bordeTabla("┌", "┬", "┐", anchos), filaTabla([texto], anchos), bordeTabla("└", "┴", "┘", anchos)];
};
const tabla = (cabecera: string[], filas: string[][]): string[] => {
  if (cabecera.length === 0) return [];
  const anchos = cabecera.map((c) => c.length);
  for (const fila of filas) {
    for (let c = 0; c < fila.length && c < anchos.length; ++c) {
      if (fila[c].length > anchos[c]) anchos[c] = fila[c].length;
    }
  }
  const salida = [bordeTabla("┌", "┬", "┐", anchos), filaTabla(cabecera, anchos)];
  if (filas.length > 0) {
    salida.push(bordeTabla("├", "┼", "┤", anchos));
    for (const fila of filas) salida.push(filaTabla(fila, anchos));
  }
  salida.push(bordeTabla("└", "┴", "┘", anchos));
  return salida;
};
const mostrarSeccion = (texto: string): string[] => [`│ ${texto}`, `│ ${repetir("─", texto.length)}`];
function cartelTitulo(texto: string): string[] {
  const borde = repetir("─", texto.length + 2);
  return ["", `┌${borde}┐`, `│ ${texto} │`, `└${borde}┘`];
}

/* ---------- TUI (vista.h + main.cpp) ---------- */
export function crearAvl(variante: string): { enviar: (crudo: string) => void; instantanea: () => InstantaneaAvl } {
  const titulo = "Estudiantes UNT (AVL)";
  const motor: MotorAvl = {
    lineas: [], indicacion: "", estado: "MENU", operacion: "menu",
    raiz: null, estudiante: null, continuacion: null, terminado: false,
    traza: [], resumen: { actual: "∅", comparaciones: 0, altura: -1, factor: 0, rotacion: "—" },
  };
  const agregar = (...renglones: string[]): void => {
    for (const renglon of renglones) for (const parte of String(renglon).split("\n")) motor.lineas.push(parte);
  };
  const limpiar = (): void => {
    motor.lineas = [];
  };
  const listarDatos = (): NodoEstudiante[] => {
    const nodos: NodoAvl[] = [];
    enOrden(motor.raiz, nodos);
    return nodos.map((nodo) => ({ ...nodo.valor, altura: nodo.altura }));
  };
  const recogerPrevia = (nodo: NodoAvl | null, nombres: string[], limite: number): void => {
    if (nodo === null || nombres.length >= limite) return;
    recogerPrevia(nodo.izq, nombres, limite);
    if (nombres.length >= limite) return;
    nombres.push(nodo.valor.nombre);
    if (nombres.length >= limite) return;
    recogerPrevia(nodo.der, nombres, limite);
  };
  const lineasArbol90 = (nodo: NodoAvl | null, nivel: number, salida: string[]): void => {
    if (nodo === null) return;
    lineasArbol90(nodo.der, nivel + 1, salida);
    salida.push(`  ${repetir("    ", nivel)}${nodo.valor.nombre}`);
    lineasArbol90(nodo.izq, nivel + 1, salida);
  };
  const mostrarArbol90 = (): string[] => {
    if (motor.raiz === null) return cajaTexto("Arbol vacio");
    const salida: string[] = [];
    lineasArbol90(motor.raiz, 0, salida);
    return salida;
  };
  const mostrarPrevia = (): string[] => {
    const total = contarNodos(motor.raiz);
    const salida = [`  Estudiantes [${total}]`];
    if (total === 0) {
      salida.push(...cajaTexto("vacio"));
      return salida;
    }
    const nombres: string[] = [];
    recogerPrevia(motor.raiz, nombres, 6);
    const filas = nombres.map((nombre, i) => [String(i), nombre]);
    salida.push(...tabla(["#", "Nombre"], filas));
    if (total > nombres.length) salida.push(`  ... (${total - nombres.length} mas)`);
    salida.push(...mostrarArbol90());
    return salida;
  };
  const filaEstudiante = (e: EstudianteAvl): string[] => [e.nombre, e.codigo, e.facultad, e.escuela, String(e.ciclo)];
  const detalleTabla = (estudiante: EstudianteAvl): string[] =>
    tabla(["Nombre", "Codigo", "Facultad", "Escuela", "Ciclo"], [filaEstudiante(estudiante)]);
  const mostrarEnOrden = (): string[] => {
    if (motor.raiz === null) return cajaTexto("Arbol vacio");
    const lista: EstudianteAvl[] = [];
    const recoger = (nodo: NodoAvl | null): void => {
      if (nodo === null) return;
      recoger(nodo.izq);
      lista.push(nodo.valor);
      recoger(nodo.der);
    };
    recoger(motor.raiz);
    return tabla(["Nombre", "Codigo", "Facultad", "Escuela", "Ciclo"], lista.map(filaEstudiante));
  };
  const resumir = (contexto: ContextoAvl): void => {
    const ultimo = [...contexto.traza].reverse().find((paso) => paso.actual && paso.actual !== "∅");
    motor.resumen = {
      actual: ultimo ? ultimo.actual : "∅",
      comparaciones: contexto.comparaciones,
      altura: alturaNodo(motor.raiz),
      factor: factorEquilibrio(motor.raiz),
      rotacion: contexto.rotacion || "—",
    };
    motor.traza = contexto.traza;
  };
  const nuevoContexto = (): ContextoAvl => ({ traza: [], comparaciones: 0, insertado: false, eliminado: false, rotacion: "—", simple: variante !== "avl-rotaciones" });
  const verMenu = (): void => {
    limpiar();
    agregar(...cartelTitulo(titulo));
    agregar(...mostrarPrevia());
    agregar("  1 Insertar", "  2 Buscar por nombre", "  3 Eliminar", "  4 Mostrar ordenado", "  0 Salir");
    motor.indicacion = "Opcion: ";
    motor.estado = "MENU";
    motor.operacion = "menu";
  };
  const pausar = (continuacion: () => void): void => {
    motor.indicacion = "Presione Enter para regresar al menu...";
    motor.estado = "PAUSA";
    motor.continuacion = continuacion;
  };
  const pedirEstudiante = (): void => {
    motor.estudiante = { nombre: "", codigo: "", facultad: "", escuela: "", ciclo: 1 };
    motor.indicacion = "Nombre (solo letras): ";
    motor.estado = "ESTUDIANTE_NOMBRE";
    motor.operacion = "insertar";
  };
  const pedirNombre = (estado: "BUSCAR_NOMBRE" | "ELIMINAR_NOMBRE"): void => {
    motor.indicacion = "Nombre (solo letras): ";
    motor.estado = estado;
    motor.operacion = estado === "BUSCAR_NOMBRE" ? "buscar" : estado === "ELIMINAR_NOMBRE" ? "eliminar" : motor.operacion;
  };
  const iniciar = (): void => {
    motor.lineas = [];
    motor.raiz = null;
    motor.terminado = false;
    motor.traza = [];
    motor.resumen = { actual: "∅", comparaciones: 0, altura: -1, factor: 0, rotacion: "—" };
    // Precarga determinista en desorden fijo (no alfabético): reparte los
    // nodos en ambas ramas para que el ABB por defecto no degenere en cadena.
    // Índices sobre STUDENTS_AVL: Elena, Bruno, Iris, Ana, Carla, Gaby,
    // Julio, Diego, Fabio, Hugo.
    for (const k of ORDEN_PREACARGA) {
      const estudiante = STUDENTS_AVL[k];
      if (!estudiante) continue;
      const contexto = nuevoContexto();
      contexto.traza = [];
      motor.raiz = insertarNodo(motor.raiz, estudiante, contexto);
    }
    motor.resumen = { actual: "∅", comparaciones: 0, altura: alturaNodo(motor.raiz), factor: factorEquilibrio(motor.raiz), rotacion: "—" };
    verMenu();
  };
  function enviar(crudo: string): void {
    if (motor.terminado) {
      iniciar();
      return;
    }
    const linea = recortar(crudo);
    const eco = motor.indicacion + crudo;
    const anotar = (renglon: string): void => agregar(renglon);
    switch (motor.estado) {
      case "MENU": {
        agregar(eco);
        motor.traza = [];
        const valor = leerEntero(linea);
        if (valor === null) {
          motor.indicacion = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (valor === 0) {
          motor.raiz = null;
          motor.lineas = [];
          agregar("Arbol vaciado. Adios. [Enter] reinicia · ← → cambian de diapositiva");
          motor.indicacion = "";
          motor.terminado = true;
          motor.estado = "FIN";
          return;
        }
        if (valor === 1) { motor.operacion = "insertar"; pedirEstudiante(); }
        else if (valor === 2) { motor.operacion = "buscar"; pedirNombre("BUSCAR_NOMBRE"); }
        else if (valor === 3) { motor.operacion = "eliminar"; pedirNombre("ELIMINAR_NOMBRE"); }
        else if (valor === 4) {
          agregar("", ...mostrarSeccion("Ordenado"));
          agregar(...mostrarEnOrden());
          agregar(...mostrarSeccion("Arbol 90"));
          agregar(...mostrarArbol90());
          pausar(() => verMenu());
        } else {
          anotar("Opcion invalida.");
          pausar(() => verMenu());
        }
        break;
      }
      case "ESTUDIANTE_NOMBRE": {
        agregar(eco);
        motor.operacion = "insertar";
        if (soloLetras(linea)) {
          // pedirEstudiante deja motor.estudiante armado antes de este estado.
          motor.estudiante!.nombre = linea;
          motor.indicacion = "Codigo (10 digitos): ";
          motor.estado = "ESTUDIANTE_CODIGO";
        } else {
          anotar("Nombre invalido.");
          motor.indicacion = "Nombre (solo letras): ";
        }
        break;
      }
      case "ESTUDIANTE_CODIGO": {
        agregar(eco);
        motor.operacion = "insertar";
        if (esCodigoValido(linea)) {
          motor.estudiante!.codigo = linea;
          motor.indicacion = "Facultad (solo letras): ";
          motor.estado = "ESTUDIANTE_FACULTAD";
        } else {
          anotar("Codigo invalido.");
          motor.indicacion = "Codigo (10 digitos): ";
        }
        break;
      }
      case "ESTUDIANTE_FACULTAD": {
        agregar(eco);
        motor.operacion = "insertar";
        if (soloLetras(linea)) {
          motor.estudiante!.facultad = linea;
          motor.indicacion = "Escuela (solo letras): ";
          motor.estado = "ESTUDIANTE_ESCUELA";
        } else {
          anotar("Facultad invalida.");
          motor.indicacion = "Facultad (solo letras): ";
        }
        break;
      }
      case "ESTUDIANTE_ESCUELA": {
        agregar(eco);
        motor.operacion = "insertar";
        if (soloLetras(linea)) {
          motor.estudiante!.escuela = linea;
          motor.indicacion = "Ciclo (1..10): ";
          motor.estado = "ESTUDIANTE_CICLO";
        } else {
          anotar("Escuela invalida.");
          motor.indicacion = "Escuela (solo letras): ";
        }
        break;
      }
      case "ESTUDIANTE_CICLO": {
        agregar(eco);
        motor.operacion = "insertar";
        const valor = leerEntero(linea);
        if (valor === null) {
          motor.indicacion = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (valor < 1 || valor > 10) {
          anotar("Ciclo invalido.");
          motor.indicacion = "Ciclo (1..10): ";
          break;
        }
        motor.estudiante!.ciclo = valor;
        const contexto = nuevoContexto();
        motor.raiz = insertarNodo(motor.raiz, motor.estudiante!, contexto);
        resumir(contexto);
        if (contexto.insertado) anotar(`Insertado: ${motor.estudiante!.nombre}`);
        else anotar(`Ya existe: ${motor.estudiante!.nombre}`);
        motor.estudiante = null;
        pausar(() => verMenu());
        break;
      }
      case "BUSCAR_NOMBRE": {
        agregar(eco);
        motor.operacion = "buscar";
        if (!soloLetras(linea)) {
          anotar("Nombre invalido.");
          motor.indicacion = "Nombre (solo letras): ";
          break;
        }
        const contexto = nuevoContexto();
        const hallado = buscarPorNombre(motor.raiz, linea, contexto);
        resumir(contexto);
        if (hallado === null) anotar(`No encontrado: ${linea}`);
        else {
          anotar("Encontrado:");
          agregar(...detalleTabla(hallado.valor));
        }
        pausar(() => verMenu());
        break;
      }
      case "ELIMINAR_NOMBRE": {
        agregar(eco);
        motor.operacion = "eliminar";
        if (!soloLetras(linea)) {
          anotar("Nombre invalido.");
          motor.indicacion = "Nombre (solo letras): ";
          break;
        }
        const contexto = nuevoContexto();
        motor.raiz = eliminarNodo(motor.raiz, linea, contexto);
        resumir(contexto);
        if (contexto.eliminado) anotar(`Eliminado: ${linea}`);
        else anotar(`No encontrado: ${linea}`);
        pausar(() => verMenu());
        break;
      }
      case "PAUSA": {
        const luego = motor.continuacion;
        motor.continuacion = null;
        motor.indicacion = "";
        if (luego) luego();
        break;
      }
      default:
        break;
    }
  }
  iniciar();
  return {
    enviar,
    instantanea() {
      const hayGiro = Array.isArray(motor.traza) && motor.traza.some((paso) => paso.paso === "giroLL" || paso.paso === "giroRR" || paso.paso === "giroLR" || paso.paso === "giroRL");
      return {
        lineas: [...motor.lineas], indicacion: motor.indicacion, estado: motor.estado,
        datos: listarDatos(), terminado: motor.terminado, operacion: hayGiro ? "rotación" : motor.operacion,
        arbol: { ...motor.resumen, total: contarNodos(motor.raiz) },
        traza: motor.traza.map((paso) => ({ ...paso })),
        estructura: serializarEstructura(motor.raiz),
      };
    },
  };
}
export function operacionAvl(estado: string, traza: PasoTraza[], ultimaOperacion?: string): OperacionAvl {
  if (typeof estado === "string" && estado.indexOf("ESTUDIANTE_") === 0) return "insertar";
  if (estado === "BUSCAR_NOMBRE") return "buscar";
  if (estado === "ELIMINAR_NOMBRE") return "eliminar";
  if (Array.isArray(traza) && traza.some((paso) => paso && (paso.paso === "giroLL" || paso.paso === "giroRR" || paso.paso === "giroLR" || paso.paso === "giroRL"))) return "rotación";
  if (estado === "PAUSA" || estado === "FIN") return (ultimaOperacion as OperacionAvl) || "menu";
  return "menu";
}
export const ETIQUETAS_ESTADO_AVL: Record<string, string> = {
  MENU: "menú principal",
  ESTUDIANTE_NOMBRE: "ingresando nombre",
  ESTUDIANTE_CODIGO: "ingresando código",
  ESTUDIANTE_FACULTAD: "ingresando facultad",
  ESTUDIANTE_ESCUELA: "ingresando escuela",
  ESTUDIANTE_CICLO: "ingresando ciclo",
  BUSCAR_NOMBRE: "buscando por nombre",
  ELIMINAR_NOMBRE: "eliminando por nombre",
  PAUSA: "pausa del menú",
  FIN: "programa terminado",
};
