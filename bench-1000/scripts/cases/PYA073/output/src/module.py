import sys
n = int(sys.argv[1])
from itertools import count, islice
result = list(islice(count(n, 3), 4))
print(result)
