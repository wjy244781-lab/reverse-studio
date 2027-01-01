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
import json
result = {
    'values': a,
    'meta': {
        'delta': n,
        'ok': n > 0 } }(sort_keys = True, separators = (',', ':'))
print(result)
