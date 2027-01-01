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
result = list(map((lambda x: x + 1), filter((lambda x: x % 2), a)))
print(result)
