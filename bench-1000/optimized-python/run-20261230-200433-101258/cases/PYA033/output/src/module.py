import sys
n = int(sys.argv[1])
s = 'Banana,桃子,' + str(n) + ',apple,PEAR'
(first, second, *rest) = s.split(',')
result = '|'.join([
    second,
    first,
    *reversed(rest)])
print(result)
