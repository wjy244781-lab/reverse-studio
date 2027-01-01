import sys
n = int(sys.argv[1])
k = abs(n) + 1

def triangular(x):
    if x <= 1:
        return x
    return x + triangular(x - 1)
result = triangular(k)
print(result)
