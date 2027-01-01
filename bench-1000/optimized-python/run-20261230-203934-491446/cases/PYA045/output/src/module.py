import sys
n = int(sys.argv[1])
k = abs(n) + 1
v = memoryview(bytes(range(k + 5)))
result = v[1::2].tolist()
print(result)
