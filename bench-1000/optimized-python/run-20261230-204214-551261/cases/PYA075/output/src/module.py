import sys
n = int(sys.argv[1])
a = [n, 3, -2, 0, 7, n - 1, 3]
result = [y for x in a if (y := (2 * x)) > 1]
print(result)
