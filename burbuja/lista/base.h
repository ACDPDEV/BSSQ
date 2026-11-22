#pragma once

namespace lista {

struct Nodo {
  int valor = 0;
  Nodo* siguiente = nullptr;
};

struct Lista {
  Nodo* cabeza = nullptr;
  int cantidad_valores = 0;
};

}
