import sys
n = int(sys.argv[1])
from enum import Enum
class State(Enum):
    CREDIT = 1
    DEBIT = 2
result = (State.CREDIT if n >= 0 else State.DEBIT).name
print(result)
