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
from heapq import nlargest, nsmallest
from math import prod
result = max(prod(nlargest(2, a)), prod(nsmallest(2, a)))
print(result)
