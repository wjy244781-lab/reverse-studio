import sys
n = int(sys.argv[1])

def convert(value, factor = 1.8, offset = 32):
    return round(value * factor + offset, 2)

result = convert(n)
print(result)
