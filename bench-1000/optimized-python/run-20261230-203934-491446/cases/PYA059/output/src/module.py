import sys
n = int(sys.argv[1])
a = [n, 3, -2, 0, 7, n - 1, 3]
bins = [0, 0, 0]
for value in a:
    bins[0 if value < 0 else 1 if value < 5 else 2] += 1
result = bins
print(result)
