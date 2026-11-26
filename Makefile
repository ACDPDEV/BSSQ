CXX := g++
CXXFLAGS := -std=c++17 -Wall -Wextra -Wpedantic

HEADERS := burbuja/arreglo/base.h burbuja/arreglo/operaciones.h burbuja/lista/base.h burbuja/lista/operaciones.h pila-cola/arreglo/pila/base.h pila-cola/arreglo/pila/operaciones.h pila-cola/arreglo/cola/base.h pila-cola/arreglo/cola/operaciones.h pila-cola/lista/pila/base.h pila-cola/lista/pila/operaciones.h pila-cola/lista/cola/base.h pila-cola/lista/cola/operaciones.h arbol/avl/base.h arbol/avl/operaciones.h

all: check

check:
	@for h in $(HEADERS); do echo "#include \"$$h\"" | $(CXX) $(CXXFLAGS) -I. -x c++ -fsyntax-only - || exit 1; done

clean:
	rm -rf build

.PHONY: all check clean
