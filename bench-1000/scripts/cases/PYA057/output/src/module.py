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
from itertools import groupby
result = [ (key, len(list(group))) for key, group in groupby(sorted(a)) ]
print(result)
