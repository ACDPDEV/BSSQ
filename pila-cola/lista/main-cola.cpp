#include <iostream>
#include <string>
#include "../vista.h"
#include "cola/base.h"
#include "cola/operaciones.h"

int main() {
  vista::configurar_unicode();
  lista::cola::Cola<lista::cola::Pedido> cola = lista::cola::crear_cola<lista::cola::Pedido>();
  vista::mostrar_titulo("Pedidos Comedor UNT (Cola lista)");
  while (true) {
    vista::limpiar_pantalla();
    vista::mostrar_titulo("Pedidos Comedor UNT (Cola lista)");
    vista::mostrar_previa_cola(cola);
    std::cout << "  1 Guardar pedido" << '\n';
    std::cout << "  2 Desencolar pedido" << '\n';
    std::cout << "  3 Mostrar pedido a revisar" << '\n';
    std::cout << "  4 Vaciar cola de pedidos" << '\n';
    std::cout << "  0 Salir" << '\n';
    std::cout << "Opcion: ";
    int opcion = 0;
    if (!vista::leer_entero(opcion)) {
      lista::cola::vaciar_cola(cola);
      return 0;
    }
    if (opcion == 0) {
      lista::cola::vaciar_cola(cola);
      return 0;
    } else if (opcion == 1) {
      lista::cola::Pedido pedido;
      if (!vista::pedir_pedido(pedido)) {
        lista::cola::vaciar_cola(cola);
        return 0;
      }
      if (lista::cola::encolar(cola, pedido)) {
        std::cout << "Pedido guardado." << '\n';
      } else {
        std::cout << "Sin memoria." << '\n';
      }
      vista::pausa_menu();
    } else if (opcion == 2) {
      lista::cola::Pedido pedido;
      if (lista::cola::desencolar(cola, pedido)) {
        std::cout << "Desencolado:" << '\n';
        vista::mostrar_pedido(pedido);
      } else {
        std::cout << "Cola vacia." << '\n';
      }
      vista::pausa_menu();
    } else if (opcion == 3) {
      lista::cola::Pedido pedido;
      if (lista::cola::ver_frente(cola, pedido)) {
        std::cout << "Pedido a revisar:" << '\n';
        vista::mostrar_pedido(pedido);
      } else {
        std::cout << "Cola vacia." << '\n';
      }
      vista::pausa_menu();
    } else if (opcion == 4) {
      if (cola.frente == nullptr) {
        std::cout << "Cola vacia." << '\n';
      } else {
        lista::cola::vaciar_cola(cola);
        std::cout << "Cola vaciada." << '\n';
      }
      vista::pausa_menu();
    } else {
      std::cout << "Opcion invalida." << '\n';
      vista::pausa_menu();
    }
    if (!std::cin) {
      lista::cola::vaciar_cola(cola);
      return 0;
    }
  }
}
