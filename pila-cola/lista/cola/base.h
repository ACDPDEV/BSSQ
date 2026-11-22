#pragma once

namespace lista {
namespace cola {

template <typename Tipo>
struct Nodo {
  Tipo valor{};
  Nodo<Tipo>* siguiente = nullptr;
};

template <typename Tipo>
struct Cola {
  Nodo<Tipo>* frente = nullptr;
  Nodo<Tipo>* fondo = nullptr;
  int cantidad_guardada = 0;
};

}
}
