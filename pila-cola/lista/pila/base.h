#pragma once
#include <array>
#include <string>
#include <vector>

namespace lista {
namespace pila {

struct DiaHora {
  std::string dia;
  int hora = 0;
  int minuto = 0;
};

struct Curso {
  int id = 0;
  std::string nombre;
  std::string profesor;
  DiaHora inicio;
  DiaHora fin;
  int creditos = 0;
};

constexpr unsigned MATRICULA_MAXIMA = 8;

struct Estado {
  std::vector<Curso> cursos;
};

struct Registro {
  std::string accion;
  Estado estado;
};

inline const std::array<Curso, 8> CATALOGO = {{
  {1, "Matematica", "Ana Perez", {"Lunes", 8, 0}, {"Lunes", 10, 0}, 4},
  {2, "Fisica", "Luis Gomez", {"Martes", 9, 0}, {"Martes", 11, 0}, 4},
  {3, "Programacion", "Maria Ruiz", {"Miercoles", 10, 0}, {"Miercoles", 12, 0}, 5},
  {4, "Historia", "Pedro Diaz", {"Jueves", 8, 0}, {"Jueves", 10, 0}, 3},
  {5, "Quimica", "Laura Torres", {"Viernes", 9, 0}, {"Viernes", 11, 0}, 4},
  {6, "Ingles", "Carlos Vega", {"Lunes", 14, 0}, {"Lunes", 16, 0}, 2},
  {7, "Arte", "Rosa Lima", {"Martes", 14, 0}, {"Martes", 16, 0}, 3},
  {8, "Musica", "Juan Paredes", {"Miercoles", 14, 0}, {"Miercoles", 16, 0}, 2}
}};

inline const int CANTIDAD_CATALOGO = 8;

template <typename Tipo>
struct Nodo {
  Tipo valor{};
  Nodo<Tipo>* siguiente = nullptr;
};

template <typename Tipo>
struct Pila {
  Nodo<Tipo>* cima = nullptr;
  int cantidad_valores = 0;
};

}
}
