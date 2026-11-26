#pragma once
#include <string>

namespace avl {

struct Estudiante {
  std::string nombre;
  char codigo[11];
  std::string facultad;
  std::string escuela;
  unsigned ciclo = 1;
};

struct Nodo {
  Estudiante valor;
  Nodo* izq = nullptr;
  Nodo* der = nullptr;
  int altura = 1;
};

struct Arbol {
  Nodo* raiz = nullptr;
};

}
