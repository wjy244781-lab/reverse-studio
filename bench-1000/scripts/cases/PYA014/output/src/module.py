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
from bisect import bisect_left, bisect_right
ordered = sorted(a)
result = (bisect_left(ordered, n), bisect_right(ordered, n))
print(result)
