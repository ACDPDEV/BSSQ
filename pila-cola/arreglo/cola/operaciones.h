#pragma once
#include "base.h"

namespace arreglo {
namespace cola {

template <typename Tipo>
inline Cola<Tipo> crear_cola() {
  Cola<Tipo> cola;
  cola.longitud = 0;
  return cola;
}

template <typename Tipo>
inline bool encolar(Cola<Tipo>& cola, const Tipo& valor) {
  if (cola.longitud >= LONGITUD_MAXIMA) return false;
  cola.valores[cola.longitud] = valor;
  ++cola.longitud;
  return true;
}

template <typename Tipo>
inline bool desencolar(Cola<Tipo>& cola, Tipo& valor_recuperado) {
  if (cola.longitud == 0) return false;
  valor_recuperado = cola.valores[0];
  for (unsigned casilla = 0; casilla + 1 < cola.longitud; ++casilla) {
    cola.valores[casilla] = cola.valores[casilla + 1];
  }
  --cola.longitud;
  return true;
}

template <typename Tipo>
inline bool ver_frente(const Cola<Tipo>& cola, Tipo& copia_frente) {
  if (cola.longitud == 0) return false;
  copia_frente = cola.valores[0];
  return true;
}

template <typename Tipo>
inline unsigned cantidad_guardada(const Cola<Tipo>& cola) {
  return cola.longitud;
}

template <typename Tipo>
inline void vaciar_cola(Cola<Tipo>& cola) {
  cola.longitud = 0;
}

}
}
