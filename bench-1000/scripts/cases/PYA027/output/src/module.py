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
from itertools import zip_longest
result = None(a[:3](a[3:], fillvalue = None))
print(result)
