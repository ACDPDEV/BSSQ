# BSSQ

Si te preguntas que es BSSQ, es Bubble Sort and Stack Queue, la creatividad del autor anda escaza en estos momentos :c

Esqueleto `minimal`: dominio sin lógica, solo tipos + firmas + stubs que enlazan. Todo con `g++`, sin CMake.

## Build

```sh
make
```

## Estructura

- `burbuja/arreglo/` — `base.h` + `operaciones.h` (`arreglo::Arreglo`, burbuja, `inline`)
- `burbuja/lista/` — `base.h` + `operaciones.h` (`lista::Lista`)
- `pila-cola/arreglo/pila/` y `pila-cola/arreglo/cola/` — `base.h` + `operaciones.h` (`arreglo::pila::Pila`, `arreglo::cola::Cola`)
- `pila-cola/lista/pila/` y `pila-cola/lista/cola/` — (`lista::pila::Pila`, `lista::cola::Cola`)
