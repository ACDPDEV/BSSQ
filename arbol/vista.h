#pragma once
#include <array>
#include <cstdlib>
#include <iostream>
#include <string>
#include <vector>

#ifdef _WIN32
#include <windows.h>
#endif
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
  (void)std::system("cls");
#else
  (void)std::system("clear");
#endif
}

inline void configurar_unicode() {
#ifdef _WIN32
  SetConsoleOutputCP(CP_UTF8);
  SetConsoleCP(CP_UTF8);
#endif
}

inline std::string repetir(const std::string& pieza, std::string::size_type veces) {
  std::string salida;
  for (std::string::size_type k = 0; k < veces; ++k) salida += pieza;
  return salida;
}

inline void mostrar_titulo(const std::string& texto) {
  std::cout << '\n';
  std::cout << "\u250c" << repetir("\u2500", texto.size() + 2) << "\u2510" << '\n';
  std::cout << "\u2502 " << texto << " \u2502" << '\n';
  std::cout << "\u2514" << repetir("\u2500", texto.size() + 2) << "\u2518" << '\n';
}

inline void mostrar_seccion(const std::string& texto) {
  std::cout << "\u2502 " << texto << '\n';
  std::cout << "\u2502 " << repetir("\u2500", texto.size()) << '\n';
}

inline std::string rellenar(const std::string& texto, std::string::size_type ancho) {
  if (texto.size() >= ancho) return texto;
  return texto + std::string(ancho - texto.size(), ' ');
}

inline void borde_tabla(const std::string& izq, const std::string& medio, const std::string& der,
                         const std::vector<std::string::size_type>& anchos) {
  std::cout << "  " << izq;
  for (std::size_t i = 0; i < anchos.size(); ++i) {
    if (i > 0) std::cout << medio;
    std::cout << repetir("\u2500", anchos[i] + 2);
  }
  std::cout << der << '\n';
}

inline void fila_tabla(const std::vector<std::string>& celdas,
                        const std::vector<std::string::size_type>& anchos) {
  std::cout << "  \u2502";
  for (std::size_t i = 0; i < celdas.size(); ++i) {
    std::cout << " " << rellenar(celdas[i], anchos[i]) << " \u2502";
  }
  std::cout << '\n';
}

inline void caja_texto(const std::string& texto) {
  std::vector<std::string::size_type> anchos{texto.size()};
  borde_tabla("\u250c", "\u252c", "\u2510", anchos);
  fila_tabla({texto}, anchos);
  borde_tabla("\u2514", "\u2534", "\u2518", anchos);
}

inline void tabla(const std::vector<std::string>& cabecera,
                  const std::vector<std::vector<std::string>>& filas) {
  if (cabecera.empty()) return;
  std::vector<std::string::size_type> anchos(cabecera.size(), 0);
  for (std::size_t c = 0; c < cabecera.size(); ++c) anchos[c] = cabecera[c].size();
  for (const auto& fila : filas) {
    for (std::size_t c = 0; c < fila.size() && c < anchos.size(); ++c) {
      if (fila[c].size() > anchos[c]) anchos[c] = fila[c].size();
    }
  }
  borde_tabla("\u250c", "\u252c", "\u2510", anchos);
  fila_tabla(cabecera, anchos);
  if (!filas.empty()) {
    borde_tabla("\u251c", "\u253c", "\u2524", anchos);
    for (const auto& fila : filas) fila_tabla(fila, anchos);
  }
  borde_tabla("\u2514", "\u2534", "\u2518", anchos);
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
      estudiante.codigo = codigo;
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

inline void fila_estudiante(std::vector<std::vector<std::string>>& filas, const avl::Estudiante& e) {
  filas.push_back({e.nombre, e.codigo, e.facultad, e.escuela, std::to_string(e.ciclo)});
}

inline void detalle(const avl::Estudiante& estudiante) {
  std::vector<std::vector<std::string>> filas;
  fila_estudiante(filas, estudiante);
  tabla({"Nombre", "Codigo", "Facultad", "Escuela", "Ciclo"}, filas);
}

inline void recoger_inorden(avl::Nodo* nodo, std::vector<avl::Estudiante>& salida) {
  if (nodo == nullptr) return;
  recoger_inorden(nodo->izq, salida);
  salida.push_back(nodo->valor);
  recoger_inorden(nodo->der, salida);
}

inline void mostrar_inorden(avl::Nodo* nodo) {
  if (nodo == nullptr) {
    caja_texto("Arbol vacio");
    return;
  }
  std::vector<avl::Estudiante> lista;
  recoger_inorden(nodo, lista);
  std::vector<std::vector<std::string>> filas;
  for (const auto& e : lista) fila_estudiante(filas, e);
  tabla({"Nombre", "Codigo", "Facultad", "Escuela", "Ciclo"}, filas);
}

inline void mostrar_arbol_90(avl::Nodo* nodo, int nivel) {
  if (nodo == nullptr) return;
  mostrar_arbol_90(nodo->der, nivel + 1);
  std::cout << "  ";
  for (int i = 0; i < nivel; ++i) std::cout << "    ";
  std::cout << nodo->valor.nombre << '\n';
  mostrar_arbol_90(nodo->izq, nivel + 1);
}

inline void mostrar_arbol_90(const avl::Arbol& arbol) {
  if (arbol.raiz == nullptr) {
    caja_texto("Arbol vacio");
    return;
  }
  mostrar_arbol_90(arbol.raiz, 0);
}

inline void mostrar_inorden(const avl::Arbol& arbol) {
  mostrar_inorden(arbol.raiz);
}

inline void recoger_previa(avl::Nodo* nodo, std::vector<std::string>& nombres, unsigned limite) {
  if (nodo == nullptr || nombres.size() >= limite) return;
  recoger_previa(nodo->izq, nombres, limite);
  if (nombres.size() >= limite) return;
  nombres.push_back(nodo->valor.nombre);
  if (nombres.size() >= limite) return;
  recoger_previa(nodo->der, nombres, limite);
}

inline void mostrar_previa(const avl::Arbol& arbol) {
  unsigned total = contar_nodos(arbol.raiz);
  std::cout << "  Estudiantes [" << total << "]" << '\n';
  if (total == 0) {
    caja_texto("vacio");
    return;
  }
  std::vector<std::string> nombres;
  recoger_previa(arbol.raiz, nombres, 6);
  std::vector<std::vector<std::string>> filas;
  for (std::size_t i = 0; i < nombres.size(); ++i) {
    filas.push_back({std::to_string(i), nombres[i]});
  }
  tabla({"#", "Nombre"}, filas);
  if (total > nombres.size()) std::cout << "  ... (" << (total - nombres.size()) << " mas)" << '\n';
  mostrar_arbol_90(arbol.raiz, 0);
}

}
