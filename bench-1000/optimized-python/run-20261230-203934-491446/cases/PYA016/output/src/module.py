import sys
n = int(sys.argv[1])
a = [n, 3, -2, 0, 7, n - 1, 3]

def quick(values):
    if len(values) < 2:
        return values
    mid = values[0]
    return quick([x for x in values if x < mid]) + [x for x in values if x == mid] + quick([x for x in values if x > mid])
result = quick(a)
print(result)
