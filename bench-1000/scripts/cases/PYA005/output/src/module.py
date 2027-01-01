import sys
n = int(sys.argv[1])
k = abs(n) + 1
(hour, rest) = divmod(k * 3677, 3600)
(minute, second) = divmod(rest, 60)
result = f'''{hour}:{minute}:{second}'''
print(result)
