import sys
n = int(sys.argv[1])
s = 'Banana,桃子,' + str(n) + ',apple,PEAR'
import re
result = tuple(map(int, re.findall('[+-]?\\d+', s + '-12+5')))
print(result)
