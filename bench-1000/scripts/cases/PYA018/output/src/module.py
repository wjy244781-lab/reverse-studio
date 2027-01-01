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
seen = { }
result = []
for i, v in enumerate(a):
    if n - v in seen:
        pass
    result.append((seen[n - v], i))
    seen[v] = i
print(result)
