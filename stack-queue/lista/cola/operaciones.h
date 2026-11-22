#pragma once
#include <new>
#include "nucleo.h"

namespace lista {
namespace cola {

inline Cola crear_cola() { return Cola{}; }

inline bool encolar(Cola& cola, int valor) {
  Nodo* nodo = new (std::nothrow) Nodo();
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

inline bool desencolar(Cola& cola, int& valor_recuperado) {
  if (cola.frente == nullptr) return false;
  valor_recuperado = cola.frente->valor;
  Nodo* eliminado = cola.frente;
  cola.frente = eliminado->siguiente;
  if (cola.frente == nullptr) cola.fondo = nullptr;
  delete eliminado;
  --cola.cantidad_guardada;
  return true;
}

inline bool ver_frente(const Cola& cola, int& copia_frente) {
  if (cola.frente == nullptr) return false;
  copia_frente = cola.frente->valor;
  return true;
}

inline int cantidad_guardada(const Cola& cola) { return cola.cantidad_guardada; }

inline void vaciar_cola(Cola& cola) {
  while (cola.frente != nullptr) {
    Nodo* eliminado = cola.frente;
    cola.frente = eliminado->siguiente;
    delete eliminado;
  }
  cola.fondo = nullptr;
  cola.cantidad_guardada = 0;
}

}
}
