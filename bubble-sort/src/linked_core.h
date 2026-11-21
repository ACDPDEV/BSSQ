#pragma once
namespace linked {
struct LinkedNode {
    int value = 0;
    LinkedNode* next_node = nullptr;
};
struct LinkedState {
    LinkedNode* head_node = nullptr;
    int value_count = 0;
};
}
