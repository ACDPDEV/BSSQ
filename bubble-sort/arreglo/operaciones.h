#pragma once
#include "nucleo.h"

namespace arreglo {

template <typename Tipo>
inline void ordenamiento_burbuja(Arreglo<Tipo>& arreglo) {
  for (unsigned pasada = 0; pasada < arreglo.tamano; ++pasada) {
    bool hubo_intercambio = false;
    for (unsigned indice = 0; indice + 1 < arreglo.tamano - pasada; ++indice) {
      if (arreglo.valores[indice + 1] < arreglo.valores[indice]) {
        Tipo temporal = arreglo.valores[indice];
        arreglo.valores[indice] = arreglo.valores[indice + 1];
        arreglo.valores[indice + 1] = temporal;
        hubo_intercambio = true;
      }
    }
    if (!hubo_intercambio) break;
  }
}

}
