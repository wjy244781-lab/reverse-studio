import sys
n = int(sys.argv[1])
from datetime import date, timedelta
d = date(2025, 1, 8) + timedelta(days=n)
result = (d - timedelta(days=d.weekday())).isoformat()
print(result)
