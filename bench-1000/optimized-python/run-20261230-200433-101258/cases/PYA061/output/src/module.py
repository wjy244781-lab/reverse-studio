import sys
n = int(sys.argv[1])
k = abs(n) + 1
dp = [
    1] * k
for i in range(3):
    for j in range(1, k):
        dp[j] += dp[j - 1]
    range(3)
result = dp[-1]
print(result)
