import sys
n = int(sys.argv[1])
import re
result = re.sub('[A-Z]', (lambda m: '-' + m[0].lower()), 'priceForItem' + str(n))
print(result)
