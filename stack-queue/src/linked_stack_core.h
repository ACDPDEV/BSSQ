#pragma once
namespace linked_stack {
struct LinkedStackNode {
    int value = 0;
    LinkedStackNode* next_node = nullptr;
};
struct LinkedStack {
    LinkedStackNode* top_node = nullptr;
    int value_count = 0;
};
}
