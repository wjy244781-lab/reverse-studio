import sys
n = int(sys.argv[1])
from io import StringIO
with StringIO() as f:
    f.write(str(n))
    value = f.getvalue()
result = (value, f.closed)
print(result)
