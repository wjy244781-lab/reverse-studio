import sys
n = int(sys.argv[1])
if n <= 0:
    result = 0
elif n <= 5:
    result = n * 8
else:
    result = 40 + (n - 5) * 3
print(result)
