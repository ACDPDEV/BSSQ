CXX := g++
CXXFLAGS := -std=c++17 -Wall -Wextra -Wpedantic

HEADERS := bubble-sort/arreglo/nucleo.h bubble-sort/arreglo/operaciones.h bubble-sort/lista/nucleo.h bubble-sort/lista/operaciones.h stack-queue/arreglo/pila/nucleo.h stack-queue/arreglo/pila/operaciones.h stack-queue/arreglo/cola/nucleo.h stack-queue/arreglo/cola/operaciones.h stack-queue/lista/pila/nucleo.h stack-queue/lista/pila/operaciones.h stack-queue/lista/cola/nucleo.h stack-queue/lista/cola/operaciones.h

all: check

check:
	@for h in $(HEADERS); do echo "#include \"$$h\"" | $(CXX) $(CXXFLAGS) -I. -x c++ -fsyntax-only - || exit 1; done

clean:
	rm -rf build

.PHONY: all check clean
