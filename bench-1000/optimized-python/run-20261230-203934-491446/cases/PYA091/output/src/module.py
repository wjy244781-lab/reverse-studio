import sys
n = int(sys.argv[1])
k = abs(n) + 1
from functools import lru_cache

@lru_cache(None)
def steps(x):
    return 1 if x < 2 else steps(x - 1) + steps(x - 2)
result = steps(k)
print(result)
