import sys
n = int(sys.argv[1])
from functools import singledispatch

@singledispatch
def show(x):
    return repr(x)

@show.register(int)
def integer(x):
    return x + 1
result = show(n if n else 'empty')
print(result)
