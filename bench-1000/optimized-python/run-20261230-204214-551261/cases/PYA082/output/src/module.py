import sys
n = int(sys.argv[1])
class Square:
    def __init__(self, x):
        self.x = x
        return None
    @property
    def area(self):
        return self.x * self.x
result = Square(n).area
print(result)
