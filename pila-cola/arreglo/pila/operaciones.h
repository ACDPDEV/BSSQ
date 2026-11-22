#pragma once
#include "base.h"

namespace arreglo {
namespace pila {

template <typename Tipo>
inline Pila<Tipo> crear_pila() {
  Pila<Tipo> pila;
  pila.longitud = 0;
  return pila;
}

template <typename Tipo>
inline bool apilar(Pila<Tipo>& pila, const Tipo& valor) {
  if (pila.longitud >= LONGITUD_MAXIMA) return false;
  pila.valores[pila.longitud] = valor;
  ++pila.longitud;
  return true;
}

template <typename Tipo>
inline bool desapilar(Pila<Tipo>& pila, Tipo& valor_recuperado) {
  if (pila.longitud == 0) return false;
  --pila.longitud;
  valor_recuperado = pila.valores[pila.longitud];
  return true;
}

template <typename Tipo>
inline bool ver_cima(const Pila<Tipo>& pila, Tipo& valor_cima) {
  if (pila.longitud == 0) return false;
  valor_cima = pila.valores[pila.longitud - 1];
  return true;
}

template <typename Tipo>
inline void vaciar_pila(Pila<Tipo>& pila) {
  pila.longitud = 0;
}

}
}
