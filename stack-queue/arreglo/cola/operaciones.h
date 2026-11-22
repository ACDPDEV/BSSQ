#pragma once
#include "nucleo.h"

namespace arreglo {
namespace cola {

template <typename Tipo>
inline Cola<Tipo> crear_cola() {
  Cola<Tipo> cola;
  cola.tamano = 0;
  return cola;
}

template <typename Tipo>
inline bool encolar(Cola<Tipo>& cola, const Tipo& valor) {
  if (cola.tamano >= TAMANO_MAXIMO) return false;
  cola.valores[cola.tamano] = valor;
  ++cola.tamano;
  return true;
}

template <typename Tipo>
inline bool desencolar(Cola<Tipo>& cola, Tipo& valor_recuperado) {
  if (cola.tamano == 0) return false;
  valor_recuperado = cola.valores[0];
  for (unsigned indice = 0; indice + 1 < cola.tamano; ++indice) {
    cola.valores[indice] = cola.valores[indice + 1];
  }
  --cola.tamano;
  return true;
}

template <typename Tipo>
inline bool ver_frente(const Cola<Tipo>& cola, Tipo& copia_frente) {
  if (cola.tamano == 0) return false;
  copia_frente = cola.valores[0];
  return true;
}

template <typename Tipo>
inline unsigned cantidad_guardada(const Cola<Tipo>& cola) {
  return cola.tamano;
}

template <typename Tipo>
inline void vaciar_cola(Cola<Tipo>& cola) {
  cola.tamano = 0;
}

}
}
