import sys
n = int(sys.argv[1])
result = []
for left, right in sorted([
    (1, 5),
    (8, 10),
    (n, n + 3)]):
    if result and left <= result[-1][1]:
        result[-1][1] = max(result[-1][1], right)
        continue
    result.append([
        left,
        right])
print(result)
