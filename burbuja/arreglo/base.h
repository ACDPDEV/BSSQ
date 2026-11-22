#pragma once
#include <cstddef>

namespace arreglo {

constexpr std::size_t LONGITUD_MAXIMA = 5000;

template <typename Tipo>
struct Arreglo {
  Tipo valores[LONGITUD_MAXIMA];
  unsigned longitud = 0;
};

}
