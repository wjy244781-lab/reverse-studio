import sys
n = int(sys.argv[1])
class Base:
    def cost(self):
        return 10
class Extra(Base):
    def cost(self):
        return super().cost() + n
result = Extra().cost()
print(result)
