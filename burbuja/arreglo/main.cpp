#include <iostream>
#include <string>
#include "../vista.h"
#include "base.h"
#include "operaciones.h"

int main() {
  arreglo::Arreglo<vista::Estudiante> datos;
  vista::mostrar_titulo("Burbuja Notas (arreglo)");
  int cantidad = 0;
  if (!vista::pedir_cantidad_inicial(cantidad)) {
    return 0;
  }
  if (cantidad > static_cast<int>(arreglo::LONGITUD_MAXIMA)) {
    std::cout << "Tope " << arreglo::LONGITUD_MAXIMA << ", se cargan " << arreglo::LONGITUD_MAXIMA << "." << '\n';
    cantidad = static_cast<int>(arreglo::LONGITUD_MAXIMA);
  }
  if (!vista::ingresar_varios(datos, cantidad)) {
    return 0;
  }
  while (true) {
    vista::limpiar_pantalla();
    vista::mostrar_titulo("Burbuja Notas (arreglo)");
    vista::mostrar_previa(datos);
    std::cout << "  1 Ordenar" << '\n';
    std::cout << "  2 Mostrar" << '\n';
    std::cout << "  3 Modificar" << '\n';
    std::cout << "  0 Salir" << '\n';
    std::cout << "Opcion: ";
    int opcion = 0;
    if (!vista::leer_entero(opcion)) {
      return 0;
    }
    if (opcion == 0) {
      return 0;
    }
    if (opcion == 1) {
      arreglo::ordenamiento_burbuja(datos);
      vista::mostrar_detalle(datos);
      vista::pausa_menu();
    } else if (opcion == 2) {
      vista::mostrar_detalle(datos);
      vista::mostrar_cuantiles(datos);
      vista::pausa_menu();
    } else if (opcion == 3) {
      while (true) {
        vista::limpiar_pantalla();
        vista::mostrar_titulo("Burbuja Notas (arreglo)");
        vista::mostrar_previa(datos);
        std::cout << "  a Reescribir" << '\n';
        std::cout << "  b Insertar" << '\n';
        std::cout << "  c Borrar" << '\n';
        std::cout << "  d Vaciar" << '\n';
        std::cout << "  0 Volver" << '\n';
        std::cout << "Opcion: ";
        std::string elegida;
        if (!vista::leer_linea(elegida)) {
          return 0;
        }
        if (elegida == "0") {
          break;
        } else if (elegida == "a" || elegida == "A") {
          arreglo::vaciar(datos);
          int nueva = 0;
          if (!vista::pedir_cantidad_inicial(nueva)) {
            return 0;
          }
          if (nueva > static_cast<int>(arreglo::LONGITUD_MAXIMA)) {
            nueva = static_cast<int>(arreglo::LONGITUD_MAXIMA);
          }
          if (!vista::ingresar_varios(datos, nueva)) {
            return 0;
          }
          vista::pausa_menu();
        } else if (elegida == "b" || elegida == "B") {
          vista::mostrar_detalle(datos);
          int casilla = 0;
          while (true) {
            std::cout << "Casilla (0.." << datos.longitud << "): ";
            if (!vista::leer_entero(casilla)) {
              return 0;
            }
            if (casilla >= 0 && static_cast<unsigned>(casilla) <= datos.longitud) {
              break;
            }
            std::cout << "Casilla invalida." << '\n';
          }
          vista::Estudiante estudiante;
          if (!vista::pedir_estudiante(estudiante)) {
            return 0;
          }
          if (arreglo::insertar_en(datos, static_cast<unsigned>(casilla), estudiante)) {
            std::cout << "Insertado." << '\n';
          } else {
            std::cout << "No se pudo insertar." << '\n';
          }
          vista::pausa_menu();
        } else if (elegida == "c" || elegida == "C") {
          vista::mostrar_detalle(datos);
          if (datos.longitud == 0) {
            vista::pausa_menu();
          } else {
            int casilla = 0;
            while (true) {
              std::cout << "Casilla (0.." << (datos.longitud - 1) << "): ";
              if (!vista::leer_entero(casilla)) {
                return 0;
              }
              if (casilla >= 0 && static_cast<unsigned>(casilla) < datos.longitud) {
                break;
              }
              std::cout << "Casilla invalida." << '\n';
            }
            vista::Estudiante borrado;
            if (arreglo::borrar_en(datos, static_cast<unsigned>(casilla), borrado)) {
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
            return 0;
          }
          if (confirmado) {
            arreglo::vaciar(datos);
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
