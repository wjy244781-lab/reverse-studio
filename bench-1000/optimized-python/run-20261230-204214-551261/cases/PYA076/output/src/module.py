import sys
n = int(sys.argv[1])
match [n, 1, 2]:
    case [0, *rest]:
        result = ('zero', rest)
    case [x, y, z] if x < 0:
        result = x - y - z
    case _:
        result = n + 1
print(result)
