#pragma once

namespace lista {
namespace cola {

struct Nodo {
  int valor = 0;
  Nodo* siguiente = nullptr;
};

struct Cola {
  Nodo* frente = nullptr;
  Nodo* fondo = nullptr;
  int cantidad_guardada = 0;
};

}
}
