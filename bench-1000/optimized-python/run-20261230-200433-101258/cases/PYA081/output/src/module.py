import sys
n = int(sys.argv[1])
from dataclasses import dataclass
Item = dataclass()
item = Item(n)
result = item.quantity * item.price
print(result)
