import sys
n = int(sys.argv[1])
stack = []
for token in (str(n), '3', '*', '2', '+'):
    if token in ('+', '*'):
        b = stack.pop()
        x = stack.pop()
        stack.append(x + b if token == '+' else x * b)
        continue
    stack.append(int(token))
result = stack.pop()
print(result)
