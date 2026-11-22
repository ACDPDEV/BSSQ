#pragma once
#include <new>
#include "nucleo.h"

namespace lista {
namespace pila {

inline Pila crear_pila() { return Pila{}; }

inline bool apilar(Pila& pila, int valor) {
  Nodo* nodo = new (std::nothrow) Nodo();
  if (nodo == nullptr) return false;
  nodo->valor = valor;
  nodo->siguiente = pila.cima;
  pila.cima = nodo;
  ++pila.cantidad_valores;
  return true;
}

inline bool desapilar(Pila& pila, int& valor_recuperado) {
  if (pila.cima == nullptr) return false;
  valor_recuperado = pila.cima->valor;
  Nodo* eliminado = pila.cima;
  pila.cima = eliminado->siguiente;
  delete eliminado;
  --pila.cantidad_valores;
  return true;
}

inline bool ver_cima(const Pila& pila, int& valor_cima) {
  if (pila.cima == nullptr) return false;
  valor_cima = pila.cima->valor;
  return true;
}

inline void vaciar_pila(Pila& pila) {
  while (pila.cima != nullptr) {
    Nodo* eliminado = pila.cima;
    pila.cima = eliminado->siguiente;
    delete eliminado;
  }
  pila.cantidad_valores = 0;
}

}
}
