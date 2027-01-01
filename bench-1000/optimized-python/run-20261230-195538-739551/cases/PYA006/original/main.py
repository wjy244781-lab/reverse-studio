import sys
n = int(sys.argv[1])
from math import hypot, ceil
result = ceil(hypot(n - 2, 5))
print(result)
