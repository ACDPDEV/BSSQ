#pragma once
#include <array>
namespace array_queue {
constexpr int MAX_QUEUE_SIZE = 64;
struct ArrayQueue {
    std::array<int, MAX_QUEUE_SIZE> values{};
    int front_index = 0;
    int back_index = 0;
    int stored_count = 0;
};
}
