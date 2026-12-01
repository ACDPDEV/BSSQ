#include <iostream>
#include <string>
#include "../vista.h"
#include "cola/base.h"
#include "cola/operaciones.h"

int main() {
  vista::configurar_unicode();
  arreglo::cola::Cola<arreglo::cola::Pedido> cola = arreglo::cola::crear_cola<arreglo::cola::Pedido>();
  vista::mostrar_titulo("Pedidos Comedor UNT (Cola arreglo)");
  while (true) {
    vista::limpiar_pantalla();
    vista::mostrar_titulo("Pedidos Comedor UNT (Cola arreglo)");
    vista::mostrar_previa_cola(cola);
    std::cout << "  1 Guardar pedido" << '\n';
    std::cout << "  2 Desencolar pedido" << '\n';
    std::cout << "  3 Mostrar pedido a revisar" << '\n';
    std::cout << "  4 Vaciar cola de pedidos" << '\n';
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
        arreglo::cola::Pedido pedido;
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
      arreglo::cola::Pedido pedido;
      if (arreglo::cola::desencolar(cola, pedido)) {
        std::cout << "Desencolado:" << '\n';
        vista::mostrar_pedido(pedido);
      } else {
        std::cout << "Cola vacia." << '\n';
      }
      vista::pausa_menu();
    } else if (opcion == 3) {
      arreglo::cola::Pedido pedido;
      if (arreglo::cola::ver_frente(cola, pedido)) {
        std::cout << "Pedido a revisar:" << '\n';
        vista::mostrar_pedido(pedido);
      } else {
        std::cout << "Cola vacia." << '\n';
      }
      vista::pausa_menu();
    } else if (opcion == 4) {
      if (cola.longitud == 0) {
        std::cout << "Cola vacia." << '\n';
      } else {
        arreglo::cola::vaciar_cola(cola);
        std::cout << "Cola vaciada." << '\n';
      }
      vista::pausa_menu();
    } else {
      std::cout << "Opcion invalida." << '\n';
      vista::pausa_menu();
    }
  }
}
