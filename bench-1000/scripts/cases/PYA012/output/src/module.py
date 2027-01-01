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
from itertools import accumulate
sums = None(a(initial = 0))
result = (sums[5] - sums[0], sums[7] - sums[3])
print(result)
