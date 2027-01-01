import sys
n = int(sys.argv[1])
class RangeView:
    def __getitem__(self, i):
        return i * n
result = [RangeView()[j] for j in range(5)]
print(result)
