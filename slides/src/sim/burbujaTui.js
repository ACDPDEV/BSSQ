const MAX = 5000;
const trim = (s) => s.replace(/^[ \t\r]+|[ \t\r]+$/g, "");
function parseEntero(texto) {
  if (!/^[+-]?\d+$/.test(texto)) return null;
  const v = Number(texto);
  if (!Number.isSafeInteger(v)) return null;
  return v;
}
function parseFlotante(texto) {
  if (texto.length === 0) return null;
  let punto = false;
  let digito = false;
  for (const ch of texto) {
    if (ch >= "0" && ch <= "9") digito = true;
    else if (ch === ".") {
      if (punto) return null;
      punto = true;
    } else return null;
  }
  if (!digito) return null;
  const v = Number(texto);
  if (!Number.isFinite(v)) return null;
  return v;
}
const fmt = (v) => String(v);
const soloLetras = (t) => t.length > 0 && [...t].every((ch) => ch === " " || /\p{L}/u.test(ch)) && [...t].some((ch) => /\p{L}/u.test(ch));
const codigoValido = (c) => c.length === 10 && /^[0-9]+$/.test(c);
export function titulo(texto) {
  const borde = "#".repeat(texto.length + 4);
  return ["", borde, `# ${texto} #`, borde];
}
export function createTui(variant) {
  const isLista = variant === "lista";
  const title = isLista ? "Burbuja Notas (lista)" : "Burbuja Notas (arreglo)";
  const S = {
    lines: [], prompt: "", datos: [],
    state: "INIT_CANT", idx: 0, total: 0,
    est: null, casilla: 0, after: null, ended: false,
  };
  const push = (...ls) => {
    for (const l of ls) {
      const parts = String(l).split("\n");
      for (const p of parts) S.lines.push(p);
    }
  };
  const clear = () => {
    S.lines = [];
  };
  const previa = () => {
    const n = S.datos.length;
    const lim = Math.min(n, 6);
    let s = `  Notas [${n}]: `;
    s += S.datos.slice(0, lim).map((e) => fmt(e.promedio)).join(", ");
    if (n > lim) s += "...";
    return s;
  };
  const detalle = () => {
    if (S.datos.length === 0) return ["  Lista vacia."];
    return S.datos.map((e, i) => `  [${i}] ${e.nombre} | ${e.codigo} | ${fmt(e.promedio)}`);
  };
  const cuantiles = () => {
    const n = S.datos.length;
    const tercio = Math.floor(n / 3);
    const quinto = Math.floor(n / 5);
    const out = [""];
    out.push(`# Tercio superior (${tercio}):`);
    out.push(`# ${"-".repeat(`Tercio superior (${tercio}):`.length)}`);
    if (tercio === 0) out.push("  Muy pocos datos.");
    else for (let p = n - tercio; p < n; p++) out.push(`  - ${S.datos[p].nombre} | ${fmt(S.datos[p].promedio)}`);
    out.push("");
    out.push(`# Quinto superior (${quinto}):`);
    out.push(`# ${"-".repeat(`Quinto superior (${quinto}):`.length)}`);
    if (quinto === 0) out.push("  Muy pocos datos.");
    else for (let p = n - quinto; p < n; p++) out.push(`  - ${S.datos[p].nombre} | ${fmt(S.datos[p].promedio)}`);
    return out;
  };
  const insertarDemo = () => {
    const NOM = ["Ana", "Bruno", "Carla", "Diego", "Elena", "Fabio", "Gaby", "Hugo", "Iris", "Julio", "Karen", "Luis"];
    const APE = ["Torres", "Quispe", "Ramos", "Flores", "Vargas", "Castillo", "Mendoza", "Aguilar", "Rios", "Paredes", "Soto", "Chavez"];
    const usados = new Set();
    const arr = [];
    while (arr.length < 10) {
      const nombre = `${NOM[Math.floor(Math.random() * NOM.length)]} ${APE[Math.floor(Math.random() * APE.length)]}`;
      if (usados.has(nombre)) continue;
      usados.add(nombre);
      const codigo = String(1 + Math.floor(Math.random() * 9)) + Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join("");
      const promedio = 6 + Math.floor(Math.random() * 15);
      arr.push({ nombre, codigo, promedio });
    }
    arr.sort((x, y) => x.promedio - y.promedio);
    [arr[1], arr[3]] = [arr[3], arr[1]];
    [arr[6], arr[8]] = [arr[8], arr[6]];
    const room = isLista ? arr.length : Math.max(0, MAX - S.datos.length);
    const add = arr.slice(0, room);
    for (const e of add) S.datos.push(e);
    return add.length;
  };
  const ordenar = () => {
    const a = S.datos;
    if (isLista) {
      if (a.length === 0) return;
      let hubo;
      do {
        hubo = false;
        for (let i = 0; i + 1 < a.length; i++) {
          if (a[i + 1].promedio < a[i].promedio) {
            const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
            hubo = true;
          }
        }
      } while (hubo);
    } else {
      for (let pasada = 0; pasada < a.length; pasada++) {
        let hubo = false;
        for (let c = 0; c + 1 < a.length - pasada; c++) {
          if (a[c + 1].promedio < a[c].promedio) {
            const t = a[c]; a[c] = a[c + 1]; a[c + 1] = t;
            hubo = true;
          }
        }
        if (!hubo) break;
      }
    }
  };
  const menu = () => {
    clear();
    push(...titulo(title));
    push(previa());
    push("  1 Ordenar", "  2 Mostrar", "  3 Modificar", "  0 Salir");
    S.prompt = "Opcion: ";
    S.state = "MENU";
  };
  const modMenu = () => {
    clear();
    push(...titulo(title));
    push(previa());
    push("  a Reescribir", "  b Insertar", "  c Borrar", "  d Vaciar", "  0 Volver");
    S.prompt = "Opcion: ";
    S.state = "MOD";
  };
  const pausa = (after) => {
    S.prompt = "Presione Enter para regresar al menu...";
    S.state = "PAUSA";
    S.after = after;
  };
  const pedirEstudiante = () => {
    S.est = { nombre: "", codigo: "", promedio: 0 };
    S.prompt = "Nombre (solo letras): ";
    S.state = "EST_NOMBRE";
  };
  const boot = () => {
    S.lines = [];
    S.datos = [];
    S.ended = false;
    push(...titulo(title));
    S.prompt = "Cantidad inicial (0 para empezar vacio): ";
    S.state = "INIT_CANT";
  };
  const ingresarSiguiente = () => {
    if (S.idx < S.total) {
      push("", `--- Estudiante ${S.idx + 1} de ${S.total} ---`);
      pedirEstudiante();
    } else {
      menu();
    }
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
      case "INIT_CANT":
      case "MOD_RECANT": {
        push(echo);
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (S.state === "INIT_CANT") {
          if (v < 0) {
            say("Cantidad invalida.");
            S.prompt = "Cantidad inicial (0 para empezar vacio): ";
            break;
          }
          let cantidad = v;
          if (!isLista && cantidad > MAX) {
            say(`Tope ${MAX}, se cargan ${MAX}.`);
            cantidad = MAX;
          }
          S.idx = 0;
          S.total = cantidad;
          S.prompt = "";
          ingresarSiguiente();
        } else {
          if (v < 0) {
            say("Cantidad invalida.");
            S.prompt = "Cantidad inicial (0 para empezar vacio): ";
            break;
          }
          let nueva = v;
          if (!isLista && nueva > MAX) nueva = MAX;
          S.datos = [];
          S.idx = 0;
          S.total = nueva;
          S.prompt = "";
          S.state = "INGRESO";
          ingresarSiguiente();
        }
        break;
      }
      case "EST_NOMBRE": {
        push(echo);
        if (soloLetras(linea)) {
          S.est.nombre = linea;
          S.prompt = "Codigo (10 digitos): ";
          S.state = "EST_CODIGO";
        } else {
          say("Nombre invalido.");
          S.prompt = "Nombre (solo letras): ";
        }
        break;
      }
      case "EST_CODIGO": {
        push(echo);
        if (codigoValido(linea)) {
          S.est.codigo = linea;
          S.prompt = "Promedio (0 a 20): ";
          S.state = "EST_PROMEDIO";
        } else {
          say("Codigo invalido.");
          S.prompt = "Codigo (10 digitos): ";
        }
        break;
      }
      case "EST_PROMEDIO": {
        push(echo);
        const v = parseFlotante(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (v < 0 || v > 20) {
          say("Promedio invalido.");
          S.prompt = "Promedio (0 a 20): ";
          break;
        }
        S.est.promedio = v;
        if (S.state === "EST_PROMEDIO" && S.pendingInsert !== undefined && S.pendingInsert !== null) {
          const cas = S.pendingInsert;
          S.pendingInsert = null;
          if (!isLista && S.datos.length >= MAX) say("No se pudo insertar.");
          else {
            S.datos.splice(cas, 0, S.est);
            say("Insertado.");
          }
          S.est = null;
          pausa(() => modMenu());
          break;
        }
        S.datos.push(S.est);
        S.est = null;
        S.idx++;
        if (S.idx < S.total) {
          push("", `--- Estudiante ${S.idx + 1} de ${S.total} ---`);
          pedirEstudiante();
        } else if (S.returnTo === "MOD_RECANT") {
          S.returnTo = null;
          pausa(() => modMenu());
        } else {
          menu();
        }
        break;
      }
      case "MENU": {
        push(echo);
        if (linea === "p" || linea === "P") {
          insertarDemo();
          say("Datos de prueba insertados.");
          push(...detalle());
          pausa(() => menu());
          break;
        }
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (v === 0) {
          S.datos = [];
          S.lines = [];
          push("Programa terminado. [Enter] reinicia · ← → cambian de diapositiva");
          S.prompt = "";
          S.ended = true;
          S.state = "END";
          return;
        }
        if (v === 1) {
          ordenar();
          push(...detalle());
          pausa(() => menu());
        } else if (v === 2) {
          push(...detalle(), ...cuantiles());
          pausa(() => menu());
        } else if (v === 3) {
          modMenu();
        } else {
          say("Opcion invalida.");
          pausa(() => menu());
        }
        break;
      }
      case "MOD": {
        push(echo);
        if (linea === "0") {
          menu();
        } else if (linea === "a" || linea === "A") {
          S.datos = [];
          S.prompt = "Cantidad inicial (0 para empezar vacio): ";
          S.state = "MOD_RECANT";
          S.returnTo = "MOD_RECANT";
        } else if (linea === "b" || linea === "B") {
          push(...detalle());
          S.prompt = `Casilla (0..${S.datos.length}): `;
          S.state = "INS_CASILLA";
        } else if (linea === "c" || linea === "C") {
          push(...detalle());
          if (S.datos.length === 0) {
            pausa(() => modMenu());
          } else {
            S.prompt = `Casilla (0..${S.datos.length - 1}): `;
            S.state = "DEL_CASILLA";
          }
        } else if (linea === "d" || linea === "D") {
          S.prompt = "Vaciar todo (s/n): ";
          S.state = "VAC_CONFIRM";
        } else {
          say("Opcion invalida.");
          pausa(() => modMenu());
        }
        break;
      }
      case "INS_CASILLA": {
        push(echo);
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (v >= 0 && v <= S.datos.length) {
          S.pendingInsert = v;
          pedirEstudiante();
        } else {
          say("Casilla invalida.");
          S.prompt = `Casilla (0..${S.datos.length}): `;
        }
        break;
      }
      case "DEL_CASILLA": {
        push(echo);
        const v = parseEntero(linea);
        if (v === null) {
          S.prompt = "Numero invalido, intente de nuevo: ";
          break;
        }
        if (v >= 0 && v < S.datos.length) {
          const b = S.datos.splice(v, 1)[0];
          say(`Borrado: ${b.nombre}`);
          pausa(() => modMenu());
        } else {
          say("Casilla invalida.");
          S.prompt = `Casilla (0..${S.datos.length - 1}): `;
        }
        break;
      }
      case "VAC_CONFIRM": {
        push(echo);
        if (linea === "s" || linea === "S") {
          S.datos = [];
          say("Lista vaciada.");
          pausa(() => modMenu());
        } else if (linea === "n" || linea === "N") {
          say("Sin cambios.");
          pausa(() => modMenu());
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
      return { lines: [...S.lines], prompt: S.prompt, state: S.state, datos: S.datos.map((e) => ({ ...e })), ended: S.ended };
    },
  };
}
export const STATE_LABEL = {
  INIT_CANT: "pidiendo cantidad inicial",
  EST_NOMBRE: "ingresando nombre",
  EST_CODIGO: "ingresando código",
  EST_PROMEDIO: "ingresando promedio",
  MENU: "menú principal",
  MOD: "menú modificar",
  MOD_RECANT: "reescribiendo cantidad",
  INS_CASILLA: "insertando: casilla",
  DEL_CASILLA: "borrando: casilla",
  VAC_CONFIRM: "confirmando vaciado",
  PAUSA: "pausa del menú",
  END: "programa terminado",
};
