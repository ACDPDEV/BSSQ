#pragma once
#include "array_queue_core.h"
namespace array_queue {
ArrayQueue create_queue();
bool enqueue(ArrayQueue& queue, int value);
bool dequeue(ArrayQueue& queue, int& retrieved_value);
bool front_value(const ArrayQueue& queue, int& front_copy);
int stored_count(const ArrayQueue& queue);
void clear_queue(ArrayQueue& queue);
}
