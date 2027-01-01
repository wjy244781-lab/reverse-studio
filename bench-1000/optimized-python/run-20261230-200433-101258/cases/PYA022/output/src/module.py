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
from collections import Counter
result = Counter(a).most_common(3)
print(result)
