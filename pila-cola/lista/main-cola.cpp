#include <iostream>
#include <string>
#include "../vista.h"
#include "cola/base.h"
#include "cola/operaciones.h"

int main() {
  lista::cola::Cola<vista::Pedido> cola = lista::cola::crear_cola<vista::Pedido>();
  vista::mostrar_titulo("Cola (lista)");
  int cantidad = 0;
  if (!vista::pedir_cantidad_inicial(cantidad)) {
    lista::cola::vaciar_cola(cola);
    return 0;
  }
  if (cantidad < 0) {
    cantidad = 0;
  }
  for (int indice = 0; indice < cantidad; ++indice) {
    std::cout << '\n';
    std::cout << "--- Pedido " << (indice + 1) << " de " << cantidad << " ---" << '\n';
    vista::Pedido pedido;
    if (!vista::pedir_pedido(pedido)) {
      lista::cola::vaciar_cola(cola);
      return 0;
    }
    if (!lista::cola::encolar(cola, pedido)) {
      std::cout << "Sin memoria." << '\n';
      break;
    }
  }
  while (true) {
    vista::limpiar_pantalla();
    vista::mostrar_titulo("Cola (lista)");
    vista::mostrar_previa_cola(cola);
    std::cout << "  1 Guardar pedido" << '\n';
    std::cout << "  2 Desempaquetar" << '\n';
    std::cout << "  3 Mostrar cola" << '\n';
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
      vista::Pedido pedido;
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
      vista::Pedido pedido;
      if (lista::cola::desencolar(cola, pedido)) {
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
    if (!std::cin) {
      lista::cola::vaciar_cola(cola);
      return 0;
    }
  }
}
