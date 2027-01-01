import sys
n = int(sys.argv[1])
for item in (1, 3, 7):
    if item == n:
        result = 'found'
        break
else:
    result = 'absent'
print(result)
