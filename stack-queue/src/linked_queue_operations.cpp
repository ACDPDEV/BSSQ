#include "linked_queue_operations.h"

namespace linked_queue {

LinkedQueue create_queue() { return LinkedQueue{}; }
bool enqueue(LinkedQueue& /*queue*/, int /*value*/) { return false; }
bool dequeue(LinkedQueue& /*queue*/, int& /*retrieved_value*/) { return false; }
bool front_value(const LinkedQueue& /*queue*/, int& /*front_copy*/) { return false; }
int stored_count(const LinkedQueue& queue) { return queue.stored_count; }
void clear_queue(LinkedQueue& queue) {
  queue.front_node = nullptr;
  queue.back_node = nullptr;
  queue.stored_count = 0;
}

}  // namespace linked_queue
