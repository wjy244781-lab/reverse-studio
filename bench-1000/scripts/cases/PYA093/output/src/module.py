import sys
n = int(sys.argv[1])
from functools import singledispatch
show = singledispatch()
integer = show.register(int)()
result = show(n if n else 'empty')
print(result)
