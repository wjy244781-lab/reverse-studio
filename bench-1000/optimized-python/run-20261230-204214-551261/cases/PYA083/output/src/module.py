import sys
n = int(sys.argv[1])
class Ticket:
    @classmethod
    def parse(cls, text):
        obj = cls()
        obj.value = int(text)
        return obj
result = Ticket.parse(str(n)).value
print(result)
