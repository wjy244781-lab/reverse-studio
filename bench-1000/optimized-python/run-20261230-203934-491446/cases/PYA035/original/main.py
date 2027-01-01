import sys
n = int(sys.argv[1])
import re
m = re.fullmatch(r"(?P<code>[A-Z]+)-(?P<num>-?\d+)", "INV-"+str(n))
result = m.groupdict()
print(result)
