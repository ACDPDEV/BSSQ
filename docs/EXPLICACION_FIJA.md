# Explicación fija — BSSQ minimal

Rama: minimal. Core terminal sin métricas web.

## S14 array sorting / enlazada linked (1:1, linked sin MAX)
create_state, is_suffix_sorted, advance_step, complete_sort, reset_state, is_complete, comparison_total, swap_total, list_length, clear_list.

## S15 array_stack / array_queue con MAX + linked_stack / linked_queue sin MAX
create_stack, create_queue, is_empty, is_full (siempre falso en linked), push, pop, enqueue, dequeue, peek_value, front_value, stack_size, queue_size, stored_count, clear_stack, clear_queue.

## Minimal terminal
complete_sort x2 + crear, insertar, recorrer, buscar, desempaquetar, limpiar.
Métricas y JSON van después para Astro.
