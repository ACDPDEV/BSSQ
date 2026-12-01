#pragma once
#include <array>
#include <cstdlib>
#include <iostream>
#include <string>
#include <vector>

#ifdef _WIN32
#include <windows.h>
#endif
#include "arreglo/pila/base.h"
#include "arreglo/pila/operaciones.h"
#include "arreglo/cola/base.h"
#include "arreglo/cola/operaciones.h"
#include "lista/pila/base.h"
#include "lista/pila/operaciones.h"
#include "lista/cola/base.h"
#include "lista/cola/operaciones.h"

namespace vista {

inline bool hay_terminal() {
  const char* variable = std::getenv("TERM");
  if (variable == nullptr) return false;
  if (variable[0] == '\0') return false;
  std::string texto = variable;
  if (texto == "dumb") return false;
  return true;
}

inline void limpiar_pantalla() {
  if (!hay_terminal()) return;
#ifdef _WIN32
  (void)std::system("cls");
#else
  (void)std::system("clear");
#endif
}

inline void configurar_unicode() {
#ifdef _WIN32
  SetConsoleOutputCP(CP_UTF8);
  SetConsoleCP(CP_UTF8);
#endif
}

inline std::string repetir(const std::string& pieza, std::string::size_type veces) {
  std::string salida;
  for (std::string::size_type k = 0; k < veces; ++k) salida += pieza;
  return salida;
}

inline void mostrar_titulo(const std::string& texto) {
  std::cout << '\n';
  std::cout << "\u250c" << repetir("\u2500", texto.size() + 2) << "\u2510" << '\n';
  std::cout << "\u2502 " << texto << " \u2502" << '\n';
  std::cout << "\u2514" << repetir("\u2500", texto.size() + 2) << "\u2518" << '\n';
}

inline void mostrar_seccion(const std::string& texto) {
  std::cout << "\u2502 " << texto << '\n';
  std::cout << "\u2502 " << repetir("\u2500", texto.size()) << '\n';
}

inline void pausa_menu() {
  std::cout << "Presione Enter para regresar al menu...";
  std::string resto;
  std::getline(std::cin, resto);
  std::cout << '\n';
}

inline bool leer_linea(std::string& salida) {
  if (!std::getline(std::cin, salida)) return false;
  std::string::size_type inicio = 0;
  while (inicio < salida.size() && (salida[inicio] == ' ' || salida[inicio] == '\t' || salida[inicio] == '\r')) ++inicio;
  std::string::size_type fin = salida.size();
  while (fin > inicio && (salida[fin - 1] == ' ' || salida[fin - 1] == '\t' || salida[fin - 1] == '\r')) --fin;
  salida = salida.substr(inicio, fin - inicio);
  return true;
}

inline bool leer_entero(int& salida) {
  std::string texto;
  while (leer_linea(texto)) {
    try {
      std::size_t posicion = 0;
      salida = std::stoi(texto, &posicion);
      if (posicion == texto.size()) return true;
    } catch (...) {
    }
    std::cout << "Numero invalido, intente de nuevo: ";
  }
  return false;
}

inline bool leer_flotante(float& salida) {
  std::string texto;
  while (leer_linea(texto)) {
    bool forma = false;
    if (!texto.empty()) {
      bool punto = false;
      bool digito = false;
      bool bien = true;
      for (std::string::size_type casilla = 0; casilla < texto.size(); ++casilla) {
        char simbolo = texto[casilla];
        if (simbolo >= '0' && simbolo <= '9') {
          digito = true;
        } else if (simbolo == '.') {
          if (punto) {
            bien = false;
            break;
          }
          punto = true;
        } else {
          bien = false;
          break;
        }
      }
      if (bien && digito) forma = true;
    }
    if (forma) {
      try {
        std::size_t posicion = 0;
        float valor = std::stof(texto, &posicion);
        if (posicion == texto.size()) {
          salida = valor;
          return true;
        }
      } catch (...) {
      }
    }
    std::cout << "Numero invalido, intente de nuevo: ";
  }
  return false;
}

inline bool leer_confirmacion() {
  std::string texto;
  while (leer_linea(texto)) {
    if (texto == "s" || texto == "S") return true;
    if (texto == "n" || texto == "N") return false;
    std::cout << "Confirme (s/n): ";
  }
  return false;
}

inline bool solo_letras(const std::string& texto) {
  bool hay_letra = false;
  std::string::size_type casilla = 0;
  while (casilla < texto.size()) {
    unsigned char simbolo = static_cast<unsigned char>(texto[casilla]);
    if (simbolo <= 127) {
      if (simbolo == ' ') {
        ++casilla;
        continue;
      }
      if ((simbolo >= 'A' && simbolo <= 'Z') || (simbolo >= 'a' && simbolo <= 'z')) {
        hay_letra = true;
        ++casilla;
        continue;
      }
      return false;
    }
    unsigned longitud = 0;
    if (simbolo >= 194 && simbolo <= 223) {
      longitud = 2;
    } else if (simbolo >= 224 && simbolo <= 239) {
      longitud = 3;
    } else if (simbolo >= 240 && simbolo <= 244) {
      longitud = 4;
    } else {
      return false;
    }
    if (casilla + longitud > texto.size()) return false;
    for (unsigned resto = 1; resto < longitud; ++resto) {
      unsigned char continuo = static_cast<unsigned char>(texto[casilla + resto]);
      if (continuo < 128 || continuo > 191) return false;
    }
    hay_letra = true;
    casilla += longitud;
  }
  return hay_letra;
}

inline bool codigo_valido(const std::string& codigo) {
  if (codigo.size() != 10) return false;
  for (char digito : codigo) {
    if (digito < '0' || digito > '9') return false;
  }
  return true;
}

// Dominio vive en cada base.h (arreglo/lista x pila/cola), sin compartidos.
// Cola: helpers genericos por forma. Matricula: overloads por backend (vector).

template <typename PersonaT>
inline bool pedir_persona(PersonaT& persona) {
  while (true) {
    std::cout << "Nombre (solo letras): ";
    std::string nombre;
    if (!leer_linea(nombre)) return false;
    if (solo_letras(nombre)) {
      persona.nombre = nombre;
      break;
    }
    std::cout << "Nombre invalido." << '\n';
  }
  while (true) {
    std::cout << "Codigo (10 digitos): ";
    std::string codigo;
    if (!leer_linea(codigo)) return false;
    if (codigo_valido(codigo)) {
      persona.codigo = codigo;
      break;
    }
    std::cout << "Codigo invalido." << '\n';
  }
  return true;
}

template <typename PlatoT>
inline bool pedir_plato(PlatoT& plato) {
  while (true) {
    std::cout << "Producto (solo letras): ";
    std::string nombre;
    if (!leer_linea(nombre)) return false;
    if (solo_letras(nombre)) {
      plato.nombre = nombre;
      break;
    }
    std::cout << "Nombre invalido." << '\n';
  }
  while (true) {
    std::cout << "Cantidad (>0): ";
    int cantidad = 0;
    if (!leer_entero(cantidad)) return false;
    if (cantidad > 0) {
      plato.cantidad = cantidad;
      break;
    }
    std::cout << "Cantidad invalida." << '\n';
  }
  return true;
}

inline std::string barra_progreso(unsigned actual, unsigned total, unsigned ancho = 10) {
  if (total == 0) total = 1;
  if (actual > total) actual = total;
  unsigned llenos = actual * ancho / total;
  std::string barra = "[";
  for (unsigned i = 0; i < ancho; ++i) barra += (i < llenos) ? "\u2588" : "\u2591";
  barra += "]";
  return barra;
}

template <typename PedidoT>
inline bool pedir_pedido(PedidoT& pedido) {
  if (!pedir_persona(pedido.persona)) return false;
  constexpr unsigned max_platos = sizeof(pedido.platos) / sizeof(pedido.platos[0]);
  int total = 0;
  while (true) {
    std::cout << "Cantidad de platos (1.." << max_platos << "): ";
    if (!leer_entero(total)) return false;
    if (total >= 1 && static_cast<unsigned>(total) <= max_platos) {
      break;
    }
    std::cout << "Cantidad invalida." << '\n';
  }
  pedido.cantidad_platos = static_cast<unsigned>(total);
  bool varios = pedido.cantidad_platos > 1;
  for (unsigned casilla = 0; casilla < pedido.cantidad_platos; ++casilla) {
    if (varios) {
      std::cout << '\n';
      std::cout << "Plato " << (casilla + 1) << "/" << total << " "
                << barra_progreso(casilla + 1, static_cast<unsigned>(total)) << '\n';
    }
    if (!pedir_plato(pedido.platos[casilla])) return false;
  }
  return true;
}

inline bool curso_matriculado(const arreglo::pila::Estado& estado, int id) {
  for (const auto& curso : estado.cursos) {
    if (curso.id == id) return true;
  }
  return false;
}

inline bool curso_matriculado(const lista::pila::Estado& estado, int id) {
  for (const auto& curso : estado.cursos) {
    if (curso.id == id) return true;
  }
  return false;
}

inline bool agregar_curso(arreglo::pila::Estado& estado, const arreglo::pila::Curso& curso) {
  if (estado.cursos.size() >= arreglo::pila::MATRICULA_MAXIMA) return false;
  if (curso_matriculado(estado, curso.id)) return false;
  estado.cursos.push_back(curso);
  return true;
}

inline bool agregar_curso(lista::pila::Estado& estado, const lista::pila::Curso& curso) {
  if (estado.cursos.size() >= lista::pila::MATRICULA_MAXIMA) return false;
  if (curso_matriculado(estado, curso.id)) return false;
  estado.cursos.push_back(curso);
  return true;
}

inline bool quitar_curso_por_casilla(arreglo::pila::Estado& estado, unsigned casilla, arreglo::pila::Curso& retirado) {
  if (casilla >= estado.cursos.size()) return false;
  retirado = estado.cursos[casilla];
  estado.cursos.erase(estado.cursos.begin() + casilla);
  return true;
}

inline bool quitar_curso_por_casilla(lista::pila::Estado& estado, unsigned casilla, lista::pila::Curso& retirado) {
  if (casilla >= estado.cursos.size()) return false;
  retirado = estado.cursos[casilla];
  estado.cursos.erase(estado.cursos.begin() + casilla);
  return true;
}

inline void vaciar_estado(arreglo::pila::Estado& estado) {
  estado.cursos.clear();
}

inline void vaciar_estado(lista::pila::Estado& estado) {
  estado.cursos.clear();
}

inline std::string dos_digitos(int valor) {
  std::string texto = std::to_string(valor);
  if (texto.size() < 2) texto = "0" + texto;
  return texto;
}

inline std::string rellenar(const std::string& texto, std::string::size_type ancho) {
  if (texto.size() >= ancho) return texto;
  return texto + std::string(ancho - texto.size(), ' ');
}

inline void borde_tabla(const std::string& izq, const std::string& medio, const std::string& der,
                         const std::vector<std::string::size_type>& anchos) {
  std::cout << "  " << izq;
  for (std::size_t i = 0; i < anchos.size(); ++i) {
    if (i > 0) std::cout << medio;
    std::cout << repetir("─", anchos[i] + 2);
  }
  std::cout << der << '\n';
}

inline void fila_tabla(const std::vector<std::string>& celdas,
                        const std::vector<std::string::size_type>& anchos) {
  std::cout << "  │";
  for (std::size_t i = 0; i < celdas.size(); ++i) {
    std::cout << " " << rellenar(celdas[i], anchos[i]) << " │";
  }
  std::cout << '\n';
}

inline void caja_texto(const std::string& texto) {
  std::vector<std::string::size_type> anchos{texto.size()};
  borde_tabla("┌", "┬", "┐", anchos);
  fila_tabla({texto}, anchos);
  borde_tabla("└", "┴", "┘", anchos);
}

inline void tabla(const std::vector<std::string>& cabecera,
                  const std::vector<std::vector<std::string>>& filas) {
  if (cabecera.empty()) return;
  std::vector<std::string::size_type> anchos(cabecera.size(), 0);
  for (std::size_t c = 0; c < cabecera.size(); ++c) anchos[c] = cabecera[c].size();
  for (const auto& fila : filas) {
    for (std::size_t c = 0; c < fila.size() && c < anchos.size(); ++c) {
      if (fila[c].size() > anchos[c]) anchos[c] = fila[c].size();
    }
  }
  borde_tabla("\u250c", "\u252c", "\u2510", anchos);
  fila_tabla(cabecera, anchos);
  if (!filas.empty()) {
    borde_tabla("\u251c", "\u253c", "\u2524", anchos);
    for (const auto& fila : filas) fila_tabla(fila, anchos);
  }
  borde_tabla("\u2514", "\u2534", "\u2518", anchos);
}

template <typename DiaHoraT>
inline std::string texto_hora(const DiaHoraT& dh) {
  return dh.dia + " " + dos_digitos(dh.hora) + ":" + dos_digitos(dh.minuto);
}

template <typename PedidoT>
inline void mostrar_pedido(const PedidoT& pedido) {
  {
    std::vector<std::vector<std::string>> filas_vista;
    for (unsigned i = 0; i < pedido.cantidad_platos; ++i) {
      if (i == 0) {
        filas_vista.push_back({pedido.persona.nombre, pedido.persona.codigo,
                               pedido.platos[i].nombre, std::to_string(pedido.platos[i].cantidad)});
      } else {
        filas_vista.push_back({"", "", pedido.platos[i].nombre, std::to_string(pedido.platos[i].cantidad)});
      }
    }
    if (filas_vista.empty()) {
      filas_vista.push_back({pedido.persona.nombre, pedido.persona.codigo, "sin platos", ""});
    }
    tabla({"Cliente", "Codigo", "Producto", "Cantidad"}, filas_vista);
  }
}

inline void mostrar_previa_cola(const arreglo::cola::Cola<arreglo::cola::Pedido>& cola) {
  std::cout << "  Pedidos [" << cola.longitud << "]" << '\n';
  if (cola.longitud == 0) {
    caja_texto("vacia");
    return;
  }
  unsigned limite = cola.longitud < 5 ? cola.longitud : 5;
  std::vector<std::vector<std::string>> filas;
  for (unsigned i = 0; i < limite; ++i) {
    const arreglo::cola::Pedido& pedido = cola.valores[(cola.frente + i) % arreglo::cola::LONGITUD_MAXIMA];
    filas.push_back({std::to_string(i), pedido.persona.nombre, pedido.persona.codigo, std::to_string(pedido.cantidad_platos)});
  }
  tabla({"#", "Cliente", "Codigo", "Platos"}, filas);
  if (cola.longitud > limite) std::cout << "  ... (" << (cola.longitud - limite) << " mas)" << '\n';
}

inline void mostrar_previa_cola(const lista::cola::Cola<lista::cola::Pedido>& cola) {
  std::cout << "  Pedidos [" << cola.cantidad_guardada << "]" << '\n';
  if (cola.frente == nullptr) {
    caja_texto("vacia");
    return;
  }
  std::vector<std::vector<std::string>> filas;
  unsigned i = 0;
  for (lista::cola::Nodo<lista::cola::Pedido>* n = cola.frente; n != nullptr && i < 5; n = n->siguiente, ++i) {
    filas.push_back({std::to_string(i), n->valor.persona.nombre, n->valor.persona.codigo, std::to_string(n->valor.cantidad_platos)});
  }
  tabla({"#", "Cliente", "Codigo", "Platos"}, filas);
  if (cola.cantidad_guardada > 5) std::cout << "  ... (" << (cola.cantidad_guardada - 5) << " mas)" << '\n';
}

inline void mostrar_previa_catalogo(const std::array<arreglo::pila::Curso, 8>& catalogo) {
  std::cout << "  Catalogo [" << catalogo.size() << "]" << '\n';
  std::string::size_type w_id = 2;
  std::string::size_type w_nom = 5;
  for (const auto& curso : catalogo) {
    if (curso.nombre.size() > w_nom) w_nom = curso.nombre.size();
    std::string::size_type digitos = std::to_string(curso.id).size();
    if (digitos > w_id) w_id = digitos;
  }
  std::vector<std::string::size_type> anchos{w_id, w_nom};
  borde_tabla("┌", "┬", "┐", anchos);
  fila_tabla({"ID", "Curso"}, anchos);
  borde_tabla("├", "┼", "┤", anchos);
  for (const auto& curso : catalogo) {
    fila_tabla({std::to_string(curso.id), curso.nombre}, anchos);
  }
  borde_tabla("└", "┴", "┘", anchos);
}

inline void mostrar_previa_catalogo(const std::array<lista::pila::Curso, 8>& catalogo) {
  std::cout << "  Catalogo [" << catalogo.size() << "]" << '\n';
  std::string::size_type w_id = 2;
  std::string::size_type w_nom = 5;
  for (const auto& curso : catalogo) {
    if (curso.nombre.size() > w_nom) w_nom = curso.nombre.size();
    std::string::size_type digitos = std::to_string(curso.id).size();
    if (digitos > w_id) w_id = digitos;
  }
  std::vector<std::string::size_type> anchos{w_id, w_nom};
  borde_tabla("┌", "┬", "┐", anchos);
  fila_tabla({"ID", "Curso"}, anchos);
  borde_tabla("├", "┼", "┤", anchos);
  for (const auto& curso : catalogo) {
    fila_tabla({std::to_string(curso.id), curso.nombre}, anchos);
  }
  borde_tabla("└", "┴", "┘", anchos);
}

inline void mostrar_previa_matricula(const arreglo::pila::Estado& estado) {
  std::cout << "  Matricula [" << estado.cursos.size() << "]" << '\n';
  if (estado.cursos.empty()) {
    caja_texto("vacia");
    return;
  }
  std::string::size_type w_num = 1;
  std::string::size_type w_nom = 5;
  std::string::size_type w_cred = 4;
  for (std::size_t i = 0; i < estado.cursos.size(); ++i) {
    std::string::size_type digitos = std::to_string(i).size();
    if (digitos > w_num) w_num = digitos;
    if (estado.cursos[i].nombre.size() > w_nom) w_nom = estado.cursos[i].nombre.size();
    std::string::size_type dig_cred = std::to_string(estado.cursos[i].creditos).size();
    if (dig_cred > w_cred) w_cred = dig_cred;
  }
  std::vector<std::string::size_type> anchos{w_num, w_nom, w_cred};
  borde_tabla("┌", "┬", "┐", anchos);
  fila_tabla({"#", "Curso", "Cred"}, anchos);
  borde_tabla("├", "┼", "┤", anchos);
  for (std::size_t i = 0; i < estado.cursos.size(); ++i) {
    fila_tabla({std::to_string(i), estado.cursos[i].nombre, std::to_string(estado.cursos[i].creditos)}, anchos);
  }
  borde_tabla("└", "┴", "┘", anchos);
}

inline void mostrar_previa_matricula(const lista::pila::Estado& estado) {
  std::cout << "  Matricula [" << estado.cursos.size() << "]" << '\n';
  if (estado.cursos.empty()) {
    caja_texto("vacia");
    return;
  }
  std::string::size_type w_num = 1;
  std::string::size_type w_nom = 5;
  std::string::size_type w_cred = 4;
  for (std::size_t i = 0; i < estado.cursos.size(); ++i) {
    std::string::size_type digitos = std::to_string(i).size();
    if (digitos > w_num) w_num = digitos;
    if (estado.cursos[i].nombre.size() > w_nom) w_nom = estado.cursos[i].nombre.size();
    std::string::size_type dig_cred = std::to_string(estado.cursos[i].creditos).size();
    if (dig_cred > w_cred) w_cred = dig_cred;
  }
  std::vector<std::string::size_type> anchos{w_num, w_nom, w_cred};
  borde_tabla("┌", "┬", "┐", anchos);
  fila_tabla({"#", "Curso", "Cred"}, anchos);
  borde_tabla("├", "┼", "┤", anchos);
  for (std::size_t i = 0; i < estado.cursos.size(); ++i) {
    fila_tabla({std::to_string(i), estado.cursos[i].nombre, std::to_string(estado.cursos[i].creditos)}, anchos);
  }
  borde_tabla("└", "┴", "┘", anchos);
}

inline void mostrar_previa_historial(const arreglo::pila::Pila<arreglo::pila::Registro>& historial) {
  std::cout << "  Historial [" << historial.longitud << "]" << '\n';
  if (historial.longitud == 0) {
    caja_texto("vacio");
    return;
  }
  unsigned total = historial.longitud;
  unsigned mostrados = total < 3 ? total : 3;
  std::string::size_type w_acc = 6;
  for (unsigned i = 0; i < mostrados; ++i) {
    const std::string& accion = historial.valores[total - 1 - i].accion;
    if (accion.size() > w_acc) w_acc = accion.size();
  }
  std::vector<std::string::size_type> anchos{1, w_acc};
  borde_tabla("┌", "┬", "┐", anchos);
  fila_tabla({"#", "Accion"}, anchos);
  borde_tabla("├", "┼", "┤", anchos);
  for (unsigned i = 0; i < mostrados; ++i) {
    fila_tabla({std::to_string(i), historial.valores[total - 1 - i].accion}, anchos);
  }
  borde_tabla("└", "┴", "┘", anchos);
  if (total > mostrados) std::cout << "  ... (" << (total - mostrados) << " mas)" << '\n';
}

inline void mostrar_previa_historial(const lista::pila::Pila<lista::pila::Registro>& historial) {
  std::cout << "  Historial [" << historial.cantidad_valores << "]" << '\n';
  if (historial.cima == nullptr) {
    caja_texto("vacio");
    return;
  }
  std::string acciones[3];
  unsigned mostrados = 0;
  for (lista::pila::Nodo<lista::pila::Registro>* n = historial.cima; n != nullptr && mostrados < 3; n = n->siguiente) {
    acciones[mostrados] = n->valor.accion;
    ++mostrados;
  }
  std::string::size_type w_acc = 6;
  for (unsigned i = 0; i < mostrados; ++i) {
    if (acciones[i].size() > w_acc) w_acc = acciones[i].size();
  }
  std::vector<std::string::size_type> anchos{1, w_acc};
  borde_tabla("┌", "┬", "┐", anchos);
  fila_tabla({"#", "Accion"}, anchos);
  borde_tabla("├", "┼", "┤", anchos);
  for (unsigned i = 0; i < mostrados; ++i) {
    fila_tabla({std::to_string(i), acciones[i]}, anchos);
  }
  borde_tabla("└", "┴", "┘", anchos);
  if (historial.cantidad_valores > static_cast<int>(mostrados)) {
    std::cout << "  ... (" << (historial.cantidad_valores - static_cast<int>(mostrados)) << " mas)" << '\n';
  }
}

inline void mostrar_cola_detalle(const arreglo::cola::Cola<arreglo::cola::Pedido>& cola) {
  std::cout << '\n';
  mostrar_seccion("Cola");
  if (cola.longitud == 0) {
    caja_texto("Cola vacia");
    return;
  }
  for (unsigned pedido = 0; pedido < cola.longitud; ++pedido) {
    const arreglo::cola::Pedido& actual = cola.valores[(cola.frente + pedido) % arreglo::cola::LONGITUD_MAXIMA];
    std::vector<std::vector<std::string>> filas_pedido;
    for (unsigned plato = 0; plato < actual.cantidad_platos; ++plato) {
      if (plato == 0) {
        filas_pedido.push_back({std::to_string(pedido), actual.persona.nombre, actual.persona.codigo,
                                actual.platos[plato].nombre, std::to_string(actual.platos[plato].cantidad)});
      } else {
        filas_pedido.push_back({"", "", "",
                                actual.platos[plato].nombre, std::to_string(actual.platos[plato].cantidad)});
      }
    }
    if (filas_pedido.empty()) {
      filas_pedido.push_back({std::to_string(pedido), actual.persona.nombre, actual.persona.codigo, "sin platos", ""});
    }
    tabla({"Pedido", "Cliente", "Codigo", "Producto", "Cantidad"}, filas_pedido);
  }
}

inline void mostrar_cola_detalle(const lista::cola::Cola<lista::cola::Pedido>& cola) {
  std::cout << '\n';
  mostrar_seccion("Cola");
  if (cola.frente == nullptr) {
    caja_texto("Cola vacia");
    return;
  }
  unsigned pedido = 0;
  for (lista::cola::Nodo<lista::cola::Pedido>* actual = cola.frente; actual != nullptr; actual = actual->siguiente) {
    std::vector<std::vector<std::string>> filas_pedido;
    for (unsigned plato = 0; plato < actual->valor.cantidad_platos; ++plato) {
      if (plato == 0) {
        filas_pedido.push_back({std::to_string(pedido), actual->valor.persona.nombre, actual->valor.persona.codigo,
                                actual->valor.platos[plato].nombre, std::to_string(actual->valor.platos[plato].cantidad)});
      } else {
        filas_pedido.push_back({"", "", "",
                                actual->valor.platos[plato].nombre, std::to_string(actual->valor.platos[plato].cantidad)});
      }
    }
    if (filas_pedido.empty()) {
      filas_pedido.push_back({std::to_string(pedido), actual->valor.persona.nombre, actual->valor.persona.codigo, "sin platos", ""});
    }
    tabla({"Pedido", "Cliente", "Codigo", "Producto", "Cantidad"}, filas_pedido);
    ++pedido;
  }
}

inline void mostrar_matricula(const arreglo::pila::Estado& estado) {
  std::cout << '\n';
  mostrar_seccion("Matricula");
  if (estado.cursos.empty()) {
    caja_texto("Matricula vacia");
    return;
  }
  std::vector<std::vector<std::string>> filas;
  for (std::size_t casilla = 0; casilla < estado.cursos.size(); ++casilla) {
    const arreglo::pila::Curso& curso = estado.cursos[casilla];
    filas.push_back({std::to_string(casilla), std::to_string(curso.id), curso.nombre, curso.profesor,
                     texto_hora(curso.inicio), texto_hora(curso.fin), std::to_string(curso.creditos)});
  }
  tabla({"#", "ID", "Curso", "Profesor", "Inicio", "Fin", "Cred"}, filas);
}

inline void mostrar_matricula(const lista::pila::Estado& estado) {
  std::cout << '\n';
  mostrar_seccion("Matricula");
  if (estado.cursos.empty()) {
    caja_texto("Matricula vacia");
    return;
  }
  std::vector<std::vector<std::string>> filas;
  for (std::size_t casilla = 0; casilla < estado.cursos.size(); ++casilla) {
    const lista::pila::Curso& curso = estado.cursos[casilla];
    filas.push_back({std::to_string(casilla), std::to_string(curso.id), curso.nombre, curso.profesor,
                     texto_hora(curso.inicio), texto_hora(curso.fin), std::to_string(curso.creditos)});
  }
  tabla({"#", "ID", "Curso", "Profesor", "Inicio", "Fin", "Cred"}, filas);
}

inline void mostrar_catalogo(const std::array<arreglo::pila::Curso, 8>& catalogo) {
  std::cout << '\n';
  mostrar_seccion("Catalogo:");
  std::vector<std::vector<std::string>> filas;
  for (const auto& curso : catalogo) {
    filas.push_back({std::to_string(curso.id), curso.nombre, curso.profesor,
                     texto_hora(curso.inicio), texto_hora(curso.fin), std::to_string(curso.creditos)});
  }
  tabla({"ID", "Curso", "Profesor", "Inicio", "Fin", "Cred"}, filas);
}

inline void mostrar_catalogo(const std::array<lista::pila::Curso, 8>& catalogo) {
  std::cout << '\n';
  mostrar_seccion("Catalogo:");
  std::vector<std::vector<std::string>> filas;
  for (const auto& curso : catalogo) {
    filas.push_back({std::to_string(curso.id), curso.nombre, curso.profesor,
                     texto_hora(curso.inicio), texto_hora(curso.fin), std::to_string(curso.creditos)});
  }
  tabla({"ID", "Curso", "Profesor", "Inicio", "Fin", "Cred"}, filas);
}

}
