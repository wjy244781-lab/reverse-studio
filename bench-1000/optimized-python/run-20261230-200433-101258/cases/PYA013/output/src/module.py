import sys
n = int(sys.argv[1])
a = [n, 3, -2, 0, 7, n - 1, 3]
from collections import deque
window = deque(maxlen=3)
result = []
for item in a:
    window.append(item)
    if len(window) == 3:
        result.append(max(window) - min(window))
print(result)
