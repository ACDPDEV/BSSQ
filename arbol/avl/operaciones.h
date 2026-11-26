#pragma once
#include "base.h"
#include <cstddef>
#include <new>

namespace avl {

inline int comparar_string(const std::string& a, const std::string& b) {
  std::size_t n = a.size();
  std::size_t m = b.size();
  std::size_t limite = n;
  if (limite > m) {
    limite = m;
  }
  for (std::size_t i = 0; i != limite; ++i) {
    unsigned char ca = (unsigned char)(a[i]);
    unsigned char cb = (unsigned char)(b[i]);
    if (ca != cb) {
      if (ca > cb) {
        return 1;
      }
      return -1;
    }
  }
  if (n != m) {
    if (n > m) {
      return 1;
    }
    return -1;
  }
  return 0;
}

inline int altura_nodo(Nodo* nodo) {
  if (nodo == nullptr) {
    return 0;
  }
  return nodo->altura;
}

inline int factor_equilibrio(Nodo* nodo) {
  if (nodo == nullptr) {
    return 0;
  }
  return altura_nodo(nodo->izq) - altura_nodo(nodo->der);
}

inline void actualizar_altura(Nodo* nodo) {
  if (nodo == nullptr) {
    return;
  }
  int hi = altura_nodo(nodo->izq);
  int hd = altura_nodo(nodo->der);
  int mayor = hi;
  if (hd > mayor) {
    mayor = hd;
  }
  nodo->altura = mayor + 1;
}

inline Nodo* rotar_derecha(Nodo* nodo) {
  if (nodo == nullptr || nodo->izq == nullptr) {
    return nodo;
  }
  Nodo* x = nodo->izq;
  Nodo* t = x->der;
  x->der = nodo;
  nodo->izq = t;
  actualizar_altura(nodo);
  actualizar_altura(x);
  return x;
}

inline Nodo* rotar_izquierda(Nodo* nodo) {
  if (nodo == nullptr || nodo->der == nullptr) {
    return nodo;
  }
  Nodo* x = nodo->der;
  Nodo* t = x->izq;
  x->izq = nodo;
  nodo->der = t;
  actualizar_altura(nodo);
  actualizar_altura(x);
  return x;
}

inline Nodo* balancear(Nodo* nodo) {
  if (nodo == nullptr) {
    return nullptr;
  }
  actualizar_altura(nodo);
  int fb = factor_equilibrio(nodo);
  if (fb > 1) {
    if (factor_equilibrio(nodo->izq) < 0) {
      nodo->izq = rotar_izquierda(nodo->izq);
    }
    return rotar_derecha(nodo);
  }
  if (fb < -1) {
    if (factor_equilibrio(nodo->der) > 0) {
      nodo->der = rotar_derecha(nodo->der);
    }
    return rotar_izquierda(nodo);
  }
  return nodo;
}

inline Nodo* crear_nodo(const Estudiante& valor) {
  Nodo* nodo = new (std::nothrow) Nodo();
  if (nodo == nullptr) {
    return nullptr;
  }
  nodo->valor = valor;
  nodo->izq = nullptr;
  nodo->der = nullptr;
  nodo->altura = 1;
  return nodo;
}

inline Nodo* minimo_nodo(Nodo* nodo) {
  Nodo* actual = nodo;
  while (actual != nullptr && actual->izq != nullptr) {
    actual = actual->izq;
  }
  return actual;
}

inline Nodo* insertar_nodo(Nodo* nodo, const Estudiante& valor, bool& insertado) {
  if (nodo == nullptr) {
    Nodo* nuevo = crear_nodo(valor);
    if (nuevo == nullptr) {
      insertado = false;
      return nullptr;
    }
    insertado = true;
    return nuevo;
  }
  int cmp = comparar_string(valor.nombre, nodo->valor.nombre);
  if (cmp == 0) {
    insertado = false;
    return nodo;
  }
  if (cmp < 0) {
    nodo->izq = insertar_nodo(nodo->izq, valor, insertado);
  } else {
    nodo->der = insertar_nodo(nodo->der, valor, insertado);
  }
  if (!insertado) {
    return nodo;
  }
  return balancear(nodo);
}

inline bool insertar(Arbol& arbol, const Estudiante& valor) {
  bool insertado = false;
  arbol.raiz = insertar_nodo(arbol.raiz, valor, insertado);
  return insertado;
}

inline Nodo* buscar_por_nombre(Arbol& arbol, const std::string& nombre) {
  Nodo* actual = arbol.raiz;
  while (actual != nullptr) {
    int cmp = comparar_string(nombre, actual->valor.nombre);
    if (cmp == 0) {
      return actual;
    }
    if (cmp < 0) {
      actual = actual->izq;
    } else {
      actual = actual->der;
    }
  }
  return nullptr;
}

inline Nodo* eliminar_nodo(Nodo* nodo, const std::string& nombre, bool& eliminado) {
  if (nodo == nullptr) {
    eliminado = false;
    return nullptr;
  }
  int cmp = comparar_string(nombre, nodo->valor.nombre);
  if (cmp < 0) {
    nodo->izq = eliminar_nodo(nodo->izq, nombre, eliminado);
    if (!eliminado) {
      return nodo;
    }
    return balancear(nodo);
  }
  if (cmp > 0) {
    nodo->der = eliminar_nodo(nodo->der, nombre, eliminado);
    if (!eliminado) {
      return nodo;
    }
    return balancear(nodo);
  }
  eliminado = true;
  if (nodo->izq == nullptr) {
    Nodo* der = nodo->der;
    delete nodo;
    return der;
  }
  if (nodo->der == nullptr) {
    Nodo* izq = nodo->izq;
    delete nodo;
    return izq;
  }
  Nodo* suc = minimo_nodo(nodo->der);
  nodo->valor = suc->valor;
  bool aux = false;
  nodo->der = eliminar_nodo(nodo->der, suc->valor.nombre, aux);
  return balancear(nodo);
}

inline bool eliminar(Arbol& arbol, const std::string& nombre) {
  bool eliminado = false;
  arbol.raiz = eliminar_nodo(arbol.raiz, nombre, eliminado);
  return eliminado;
}

inline void inorden(Nodo* nodo, void (*visitar)(const Estudiante&)) {
  if (nodo == nullptr || visitar == nullptr) {
    return;
  }
  inorden(nodo->izq, visitar);
  visitar(nodo->valor);
  inorden(nodo->der, visitar);
}

inline void vaciar_nodo(Nodo* nodo) {
  if (nodo == nullptr) {
    return;
  }
  vaciar_nodo(nodo->izq);
  vaciar_nodo(nodo->der);
  delete nodo;
}

inline void vaciar(Arbol& arbol) {
  vaciar_nodo(arbol.raiz);
  arbol.raiz = nullptr;
}

}
