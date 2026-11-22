#pragma once
#include <cstdlib>
#include <iostream>
#include <string>
#include "arreglo/pila/base.h"
#include "arreglo/pila/operaciones.h"
#include "arreglo/cola/base.h"
#include "arreglo/cola/operaciones.h"
#include "lista/pila/base.h"
#include "lista/pila/operaciones.h"
#include "lista/cola/base.h"
#include "lista/cola/operaciones.h"

namespace vista {

inline bool hay_terminal() {
  const char* variable = std::getenv("TERM");
  if (variable == nullptr) return false;
  if (variable[0] == '\0') return false;
  std::string texto = variable;
  if (texto == "dumb") return false;
  return true;
}

inline void limpiar_pantalla() {
  if (!hay_terminal()) return;
#ifdef _WIN32
  std::system("cls");
#else
  std::system("clear");
#endif
}

inline void mostrar_titulo(const std::string& texto) {
  std::string borde(texto.size() + 4, '#');
  std::cout << '\n';
  std::cout << borde << '\n';
  std::cout << "# " << texto << " #" << '\n';
  std::cout << borde << '\n';
}

inline void mostrar_seccion(const std::string& texto) {
  std::cout << "# " << texto << '\n';
  std::cout << "# " << std::string(texto.size(), '-') << '\n';
}

inline void pausa_menu() {
  std::cout << "Presione Enter para regresar al menu...";
  std::string resto;
  std::getline(std::cin, resto);
  std::cout << '\n';
}

inline bool leer_linea(std::string& salida) {
  if (!std::getline(std::cin, salida)) return false;
  std::string::size_type inicio = 0;
  while (inicio < salida.size() && (salida[inicio] == ' ' || salida[inicio] == '\t' || salida[inicio] == '\r')) ++inicio;
  std::string::size_type fin = salida.size();
  while (fin > inicio && (salida[fin - 1] == ' ' || salida[fin - 1] == '\t' || salida[fin - 1] == '\r')) --fin;
  salida = salida.substr(inicio, fin - inicio);
  return true;
}

inline bool leer_entero(int& salida) {
  std::string texto;
  while (leer_linea(texto)) {
    try {
      std::size_t posicion = 0;
      salida = std::stoi(texto, &posicion);
      if (posicion == texto.size()) return true;
    } catch (...) {
    }
    std::cout << "Numero invalido, intente de nuevo: ";
  }
  return false;
}

inline bool leer_flotante(float& salida) {
  std::string texto;
  while (leer_linea(texto)) {
    bool forma = false;
    if (!texto.empty()) {
      bool punto = false;
      bool digito = false;
      bool bien = true;
      for (std::string::size_type casilla = 0; casilla < texto.size(); ++casilla) {
        char simbolo = texto[casilla];
        if (simbolo >= '0' && simbolo <= '9') {
          digito = true;
        } else if (simbolo == '.') {
          if (punto) {
            bien = false;
            break;
          }
          punto = true;
        } else {
          bien = false;
          break;
        }
      }
      if (bien && digito) forma = true;
    }
    if (forma) {
      try {
        std::size_t posicion = 0;
        float valor = std::stof(texto, &posicion);
        if (posicion == texto.size()) {
          salida = valor;
          return true;
        }
      } catch (...) {
      }
    }
    std::cout << "Numero invalido, intente de nuevo: ";
  }
  return false;
}

inline bool leer_confirmacion() {
  std::string texto;
  while (leer_linea(texto)) {
    if (texto == "s" || texto == "S") return true;
    if (texto == "n" || texto == "N") return false;
    std::cout << "Confirme (s/n): ";
  }
  return false;
}

inline bool solo_letras(const std::string& texto) {
  bool hay_letra = false;
  std::string::size_type casilla = 0;
  while (casilla < texto.size()) {
    unsigned char simbolo = static_cast<unsigned char>(texto[casilla]);
    if (simbolo <= 127) {
      if (simbolo == ' ') {
        ++casilla;
        continue;
      }
      if ((simbolo >= 'A' && simbolo <= 'Z') || (simbolo >= 'a' && simbolo <= 'z')) {
        hay_letra = true;
        ++casilla;
        continue;
      }
      return false;
    }
    unsigned longitud = 0;
    if (simbolo >= 194 && simbolo <= 223) {
      longitud = 2;
    } else if (simbolo >= 224 && simbolo <= 239) {
      longitud = 3;
    } else if (simbolo >= 240 && simbolo <= 244) {
      longitud = 4;
    } else {
      return false;
    }
    if (casilla + longitud > texto.size()) return false;
    for (unsigned resto = 1; resto < longitud; ++resto) {
      unsigned char continuo = static_cast<unsigned char>(texto[casilla + resto]);
      if (continuo < 128 || continuo > 191) return false;
    }
    hay_letra = true;
    casilla += longitud;
  }
  return hay_letra;
}

inline bool codigo_valido(const std::string& codigo) {
  if (codigo.size() != 10) return false;
  for (char digito : codigo) {
    if (digito < '0' || digito > '9') return false;
  }
  return true;
}

struct Persona {
  std::string nombre;
  std::string codigo;
};

struct Linea {
  std::string nombre;
  int cantidad = 0;
};

constexpr unsigned PEDIDOS_MAXIMO = 10;

struct Pedido {
  Persona persona;
  Linea lineas[PEDIDOS_MAXIMO];
  unsigned cantidad_lineas = 0;
};

struct DiaHora {
  std::string dia;
  int hora = 0;
  int minuto = 0;
};

struct Curso {
  int id = 0;
  std::string nombre;
  std::string profesor;
  DiaHora inicio;
  DiaHora fin;
  int creditos = 0;
};

constexpr unsigned MATRICULA_MAXIMA = 8;

struct Estado {
  Curso cursos[MATRICULA_MAXIMA];
  unsigned cantidad = 0;
};

struct Registro {
  std::string accion;
  Estado estado;
};

inline const Curso CATALOGO[8] = {
  {1, "Matematica", "Ana Perez", {"Lunes", 8, 0}, {"Lunes", 10, 0}, 4},
  {2, "Fisica", "Luis Gomez", {"Martes", 9, 0}, {"Martes", 11, 0}, 4},
  {3, "Programacion", "Maria Ruiz", {"Miercoles", 10, 0}, {"Miercoles", 12, 0}, 5},
  {4, "Historia", "Pedro Diaz", {"Jueves", 8, 0}, {"Jueves", 10, 0}, 3},
  {5, "Quimica", "Laura Torres", {"Viernes", 9, 0}, {"Viernes", 11, 0}, 4},
  {6, "Ingles", "Carlos Vega", {"Lunes", 14, 0}, {"Lunes", 16, 0}, 2},
  {7, "Arte", "Rosa Lima", {"Martes", 14, 0}, {"Martes", 16, 0}, 3},
  {8, "Musica", "Juan Paredes", {"Miercoles", 14, 0}, {"Miercoles", 16, 0}, 2}
};

inline const int CANTIDAD_CATALOGO = 8;

inline bool pedir_persona(Persona& persona) {
  while (true) {
    std::cout << "Nombre (solo letras): ";
    std::string nombre;
    if (!leer_linea(nombre)) return false;
    if (solo_letras(nombre)) {
      persona.nombre = nombre;
      break;
    }
    std::cout << "Nombre invalido." << '\n';
  }
  while (true) {
    std::cout << "Codigo (10 digitos): ";
    std::string codigo;
    if (!leer_linea(codigo)) return false;
    if (codigo_valido(codigo)) {
      persona.codigo = codigo;
      break;
    }
    std::cout << "Codigo invalido." << '\n';
  }
  return true;
}

inline bool pedir_linea(Linea& linea) {
  while (true) {
    std::cout << "Producto (solo letras): ";
    std::string nombre;
    if (!leer_linea(nombre)) return false;
    if (solo_letras(nombre)) {
      linea.nombre = nombre;
      break;
    }
    std::cout << "Nombre invalido." << '\n';
  }
  while (true) {
    std::cout << "Cantidad (>0): ";
    int cantidad = 0;
    if (!leer_entero(cantidad)) return false;
    if (cantidad > 0) {
      linea.cantidad = cantidad;
      break;
    }
    std::cout << "Cantidad invalida." << '\n';
  }
  return true;
}

inline bool pedir_pedido(Pedido& pedido) {
  if (!pedir_persona(pedido.persona)) return false;
  int total = 0;
  while (true) {
    std::cout << "Cantidad de lineas (1.." << PEDIDOS_MAXIMO << "): ";
    if (!leer_entero(total)) return false;
    if (total >= 1 && static_cast<unsigned>(total) <= PEDIDOS_MAXIMO) {
      break;
    }
    std::cout << "Cantidad invalida." << '\n';
  }
  pedido.cantidad_lineas = static_cast<unsigned>(total);
  for (unsigned casilla = 0; casilla < pedido.cantidad_lineas; ++casilla) {
    std::cout << '\n';
    std::cout << "--- Linea " << (casilla + 1) << " de " << total << " ---" << '\n';
    if (!pedir_linea(pedido.lineas[casilla])) return false;
  }
  return true;
}

inline bool pedir_cantidad_inicial(int& cantidad) {
  while (true) {
    std::cout << "Cantidad inicial (0 para empezar vacio): ";
    if (!leer_entero(cantidad)) return false;
    if (cantidad >= 0) return true;
    std::cout << "Cantidad invalida." << '\n';
  }
}

inline bool curso_matriculado(const Estado& estado, int id) {
  for (unsigned casilla = 0; casilla < estado.cantidad; ++casilla) {
    if (estado.cursos[casilla].id == id) return true;
  }
  return false;
}

inline bool agregar_curso(Estado& estado, const Curso& curso) {
  if (estado.cantidad >= MATRICULA_MAXIMA) return false;
  if (curso_matriculado(estado, curso.id)) return false;
  estado.cursos[estado.cantidad] = curso;
  ++estado.cantidad;
  return true;
}

inline bool quitar_curso_por_casilla(Estado& estado, unsigned casilla, Curso& retirado) {
  if (casilla >= estado.cantidad) return false;
  retirado = estado.cursos[casilla];
  for (unsigned posicion = casilla + 1; posicion < estado.cantidad; ++posicion) {
    estado.cursos[posicion - 1] = estado.cursos[posicion];
  }
  --estado.cantidad;
  return true;
}

inline void vaciar_estado(Estado& estado) {
  estado.cantidad = 0;
}

inline void mostrar_pedido(const Pedido& pedido) {
  std::cout << pedido.persona.nombre << " | " << pedido.persona.codigo << '\n';
  for (unsigned casilla = 0; casilla < pedido.cantidad_lineas; ++casilla) {
    std::cout << "  - " << pedido.lineas[casilla].nombre << " x " << pedido.lineas[casilla].cantidad << '\n';
  }
}

inline void mostrar_previa_cola(const arreglo::cola::Cola<Pedido>& cola) {
  std::cout << "  Pedidos [" << cola.longitud << "]: ";
  if (cola.longitud == 0) {
    std::cout << "vacia";
  } else {
    std::cout << "frente " << cola.valores[0].persona.nombre << " | " << cola.valores[0].persona.codigo;
  }
  std::cout << '\n';
}

inline void mostrar_previa_cola(const lista::cola::Cola<Pedido>& cola) {
  std::cout << "  Pedidos [" << cola.cantidad_guardada << "]: ";
  if (cola.frente == nullptr) {
    std::cout << "vacia";
  } else {
    std::cout << "frente " << cola.frente->valor.persona.nombre << " | " << cola.frente->valor.persona.codigo;
  }
  std::cout << '\n';
}

inline void mostrar_previa_matricula(const Estado& estado) {
  std::cout << "  Matricula [" << estado.cantidad << "]: ";
  if (estado.cantidad == 0) {
    std::cout << "vacia";
  } else {
    std::cout << estado.cursos[0].nombre;
    if (estado.cantidad > 1) std::cout << "...";
  }
  std::cout << '\n';
}

inline void mostrar_previa_historial(const arreglo::pila::Pila<Registro>& historial) {
  std::cout << "  Historial [" << historial.longitud << "]: ";
  if (historial.longitud == 0) {
    std::cout << "vacio";
  } else {
    std::cout << historial.valores[historial.longitud - 1].accion;
  }
  std::cout << '\n';
}

inline void mostrar_previa_historial(const lista::pila::Pila<Registro>& historial) {
  std::cout << "  Historial [" << historial.cantidad_valores << "]: ";
  if (historial.cima == nullptr) {
    std::cout << "vacio";
  } else {
    std::cout << historial.cima->valor.accion;
  }
  std::cout << '\n';
}

inline void mostrar_cola_detalle(const arreglo::cola::Cola<Pedido>& cola) {
  std::cout << '\n';
  mostrar_seccion("Cola");
  if (cola.longitud == 0) {
    std::cout << "  Cola vacia." << '\n';
    return;
  }
  for (unsigned pedido = 0; pedido < cola.longitud; ++pedido) {
    const Pedido& actual = cola.valores[pedido];
    std::cout << "  Pedido " << pedido << ": " << actual.persona.nombre << " | " << actual.persona.codigo << '\n';
    for (unsigned linea = 0; linea < actual.cantidad_lineas; ++linea) {
      std::cout << "    - " << actual.lineas[linea].nombre << " x " << actual.lineas[linea].cantidad << '\n';
    }
  }
}

inline void mostrar_cola_detalle(const lista::cola::Cola<Pedido>& cola) {
  std::cout << '\n';
  mostrar_seccion("Cola");
  if (cola.frente == nullptr) {
    std::cout << "  Cola vacia." << '\n';
    return;
  }
  unsigned pedido = 0;
  for (lista::cola::Nodo<Pedido>* actual = cola.frente; actual != nullptr; actual = actual->siguiente) {
    std::cout << "  Pedido " << pedido << ": " << actual->valor.persona.nombre << " | " << actual->valor.persona.codigo << '\n';
    for (unsigned linea = 0; linea < actual->valor.cantidad_lineas; ++linea) {
      std::cout << "    - " << actual->valor.lineas[linea].nombre << " x " << actual->valor.lineas[linea].cantidad << '\n';
    }
    ++pedido;
  }
}

inline void mostrar_matricula(const Estado& estado) {
  std::cout << '\n';
  mostrar_seccion("Matricula");
  if (estado.cantidad == 0) {
    std::cout << "  Matricula vacia." << '\n';
    return;
  }
  for (unsigned casilla = 0; casilla < estado.cantidad; ++casilla) {
    const Curso& curso = estado.cursos[casilla];
    std::cout << "  [" << casilla << "] " << curso.id << " " << curso.nombre << " | " << curso.profesor << " | " << curso.inicio.dia << " " << curso.inicio.hora << ":" << curso.inicio.minuto << " - " << curso.fin.dia << " " << curso.fin.hora << ":" << curso.fin.minuto << " | " << curso.creditos << '\n';
  }
}

inline void mostrar_catalogo() {
  std::cout << '\n';
  mostrar_seccion("Catalogo:");
  for (int casilla = 0; casilla < CANTIDAD_CATALOGO; ++casilla) {
    const Curso& curso = CATALOGO[casilla];
    std::cout << "  " << curso.id << " " << curso.nombre << " | " << curso.profesor << " | " << curso.inicio.dia << " " << curso.inicio.hora << ":" << curso.inicio.minuto << " - " << curso.fin.dia << " " << curso.fin.hora << ":" << curso.fin.minuto << " | " << curso.creditos << '\n';
  }
}

}
