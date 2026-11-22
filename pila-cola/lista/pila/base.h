#pragma once

namespace lista {
namespace pila {

template <typename Tipo>
struct Nodo {
  Tipo valor{};
  Nodo<Tipo>* siguiente = nullptr;
};

template <typename Tipo>
struct Pila {
  Nodo<Tipo>* cima = nullptr;
  int cantidad_valores = 0;
};

}
}
