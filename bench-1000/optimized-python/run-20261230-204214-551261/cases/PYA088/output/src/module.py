import sys
n = int(sys.argv[1])
class Money:
    def __init__(self, v):
        self.v = v
        return None
    def __add__(self, other):
        return Money(self.v + other.v)
result = (Money(12) + Money(n)).v
print(result)
