# BSSQ

Si te preguntas que es BSSQ, es Bubble Sort and Stack Queue, la creatividad del autor anda escaza en estos momentos :c

Esqueleto `minimal`: dominio sin lógica, solo tipos + firmas + stubs que enlazan. Todo con `g++`, sin CMake.

## Build

```sh
make
make tests
./build/bubble_cli
./build/sq_cli
```

## Estructura

- `bubble-sort/cli/main.cpp` — CLI vacío
- `bubble-sort/src/` — `*_core.h` (dominio) + `*_operations.{h,cpp}` (stubs sin lógica)
- `bubble-sort/tests/` — tests vacíos en verde
- `stack-queue/` — igual: `array_stack`, `array_queue`, `linked_stack`, `linked_queue`
