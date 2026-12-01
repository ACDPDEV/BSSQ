export type EstadoPila = "MENU" | "ELEGIR_CURSO" | "ELEGIR_CASILLA" | "CONFIRMAR_VACIADO" | "PAUSA" | "FIN";
export type EstadoCola =
  | "CANTIDAD_INICIAL"
  | "PEDIDO_NOMBRE"
  | "PEDIDO_CODIGO"
  | "PEDIDO_LINEAS"
  | "LINEA_NOMBRE"
  | "LINEA_CANTIDAD"
  | "MENU"
  | "PAUSA"
  | "FIN";
export type OperacionPila = "menu" | "apilar" | "desapilar" | "vaciar" | "ver_cima" | "limpiar";
export interface TrazaOp {
  operacion: string;
  paso: string;
  condicion?: boolean;
  parametros?: Record<string, string | number>;
  nota: string;
}
export type OperacionCola = "menu" | "crear" | "encolar" | "desencolar" | "ver_frente" | "vaciar";

export interface Curso {
  id: number;
  nombre: string;
  profesor: string;
  inicio: [string, number, number];
  fin: [string, number, number];
  creditos: number;
}

export interface EntradaHistorial {
  accion: string;
  estado: Curso[];
}

export interface Persona {
  nombre: string;
  codigo: string;
}

export interface Plato {
  nombre: string;
  cantidad: number;
}
// Alias histórico: antes se llamaba Linea.
export type Linea = Plato;

export interface PedidoArmado {
  persona: Persona;
  platos: Plato[];
  total: number;
  conCabecera: boolean;
  indicePlato: number;
}

export interface PedidoGuardado {
  persona: Persona;
  platos: Plato[];
  cantidad_platos: number;
}

export interface ElementoCola {
  persona: Persona;
  cantidad: number;
}

export interface InstantaneaPila {
  lineas: string[];
  indicacion: string;
  estado: EstadoPila;
  terminado: boolean;
  operacion: OperacionPila;
  pedidos: ElementoCola[];
  matricula: Curso[];
  historial: string[];
  traza: TrazaOp[];
}

export interface InstantaneaCola {
  lineas: string[];
  indicacion: string;
  estado: EstadoCola;
  terminado: boolean;
  operacion: OperacionCola;
  pedidos: ElementoCola[];
  matricula: Curso[];
  historial: string[];
  traza: TrazaOp[];
}

interface MotorPila {
  lineas: string[];
  indicacion: string;
  estado: EstadoPila;
  operacion: OperacionPila;
  pedidos: PedidoGuardado[];
  matricula: Curso[];
  historial: EntradaHistorial[];
  continuacion: (() => void) | null;
  terminado: boolean;
  traza: TrazaOp[];
}

interface MotorCola {
  lineas: string[];
  indicacion: string;
  estado: EstadoCola;
  operacion: OperacionCola;
  pedidos: PedidoGuardado[];
  // Buffer circular espejo del C++ (solo variante arreglo): valores[64] + frente + longitud.
  anillo: (PedidoGuardado | null)[];
  frente: number;
  cantidad: number;
  matricula: Curso[];
  historial: string[];
  indice: number;
  total: number;
  pedido: PedidoArmado | null;
  platoActual: Plato | null;
  casilla: number;
  continuacion: (() => void) | null;
  terminado: boolean;
  modo: string;
  traza: TrazaOp[];
}

const TOPE_COLA = 64;
const TOPE_PILA = 64;
const TOPE_MATRICULA = 8;
const PEDIDOS_MAXIMO = 10;
const recortar = (texto: string): string => texto.replace(/^[ \t\r]+|[ \t\r]+$/g, "");
function leerEntero(texto: string): number | null {
  if (!/^[+-]?\d+$/.test(texto)) return null;
  const valor = Number(texto);
  if (!Number.isSafeInteger(valor)) return null;
  return valor;
}
const soloLetras = (texto: string): boolean => texto.length > 0 && [...texto].every((letra) => letra === " " || /\p{L}/u.test(letra)) && [...texto].some((letra) => /\p{L}/u.test(letra));
const esCodigoValido = (codigo: string): boolean => codigo.length === 10 && /^[0-9]+$/.test(codigo);
const CATALOGO: Curso[] = [
  { id: 1, nombre: "Matematica", profesor: "Ana Perez", inicio: ["Lunes", 8, 0], fin: ["Lunes", 10, 0], creditos: 4 },
  { id: 2, nombre: "Fisica", profesor: "Luis Gomez", inicio: ["Martes", 9, 0], fin: ["Martes", 11, 0], creditos: 4 },
  { id: 3, nombre: "Programacion", profesor: "Maria Ruiz", inicio: ["Miercoles", 10, 0], fin: ["Miercoles", 12, 0], creditos: 5 },
  { id: 4, nombre: "Historia", profesor: "Pedro Diaz", inicio: ["Jueves", 8, 0], fin: ["Jueves", 10, 0], creditos: 3 },
  { id: 5, nombre: "Quimica", profesor: "Laura Torres", inicio: ["Viernes", 9, 0], fin: ["Viernes", 11, 0], creditos: 4 },
  { id: 6, nombre: "Ingles", profesor: "Carlos Vega", inicio: ["Lunes", 14, 0], fin: ["Lunes", 16, 0], creditos: 2 },
  { id: 7, nombre: "Arte", profesor: "Rosa Lima", inicio: ["Martes", 14, 0], fin: ["Martes", 16, 0], creditos: 3 },
  { id: 8, nombre: "Musica", profesor: "Juan Paredes", inicio: ["Miercoles", 14, 0], fin: ["Miercoles", 16, 0], creditos: 2 },
];
const dosDigitos = (valor: number): string => String(valor).padStart(2, "0");
const textoHora = ([dia, hora, minuto]: [string, number, number]): string => `${dia} ${dosDigitos(hora)}:${dosDigitos(minuto)}`;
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
const barraProgreso = (actual: number, total: number, ancho = 10): string => {
  if (total === 0) total = 1;
  if (actual > total) actual = total;
  const llenos = Math.floor((actual * ancho) / total);
  let barra = "[";
  for (let i = 0; i < ancho; ++i) barra += i < llenos ? "█" : "░";
  return barra + "]";
};
const mostrarSeccion = (texto: string): string[] => [`│ ${texto}`, `│ ${repetir("─", texto.length)}`];
export function cartelTitulo(texto: string): string[] {
  const borde = repetir("─", texto.length + 2);
  return ["", `┌${borde}┐`, `│ ${texto} │`, `└${borde}┘`];
}
export function crearPila(variante: string): { enviar: (crudo: string) => void; instantanea: () => InstantaneaPila } {
  const esLista = String(variante).includes("lista");
  const titulo = esLista ? "Matricula de cursos UNT (Pila lista)" : "Matricula de cursos UNT (Pila arreglo)";
  const msgLlenoHistorial = esLista ? "Sin memoria, sin cambios." : "Historial lleno, sin cambios.";
  const motor: MotorPila = {
    lineas: [], indicacion: "", estado: "MENU", operacion: "menu",
    pedidos: [], matricula: [], historial: [],
    continuacion: null, terminado: false, traza: [],
  };
  const agregar = (...renglones: string[]): void => {
    for (const renglon of renglones) for (const parte of String(renglon).split("\n")) motor.lineas.push(parte);
  };
  const limpiar = (): void => {
    motor.lineas = [];
  };
  const vistaPreviaCatalogo = (): string[] => {
    const salida = [`  Catalogo [${CATALOGO.length}]`];
    let wId = 2;
    let wNom = 5;
    for (const curso of CATALOGO) {
      const digitos = String(curso.id).length;
      if (digitos > wId) wId = digitos;
      if (curso.nombre.length > wNom) wNom = curso.nombre.length;
    }
    const anchos = [wId, wNom];
    salida.push(bordeTabla("┌", "┬", "┐", anchos));
    salida.push(filaTabla(["ID", "Curso"], anchos));
    salida.push(bordeTabla("├", "┼", "┤", anchos));
    for (const curso of CATALOGO) salida.push(filaTabla([String(curso.id), curso.nombre], anchos));
    salida.push(bordeTabla("└", "┴", "┘", anchos));
    return salida;
  };
  const vistaPreviaMatricula = (): string[] => {
    const salida = [`  Matricula [${motor.matricula.length}]`];
    if (motor.matricula.length === 0) {
      salida.push(...cajaTexto("vacia"));
      return salida;
    }
    let wNum = 1;
    let wNom = 5;
    let wCred = 4;
    for (let i = 0; i < motor.matricula.length; ++i) {
      const digitos = String(i).length;
      if (digitos > wNum) wNum = digitos;
      if (motor.matricula[i].nombre.length > wNom) wNom = motor.matricula[i].nombre.length;
      const digCred = String(motor.matricula[i].creditos).length;
      if (digCred > wCred) wCred = digCred;
    }
    const anchos = [wNum, wNom, wCred];
    salida.push(bordeTabla("┌", "┬", "┐", anchos));
    salida.push(filaTabla(["#", "Curso", "Cred"], anchos));
    salida.push(bordeTabla("├", "┼", "┤", anchos));
    for (let i = 0; i < motor.matricula.length; ++i) {
      salida.push(filaTabla([String(i), motor.matricula[i].nombre, String(motor.matricula[i].creditos)], anchos));
    }
    salida.push(bordeTabla("└", "┴", "┘", anchos));
    return salida;
  };
  const vistaPreviaHistorial = (): string[] => {
    const total = motor.historial.length;
    const salida = [`  Historial [${total}]`];
    if (total === 0) {
      salida.push(...cajaTexto("vacio"));
      return salida;
    }
    const mostrados = total < 3 ? total : 3;
    let wAcc = 6;
    for (let i = 0; i < mostrados; ++i) {
      const accion = motor.historial[total - 1 - i].accion;
      if (accion.length > wAcc) wAcc = accion.length;
    }
    const anchos = [1, wAcc];
    salida.push(bordeTabla("┌", "┬", "┐", anchos));
    salida.push(filaTabla(["#", "Accion"], anchos));
    salida.push(bordeTabla("├", "┼", "┤", anchos));
    for (let i = 0; i < mostrados; ++i) {
      salida.push(filaTabla([String(i), motor.historial[total - 1 - i].accion], anchos));
    }
    salida.push(bordeTabla("└", "┴", "┘", anchos));
    if (total > mostrados) salida.push(`  ... (${total - mostrados} mas)`);
    return salida;
  };
  const mostrarMatricula = (): string[] => {
    const salida: string[] = ["", ...mostrarSeccion("Matricula")];
    if (motor.matricula.length === 0) {
      salida.push(...cajaTexto("Matricula vacia"));
      return salida;
    }
    const filas = motor.matricula.map((curso, casilla) => [
      String(casilla), String(curso.id), curso.nombre, curso.profesor,
      textoHora(curso.inicio), textoHora(curso.fin), String(curso.creditos),
    ]);
    salida.push(...tabla(["#", "ID", "Curso", "Profesor", "Inicio", "Fin", "Cred"], filas));
    return salida;
  };
  const mostrarCatalogo = (): string[] => {
    const salida: string[] = ["", ...mostrarSeccion("Catalogo:")];
    const filas = CATALOGO.map((curso) => [
      String(curso.id), curso.nombre, curso.profesor,
      textoHora(curso.inicio), textoHora(curso.fin), String(curso.creditos),
    ]);
    salida.push(...tabla(["ID", "Curso", "Profesor", "Inicio", "Fin", "Cred"], filas));
    return salida;
  };
  const cargarDemoPila = (): void => {
    // p como en burbuja: datos de prueba sin teclear fichas.
    motor.pedidos = [];
    motor.matricula = [];
    motor.historial = [];
    for (const identificador of [1, 2, 3]) {
      const curso = CATALOGO.find((x) => x.id === identificador);
      if (!curso) continue;
      motor.matricula.push({ ...curso });
      motor.historial.push({ accion: "Matricular curso", estado: motor.matricula.map((e) => ({ ...e })) });
    }
  };
const verMenu = (): void => {
    limpiar();
    agregar(...cartelTitulo(titulo));
    agregar(...vistaPreviaCatalogo());
    agregar(...vistaPreviaMatricula());
    agregar(...vistaPreviaHistorial());
    agregar(...mostrarSeccion("Cursos"));
    agregar("  1 Matricularse", "  2 Desmatricularse", "  3 Vaciar matriculas", "  4 Mostrar matricula");
    agregar(...mostrarSeccion("Historial"));
    agregar("  5 Deshacer matricula", "  6 Vaciar historial", "  0 Salir");
    motor.indicacion = "Opcion: ";
    motor.estado = "MENU";
    motor.operacion = "menu";
  };
  const pausar = (continuacion: () => void): void => {
    motor.indicacion = "Presione Enter para regresar al menu...";
    motor.estado = "PAUSA";
    motor.continuacion = continuacion;
  };
  const iniciar = (): void => {
    motor.lineas = [];
    motor.pedidos = [];
    motor.matricula = [];
    motor.historial = [];
    motor.terminado = false;
    motor.traza = [];
    verMenu();
  };
  const guardarHistorial = (accion: string): boolean => {
    if (motor.historial.length >= TOPE_PILA) return false;
    motor.historial.push({ accion, estado: motor.matricula.map((curso) => ({ ...curso })) });
    return true;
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
        if (linea === "p" || linea === "P") {
          cargarDemoPila();
          anotar("Datos de prueba insertados.");
          agregar(...mostrarMatricula());
          pausar(() => verMenu());
          break;
        }
        const valor = leerEntero(linea);
        if (valor === null) {
          motor.indicacion = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (valor === 0) {
          motor.pedidos = [];
          motor.matricula = [];
          motor.historial = [];
          motor.lineas = [];
          agregar("Programa terminado. [Enter] reinicia · ← → cambian de diapositiva");
          motor.indicacion = "";
          motor.terminado = true;
          motor.estado = "FIN";
          return;
        }
        if (valor === 1) {
          motor.traza = [];
          agregar(...mostrarCatalogo());
          motor.indicacion = "Id de curso: ";
          motor.estado = "ELEGIR_CURSO";
          motor.operacion = "apilar";
        } else if (valor === 2) {
          motor.traza = [];
          agregar(...mostrarMatricula());
          motor.operacion = "apilar";
          if (motor.matricula.length === 0) {
            pausar(() => verMenu());
          } else {
            motor.indicacion = `Casilla (0..${motor.matricula.length - 1}): `;
            motor.estado = "ELEGIR_CASILLA";
          }
        } else if (valor === 3) {
          motor.traza = [];
          motor.operacion = "apilar";
          if (motor.matricula.length === 0) {
            motor.traza.push({ operacion: "apilar", paso: "cond-vacia", condicion: false, nota: "matrícula vacía: sin cambios" });
            anotar("Sin cambios.");
            pausar(() => verMenu());
          } else {
            motor.traza.push({ operacion: "apilar", paso: "cond-vacia", condicion: true, nota: "hay matrícula: pide confirmación" });
            motor.indicacion = "Vaciar matriculas (s/n): ";
            motor.estado = "CONFIRMAR_VACIADO";
          }
        } else if (valor === 4) {
          motor.traza = [];
          motor.operacion = "ver_cima";
          agregar(...mostrarMatricula());
          pausar(() => verMenu());
        } else if (valor === 5) {
          motor.traza = [];
          motor.operacion = "desapilar";
          motor.traza.push({ operacion: "desapilar", paso: "cond-vacia", condicion: motor.historial.length > 0, nota: motor.historial.length === 0 ? "historial vacío: termina en el if" : "hay historial: sigue" });
          if (motor.historial.length === 0) {
            anotar("Sin historial.");
          } else {
            // Longitud verificada arriba: el desapilar no puede dar undefined aquí.
            const anterior = motor.historial.pop()!;
            motor.matricula = anterior.estado.map((curso) => ({ ...curso }));
            motor.traza.push({ operacion: "desapilar", paso: "desapilar", nota: `saca: ${anterior.accion}` });
            motor.traza.push({ operacion: "desapilar", paso: "restaurar", nota: "matrícula vuelve al estado previo" });
            anotar(`Deshecho: ${anterior.accion}`);
            motor.traza.push({ operacion: "desapilar", paso: "fin", nota: "deshacer = desapilar la cima" });
          }
          pausar(() => verMenu());
        } else if (valor === 6) {
          motor.traza = [];
          motor.operacion = "vaciar";
          motor.traza.push({ operacion: "vaciar", paso: "cond-vacia", condicion: motor.historial.length > 0, nota: motor.historial.length === 0 ? "historial vacío: termina en el if" : "hay historial: sigue" });
          if (motor.historial.length === 0) {
            anotar("Sin historial.");
          } else {
            motor.historial = [];
            motor.traza.push({ operacion: "vaciar", paso: "fin", nota: "vaciar deja longitud 0" });
            anotar("Historial vaciado.");
          }
          pausar(() => verMenu());
        } else {
          anotar("Opcion invalida.");
          pausar(() => verMenu());
        }
        break;
      }
      case "ELEGIR_CURSO": {
        agregar(eco);
        motor.operacion = "apilar";
        const valor = leerEntero(linea);
        if (valor === null) {
          motor.traza.push({ operacion: "apilar", paso: "validar", condicion: false, parametros: { identificador: linea }, nota: "identificador no numérico: reintenta" });
          motor.indicacion = "Numero invalido, intente de nuevo: ";
          break;
        }
        const elegido = CATALOGO.find((curso) => curso.id === valor) || null;
        motor.traza.push({ operacion: "apilar", paso: "validar", condicion: true, parametros: { identificador: valor }, nota: `identificador ${valor} válido: sigue` });
        if (elegido === null) {
          motor.traza.push({ operacion: "apilar", paso: "cond-existe", condicion: false, parametros: { identificador: valor }, nota: "no existe: termina en el if" });
          anotar("Curso no existe.");
        } else if (motor.matricula.some((curso) => curso.id === valor)) {
          motor.traza.push({ operacion: "apilar", paso: "cond-duplicada", condicion: false, parametros: { identificador: valor }, nota: "ya matriculado: termina en el if" });
          anotar("Ya matriculado.");
        } else if (motor.matricula.length >= TOPE_MATRICULA) {
          motor.traza.push({ operacion: "apilar", paso: "cond-llena", condicion: false, nota: "matrícula llena: termina en el if" });
          anotar("Matricula llena.");
        } else if (!guardarHistorial("Matricular curso")) {
          motor.traza.push({ operacion: "apilar", paso: "cond-historial", condicion: false, nota: "historial lleno: termina en el if" });
          anotar(msgLlenoHistorial);
        } else {
          motor.traza.push({ operacion: "apilar", paso: "cond-valida", condicion: true, parametros: { identificador: valor }, nota: "pasa el if: apila" });
          motor.traza.push({ operacion: "apilar", paso: "historial", parametros: { identificador: valor }, nota: "hist.push(estado previo)" });
          motor.matricula.push({ ...elegido });
          motor.traza.push({ operacion: "apilar", paso: "apilar", parametros: { identificador: valor }, nota: "matrícula.push(curso)" });
          anotar("Matriculado.");
          motor.traza.push({ operacion: "apilar", paso: "fin", nota: "apilar guarda el estado previo" });
        }
        pausar(() => verMenu());
        break;
      }
      case "ELEGIR_CASILLA": {
        agregar(eco);
        motor.operacion = "apilar";
        const valor = leerEntero(linea);
        if (valor === null) {
          motor.traza.push({ operacion: "apilar", paso: "validar", condicion: false, parametros: { casilla: linea }, nota: "casilla no numérica: reintenta" });
          motor.indicacion = "Numero invalido, intente de nuevo: ";
          break;
        }
        motor.traza.push({ operacion: "apilar", paso: "validar", condicion: true, parametros: { casilla: valor }, nota: `casilla ${valor}: sigue` });
        if (valor >= 0 && valor < motor.matricula.length) {
          motor.traza.push({ operacion: "apilar", paso: "cond-casilla", condicion: false, parametros: { casilla: valor }, nota: "casilla válida" });
          if (!guardarHistorial("Desmatricular curso")) {
            motor.traza.push({ operacion: "apilar", paso: "cond-historial", condicion: false, nota: "historial lleno: termina en el if" });
            anotar(msgLlenoHistorial);
          } else {
            motor.traza.push({ operacion: "apilar", paso: "historial", parametros: { casilla: valor }, nota: "hist.push(estado previo)" });
            const [retirado] = motor.matricula.splice(valor, 1);
            motor.traza.push({ operacion: "apilar", paso: "apilar", parametros: { casilla: valor }, nota: `matrícula sin ${retirado.nombre}` });
            anotar(`Desmatriculado: ${retirado.nombre}`);
            motor.traza.push({ operacion: "apilar", paso: "fin", nota: "apilar guarda el estado previo" });
          }
        } else {
          motor.traza.push({ operacion: "apilar", paso: "cond-casilla", condicion: false, parametros: { casilla: valor }, nota: "casilla inválida: termina en el if" });
          anotar("Casilla invalida.");
          motor.indicacion = `Casilla (0..${motor.matricula.length - 1}): `;
          break;
        }
        pausar(() => verMenu());
        break;
      }
      case "CONFIRMAR_VACIADO": {
        agregar(eco);
        motor.operacion = "apilar";
        if (linea === "s" || linea === "S") {
          if (!guardarHistorial("Vaciar matriculas")) {
            motor.traza.push({ operacion: "apilar", paso: "cond-historial", condicion: false, nota: "historial lleno: termina en el if" });
            anotar(msgLlenoHistorial);
          } else {
            motor.traza.push({ operacion: "apilar", paso: "historial", nota: "hist.push(estado previo)" });
            motor.matricula = [];
            motor.traza.push({ operacion: "apilar", paso: "apilar", nota: "matrícula vaciada" });
            anotar("Matriculas vaciadas.");
            motor.traza.push({ operacion: "apilar", paso: "fin", nota: "apilar guarda el estado previo" });
          }
          pausar(() => verMenu());
        } else if (linea === "n" || linea === "N") {
          motor.traza.push({ operacion: "apilar", paso: "cond-confirma", condicion: false, nota: "no confirma: sin cambios" });
          anotar("Sin cambios.");
          pausar(() => verMenu());
        } else {
          motor.indicacion = "Confirme (s/n): ";
        }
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
      return {
        lineas: [...motor.lineas], indicacion: motor.indicacion, estado: motor.estado, terminado: motor.terminado, operacion: motor.operacion,
        pedidos: motor.pedidos.map((pedido) => ({ persona: { ...pedido.persona }, cantidad: pedido.platos.length })),
        matricula: motor.matricula.map((curso) => ({ ...curso })),
        historial: motor.historial.map((entrada) => entrada.accion),
        traza: motor.traza.map((paso) => ({ ...paso, parametros: paso.parametros ? { ...paso.parametros } : undefined })),
      };
    },
  };
}
export function crearCola(variante: string): { enviar: (crudo: string) => void; instantanea: () => InstantaneaCola } {
  const esLista = String(variante).includes("lista");
  const titulo = esLista ? "Pedidos Comedor UNT (Cola lista)" : "Pedidos Comedor UNT (Cola arreglo)";
  const motor: MotorCola = {
    lineas: [], indicacion: "", estado: "MENU", operacion: "menu",
    pedidos: [], anillo: new Array(TOPE_COLA).fill(null), frente: 0, cantidad: 0, matricula: [], historial: [],
    indice: 0, total: 0, pedido: null, platoActual: null, casilla: 0, continuacion: null, terminado: false, modo: "opcion1", traza: [],
  };
  // Mecánica circular O(1) sin desplazar (solo variante arreglo): índice (frente+len)%MAX, dequeue avanza frente.
  // La variante lista sigue con push/shift sobre motor.pedidos (frente/fondo + new/delete en C++).
  const largoCola = (): number => (esLista ? motor.pedidos.length : motor.cantidad);
  const pedidoEn = (i: number): PedidoGuardado => (esLista ? motor.pedidos[i] : (motor.anillo[(motor.frente + i) % TOPE_COLA] as PedidoGuardado));
  const pedidoFrente = (): PedidoGuardado => pedidoEn(0);
  const listarPedidos = (): PedidoGuardado[] => {
    const renglones: PedidoGuardado[] = [];
    for (let i = 0; i < largoCola(); i++) renglones.push(pedidoEn(i));
    return renglones;
  };
  const agregarPedido = (pedido: PedidoGuardado): boolean => {
    if (esLista) { motor.pedidos.push(pedido); return true; }
    if (motor.cantidad >= TOPE_COLA) return false;
    motor.anillo[(motor.frente + motor.cantidad) % TOPE_COLA] = pedido;
    motor.cantidad++;
    return true;
  };
  const retirarPedido = (): PedidoGuardado | null => {
    if (esLista) { const pedido = motor.pedidos.shift(); return pedido ?? null; }
    if (motor.cantidad === 0) return null;
    const pedido = motor.anillo[motor.frente] as PedidoGuardado;
    motor.anillo[motor.frente] = null;
    motor.frente = (motor.frente + 1) % TOPE_COLA;
    motor.cantidad--;
    return pedido;
  };
  const vaciarCola = (): void => {
    motor.pedidos = [];
    motor.anillo = new Array(TOPE_COLA).fill(null);
    motor.frente = 0;
    motor.cantidad = 0;
  };
  const agregar = (...renglones: string[]): void => {
    for (const renglon of renglones) for (const parte of String(renglon).split("\n")) motor.lineas.push(parte);
  };
  const limpiar = (): void => {
    motor.lineas = [];
  };
  const vistaPreviaCola = (): string[] => {
    const total = largoCola();
    const salida = [`  Pedidos [${total}]`];
    if (total === 0) {
      salida.push(...cajaTexto("vacia"));
      return salida;
    }
    const limite = total < 5 ? total : 5;
    const filas: string[][] = [];
    for (let i = 0; i < limite; ++i) {
      const pedido = pedidoEn(i);
      filas.push([String(i), pedido.persona.nombre, pedido.persona.codigo, String(pedido.cantidad_platos)]);
    }
    salida.push(...tabla(["#", "Cliente", "Codigo", "Platos"], filas));
    if (total > limite) salida.push(`  ... (${total - limite} mas)`);
    return salida;
  };
  const textoPedido = (pedido: PedidoGuardado | PedidoArmado): string[] => {
    const filas: string[][] = [];
    for (let i = 0; i < pedido.platos.length; ++i) {
      if (i === 0) {
        filas.push([pedido.persona.nombre, pedido.persona.codigo, pedido.platos[i].nombre, String(pedido.platos[i].cantidad)]);
      } else {
        filas.push(["", "", pedido.platos[i].nombre, String(pedido.platos[i].cantidad)]);
      }
    }
    if (filas.length === 0) {
      filas.push([pedido.persona.nombre, pedido.persona.codigo, "sin platos", ""]);
    }
    return tabla(["Cliente", "Codigo", "Producto", "Cantidad"], filas);
  };
  const mostrarCola = (): string[] => {
    const salida: string[] = ["", ...mostrarSeccion("Cola")];
    if (largoCola() === 0) {
      salida.push(...cajaTexto("Cola vacia"));
      return salida;
    }
    for (let i = 0; i < largoCola(); ++i) {
      const pedido = pedidoEn(i);
      const filas: string[][] = [];
      for (let p = 0; p < pedido.platos.length; ++p) {
        if (p === 0) {
          filas.push([String(i), pedido.persona.nombre, pedido.persona.codigo, pedido.platos[p].nombre, String(pedido.platos[p].cantidad)]);
        } else {
          filas.push(["", "", "", pedido.platos[p].nombre, String(pedido.platos[p].cantidad)]);
        }
      }
      if (filas.length === 0) {
        filas.push([String(i), pedido.persona.nombre, pedido.persona.codigo, "sin platos", ""]);
      }
      salida.push(...tabla(["Pedido", "Cliente", "Codigo", "Producto", "Cantidad"], filas));
    }
    return salida;
  };
    const cargarDemoCola = (): void => {
    // p como en burbuja: dos pedidos de prueba sin teclear el alta.
    vaciarCola();
    motor.matricula = [];
    motor.historial = [];
    const crearPedido = (nombre: string, codigo: string, producto: string, cantidad: number): PedidoGuardado => ({
      persona: { nombre, codigo },
      platos: [{ nombre: producto, cantidad }],
      cantidad_platos: 1,
    });
    agregarPedido(crearPedido("Ana Torres", "1000000001", "Pan", 2));
    agregarPedido(crearPedido("Luis Gomez", "1000000002", "Leche", 1));
  };
const verMenu = (): void => {
    limpiar();
    agregar(...cartelTitulo(titulo));
    agregar(...vistaPreviaCola());
    agregar("  1 Guardar pedido", "  2 Desencolar pedido", "  3 Mostrar pedido a revisar", "  4 Vaciar cola de pedidos", "  0 Salir");
    motor.indicacion = "Opcion: ";
    motor.estado = "MENU";
    motor.operacion = "menu";
  };
  const pausar = (continuacion: () => void): void => {
    motor.indicacion = "Presione Enter para regresar al menu...";
    motor.estado = "PAUSA";
    motor.continuacion = continuacion;
  };
  const pedirPersona = (): void => {
    motor.indicacion = "Nombre (solo letras): ";
    motor.estado = "PEDIDO_NOMBRE";
    motor.operacion = motor.modo === "inicio" ? "crear" : "encolar";
  };
  const iniciar = (): void => {
    motor.lineas = [];
    vaciarCola();
    motor.matricula = [];
    motor.historial = [];
    motor.terminado = false;
    motor.modo = "opcion1";
    motor.indice = 0;
    motor.total = 0;
    motor.pedido = null;
    motor.platoActual = null;
    motor.traza = [];
    motor.operacion = "menu";
    verMenu();
  };
  const iniciarPedido = (conCabecera: boolean): void => {
    motor.pedido = { persona: { nombre: "", codigo: "" }, platos: [], total: 0, conCabecera, indicePlato: 0 };
    pedirPersona();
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
      case "CANTIDAD_INICIAL": {
        // Estado legacy: la cola ahora arranca vacía e inicia() va directo al menú.
        // Se conserva por compatibilidad con sesiones guardadas.
        agregar(eco);
        if (linea === "p" || linea === "P") {
          cargarDemoCola();
          motor.operacion = "menu";
          verMenu();
          agregar("  Datos de prueba insertados: 2 pedidos.");
          break;
        }
        motor.operacion = "crear";
        const valor = leerEntero(linea);
        if (valor === null) {
          motor.indicacion = "Numero invalido, intente de nuevo: ";
          break;
        }
        verMenu();
        break;
      }
      case "PEDIDO_NOMBRE": {
        agregar(eco);
        motor.operacion = motor.modo === "inicio" ? "crear" : "encolar";
        // pedirPersona/iniciarPedido siempre dejan motor.pedido armado antes de este estado.
        if (soloLetras(linea)) {
          motor.pedido!.persona.nombre = linea;
          motor.indicacion = "Codigo (10 digitos): ";
          motor.estado = "PEDIDO_CODIGO";
        } else {
          anotar("Nombre invalido.");
          motor.indicacion = "Nombre (solo letras): ";
        }
        break;
      }
      case "PEDIDO_CODIGO": {
        agregar(eco);
        motor.operacion = motor.modo === "inicio" ? "crear" : "encolar";
        if (esCodigoValido(linea)) {
          motor.pedido!.persona.codigo = linea;
          motor.indicacion = `Cantidad de platos (1..${PEDIDOS_MAXIMO}): `;
          motor.estado = "PEDIDO_LINEAS";
        } else {
          anotar("Codigo invalido.");
          motor.indicacion = "Codigo (10 digitos): ";
        }
        break;
      }
      case "PEDIDO_LINEAS": {
        agregar(eco);
        motor.operacion = motor.modo === "inicio" ? "crear" : "encolar";
        const valor = leerEntero(linea);
        if (valor === null) {
          motor.indicacion = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (valor >= 1 && valor <= PEDIDOS_MAXIMO) {
          motor.pedido!.total = valor;
          motor.pedido!.indicePlato = 0;
          motor.platoActual = { nombre: "", cantidad: 0 };
          if (valor > 1) {
            agregar("", `Plato 1 de ${valor} ${barraProgreso(1, valor)}`);
          }
          motor.indicacion = "Producto (solo letras): ";
          motor.estado = "LINEA_NOMBRE";
        } else {
          anotar("Cantidad invalida.");
          motor.indicacion = `Cantidad de platos (1..${PEDIDOS_MAXIMO}): `;
        }
        break;
      }
      case "LINEA_NOMBRE": {
        agregar(eco);
        motor.operacion = motor.modo === "inicio" ? "crear" : "encolar";
        if (soloLetras(linea)) {
          motor.platoActual!.nombre = linea;
          motor.indicacion = "Cantidad (>0): ";
          motor.estado = "LINEA_CANTIDAD";
        } else {
          anotar("Nombre invalido.");
          motor.indicacion = "Producto (solo letras): ";
        }
        break;
      }
      case "LINEA_CANTIDAD": {
        agregar(eco);
        motor.operacion = motor.modo === "inicio" ? "crear" : "encolar";
        const valor = leerEntero(linea);
        if (valor === null) {
          motor.indicacion = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (valor > 0) {
          motor.platoActual!.cantidad = valor;
          motor.pedido!.platos.push(motor.platoActual!);
          motor.pedido!.indicePlato++;
          if (motor.pedido!.indicePlato < motor.pedido!.total) {
            motor.platoActual = { nombre: "", cantidad: 0 };
            agregar("", `Plato ${motor.pedido!.indicePlato + 1} de ${motor.pedido!.total} ${barraProgreso(motor.pedido!.indicePlato + 1, motor.pedido!.total)}`);
            motor.indicacion = "Producto (solo letras): ";
            motor.estado = "LINEA_NOMBRE";
          } else {
            const guardado: PedidoGuardado = { persona: motor.pedido!.persona, platos: motor.pedido!.platos, cantidad_platos: motor.pedido!.platos.length };
            motor.pedido = null;
            motor.platoActual = null;
            if (!esLista && largoCola() >= TOPE_COLA) anotar("Cola llena.");
            else {
              agregarPedido(guardado);
              motor.traza.push({ operacion: "encolar", paso: "apilar", parametros: { pedido: guardado.persona.nombre }, nota: "apilar al fondo" });
              motor.traza.push({ operacion: "encolar", paso: "fin", nota: "encolar guarda al fondo" });
              anotar("Pedido guardado.");
            }
            pausar(() => verMenu());
          }
        } else {
          anotar("Cantidad invalida.");
          motor.indicacion = "Cantidad (>0): ";
        }
        break;
      }
      case "MENU": {
        agregar(eco);
        if (linea === "p" || linea === "P") {
          cargarDemoCola();
          anotar("Datos de prueba insertados.");
          agregar(...mostrarCola());
          pausar(() => verMenu());
          break;
        }
        const valor = leerEntero(linea);
        if (valor === null) {
          motor.indicacion = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (valor === 0) {
          vaciarCola();
          motor.matricula = [];
          motor.historial = [];
          motor.lineas = [];
          agregar("Programa terminado. [Enter] reinicia · ← → cambian de diapositiva");
          motor.indicacion = "";
          motor.terminado = true;
          motor.estado = "FIN";
          return;
        }
        if (valor === 1) {
          motor.traza = [];
          if (!esLista && largoCola() >= TOPE_COLA) {
            motor.operacion = "encolar";
            motor.traza.push({ operacion: "encolar", paso: "cond-llena", condicion: false, nota: "cola llena: termina en el if" });
            anotar("Cola llena.");
            pausar(() => verMenu());
          } else {
            motor.modo = "opcion1";
            motor.operacion = "encolar";
            motor.indicacion = "";
            iniciarPedido(false);
          }
        } else if (valor === 2) {
          motor.traza = [];
          motor.operacion = "desencolar";
          motor.traza.push({ operacion: "desencolar", paso: "cond-vacia", condicion: largoCola() > 0, nota: largoCola() === 0 ? "cola vacía: termina en el if" : "hay pedidos: sigue" });
          if (largoCola() === 0) {
            anotar("Cola vacia.");
          } else {
            const pedido = retirarPedido()!;
            motor.traza.push({ operacion: "desencolar", paso: "frente", nota: `frente: ${pedido.persona.nombre}` });
            motor.traza.push({ operacion: "desencolar", paso: "desapilar", nota: "desapilar del frente" });
            motor.traza.push({ operacion: "desencolar", paso: "longitud", nota: `longitud: ${largoCola()} (O(1))` });
            anotar("Desencolado:");
            agregar(...textoPedido(pedido));
            motor.traza.push({ operacion: "desencolar", paso: "fin", nota: "desencolar atiende el frente" });
          }
          pausar(() => verMenu());
        } else if (valor === 3) {
          motor.traza = [];
          motor.operacion = "ver_frente";
          motor.traza.push({ operacion: "ver_frente", paso: "cond-vacia", condicion: largoCola() > 0, nota: largoCola() === 0 ? "cola vacía: termina en el if" : "hay pedidos: sigue" });
          if (largoCola() === 0) {
            anotar("Cola vacia.");
          } else {
            motor.traza.push({ operacion: "ver_frente", paso: "mostrar", nota: `frente: ${pedidoFrente().persona.nombre}` });
            anotar("Pedido a revisar:");
            agregar(...textoPedido(pedidoFrente()));
            motor.traza.push({ operacion: "ver_frente", paso: "fin", nota: "ver_frente no muta la cola" });
          }
          pausar(() => verMenu());
        } else if (valor === 4) {
          motor.traza = [];
          motor.operacion = "vaciar";
          motor.traza.push({ operacion: "vaciar", paso: "cond-vacia", condicion: largoCola() > 0, nota: largoCola() === 0 ? "cola vacía: nada que vaciar." : "hay pedidos: se vacía." });
          if (largoCola() === 0) {
            anotar("Cola vacia.");
          } else {
            vaciarCola();
            motor.traza.push({ operacion: "vaciar", paso: "frente_cero", nota: "frente = 0" });
            motor.traza.push({ operacion: "vaciar", paso: "long_cero", nota: "longitud = 0 (O(1))" });
            motor.traza.push({ operacion: "vaciar", paso: "fin", nota: "vaciar_cola deja la vista vacía en O(1)" });
            anotar("Cola vaciada.");
          }
          pausar(() => verMenu());
        } else {
          anotar("Opcion invalida.");
          pausar(() => verMenu());
        }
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
      return {
        lineas: [...motor.lineas], indicacion: motor.indicacion, estado: motor.estado, terminado: motor.terminado, operacion: motor.operacion,
        pedidos: listarPedidos().map((pedido) => ({ persona: { ...pedido.persona }, cantidad: pedido.platos.length })),
        matricula: motor.matricula.map((curso) => ({ ...curso })),
        // La cola nunca apila historial (siempre []): se copia tal cual.
        historial: [...motor.historial],
        traza: motor.traza.map((paso) => ({ ...paso, parametros: paso.parametros ? { ...paso.parametros } : undefined })),
      };
    },
  };
}
export function operacionPila(estado: string, ultimaOperacion?: string): OperacionPila {
  if (estado === "ELEGIR_CURSO") return "apilar";
  if (estado === "ELEGIR_CASILLA") return "apilar";
  if (estado === "CONFIRMAR_VACIADO") return "apilar";
  if (estado === "PAUSA" || estado === "FIN") return (ultimaOperacion as OperacionPila) || "menu";
  return "menu";
}
export function operacionCola(estado: string, ultimaOperacion?: string): OperacionCola {
  if (estado === "CANTIDAD_INICIAL") return "crear";
  if (typeof estado === "string" && (estado.indexOf("PEDIDO_") === 0 || estado.indexOf("LINEA_") === 0)) return (ultimaOperacion as OperacionCola) || "crear";
  if (estado === "PAUSA" || estado === "FIN") return (ultimaOperacion as OperacionCola) || "menu";
  return "menu";
}
export const ETIQUETAS_ESTADO_PILA_COLA: Record<string, string> = {
  CANTIDAD_INICIAL: "pidiendo cantidad inicial",
  PEDIDO_NOMBRE: "ingresando persona",
  PEDIDO_CODIGO: "ingresando código",
  PEDIDO_LINEAS: "ingresando n° de platos",
  LINEA_NOMBRE: "ingresando producto",
  LINEA_CANTIDAD: "ingresando cantidad",
  MENU: "menú principal",
  ELEGIR_CURSO: "eligiendo curso",
  ELEGIR_CASILLA: "eligiendo casilla",
  CONFIRMAR_VACIADO: "confirmando vaciado",
  PAUSA: "pausa del menú",
  FIN: "programa terminado",
};
