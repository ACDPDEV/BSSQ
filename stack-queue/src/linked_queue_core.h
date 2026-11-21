#pragma once
namespace linked_queue {
struct LinkedQueueNode {
    int value = 0;
    LinkedQueueNode* next_node = nullptr;
};
struct LinkedQueue {
    LinkedQueueNode* front_node = nullptr;
    LinkedQueueNode* back_node = nullptr;
    int stored_count = 0;
};
}
