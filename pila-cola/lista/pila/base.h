#pragma once

namespace lista {
namespace pila {

struct Nodo {
  int valor = 0;
  Nodo* siguiente = nullptr;
};

struct Pila {
  Nodo* cima = nullptr;
  int cantidad_valores = 0;
};

}
}
