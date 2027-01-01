import sys
n = int(sys.argv[1])
from decimal import Decimal, ROUND_HALF_EVEN
result = Decimal('0.01')(rounding = ROUND_HALF_EVEN)
print(result)
