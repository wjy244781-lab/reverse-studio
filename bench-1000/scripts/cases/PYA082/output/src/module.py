import sys
n = int(sys.argv[1])

class Square:
    
    def __init__(self, x):
        self.x = x

    area = property()

result = Square(n).area
print(result)
