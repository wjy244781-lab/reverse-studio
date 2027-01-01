import sys
n = int(sys.argv[1])
s = 'Banana,桃子,' + str(n) + ',apple,PEAR'
result = [ (c, c.isalpha(), c.isdecimal()) for c in s if c in '-0123456789' ]
print(result)
