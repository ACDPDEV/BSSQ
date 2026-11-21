#pragma once
#include "linked_stack_core.h"

namespace linked_stack {

// Esqueleto: dominio sin lógica.
LinkedStack create_stack();
bool push(LinkedStack& stack, int value);
bool pop(LinkedStack& stack, int& retrieved_value);
bool peek_value(const LinkedStack& stack, int& top_value);
void clear_stack(LinkedStack& stack);

}  // namespace linked_stack
