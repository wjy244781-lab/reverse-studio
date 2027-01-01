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
from heapq import merge
result = list(merge(sorted(a), [
    -1,
    1,
    6]))
print(result)
