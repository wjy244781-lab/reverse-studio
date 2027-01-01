import sys
n = int(sys.argv[1])
k = abs(n) + 1
s = 'Banana,桃子,' + str(n) + ',apple,PEAR'
from io import StringIO
buf = StringIO(s)
buf.seek(k)
result = (buf.read(4), buf.tell())
print(result)
