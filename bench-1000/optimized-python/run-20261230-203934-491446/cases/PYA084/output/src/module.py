import sys
n = int(sys.argv[1])
class Tool:
    @staticmethod
    def clip(x):
        return min(6, max(-2, x))
result = Tool.clip(n)
print(result)
