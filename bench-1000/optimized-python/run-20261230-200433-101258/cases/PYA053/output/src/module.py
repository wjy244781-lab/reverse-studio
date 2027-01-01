import sys
n = int(sys.argv[1])
import calendar
result = calendar.monthrange(2024, n % 12 + 1)
print(result)
