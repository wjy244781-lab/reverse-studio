import sys
n = int(sys.argv[1])

def counter(base):
    
    def step():
        base += 1
        return base

    return step

c = counter(n)
result = (c(), c())
print(result)
