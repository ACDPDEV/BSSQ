#pragma once
#include "linked_queue_core.h"

namespace linked_queue {

// Esqueleto: dominio sin lógica.
LinkedQueue create_queue();
bool enqueue(LinkedQueue& queue, int value);
bool dequeue(LinkedQueue& queue, int& retrieved_value);
bool front_value(const LinkedQueue& queue, int& front_copy);
int stored_count(const LinkedQueue& queue);
void clear_queue(LinkedQueue& queue);

}  // namespace linked_queue
