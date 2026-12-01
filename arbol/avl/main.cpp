#include <iostream>
#include <string>
#include "../vista.h"
#include "base.h"
#include "operaciones.h"

int main() {
  vista_avl::configurar_unicode();
  avl::Arbol arbol;
  vista_avl::mostrar_titulo("Estudiantes UNT (AVL)");
  while (true) {
    vista_avl::limpiar_pantalla();
    vista_avl::mostrar_titulo("Estudiantes UNT (AVL)");
    vista_avl::mostrar_previa(arbol);
    std::cout << "  1 Insertar" << '\n';
    std::cout << "  2 Buscar por nombre" << '\n';
    std::cout << "  3 Eliminar" << '\n';
    std::cout << "  4 Mostrar ordenado" << '\n';
    std::cout << "  0 Salir" << '\n';
    std::cout << "Opcion: ";
    int opcion = 0;
    if (!vista_avl::leer_entero(opcion)) {
      avl::vaciar(arbol);
      return 0;
    }
    if (opcion == 0) {
      avl::vaciar(arbol);
      std::cout << "Arbol vaciado. Adios." << '\n';
      return 0;
    }
    if (opcion == 1) {
      avl::Estudiante estudiante;
      estudiante.ciclo = 1;
      if (!vista_avl::pedir_estudiante(estudiante)) {
        avl::vaciar(arbol);
        return 0;
      }
      if (avl::buscar_por_nombre(arbol, estudiante.nombre) != nullptr) {
        std::cout << "Ya existe: " << estudiante.nombre << '\n';
      } else if (avl::insertar(arbol, estudiante)) {
        std::cout << "Insertado: " << estudiante.nombre << '\n';
      } else {
        std::cout << "Sin memoria, no se pudo insertar." << '\n';
      }
      vista_avl::pausa_menu();
    } else if (opcion == 2) {
      std::string nombre;
      if (!vista_avl::pedir_nombre(nombre)) {
        avl::vaciar(arbol);
        return 0;
      }
      avl::Nodo* hallado = avl::buscar_por_nombre(arbol, nombre);
      if (hallado == nullptr) {
        std::cout << "No encontrado: " << nombre << '\n';
      } else {
        std::cout << "Encontrado:" << '\n';
        vista_avl::detalle(hallado->valor);
      }
      vista_avl::pausa_menu();
    } else if (opcion == 3) {
      std::string nombre;
      if (!vista_avl::pedir_nombre(nombre)) {
        avl::vaciar(arbol);
        return 0;
      }
      if (avl::eliminar(arbol, nombre)) {
        std::cout << "Eliminado: " << nombre << '\n';
      } else {
        std::cout << "No encontrado: " << nombre << '\n';
      }
      vista_avl::pausa_menu();
    } else if (opcion == 4) {
      vista_avl::mostrar_seccion("Ordenado");
      vista_avl::mostrar_inorden(arbol);
      vista_avl::mostrar_seccion("Arbol 90");
      vista_avl::mostrar_arbol_90(arbol);
      vista_avl::pausa_menu();
    } else {
      std::cout << "Opcion invalida." << '\n';
      vista_avl::pausa_menu();
    }
  }
}
