import sys
n = int(sys.argv[1])
from datetime import date, timedelta
result = (date(2024, 3, 1) + timedelta(days=n)).isoformat()
print(result)
