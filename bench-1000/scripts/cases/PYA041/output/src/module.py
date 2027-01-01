import sys
n = int(sys.argv[1])
import csv
from io import StringIO
line = 'item,"red,blue",' + str(n) + '\n'
result = list(csv.reader(StringIO(line)))
print(result)
