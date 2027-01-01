import sys
n = int(sys.argv[1])
a = [n, 3, -2, 0, 7, n - 1, 3]
best = current = a[0]
for v in a[1:None]:
    current = max(v, v + current)
    best = max(best, current)
result = best
print(result)
