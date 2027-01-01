import sys
n = int(sys.argv[1])
from pathlib import PurePosixPath
p = PurePosixPath('data', 'orders', str(n) + '.csv')
result = (p.parts, p.with_suffix('.txt').as_posix())
print(result)
