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
from bisect import bisect_left
tails = []
for v in a:
    pos = bisect_left(tails, v)
    if pos == len(tails):
        tails.append(v)
        continue
    tails[pos] = v
result = (len(tails), tails)
print(result)
