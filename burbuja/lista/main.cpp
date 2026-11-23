#include <iostream>
#include <string>
#include "../vista.h"
#include "base.h"
#include "operaciones.h"

int main() {
  lista::Lista<vista::Estudiante> datos;
  vista::mostrar_titulo("Burbuja Notas (lista)");
  int cantidad = 0;
  if (!vista::pedir_cantidad_inicial(cantidad)) {
    return 0;
  }
  if (!vista::ingresar_varios(datos, cantidad)) {
    lista::vaciar(datos);
    return 0;
  }
  while (true) {
    vista::limpiar_pantalla();
    vista::mostrar_titulo("Burbuja Notas (lista)");
    vista::mostrar_previa(datos);
    std::cout << "  1 Ordenar" << '\n';
    std::cout << "  2 Mostrar" << '\n';
    std::cout << "  3 Modificar" << '\n';
    std::cout << "  0 Salir" << '\n';
    std::cout << "Opcion: ";
    int opcion = 0;
    if (!vista::leer_entero(opcion)) {
      lista::vaciar(datos);
      return 0;
    }
    if (opcion == 0) {
      lista::vaciar(datos);
      return 0;
    }
    if (opcion == 1) {
      lista::ordenamiento_burbuja(datos);
      vista::mostrar_detalle(datos);
      vista::pausa_menu();
    } else if (opcion == 2) {
      vista::mostrar_detalle(datos);
      vista::mostrar_cuantiles(datos);
      vista::pausa_menu();
    } else if (opcion == 3) {
      while (true) {
        vista::limpiar_pantalla();
        vista::mostrar_titulo("Burbuja Notas (lista)");
        vista::mostrar_previa(datos);
        std::cout << "  a Reescribir" << '\n';
        std::cout << "  b Insertar" << '\n';
        std::cout << "  c Borrar" << '\n';
        std::cout << "  d Vaciar" << '\n';
        std::cout << "  0 Volver" << '\n';
        std::cout << "Opcion: ";
        std::string elegida;
        if (!vista::leer_linea(elegida)) {
          lista::vaciar(datos);
          return 0;
        }
        if (elegida == "0") {
          break;
        } else if (elegida == "a" || elegida == "A") {
          lista::vaciar(datos);
          int nueva = 0;
          if (!vista::pedir_cantidad_inicial(nueva)) {
            return 0;
          }
          if (!vista::ingresar_varios(datos, nueva)) {
            lista::vaciar(datos);
            return 0;
          }
          vista::pausa_menu();
        } else if (elegida == "b" || elegida == "B") {
          vista::mostrar_detalle(datos);
          int casilla = 0;
          while (true) {
            std::cout << "Casilla (0.." << datos.cantidad_valores << "): ";
            if (!vista::leer_entero(casilla)) {
              lista::vaciar(datos);
              return 0;
            }
            if (casilla >= 0 && casilla <= datos.cantidad_valores) {
              break;
            }
            std::cout << "Casilla invalida." << '\n';
          }
          vista::Estudiante estudiante;
          if (!vista::pedir_estudiante(estudiante)) {
            lista::vaciar(datos);
            return 0;
          }
          if (lista::insertar_en(datos, static_cast<unsigned>(casilla), estudiante)) {
            std::cout << "Insertado." << '\n';
          } else {
            std::cout << "No se pudo insertar." << '\n';
          }
          vista::pausa_menu();
        } else if (elegida == "c" || elegida == "C") {
          vista::mostrar_detalle(datos);
          if (datos.cantidad_valores == 0) {
            vista::pausa_menu();
          } else {
            int casilla = 0;
            while (true) {
              std::cout << "Casilla (0.." << (datos.cantidad_valores - 1) << "): ";
              if (!vista::leer_entero(casilla)) {
                lista::vaciar(datos);
                return 0;
              }
              if (casilla >= 0 && casilla < datos.cantidad_valores) {
                break;
              }
              std::cout << "Casilla invalida." << '\n';
            }
            vista::Estudiante borrado;
            if (lista::borrar_en(datos, static_cast<unsigned>(casilla), borrado)) {
              std::cout << "Borrado: " << borrado.nombre << '\n';
            } else {
              std::cout << "No se pudo borrar." << '\n';
            }
            vista::pausa_menu();
          }
        } else if (elegida == "d" || elegida == "D") {
          std::cout << "Vaciar todo (s/n): ";
          bool confirmado = vista::leer_confirmacion();
          if (!std::cin) {
            lista::vaciar(datos);
            return 0;
          }
          if (confirmado) {
            lista::vaciar(datos);
            std::cout << "Lista vaciada." << '\n';
          } else {
            std::cout << "Sin cambios." << '\n';
          }
          vista::pausa_menu();
        } else {
          std::cout << "Opcion invalida." << '\n';
          vista::pausa_menu();
        }
      }
    } else {
      std::cout << "Opcion invalida." << '\n';
      vista::pausa_menu();
    }
  }
}
