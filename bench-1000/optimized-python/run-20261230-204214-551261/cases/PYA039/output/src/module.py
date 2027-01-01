import sys
n = int(sys.argv[1])
s = 'Banana,桃子,' + str(n) + ',apple,PEAR'
result = s.removeprefix('Banana,').removesuffix(',PEAR')
print(result)
