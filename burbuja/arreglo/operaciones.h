#pragma once
#include "base.h"

namespace arreglo {

template <typename Tipo>
inline void ordenamiento_burbuja(Arreglo<Tipo>& arreglo) {
  for (unsigned pasada = 0; pasada < arreglo.longitud; ++pasada) {
    bool hubo_intercambio = false;
    for (unsigned casilla = 0; casilla + 1 < arreglo.longitud - pasada; ++casilla) {
      if (arreglo.valores[casilla + 1] < arreglo.valores[casilla]) {
        Tipo temporal = arreglo.valores[casilla];
        arreglo.valores[casilla] = arreglo.valores[casilla + 1];
        arreglo.valores[casilla + 1] = temporal;
        hubo_intercambio = true;
      }
    }
    if (!hubo_intercambio) break;
  }
}

}
