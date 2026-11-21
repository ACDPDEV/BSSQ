#pragma once
#include <array>
namespace array {
constexpr int MAX_SORT_SIZE = 5000;
struct SortState {
    std::array<int, MAX_SORT_SIZE> values{};
    int value_count = 0;
};
}
