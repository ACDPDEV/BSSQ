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

template <typename Tipo>
inline bool insertar_en(Arreglo<Tipo>& arreglo, unsigned casilla, const Tipo& valor) {
  if (casilla > arreglo.longitud) return false;
  if (arreglo.longitud >= LONGITUD_MAXIMA) return false;
  for (unsigned indice = arreglo.longitud; indice > casilla; --indice) {
    arreglo.valores[indice] = arreglo.valores[indice - 1];
  }
  arreglo.valores[casilla] = valor;
  ++arreglo.longitud;
  return true;
}

template <typename Tipo>
inline bool borrar_en(Arreglo<Tipo>& arreglo, unsigned casilla, Tipo& valor_borrado) {
  if (casilla >= arreglo.longitud) return false;
  valor_borrado = arreglo.valores[casilla];
  for (unsigned indice = casilla; indice + 1 < arreglo.longitud; ++indice) {
    arreglo.valores[indice] = arreglo.valores[indice + 1];
  }
  --arreglo.longitud;
  return true;
}

template <typename Tipo>
inline void vaciar(Arreglo<Tipo>& arreglo) {
  arreglo.longitud = 0;
}

}
