#pragma once
#include <cstddef>

namespace arreglo {

constexpr std::size_t TAMANO_MAXIMO = 5000;

template <typename Tipo>
struct Arreglo {
  Tipo valores[TAMANO_MAXIMO];
  unsigned tamano = 0;
};

}
