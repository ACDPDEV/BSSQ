#pragma once
#include <cstddef>

namespace arreglo {
namespace pila {

constexpr std::size_t LONGITUD_MAXIMA = 64;

template <typename Tipo>
struct Pila {
  Tipo valores[LONGITUD_MAXIMA];
  unsigned longitud = 0;
};

}
}
