import sys
n = int(sys.argv[1])
k = abs(n) + 1
(x, y) = (0, 1)
for _ in range(k):
    x = y
    y = x + y
result = x
print(result)
