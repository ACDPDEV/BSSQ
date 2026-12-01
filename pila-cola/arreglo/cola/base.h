#pragma once
#include <cstddef>
#include <string>

namespace arreglo {
namespace cola {

constexpr std::size_t LONGITUD_MAXIMA = 64;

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
struct Cola {
  Tipo valores[LONGITUD_MAXIMA];
  unsigned frente = 0;
  unsigned longitud = 0;
};

}
}
