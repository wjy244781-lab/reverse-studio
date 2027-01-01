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
import statistics
result = (statistics.median(a), statistics.multimode(a))
print(result)
