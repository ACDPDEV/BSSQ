#pragma once
#include <cstdlib>
#include <iostream>
#include <string>
#include "arreglo/base.h"
#include "arreglo/operaciones.h"
#include "lista/base.h"
#include "lista/operaciones.h"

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

struct Estudiante {
  std::string nombre;
  std::string codigo;
  float promedio = 0.0F;
};

inline bool operator<(const Estudiante& primero, const Estudiante& segundo) {
  return primero.promedio < segundo.promedio;
}

inline bool pedir_estudiante(Estudiante& estudiante) {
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
    std::cout << "Promedio (0 a 20): ";
    float promedio = 0.0F;
    if (!leer_flotante(promedio)) return false;
    if (promedio >= 0.0F && promedio <= 20.0F) {
      promedio = promedio + 0.0F;
      estudiante.promedio = promedio;
      break;
    }
    std::cout << "Promedio invalido." << '\n';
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

inline bool ingresar_varios(arreglo::Arreglo<Estudiante>& arreglo, int cantidad) {
  for (int indice = 0; indice < cantidad; ++indice) {
    std::cout << '\n';
    std::cout << "--- Estudiante " << (indice + 1) << " de " << cantidad << " ---" << '\n';
    Estudiante estudiante;
    if (!pedir_estudiante(estudiante)) return false;
    if (!arreglo::insertar_en(arreglo, arreglo.longitud, estudiante)) {
      std::cout << "Arreglo lleno." << '\n';
      return true;
    }
  }
  return true;
}

inline bool ingresar_varios(lista::Lista<Estudiante>& lista, int cantidad) {
  for (int indice = 0; indice < cantidad; ++indice) {
    std::cout << '\n';
    std::cout << "--- Estudiante " << (indice + 1) << " de " << cantidad << " ---" << '\n';
    Estudiante estudiante;
    if (!pedir_estudiante(estudiante)) return false;
    if (!lista::insertar_en(lista, static_cast<unsigned>(lista.cantidad_valores), estudiante)) {
      std::cout << "Sin memoria." << '\n';
      return true;
    }
  }
  return true;
}

inline void mostrar_previa(const arreglo::Arreglo<Estudiante>& arreglo) {
  std::cout << "  Notas [" << arreglo.longitud << "]: ";
  unsigned limite = arreglo.longitud < 6 ? arreglo.longitud : 6;
  for (unsigned casilla = 0; casilla < limite; ++casilla) {
    if (casilla > 0) std::cout << ", ";
    std::cout << arreglo.valores[casilla].promedio;
  }
  if (arreglo.longitud > limite) std::cout << "...";
  std::cout << '\n';
}

inline void mostrar_previa(const lista::Lista<Estudiante>& lista) {
  std::cout << "  Notas [" << lista.cantidad_valores << "]: ";
  unsigned mostrados = 0;
  for (lista::Nodo<Estudiante>* actual = lista.cabeza; actual != nullptr && mostrados < 6; actual = actual->siguiente) {
    if (mostrados > 0) std::cout << ", ";
    std::cout << actual->valor.promedio;
    ++mostrados;
  }
  if (lista.cantidad_valores > 6) std::cout << "...";
  std::cout << '\n';
}

inline void mostrar_detalle(const arreglo::Arreglo<Estudiante>& arreglo) {
  for (unsigned casilla = 0; casilla < arreglo.longitud; ++casilla) {
    const Estudiante& estudiante = arreglo.valores[casilla];
    std::cout << "  [" << casilla << "] " << estudiante.nombre << " | " << estudiante.codigo << " | " << estudiante.promedio << '\n';
  }
  if (arreglo.longitud == 0) std::cout << "  Lista vacia." << '\n';
}

inline void mostrar_detalle(const lista::Lista<Estudiante>& lista) {
  int casilla = 0;
  for (lista::Nodo<Estudiante>* actual = lista.cabeza; actual != nullptr; actual = actual->siguiente) {
    std::cout << "  [" << casilla << "] " << actual->valor.nombre << " | " << actual->valor.codigo << " | " << actual->valor.promedio << '\n';
    ++casilla;
  }
  if (lista.cantidad_valores == 0) std::cout << "  Lista vacia." << '\n';
}

inline void mostrar_cuantiles(const arreglo::Arreglo<Estudiante>& arreglo) {
  unsigned tercio = arreglo.longitud / 3;
  unsigned quinto = arreglo.longitud / 5;
  std::cout << '\n';
  mostrar_seccion("Tercio superior (" + std::to_string(tercio) + "):");
  if (tercio == 0) {
    std::cout << "  Muy pocos datos." << '\n';
  } else {
    for (unsigned posicion = arreglo.longitud - tercio; posicion < arreglo.longitud; ++posicion) {
      std::cout << "  - " << arreglo.valores[posicion].nombre << " | " << arreglo.valores[posicion].promedio << '\n';
    }
  }
  std::cout << '\n';
  mostrar_seccion("Quinto superior (" + std::to_string(quinto) + "):");
  if (quinto == 0) {
    std::cout << "  Muy pocos datos." << '\n';
  } else {
    for (unsigned posicion = arreglo.longitud - quinto; posicion < arreglo.longitud; ++posicion) {
      std::cout << "  - " << arreglo.valores[posicion].nombre << " | " << arreglo.valores[posicion].promedio << '\n';
    }
  }
}

inline void mostrar_cuantiles(const lista::Lista<Estudiante>& lista) {
  unsigned longitud = static_cast<unsigned>(lista.cantidad_valores);
  unsigned tercio = longitud / 3;
  unsigned quinto = longitud / 5;
  std::cout << '\n';
  mostrar_seccion("Tercio superior (" + std::to_string(tercio) + "):");
  if (tercio == 0) {
    std::cout << "  Muy pocos datos." << '\n';
  } else {
    unsigned casilla = 0;
    for (lista::Nodo<Estudiante>* actual = lista.cabeza; actual != nullptr; actual = actual->siguiente) {
      if (casilla >= longitud - tercio) {
        std::cout << "  - " << actual->valor.nombre << " | " << actual->valor.promedio << '\n';
      }
      ++casilla;
    }
  }
  std::cout << '\n';
  mostrar_seccion("Quinto superior (" + std::to_string(quinto) + "):");
  if (quinto == 0) {
    std::cout << "  Muy pocos datos." << '\n';
  } else {
    unsigned casilla = 0;
    for (lista::Nodo<Estudiante>* actual = lista.cabeza; actual != nullptr; actual = actual->siguiente) {
      if (casilla >= longitud - quinto) {
        std::cout << "  - " << actual->valor.nombre << " | " << actual->valor.promedio << '\n';
      }
      ++casilla;
    }
  }
}

}
