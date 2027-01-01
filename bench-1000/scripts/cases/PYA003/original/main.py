import sys
n = int(sys.argv[1])
k = abs(n) + 1
from fractions import Fraction
result = Fraction(3, k) + Fraction(n, 7)
print(result)
