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
result = { key: { j: key * j for j in range(3) } for key in a }
print(result)
