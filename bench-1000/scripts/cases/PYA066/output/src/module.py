import sys
n = int(sys.argv[1])

def offset(base):
    
    def add(x):
        return x + base

    return add

result = offset(n)(9)
print(result)
