import sys
n = int(sys.argv[1])
matrix = [[1, 2], [n, 4]]
result = [[sum((x * y for x, y in zip(row, col))) for col in zip(*matrix)] for row in matrix]
print(result)
