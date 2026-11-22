#pragma once
#include "nucleo.h"

namespace lista {

inline void ordenamiento_burbuja(Lista& lista) {
  if (lista.cabeza == nullptr) return;
  bool hubo_intercambio;
  do {
    hubo_intercambio = false;
    for (Nodo* actual = lista.cabeza; actual->siguiente != nullptr; actual = actual->siguiente) {
      if (actual->siguiente->valor < actual->valor) {
        int temporal = actual->valor;
        actual->valor = actual->siguiente->valor;
        actual->siguiente->valor = temporal;
        hubo_intercambio = true;
      }
    }
  } while (hubo_intercambio);
}

}
