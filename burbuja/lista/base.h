#pragma once

namespace lista {

template <typename Tipo>
struct Nodo {
  Tipo valor{};
  Nodo<Tipo>* siguiente = nullptr;
};

template <typename Tipo>
struct Lista {
  Nodo<Tipo>* cabeza = nullptr;
  int cantidad_valores = 0;
};

}
