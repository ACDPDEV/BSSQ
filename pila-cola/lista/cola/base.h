#pragma once
#include <string>

namespace lista {
namespace cola {

struct Persona {
  std::string nombre;
  std::string codigo;
};

struct Plato {
  std::string nombre;
  int cantidad = 0;
};

constexpr unsigned PEDIDOS_MAXIMO = 10;

struct Pedido {
  Persona persona;
  Plato platos[PEDIDOS_MAXIMO];
  unsigned cantidad_platos = 0;
};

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
