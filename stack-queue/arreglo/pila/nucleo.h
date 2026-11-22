#pragma once
#include <cstddef>

namespace arreglo {
namespace pila {

constexpr std::size_t TAMANO_MAXIMO = 64;

template <typename Tipo>
struct Pila {
  Tipo valores[TAMANO_MAXIMO];
  unsigned tamano = 0;
};

}
}
