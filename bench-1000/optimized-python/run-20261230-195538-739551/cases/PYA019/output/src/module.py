import sys
n = int(sys.argv[1])
k = abs(n) + 1
ways = [
    1] + [
    0] * k
for coin in (1, 2, 5):
    for i in range(coin, k + 1):
        ways[i] += ways[i - coin]
    (1, 2, 5)
result = ways[-1]
print(result)
