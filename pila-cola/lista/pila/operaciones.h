#pragma once
#include <new>
#include "base.h"

namespace lista {
namespace pila {

template <typename Tipo>
inline Pila<Tipo> crear_pila() { return Pila<Tipo>{}; }

template <typename Tipo>
inline bool apilar(Pila<Tipo>& pila, const Tipo& valor) {
  Nodo<Tipo>* nodo = new (std::nothrow) Nodo<Tipo>();
  if (nodo == nullptr) return false;
  nodo->valor = valor;
  nodo->siguiente = pila.cima;
  pila.cima = nodo;
  ++pila.cantidad_valores;
  return true;
}

template <typename Tipo>
inline bool desapilar(Pila<Tipo>& pila, Tipo& valor_recuperado) {
  if (pila.cima == nullptr) return false;
  valor_recuperado = pila.cima->valor;
  Nodo<Tipo>* eliminado = pila.cima;
  pila.cima = eliminado->siguiente;
  delete eliminado;
  --pila.cantidad_valores;
  return true;
}

template <typename Tipo>
inline bool ver_cima(const Pila<Tipo>& pila, Tipo& valor_cima) {
  if (pila.cima == nullptr) return false;
  valor_cima = pila.cima->valor;
  return true;
}

template <typename Tipo>
inline void vaciar_pila(Pila<Tipo>& pila) {
  while (pila.cima != nullptr) {
    Nodo<Tipo>* eliminado = pila.cima;
    pila.cima = eliminado->siguiente;
    delete eliminado;
  }
  pila.cantidad_valores = 0;
}

}
}
