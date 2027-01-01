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
from collections import defaultdict
bins = defaultdict(list)
for x in a:
    bins[x % 2].append(x)
result = dict(bins)
print(result)
