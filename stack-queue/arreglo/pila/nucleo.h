#pragma once
#include <array>
namespace array_stack {
constexpr int MAX_STACK_SIZE = 64;
struct ArrayStack {
    std::array<int, MAX_STACK_SIZE> values{};
    int top_position = -1;
};
}
