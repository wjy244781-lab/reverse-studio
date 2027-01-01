import sys
n = int(sys.argv[1])
(year, month) = divmod(10 + n, 12)
result = (2025 + year, month + 1)
print(result)
