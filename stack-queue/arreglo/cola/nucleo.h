#pragma once
#include <cstddef>

namespace arreglo {
namespace cola {

constexpr std::size_t TAMANO_MAXIMO = 64;

template <typename Tipo>
struct Cola {
  Tipo valores[TAMANO_MAXIMO];
  unsigned tamano = 0;
};

}
}
