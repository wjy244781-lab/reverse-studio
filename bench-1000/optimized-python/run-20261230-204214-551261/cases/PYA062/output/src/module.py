import sys
n = int(sys.argv[1])
from collections import deque
edges = [[1, 2], [2, 3], [3], []]
queue = deque([n % 4])
result = []
while queue:
    cur = queue.popleft()
    if cur not in result:
        result.append(cur)
        queue.extend(edges[cur])
print(result)
