#pragma once
#include <string>

namespace avl {

struct Estudiante {
  std::string nombre;
  std::string codigo;
  std::string facultad;
  std::string escuela;
  unsigned ciclo = 1;
};

struct Nodo {
  Estudiante valor;
  Nodo* izq = nullptr;
  Nodo* der = nullptr;
  int altura = 0;
};

struct Arbol {
  Nodo* raiz = nullptr;
};

}
