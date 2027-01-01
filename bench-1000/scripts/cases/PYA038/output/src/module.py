import sys
n = int(sys.argv[1])
k = abs(n) + 1
s = 'Banana,桃子,' + str(n) + ',apple,PEAR'
import textwrap
result = s.replace(',', ' ')(width = 7 + k)
print(result)
