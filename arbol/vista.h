#pragma once
#include <cstdlib>
#include <iostream>
#include <string>
#include "avl/base.h"
#include "avl/operaciones.h"

namespace vista_avl {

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

inline bool pedir_estudiante(avl::Estudiante& estudiante) {
  while (true) {
    std::cout << "Nombre (solo letras): ";
    std::string nombre;
    if (!leer_linea(nombre)) return false;
    if (solo_letras(nombre)) {
      estudiante.nombre = nombre;
      break;
    }
    std::cout << "Nombre invalido." << '\n';
  }
  while (true) {
    std::cout << "Codigo (10 digitos): ";
    std::string codigo;
    if (!leer_linea(codigo)) return false;
    if (codigo_valido(codigo)) {
      for (unsigned casilla = 0; casilla < 10; ++casilla) {
        estudiante.codigo[casilla] = codigo[casilla];
      }
      estudiante.codigo[10] = '\0';
      break;
    }
    std::cout << "Codigo invalido." << '\n';
  }
  while (true) {
    std::cout << "Facultad (solo letras): ";
    std::string facultad;
    if (!leer_linea(facultad)) return false;
    if (solo_letras(facultad)) {
      estudiante.facultad = facultad;
      break;
    }
    std::cout << "Facultad invalida." << '\n';
  }
  while (true) {
    std::cout << "Escuela (solo letras): ";
    std::string escuela;
    if (!leer_linea(escuela)) return false;
    if (solo_letras(escuela)) {
      estudiante.escuela = escuela;
      break;
    }
    std::cout << "Escuela invalida." << '\n';
  }
  while (true) {
    std::cout << "Ciclo (1..10): ";
    int ciclo = 0;
    if (!leer_entero(ciclo)) return false;
    if (ciclo >= 1 && ciclo <= 10) {
      estudiante.ciclo = static_cast<unsigned>(ciclo);
      break;
    }
    std::cout << "Ciclo invalido." << '\n';
  }
  return true;
}

inline bool pedir_nombre(std::string& nombre) {
  while (true) {
    std::cout << "Nombre (solo letras): ";
    if (!leer_linea(nombre)) return false;
    if (solo_letras(nombre)) return true;
    std::cout << "Nombre invalido." << '\n';
  }
}

inline unsigned contar_nodos(avl::Nodo* nodo) {
  if (nodo == nullptr) return 0;
  return 1 + contar_nodos(nodo->izq) + contar_nodos(nodo->der);
}

inline void detalle(const avl::Estudiante& estudiante) {
  std::cout << estudiante.nombre << " | " << estudiante.codigo << " | " << estudiante.facultad << " | " << estudiante.escuela << " | " << estudiante.ciclo << '\n';
}

inline void mostrar_inorden(avl::Nodo* nodo) {
  if (nodo == nullptr) return;
  mostrar_inorden(nodo->izq);
  std::cout << "  ";
  detalle(nodo->valor);
  mostrar_inorden(nodo->der);
}

inline void mostrar_inorden(const avl::Arbol& arbol) {
  if (arbol.raiz == nullptr) {
    std::cout << "  Arbol vacio." << '\n';
    return;
  }
  mostrar_inorden(arbol.raiz);
}

inline void previa_en_orden(avl::Nodo* nodo, unsigned limite, unsigned& mostrados) {
  if (nodo == nullptr) return;
  if (mostrados >= limite) return;
  previa_en_orden(nodo->izq, limite, mostrados);
  if (mostrados >= limite) return;
  if (mostrados > 0) std::cout << ", ";
  std::cout << nodo->valor.nombre;
  ++mostrados;
  if (mostrados >= limite) return;
  previa_en_orden(nodo->der, limite, mostrados);
}

inline void mostrar_previa(const avl::Arbol& arbol) {
  unsigned total = contar_nodos(arbol.raiz);
  std::cout << "  Estudiantes [" << total << "]: ";
  if (total == 0) {
    std::cout << "vacio";
  } else {
    unsigned mostrados = 0;
    previa_en_orden(arbol.raiz, 6, mostrados);
    if (total > 6) std::cout << "...";
  }
  std::cout << '\n';
}

}
