const COLA_MAX = 64;
const PILA_MAX = 64;
const MAT_MAX = 8;
const trim = (s) => s.replace(/^[ \t\r]+|[ \t\r]+$/g, "");
function parseEntero(texto) {
  if (!/^[+-]?\d+$/.test(texto)) return null;
  const v = Number(texto);
  if (!Number.isSafeInteger(v)) return null;
  return v;
}
const soloLetras = (t) => t.length > 0 && [...t].every((ch) => ch === " " || /\p{L}/u.test(ch)) && [...t].some((ch) => /\p{L}/u.test(ch));
const codigoValido = (c) => c.length === 10 && /^[0-9]+$/.test(c);
const CATALOGO = [
  { id: 1, nombre: "Matematica", profesor: "Ana Perez", inicio: ["Lunes", 8, 0], fin: ["Lunes", 10, 0], creditos: 4 },
  { id: 2, nombre: "Fisica", profesor: "Luis Gomez", inicio: ["Martes", 9, 0], fin: ["Martes", 11, 0], creditos: 4 },
  { id: 3, nombre: "Programacion", profesor: "Maria Ruiz", inicio: ["Miercoles", 10, 0], fin: ["Miercoles", 12, 0], creditos: 5 },
  { id: 4, nombre: "Historia", profesor: "Pedro Diaz", inicio: ["Jueves", 8, 0], fin: ["Jueves", 10, 0], creditos: 3 },
  { id: 5, nombre: "Quimica", profesor: "Laura Torres", inicio: ["Viernes", 9, 0], fin: ["Viernes", 11, 0], creditos: 4 },
  { id: 6, nombre: "Ingles", profesor: "Carlos Vega", inicio: ["Lunes", 14, 0], fin: ["Lunes", 16, 0], creditos: 2 },
  { id: 7, nombre: "Arte", profesor: "Rosa Lima", inicio: ["Martes", 14, 0], fin: ["Martes", 16, 0], creditos: 3 },
  { id: 8, nombre: "Musica", profesor: "Juan Paredes", inicio: ["Miercoles", 14, 0], fin: ["Miercoles", 16, 0], creditos: 2 },
];
const dh = ([d, h, m]) => `${d} ${h}:${m}`;
const cursoLinea = (c) => `  ${c.id} ${c.nombre} | ${c.profesor} | ${dh(c.inicio)} - ${dh(c.fin)} | ${c.creditos}`;
export function titulo(texto) {
  const borde = "#".repeat(texto.length + 4);
  return ["", borde, `# ${texto} #`, borde];
}
export function createPila(variant) {
  const isLista = String(variant).includes("lista");
  const title = isLista ? "Pila (lista)" : "Pila (arreglo)";
  const S = {
    lines: [], prompt: "", state: "MENU",
    cola: [], matricula: [], historial: [],
    after: null, ended: false,
  };
  const push = (...ls) => {
    for (const l of ls) for (const p of String(l).split("\n")) S.lines.push(p);
  };
  const clear = () => {
    S.lines = [];
  };
  const previaMat = () => {
    if (S.matricula.length === 0) return `  Matricula [0]: vacia`;
    let s = `  Matricula [${S.matricula.length}]: ${S.matricula[0].nombre}`;
    if (S.matricula.length > 1) s += "...";
    return s;
  };
  const previaHist = () => {
    if (S.historial.length === 0) return `  Historial [0]: vacio`;
    return `  Historial [${S.historial.length}]: ${S.historial[S.historial.length - 1].accion}`;
  };
  const detalleMat = () => {
    const out = ["", "# Matricula", "# ---------"];
    if (S.matricula.length === 0) {
      out.push("  Matricula vacia.");
      return out;
    }
    S.matricula.forEach((c, i) => out.push(`  [${i}] ${cursoLinea(c).slice(2)}`));
    return out;
  };
  const catalogo = () => {
    const out = ["", "# Catalogo:", `# ${"-".repeat("Catalogo:".length)}`];
    CATALOGO.forEach((c) => out.push(cursoLinea(c)));
    return out;
  };
  const menu = () => {
    clear();
    push(...titulo(title));
    push(previaMat(), previaHist());
    push("  1 Matricularse", "  2 Desmatricularse", "  3 Vaciar matriculas", "  4 Deshacer matricula", "  5 Mostrar matricula", "  0 Salir");
    S.prompt = "Opcion: ";
    S.state = "MENU";
  };
  const pausa = (after) => {
    S.prompt = "Presione Enter para regresar al menu...";
    S.state = "PAUSA";
    S.after = after;
  };
  const boot = () => {
    S.lines = [];
    S.cola = [];
    S.matricula = [];
    S.historial = [];
    S.ended = false;
    menu();
  };
  const apilarHist = (accion) => {
    if (S.historial.length >= PILA_MAX) return false;
    S.historial.push({ accion, estado: S.matricula.map((c) => ({ ...c })) });
    return true;
  };
  function submit(raw) {
    if (S.ended) {
      boot();
      return;
    }
    const linea = trim(raw);
    const echo = S.prompt + raw;
    const say = (l) => push(l);
    switch (S.state) {
      case "MENU": {
        push(echo);
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (v === 0) {
          S.cola = [];
          S.matricula = [];
          S.historial = [];
          S.lines = [];
          push("Programa terminado. [Enter] reinicia · ← → cambian de diapositiva");
          S.prompt = "";
          S.ended = true;
          S.state = "END";
          return;
        }
        if (v === 1) {
          push(...catalogo());
          S.prompt = "Id de curso: ";
          S.state = "MAT_ID";
        } else if (v === 2) {
          push(...detalleMat());
          if (S.matricula.length === 0) {
            pausa(() => menu());
          } else {
            S.prompt = `Casilla (0..${S.matricula.length - 1}): `;
            S.state = "DESMAT_CASILLA";
          }
        } else if (v === 3) {
          if (S.matricula.length === 0) {
            say("Sin cambios.");
            pausa(() => menu());
          } else {
            S.prompt = "Vaciar matriculas (s/n): ";
            S.state = "VAC_CONFIRM";
          }
        } else if (v === 4) {
          if (S.historial.length === 0) {
            say("Sin historial.");
          } else {
            const ant = S.historial.pop();
            S.matricula = ant.estado.map((c) => ({ ...c }));
            say(`Deshecho: ${ant.accion}`);
          }
          pausa(() => menu());
        } else if (v === 5) {
          push(...detalleMat());
          pausa(() => menu());
        } else {
          say("Opcion invalida.");
          pausa(() => menu());
        }
        break;
      }
      case "MAT_ID": {
        push(echo);
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        const elegido = CATALOGO.find((c) => c.id === v) || null;
        if (elegido === null) say("Curso no existe.");
        else if (S.matricula.some((c) => c.id === v)) say("Ya matriculado.");
        else if (S.matricula.length >= MAT_MAX) say("Matricula llena.");
        else if (!apilarHist("Matricular curso")) say("Historial lleno, sin cambios.");
        else {
          S.matricula.push({ ...elegido });
          say("Matriculado.");
        }
        pausa(() => menu());
        break;
      }
      case "DESMAT_CASILLA": {
        push(echo);
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (v >= 0 && v < S.matricula.length) {
          if (!apilarHist("Desmatricular curso")) {
            say("Historial lleno, sin cambios.");
          } else {
            const [ret] = S.matricula.splice(v, 1);
            say(`Desmatriculado: ${ret.nombre}`);
          }
          pausa(() => menu());
        } else {
          say("Casilla invalida.");
          S.prompt = `Casilla (0..${S.matricula.length - 1}): `;
        }
        break;
      }
      case "VAC_CONFIRM": {
        push(echo);
        if (linea === "s" || linea === "S") {
          if (!apilarHist("Vaciar matriculas")) say("Historial lleno, sin cambios.");
          else {
            S.matricula = [];
            say("Matriculas vaciadas.");
          }
          pausa(() => menu());
        } else if (linea === "n" || linea === "N") {
          say("Sin cambios.");
          pausa(() => menu());
        } else {
          S.prompt = "Confirme (s/n): ";
        }
        break;
      }
      case "PAUSA": {
        const fn = S.after;
        S.after = null;
        S.prompt = "";
        if (fn) fn();
        break;
      }
      default:
        break;
    }
  }
  boot();
  return {
    submit,
    snapshot() {
      return {
        lines: [...S.lines], prompt: S.prompt, state: S.state, ended: S.ended,
        cola: S.cola.map((p) => ({ persona: { ...p.persona }, n: p.lineas.length })),
        matricula: S.matricula.map((c) => ({ ...c })),
        historial: S.historial.map((h) => h.accion),
      };
    },
  };
}
export function createCola(variant) {
  const isLista = String(variant).includes("lista");
  const title = isLista ? "Cola (lista)" : "Cola (arreglo)";
  const S = {
    lines: [], prompt: "", state: "INIT_CANT",
    cola: [], matricula: [], historial: [],
    idx: 0, total: 0, ped: null, linea: null, casilla: 0, after: null, ended: false,
  };
  const push = (...ls) => {
    for (const l of ls) for (const p of String(l).split("\n")) S.lines.push(p);
  };
  const clear = () => {
    S.lines = [];
  };
  const previaCola = () => {
    if (S.cola.length === 0) return `  Pedidos [0]: vacia`;
    const f = S.cola[0];
    return `  Pedidos [${S.cola.length}]: frente ${f.persona.nombre} | ${f.persona.codigo}`;
  };
  const detalleCola = () => {
    const out = ["", "# Cola", "# ----"];
    if (S.cola.length === 0) {
      out.push("  Cola vacia.");
      return out;
    }
    S.cola.forEach((p, i) => {
      out.push(`  Pedido ${i}: ${p.persona.nombre} | ${p.persona.codigo}`);
      p.lineas.forEach((l) => out.push(`    - ${l.nombre} x ${l.cantidad}`));
    });
    return out;
  };
  const pedidoTexto = (p) => {
    const out = [`${p.persona.nombre} | ${p.persona.codigo}`];
    p.lineas.forEach((l) => out.push(`  - ${l.nombre} x ${l.cantidad}`));
    return out;
  };
  const menu = () => {
    clear();
    push(...titulo(title));
    push(previaCola());
    push("  1 Guardar pedido", "  2 Desempaquetar", "  3 Mostrar cola", "  0 Salir");
    S.prompt = "Opcion: ";
    S.state = "MENU";
  };
  const pausa = (after) => {
    S.prompt = "Presione Enter para regresar al menu...";
    S.state = "PAUSA";
    S.after = after;
  };
  const pedirPersona = () => {
    S.prompt = "Nombre (solo letras): ";
    S.state = "PED_NOMBRE";
  };
  const boot = () => {
    S.lines = [];
    S.cola = [];
    S.matricula = [];
    S.historial = [];
    S.ended = false;
    push(...titulo(title));
    S.prompt = "Cantidad inicial (0 para empezar vacio): ";
    S.state = "INIT_CANT";
  };
  const empezarPedido = (conCabecera) => {
    S.ped = { persona: { nombre: "", codigo: "" }, lineas: [], total: 0, conCabecera };
    pedirPersona();
  };
  function submit(raw) {
    if (S.ended) {
      boot();
      return;
    }
    const linea = trim(raw);
    const echo = S.prompt + raw;
    const say = (l) => push(l);
    switch (S.state) {
      case "INIT_CANT": {
        push(echo);
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (v < 0) {
          say("Cantidad invalida.");
          S.prompt = "Cantidad inicial (0 para empezar vacio): ";
          break;
        }
        let cantidad = v;
        if (!isLista && cantidad > COLA_MAX) {
          say(`Tope ${COLA_MAX}, se cargan ${COLA_MAX}.`);
          cantidad = COLA_MAX;
        }
        S.idx = 0;
        S.total = cantidad;
        S.mode = "init";
        S.prompt = "";
        if (S.idx < S.total) {
          push("", `--- Pedido 1 de ${cantidad} ---`);
          empezarPedido(false);
        } else menu();
        break;
      }
      case "PED_NOMBRE": {
        push(echo);
        if (soloLetras(linea)) {
          S.ped.persona.nombre = linea;
          S.prompt = "Codigo (10 digitos): ";
          S.state = "PED_CODIGO";
        } else {
          say("Nombre invalido.");
          S.prompt = "Nombre (solo letras): ";
        }
        break;
      }
      case "PED_CODIGO": {
        push(echo);
        if (codigoValido(linea)) {
          S.ped.persona.codigo = linea;
          S.prompt = `Cantidad de lineas (1..10): `;
          S.state = "PED_NLIN";
        } else {
          say("Codigo invalido.");
          S.prompt = "Codigo (10 digitos): ";
        }
        break;
      }
      case "PED_NLIN": {
        push(echo);
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (v >= 1 && v <= 10) {
          S.ped.total = v;
          S.ped.li = 0;
          S.linea = { nombre: "", cantidad: 0 };
          push("", `--- Linea 1 de ${v} ---`);
          S.prompt = "Producto (solo letras): ";
          S.state = "LIN_NOMBRE";
        } else {
          say("Cantidad invalida.");
          S.prompt = `Cantidad de lineas (1..10): `;
        }
        break;
      }
      case "LIN_NOMBRE": {
        push(echo);
        if (soloLetras(linea)) {
          S.linea.nombre = linea;
          S.prompt = "Cantidad (>0): ";
          S.state = "LIN_CANT";
        } else {
          say("Nombre invalido.");
          S.prompt = "Producto (solo letras): ";
        }
        break;
      }
      case "LIN_CANT": {
        push(echo);
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (v > 0) {
          S.linea.cantidad = v;
          S.ped.lineas.push(S.linea);
          S.ped.li++;
          if (S.ped.li < S.ped.total) {
            S.linea = { nombre: "", cantidad: 0 };
            push("", `--- Linea ${S.ped.li + 1} de ${S.ped.total} ---`);
            S.prompt = "Producto (solo letras): ";
            S.state = "LIN_NOMBRE";
          } else {
            const ped = { persona: S.ped.persona, lineas: S.ped.lineas, cantidad_lineas: S.ped.lineas.length };
            S.ped = null;
            S.linea = null;
            if (S.mode === "init") {
              if (!isLista && S.cola.length >= COLA_MAX) {
                say("Cola llena.");
                menu();
              } else {
                S.cola.push(ped);
                S.idx++;
                if (S.idx < S.total) {
                  push("", `--- Pedido ${S.idx + 1} de ${S.total} ---`);
                  empezarPedido(false);
                } else menu();
              }
            } else {
              if (!isLista && S.cola.length >= COLA_MAX) say("Cola llena.");
              else {
                S.cola.push(ped);
                say("Pedido guardado.");
              }
              pausa(() => menu());
            }
          }
        } else {
          say("Cantidad invalida.");
          S.prompt = "Cantidad (>0): ";
        }
        break;
      }
      case "MENU": {
        push(echo);
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (v === 0) {
          S.cola = [];
          S.matricula = [];
          S.historial = [];
          S.lines = [];
          push("Programa terminado. [Enter] reinicia · ← → cambian de diapositiva");
          S.prompt = "";
          S.ended = true;
          S.state = "END";
          return;
        }
        if (v === 1) {
          if (!isLista && S.cola.length >= COLA_MAX) {
            say("Cola llena.");
            pausa(() => menu());
          } else {
            S.mode = "opt1";
            S.prompt = "";
            empezarPedido(false);
          }
        } else if (v === 2) {
          if (S.cola.length === 0) {
            say("Cola vacia.");
          } else {
            const p = S.cola.shift();
            say("Desempaquetado:");
            push(...pedidoTexto(p));
          }
          pausa(() => menu());
        } else if (v === 3) {
          push(...detalleCola());
          pausa(() => menu());
        } else {
          say("Opcion invalida.");
          pausa(() => menu());
        }
        break;
      }
      case "PAUSA": {
        const fn = S.after;
        S.after = null;
        S.prompt = "";
        if (fn) fn();
        break;
      }
      default:
        break;
    }
  }
  boot();
  return {
    submit,
    snapshot() {
      return {
        lines: [...S.lines], prompt: S.prompt, state: S.state, ended: S.ended,
        cola: S.cola.map((p) => ({ persona: { ...p.persona }, n: p.lineas.length })),
        matricula: S.matricula.map((c) => ({ ...c })),
        historial: S.historial.map((h) => h.accion),
      };
    },
  };
}
export const PC_STATE_LABEL = {
  INIT_CANT: "pidiendo cantidad inicial",
  PED_NOMBRE: "ingresando persona",
  PED_CODIGO: "ingresando código",
  PED_NLIN: "ingresando n° de líneas",
  LIN_NOMBRE: "ingresando producto",
  LIN_CANT: "ingresando cantidad",
  MENU: "menú principal",
  MAT_ID: "eligiendo curso",
  DESMAT_CASILLA: "eligiendo casilla",
  VAC_CONFIRM: "confirmando vaciado",
  PAUSA: "pausa del menú",
  END: "programa terminado",
};
