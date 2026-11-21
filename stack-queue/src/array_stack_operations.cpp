#include "array_stack_operations.h"

namespace array_stack {

ArrayStack create_stack() { return ArrayStack{}; }
bool push(ArrayStack& /*stack*/, int /*value*/) { return false; }
bool pop(ArrayStack& /*stack*/, int& /*retrieved_value*/) { return false; }
bool peek_value(const ArrayStack& /*stack*/, int& /*top_value*/) { return false; }
void clear_stack(ArrayStack& stack) { stack.top_position = -1; }

}  // namespace array_stack
