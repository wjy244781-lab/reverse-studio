import sys
n = int(sys.argv[1])
a = [n, 3, -2, 0, 7, n - 1, 3]
from itertools import zip_longest
result = list(zip_longest(a[None:3], a[3:None], fillvalue=None))
print(result)
