#include "array_queue_operations.h"

namespace array_queue {

ArrayQueue create_queue() { return ArrayQueue{}; }
bool enqueue(ArrayQueue& /*queue*/, int /*value*/) { return false; }
bool dequeue(ArrayQueue& /*queue*/, int& /*retrieved_value*/) { return false; }
bool front_value(const ArrayQueue& /*queue*/, int& /*front_copy*/) { return false; }
int stored_count(const ArrayQueue& queue) { return queue.stored_count; }
void clear_queue(ArrayQueue& queue) {
  queue.front_index = 0;
  queue.back_index = 0;
  queue.stored_count = 0;
}

}  // namespace array_queue
