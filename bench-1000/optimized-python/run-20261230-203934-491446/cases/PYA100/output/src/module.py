import sys
n = int(sys.argv[1])
quoted = False
fields = ['']
for ch in 'red,"one,two",' + str(n):
    if ch == '"':
        quoted = not quoted
    elif ch == ',' and (not quoted):
        fields.append('')
    else:
        fields[-1] += ch
result = fields
print(result)
