CXX := g++
CXXFLAGS := -std=c++17 -Wall -Wextra -Wpedantic
BUILD := build

BUBBLE_SRC := bubble-sort/src/array_operations.cpp bubble-sort/src/linked_operations.cpp
SQ_SRC := stack-queue/src/array_stack_operations.cpp stack-queue/src/array_queue_operations.cpp stack-queue/src/linked_stack_operations.cpp stack-queue/src/linked_queue_operations.cpp

all: bubble_cli sq_cli bubble_tests sq_tests

$(BUILD):
	mkdir -p $(BUILD)

bubble_cli: $(BUILD)
	$(CXX) $(CXXFLAGS) bubble-sort/cli/main.cpp $(BUBBLE_SRC) -o $(BUILD)/bubble_cli

sq_cli: $(BUILD)
	$(CXX) $(CXXFLAGS) stack-queue/cli/main.cpp $(SQ_SRC) -o $(BUILD)/sq_cli

bubble_tests: $(BUILD)
	$(CXX) $(CXXFLAGS) bubble-sort/tests/test_array_sort.cpp $(BUBBLE_SRC) -o $(BUILD)/test_bubble_array
	$(CXX) $(CXXFLAGS) bubble-sort/tests/test_linked_sort.cpp $(BUBBLE_SRC) -o $(BUILD)/test_bubble_linked

sq_tests: $(BUILD)
	$(CXX) $(CXXFLAGS) stack-queue/tests/test_array_structures.cpp $(SQ_SRC) -o $(BUILD)/test_sq_array
	$(CXX) $(CXXFLAGS) stack-queue/tests/test_linked_structures.cpp $(SQ_SRC) -o $(BUILD)/test_sq_linked

tests: bubble_tests sq_tests
	./$(BUILD)/test_bubble_array && echo "bubble_array OK"
	./$(BUILD)/test_bubble_linked && echo "bubble_linked OK"
	./$(BUILD)/test_sq_array && echo "sq_array OK"
	./$(BUILD)/test_sq_linked && echo "sq_linked OK"

clean:
	rm -rf $(BUILD)

.PHONY: all bubble_cli sq_cli bubble_tests sq_tests tests clean
