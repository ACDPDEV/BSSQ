#pragma once
#include "array_stack_core.h"
namespace array_stack {
ArrayStack create_stack();
bool push(ArrayStack& stack, int value);
bool pop(ArrayStack& stack, int& retrieved_value);
bool peek_value(const ArrayStack& stack, int& top_value);
void clear_stack(ArrayStack& stack);
}
