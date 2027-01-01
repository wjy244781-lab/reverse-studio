import sys
n = int(sys.argv[1])
k = abs(n) + 1

def chunks():
    yield from range(k)
    yield n
    return None
result = tuple(chunks())
print(result)
