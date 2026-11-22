#pragma once
#include "nucleo.h"

namespace arreglo {
namespace pila {

template <typename Tipo>
inline Pila<Tipo> crear_pila() {
  Pila<Tipo> pila;
  pila.tamano = 0;
  return pila;
}

template <typename Tipo>
inline bool apilar(Pila<Tipo>& pila, const Tipo& valor) {
  if (pila.tamano >= TAMANO_MAXIMO) return false;
  pila.valores[pila.tamano] = valor;
  ++pila.tamano;
  return true;
}

template <typename Tipo>
inline bool desapilar(Pila<Tipo>& pila, Tipo& valor_recuperado) {
  if (pila.tamano == 0) return false;
  --pila.tamano;
  valor_recuperado = pila.valores[pila.tamano];
  return true;
}

template <typename Tipo>
inline bool ver_cima(const Pila<Tipo>& pila, Tipo& valor_cima) {
  if (pila.tamano == 0) return false;
  valor_cima = pila.valores[pila.tamano - 1];
  return true;
}

template <typename Tipo>
inline void vaciar_pila(Pila<Tipo>& pila) {
  pila.tamano = 0;
}

}
}
