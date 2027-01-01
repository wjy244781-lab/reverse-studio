import sys
n = int(sys.argv[1])
events = []

def traced(fn):

    def wrapper(x):
        events.append(fn.__name__)
        return fn(x)
    return wrapper

@traced
def cube(x):
    return x ** 3
result = (cube(n), events)
print(result)
