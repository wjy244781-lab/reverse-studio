import sys
n = int(sys.argv[1])
packet = {'id': n, 'state': 'open'}
match packet:
    case {'id': x, **rest}:
        result = (x, rest)
    case _:
        result = None
print(result)
