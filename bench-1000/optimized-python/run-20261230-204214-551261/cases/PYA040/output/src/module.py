import sys
n = int(sys.argv[1])
from string import Template
result = Template('item=$value $currency').safe_substitute(value=n)
print(result)
