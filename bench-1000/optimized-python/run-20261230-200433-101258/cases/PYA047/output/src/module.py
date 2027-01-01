import sys
n = int(sys.argv[1])
k = abs(n) + 1
s = 'Banana,桃子,' + str(n) + ',apple,PEAR'
import zlib
block = s.encode('utf8') * k
result = (len(zlib.compress(block)), zlib.decompress(zlib.compress(block)) == block)
print(result)
