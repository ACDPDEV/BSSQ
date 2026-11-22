#pragma once
#include <new>
#include "base.h"

namespace lista {

template <typename Tipo>
inline void ordenamiento_burbuja(Lista<Tipo>& lista) {
  if (lista.cabeza == nullptr) return;
  bool hubo_intercambio;
  do {
    hubo_intercambio = false;
    for (Nodo<Tipo>* actual = lista.cabeza; actual->siguiente != nullptr; actual = actual->siguiente) {
      if (actual->siguiente->valor < actual->valor) {
        Tipo temporal = actual->valor;
        actual->valor = actual->siguiente->valor;
        actual->siguiente->valor = temporal;
        hubo_intercambio = true;
      }
    }
  } while (hubo_intercambio);
}

template <typename Tipo>
inline bool insertar_en(Lista<Tipo>& lista, unsigned casilla, const Tipo& valor) {
  if (casilla > static_cast<unsigned>(lista.cantidad_valores)) return false;
  Nodo<Tipo>* nodo = new (std::nothrow) Nodo<Tipo>();
  if (nodo == nullptr) return false;
  nodo->valor = valor;
  if (casilla == 0) {
    nodo->siguiente = lista.cabeza;
    lista.cabeza = nodo;
  } else {
    Nodo<Tipo>* anterior = lista.cabeza;
    for (unsigned indice = 1; indice < casilla; ++indice) {
      anterior = anterior->siguiente;
    }
    nodo->siguiente = anterior->siguiente;
    anterior->siguiente = nodo;
  }
  ++lista.cantidad_valores;
  return true;
}

template <typename Tipo>
inline bool borrar_en(Lista<Tipo>& lista, unsigned casilla, Tipo& valor_borrado) {
  if (casilla >= static_cast<unsigned>(lista.cantidad_valores)) return false;
  Nodo<Tipo>* eliminado;
  if (casilla == 0) {
    eliminado = lista.cabeza;
    lista.cabeza = eliminado->siguiente;
  } else {
    Nodo<Tipo>* anterior = lista.cabeza;
    for (unsigned indice = 1; indice < casilla; ++indice) {
      anterior = anterior->siguiente;
    }
    eliminado = anterior->siguiente;
    anterior->siguiente = eliminado->siguiente;
  }
  valor_borrado = eliminado->valor;
  delete eliminado;
  --lista.cantidad_valores;
  return true;
}

template <typename Tipo>
inline void vaciar(Lista<Tipo>& lista) {
  while (lista.cabeza != nullptr) {
    Nodo<Tipo>* eliminado = lista.cabeza;
    lista.cabeza = eliminado->siguiente;
    delete eliminado;
  }
  lista.cantidad_valores = 0;
}

}
