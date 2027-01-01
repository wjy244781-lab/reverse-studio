import sys
n = int(sys.argv[1])
events = []
try:
    result = 100 // n
except ZeroDivisionError:
    result = 0
else:
    events.append('ok')
finally:
    events.append('done')
result = (result, events)
print(result)
