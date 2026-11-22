#pragma once
#include <cstddef>

namespace arreglo {
namespace cola {

constexpr std::size_t LONGITUD_MAXIMA = 64;

template <typename Tipo>
struct Cola {
  Tipo valores[LONGITUD_MAXIMA];
  unsigned longitud = 0;
};

}
}
