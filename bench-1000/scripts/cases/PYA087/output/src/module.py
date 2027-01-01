import sys
n = int(sys.argv[1])
a = [
    n,
    3,
    -2,
    0,
    7,
    n - 1,
    3]

class Scale:
    
    def __call__(self, value):
        return value * 3


result = list(map(Scale(), a))
print(result)
