import sys
n = int(sys.argv[1])
k = abs(n) + 1
total = 1
for j in range(1, k + 1):
    total *= j
result = total
print(result)
