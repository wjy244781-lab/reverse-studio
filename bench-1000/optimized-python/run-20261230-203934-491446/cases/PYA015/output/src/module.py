import sys
n = int(sys.argv[1])
a = [n, 3, -2, 0, 7, n - 1, 3]
for i in range(1, len(a)):
    item = a[i]
    j = i
    while j > 0 and a[j - 1] > item:
        a[j] = a[j - 1]
        j -= 1
    a[j] = item
result = a
print(result)
