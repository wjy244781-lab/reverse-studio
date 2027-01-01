import sys
n = int(sys.argv[1])
a = [n, 3, -2, 0, 7, n - 1, 3]
result = sorted(set(a).symmetric_difference({-4,3,8}))
print(result)
