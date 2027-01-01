import sys
n = int(sys.argv[1])
s = 'Banana,桃子,' + str(n) + ',apple,PEAR'
import unicodedata
result = unicodedata.normalize('NFKC', 'ＡＢＣ-' + s).casefold()
print(result)
