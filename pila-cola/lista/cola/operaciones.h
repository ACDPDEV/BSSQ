#pragma once
#include <new>
#include "base.h"

namespace lista {
namespace cola {

template <typename Tipo>
inline Cola<Tipo> crear_cola() { return Cola<Tipo>{}; }

template <typename Tipo>
inline bool encolar(Cola<Tipo>& cola, const Tipo& valor) {
  Nodo<Tipo>* nodo = new (std::nothrow) Nodo<Tipo>();
  if (nodo == nullptr) return false;
  nodo->valor = valor;
  nodo->siguiente = nullptr;
  if (cola.fondo == nullptr) {
    cola.frente = nodo;
    cola.fondo = nodo;
  } else {
    cola.fondo->siguiente = nodo;
    cola.fondo = nodo;
  }
  ++cola.cantidad_guardada;
  return true;
}

template <typename Tipo>
inline bool desencolar(Cola<Tipo>& cola, Tipo& valor_recuperado) {
  if (cola.frente == nullptr) return false;
  valor_recuperado = cola.frente->valor;
  Nodo<Tipo>* eliminado = cola.frente;
  cola.frente = eliminado->siguiente;
  if (cola.frente == nullptr) cola.fondo = nullptr;
  delete eliminado;
  --cola.cantidad_guardada;
  return true;
}

template <typename Tipo>
inline bool ver_frente(const Cola<Tipo>& cola, Tipo& copia_frente) {
  if (cola.frente == nullptr) return false;
  copia_frente = cola.frente->valor;
  return true;
}

template <typename Tipo>
inline int cantidad_guardada(const Cola<Tipo>& cola) { return cola.cantidad_guardada; }

template <typename Tipo>
inline void vaciar_cola(Cola<Tipo>& cola) {
  while (cola.frente != nullptr) {
    Nodo<Tipo>* eliminado = cola.frente;
    cola.frente = eliminado->siguiente;
    delete eliminado;
  }
  cola.fondo = nullptr;
  cola.cantidad_guardada = 0;
}

}
}
