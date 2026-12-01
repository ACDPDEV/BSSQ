#include <iostream>
#include <string>
#include "../vista.h"
#include "pila/base.h"
#include "pila/operaciones.h"

int main() {
  vista::configurar_unicode();
  arreglo::pila::Pila<arreglo::pila::Registro> historial = arreglo::pila::crear_pila<arreglo::pila::Registro>();
  arreglo::pila::Estado matricula;
  vista::mostrar_titulo("Matricula de cursos UNT (Pila arreglo)");
  while (true) {
    vista::limpiar_pantalla();
    vista::mostrar_titulo("Matricula de cursos UNT (Pila arreglo)");
    vista::mostrar_previa_catalogo(arreglo::pila::CATALOGO);
    vista::mostrar_previa_matricula(matricula);
    vista::mostrar_previa_historial(historial);
    vista::mostrar_seccion("Cursos");
    std::cout << "  1 Matricularse" << '\n';
    std::cout << "  2 Desmatricularse" << '\n';
    std::cout << "  3 Vaciar matriculas" << '\n';
    std::cout << "  4 Mostrar matricula" << '\n';
    vista::mostrar_seccion("Historial");
    std::cout << "  5 Deshacer matricula" << '\n';
    std::cout << "  6 Vaciar historial" << '\n';
    std::cout << "  0 Salir" << '\n';
    std::cout << "Opcion: ";
    int opcion = 0;
    if (!vista::leer_entero(opcion)) {
      return 0;
    }
    if (opcion == 0) {
      return 0;
    } else if (opcion == 1) {
      vista::mostrar_catalogo(arreglo::pila::CATALOGO);
      std::cout << "Id de curso: ";
      int identificador = 0;
      if (!vista::leer_entero(identificador)) {
        return 0;
      }
      const arreglo::pila::Curso* elegido = nullptr;
      for (int casilla = 0; casilla < arreglo::pila::CANTIDAD_CATALOGO; ++casilla) {
        if (arreglo::pila::CATALOGO[casilla].id == identificador) {
          elegido = &arreglo::pila::CATALOGO[casilla];
        }
      }
      if (elegido == nullptr) {
        std::cout << "Curso no existe." << '\n';
      } else if (vista::curso_matriculado(matricula, identificador)) {
        std::cout << "Ya matriculado." << '\n';
      } else if (matricula.cursos.size() >= arreglo::pila::MATRICULA_MAXIMA) {
        std::cout << "Matricula llena." << '\n';
      } else {
        arreglo::pila::Registro registro;
        registro.accion = "Matricular curso";
        registro.estado = matricula;
        if (!arreglo::pila::apilar(historial, registro)) {
          std::cout << "Historial lleno, sin cambios." << '\n';
        } else {
          vista::agregar_curso(matricula, *elegido);
          std::cout << "Matriculado." << '\n';
        }
      }
      vista::pausa_menu();
    } else if (opcion == 2) {
      vista::mostrar_matricula(matricula);
      if (matricula.cursos.empty()) {
        vista::pausa_menu();
      } else {
        int casilla = 0;
        bool valida = false;
        while (!valida) {
          std::cout << "Casilla (0.." << (matricula.cursos.size() - 1) << "): ";
          if (!vista::leer_entero(casilla)) {
            return 0;
          }
          if (casilla >= 0 && static_cast<std::size_t>(casilla) < matricula.cursos.size()) {
            valida = true;
          } else {
            std::cout << "Casilla invalida." << '\n';
          }
        }
        arreglo::pila::Registro registro;
        registro.accion = "Desmatricular curso";
        registro.estado = matricula;
        if (!arreglo::pila::apilar(historial, registro)) {
          std::cout << "Historial lleno, sin cambios." << '\n';
        } else {
          arreglo::pila::Curso retirado;
          if (vista::quitar_curso_por_casilla(matricula, static_cast<unsigned>(casilla), retirado)) {
            std::cout << "Desmatriculado: " << retirado.nombre << '\n';
          } else {
            std::cout << "No se pudo desmatricular." << '\n';
          }
        }
        vista::pausa_menu();
      }
    } else if (opcion == 3) {
      if (matricula.cursos.empty()) {
        std::cout << "Sin cambios." << '\n';
      } else {
        std::cout << "Vaciar matriculas (s/n): ";
        bool confirmado = vista::leer_confirmacion();
        if (!std::cin) {
          return 0;
        }
        if (confirmado) {
          arreglo::pila::Registro registro;
          registro.accion = "Vaciar matriculas";
          registro.estado = matricula;
          if (!arreglo::pila::apilar(historial, registro)) {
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
    } else if (opcion == 4) {
      vista::mostrar_matricula(matricula);
      vista::pausa_menu();
    } else if (opcion == 5) {
      arreglo::pila::Registro anterior;
      if (!arreglo::pila::desapilar(historial, anterior)) {
        std::cout << "Sin historial." << '\n';
      } else {
        matricula = anterior.estado;
        std::cout << "Deshecho: " << anterior.accion << '\n';
      }
      vista::pausa_menu();
    } else if (opcion == 6) {
      arreglo::pila::Registro cima;
      if (!arreglo::pila::ver_cima(historial, cima)) {
        std::cout << "Sin historial." << '\n';
      } else {
        arreglo::pila::vaciar_pila(historial);
        std::cout << "Historial vaciado." << '\n';
      }
      vista::pausa_menu();
    } else {
      std::cout << "Opcion invalida." << '\n';
      vista::pausa_menu();
    }
  }
}
