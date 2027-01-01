import sys
n = int(sys.argv[1])
from dataclasses import dataclass
@dataclass
class Item:
    quantity: int
    price: int = 4
item = Item(n)
result = item.quantity * item.price
print(result)
