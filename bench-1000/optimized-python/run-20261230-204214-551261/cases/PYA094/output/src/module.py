import sys
n = int(sys.argv[1])
class OutOfRange(Exception):
    pass
try:
    if n < 0:
        raise OutOfRange('negative')
    result = n
except OutOfRange as error:
    result = str(error)
print(result)
