import sys
n = int(sys.argv[1])
from collections import ChainMap
options = ChainMap({
    'limit': n }, {
    'limit': 12,
    'mode': 'auto' })
result = (options['limit'], options['mode'], options.get('other', 0))
print(result)
