CXX := g++
CXXFLAGS := -std=c++17 -Wall -Wextra -Wpedantic

HEADERS := burbuja/arreglo/base.h burbuja/arreglo/operaciones.h burbuja/lista/base.h burbuja/lista/operaciones.h pila-cola/arreglo/pila/base.h pila-cola/arreglo/pila/operaciones.h pila-cola/arreglo/cola/base.h pila-cola/arreglo/cola/operaciones.h pila-cola/lista/pila/base.h pila-cola/lista/pila/operaciones.h pila-cola/lista/cola/base.h pila-cola/lista/cola/operaciones.h arbol/avl/base.h arbol/avl/operaciones.h

TUI_BURBUJA := build/tui_burbuja_arreglo build/tui_burbuja_lista
TUI_PILACOLA := build/tui_pila_arreglo build/tui_cola_arreglo build/tui_pila_lista build/tui_cola_lista
TUI_AVL := build/tui_avl

all: check tui

tui: $(TUI_BURBUJA) $(TUI_PILACOLA) $(TUI_AVL)

build/tui_burbuja_arreglo: burbuja/arreglo/main.cpp burbuja/vista.h burbuja/arreglo/base.h burbuja/arreglo/operaciones.h burbuja/lista/base.h burbuja/lista/operaciones.h
	mkdir -p build
	$(CXX) $(CXXFLAGS) -I. burbuja/arreglo/main.cpp -o build/tui_burbuja_arreglo

build/tui_burbuja_lista: burbuja/lista/main.cpp burbuja/vista.h burbuja/arreglo/base.h burbuja/arreglo/operaciones.h burbuja/lista/base.h burbuja/lista/operaciones.h
	mkdir -p build
	$(CXX) $(CXXFLAGS) -I. burbuja/lista/main.cpp -o build/tui_burbuja_lista

build/tui_pila_arreglo: pila-cola/arreglo/main-pila.cpp pila-cola/vista.h pila-cola/arreglo/pila/base.h pila-cola/arreglo/pila/operaciones.h
	mkdir -p build
	$(CXX) $(CXXFLAGS) -I. pila-cola/arreglo/main-pila.cpp -o build/tui_pila_arreglo

build/tui_cola_arreglo: pila-cola/arreglo/main-cola.cpp pila-cola/vista.h pila-cola/arreglo/cola/base.h pila-cola/arreglo/cola/operaciones.h
	mkdir -p build
	$(CXX) $(CXXFLAGS) -I. pila-cola/arreglo/main-cola.cpp -o build/tui_cola_arreglo

build/tui_pila_lista: pila-cola/lista/main-pila.cpp pila-cola/vista.h pila-cola/lista/pila/base.h pila-cola/lista/pila/operaciones.h
	mkdir -p build
	$(CXX) $(CXXFLAGS) -I. pila-cola/lista/main-pila.cpp -o build/tui_pila_lista

build/tui_cola_lista: pila-cola/lista/main-cola.cpp pila-cola/vista.h pila-cola/lista/cola/base.h pila-cola/lista/cola/operaciones.h
	mkdir -p build
	$(CXX) $(CXXFLAGS) -I. pila-cola/lista/main-cola.cpp -o build/tui_cola_lista

build/tui_avl: arbol/avl/main.cpp arbol/vista.h arbol/avl/base.h arbol/avl/operaciones.h
	mkdir -p build
	$(CXX) $(CXXFLAGS) -I. arbol/avl/main.cpp -o build/tui_avl

check:
	@for h in $(HEADERS); do echo "#include \"$$h\"" | $(CXX) $(CXXFLAGS) -I. -x c++ -fsyntax-only - || exit 1; done

clean:
	rm -rf build

.PHONY: all check clean tui
