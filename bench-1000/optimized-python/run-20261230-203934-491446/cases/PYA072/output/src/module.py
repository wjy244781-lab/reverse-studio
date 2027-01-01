import sys
n = int(sys.argv[1])
a = [n, 3, -2, 0, 7, n - 1, 3]
result = sum((x * x for x in a if x > 0))
print(result)
