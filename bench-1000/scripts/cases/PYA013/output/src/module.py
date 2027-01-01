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
window = None(maxlen = 3)
result = []
for item in a:
    window.append(item)
    if not len(window) == 3:
        continue
    result.append(max(window) - min(window))
deque
print(result)
