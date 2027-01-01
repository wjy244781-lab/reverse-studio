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
from collections import deque
items = deque(a)
items.rotate(n)
result = list(items)
print(result)
