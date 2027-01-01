import sys
n = int(sys.argv[1])
k = abs(n) + 1
a = [
    n,
    3,
    -2,
    0,
    7,
    n - 1,
    3]

def invoice(*values, discount = 2):
    return sum(values) - discount

result = invoice(*a, **{
    'discount': k })
print(result)
