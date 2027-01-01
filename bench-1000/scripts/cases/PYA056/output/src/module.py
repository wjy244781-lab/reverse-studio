import sys
n = int(sys.argv[1])
a = [
    n,
    3,
    -2,
    0,
    7,
    n - 1,
    3]
weights = range(1, len(a) + 1)
result = sum(    (x * w for x, w in .0)
) / sum(weights)
print(result)
