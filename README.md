# BSSQ

Si te preguntas que es BSSQ, es Bubble Sort and Stack Queue, la creatividad del autor anda escaza en estos momentos :c

Esqueleto `minimal`: dominio sin lógica, solo tipos + firmas + stubs que enlazan. Todo con `g++`, sin CMake.

## Build

```sh
make
```

## Estructura

- `bubble-sort/arreglo/` — `nucleo.h` + `operaciones.h` (`arreglo::Arreglo`, burbuja, `inline`)
- `bubble-sort/lista/` — `nucleo.h` + `operaciones.h` (`lista::Lista`)
- `stack-queue/arreglo/pila/` y `stack-queue/arreglo/cola/` — `nucleo.h` + `operaciones.h` (`arreglo::pila::Pila`, `arreglo::cola::Cola`)
- `stack-queue/lista/pila/` y `stack-queue/lista/cola/` — (`lista::pila::Pila`, `lista::cola::Cola`)
