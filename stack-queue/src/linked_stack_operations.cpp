#include "linked_stack_operations.h"

namespace linked_stack {

LinkedStack create_stack() { return LinkedStack{}; }
bool push(LinkedStack& /*stack*/, int /*value*/) { return false; }
bool pop(LinkedStack& /*stack*/, int& /*retrieved_value*/) { return false; }
bool peek_value(const LinkedStack& /*stack*/, int& /*top_value*/) { return false; }
void clear_stack(LinkedStack& stack) {
  stack.top_node = nullptr;
  stack.value_count = 0;
}

}  // namespace linked_stack
