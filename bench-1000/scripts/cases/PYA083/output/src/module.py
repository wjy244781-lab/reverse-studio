import sys
n = int(sys.argv[1])

class Ticket:
    parse = classmethod()

result = Ticket.parse(str(n)).value
print(result)
