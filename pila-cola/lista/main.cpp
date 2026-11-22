#include <iostream>
#include <string>
#include "../vista.h"
#include "cola/base.h"
#include "cola/operaciones.h"
#include "pila/base.h"
#include "pila/operaciones.h"

int main() {
  lista::cola::Cola<vista::Pedido> cola = lista::cola::crear_cola<vista::Pedido>();
  lista::pila::Pila<vista::Registro> historial = lista::pila::crear_pila<vista::Registro>();
  vista::Estado matricula;
  matricula.cantidad = 0;
  vista::mostrar_titulo("Pila Cola (lista)");
  int cantidad = 0;
  if (!vista::pedir_cantidad_inicial(cantidad)) {
    lista::cola::vaciar_cola(cola);
    lista::pila::vaciar_pila(historial);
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
      lista::pila::vaciar_pila(historial);
      return 0;
    }
    if (!lista::cola::encolar(cola, pedido)) {
      std::cout << "Sin memoria." << '\n';
      break;
    }
  }
  while (true) {
    vista::limpiar_pantalla();
    vista::mostrar_titulo("Pila Cola (lista)");
    vista::mostrar_previa_cola(cola);
    vista::mostrar_previa_matricula(matricula);
    vista::mostrar_previa_historial(historial);
    std::cout << "  1 Guardar pedido" << '\n';
    std::cout << "  2 Desempaquetar" << '\n';
    std::cout << "  3 Mostrar cola" << '\n';
    std::cout << "  4 Matricularse" << '\n';
    std::cout << "  5 Desmatricularse" << '\n';
    std::cout << "  6 Vaciar matriculas" << '\n';
    std::cout << "  7 Deshacer matricula" << '\n';
    std::cout << "  8 Mostrar matricula" << '\n';
    std::cout << "  0 Salir" << '\n';
    std::cout << "Opcion: ";
    int opcion = 0;
    if (!vista::leer_entero(opcion)) {
      lista::cola::vaciar_cola(cola);
      lista::pila::vaciar_pila(historial);
      return 0;
    }
    if (opcion == 0) {
      lista::cola::vaciar_cola(cola);
      lista::pila::vaciar_pila(historial);
      return 0;
    } else if (opcion == 1) {
      vista::Pedido pedido;
      if (!vista::pedir_pedido(pedido)) {
        lista::cola::vaciar_cola(cola);
        lista::pila::vaciar_pila(historial);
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
    } else if (opcion == 4) {
      vista::mostrar_catalogo();
      std::cout << "Id de curso: ";
      int identificador = 0;
      if (!vista::leer_entero(identificador)) {
        lista::cola::vaciar_cola(cola);
        lista::pila::vaciar_pila(historial);
        return 0;
      }
      const vista::Curso* elegido = nullptr;
      for (int casilla = 0; casilla < vista::CANTIDAD_CATALOGO; ++casilla) {
        if (vista::CATALOGO[casilla].id == identificador) {
          elegido = &vista::CATALOGO[casilla];
        }
      }
      if (elegido == nullptr) {
        std::cout << "Curso no existe." << '\n';
      } else if (vista::curso_matriculado(matricula, identificador)) {
        std::cout << "Ya matriculado." << '\n';
      } else if (matricula.cantidad >= vista::MATRICULA_MAXIMA) {
        std::cout << "Matricula llena." << '\n';
      } else {
        vista::Registro registro;
        registro.accion = "Matricular curso";
        registro.estado = matricula;
        if (!lista::pila::apilar(historial, registro)) {
          std::cout << "Historial lleno, sin cambios." << '\n';
        } else {
          vista::agregar_curso(matricula, *elegido);
          std::cout << "Matriculado." << '\n';
        }
      }
      vista::pausa_menu();
    } else if (opcion == 5) {
      vista::mostrar_matricula(matricula);
      if (matricula.cantidad == 0) {
        vista::pausa_menu();
      } else {
        int casilla = 0;
        bool valida = false;
        while (!valida) {
          std::cout << "Casilla (0.." << (matricula.cantidad - 1) << "): ";
          if (!vista::leer_entero(casilla)) {
            lista::cola::vaciar_cola(cola);
            lista::pila::vaciar_pila(historial);
            return 0;
          }
          if (casilla >= 0 && static_cast<unsigned>(casilla) < matricula.cantidad) {
            valida = true;
          } else {
            std::cout << "Casilla invalida." << '\n';
          }
        }
        vista::Registro registro;
        registro.accion = "Desmatricular curso";
        registro.estado = matricula;
        if (!lista::pila::apilar(historial, registro)) {
          std::cout << "Historial lleno, sin cambios." << '\n';
        } else {
          vista::Curso retirado;
          if (vista::quitar_curso_por_casilla(matricula, static_cast<unsigned>(casilla), retirado)) {
            std::cout << "Desmatriculado: " << retirado.nombre << '\n';
          } else {
            std::cout << "No se pudo desmatricular." << '\n';
          }
        }
        vista::pausa_menu();
      }
    } else if (opcion == 6) {
      if (matricula.cantidad == 0) {
        std::cout << "Sin cambios." << '\n';
      } else {
        std::cout << "Vaciar matriculas (s/n): ";
        bool confirmado = vista::leer_confirmacion();
        if (!std::cin) {
          lista::cola::vaciar_cola(cola);
          lista::pila::vaciar_pila(historial);
          return 0;
        }
        if (confirmado) {
          vista::Registro registro;
          registro.accion = "Vaciar matriculas";
          registro.estado = matricula;
          if (!lista::pila::apilar(historial, registro)) {
            std::cout << "Historial lleno, sin cambios." << '\n';
          } else {
            vista::vaciar_estado(matricula);
            std::cout << "Matriculas vaciadas." << '\n';
          }
        } else {
          std::cout << "Sin cambios." << '\n';
        }
      }
      vista::pausa_menu();
    } else if (opcion == 7) {
      vista::Registro anterior;
      if (!lista::pila::desapilar(historial, anterior)) {
        std::cout << "Sin historial." << '\n';
      } else {
        matricula = anterior.estado;
        std::cout << "Deshecho: " << anterior.accion << '\n';
      }
      vista::pausa_menu();
    } else if (opcion == 8) {
      vista::mostrar_matricula(matricula);
      vista::pausa_menu();
    } else {
      std::cout << "Opcion invalida." << '\n';
      vista::pausa_menu();
    }
    if (!std::cin) {
      lista::cola::vaciar_cola(cola);
      lista::pila::vaciar_pila(historial);
      return 0;
    }
  }
}
