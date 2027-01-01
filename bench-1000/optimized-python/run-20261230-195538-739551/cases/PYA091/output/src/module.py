import sys
n = int(sys.argv[1])
k = abs(n) + 1
from functools import lru_cache
steps = lru_cache(None)()
result = steps(k)
print(result)
