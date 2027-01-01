import sys
n = int(sys.argv[1])
from collections import namedtuple
Point = namedtuple('Point', 'x y')
p = Point(n, 4)
result = p._replace(y=-p.x)
print(result)
