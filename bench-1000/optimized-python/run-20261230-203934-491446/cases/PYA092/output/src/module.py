import sys
n = int(sys.argv[1])
from functools import partial

def linear(m, x, b):
    return m * x + b
result = partial(linear, 2, b=5)(n)
print(result)
