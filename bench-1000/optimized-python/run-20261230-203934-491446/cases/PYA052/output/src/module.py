import sys
n = int(sys.argv[1])
from datetime import datetime, timezone, timedelta
t = datetime(2023, 12, 31, 22, 45, tzinfo=timezone.utc)
result = t.astimezone(timezone(timedelta(hours=n))).isoformat()
print(result)
