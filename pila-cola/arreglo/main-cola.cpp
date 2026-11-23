#include <iostream>
#include <string>
#include "../vista.h"
#include "cola/base.h"
#include "cola/operaciones.h"

int main() {
  arreglo::cola::Cola<vista::Pedido> cola = arreglo::cola::crear_cola<vista::Pedido>();
  vista::mostrar_titulo("Cola (arreglo)");
  int cantidad = 0;
  if (!vista::pedir_cantidad_inicial(cantidad)) {
    return 0;
  }
  if (cantidad > static_cast<int>(arreglo::cola::LONGITUD_MAXIMA)) {
    std::cout << "Tope " << arreglo::cola::LONGITUD_MAXIMA << ", se cargan " << arreglo::cola::LONGITUD_MAXIMA << "." << '\n';
    cantidad = static_cast<int>(arreglo::cola::LONGITUD_MAXIMA);
  }
  for (int indice = 0; indice < cantidad; ++indice) {
    std::cout << '\n';
    std::cout << "--- Pedido " << (indice + 1) << " de " << cantidad << " ---" << '\n';
    vista::Pedido pedido;
    if (!vista::pedir_pedido(pedido)) {
      return 0;
    }
    if (!arreglo::cola::encolar(cola, pedido)) {
      std::cout << "Cola llena." << '\n';
      break;
    }
  }
  while (true) {
    vista::limpiar_pantalla();
    vista::mostrar_titulo("Cola (arreglo)");
    vista::mostrar_previa_cola(cola);
    std::cout << "  1 Guardar pedido" << '\n';
    std::cout << "  2 Desempaquetar" << '\n';
    std::cout << "  3 Mostrar cola" << '\n';
    std::cout << "  0 Salir" << '\n';
    std::cout << "Opcion: ";
    int opcion = 0;
    if (!vista::leer_entero(opcion)) {
      return 0;
    }
    if (opcion == 0) {
      return 0;
    } else if (opcion == 1) {
      if (cola.longitud >= arreglo::cola::LONGITUD_MAXIMA) {
        std::cout << "Cola llena." << '\n';
      } else {
        vista::Pedido pedido;
        if (!vista::pedir_pedido(pedido)) {
          return 0;
        }
        if (arreglo::cola::encolar(cola, pedido)) {
          std::cout << "Pedido guardado." << '\n';
        } else {
          std::cout << "Cola llena." << '\n';
        }
      }
      vista::pausa_menu();
    } else if (opcion == 2) {
      vista::Pedido pedido;
      if (arreglo::cola::desencolar(cola, pedido)) {
        std::cout << "Desempaquetado:" << '\n';
        vista::mostrar_pedido(pedido);
      } else {
        std::cout << "Cola vacia." << '\n';
      }
      vista::pausa_menu();
    } else if (opcion == 3) {
      vista::mostrar_cola_detalle(cola);
      vista::pausa_menu();
    } else {
      std::cout << "Opcion invalida." << '\n';
      vista::pausa_menu();
    }
  }
}
