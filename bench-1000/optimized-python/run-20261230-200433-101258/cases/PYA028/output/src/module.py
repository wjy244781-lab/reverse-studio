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
from itertools import chain
result = list(chain.from_iterable(    ([
        v,
        -v] for v in .0)
))
print(result)
