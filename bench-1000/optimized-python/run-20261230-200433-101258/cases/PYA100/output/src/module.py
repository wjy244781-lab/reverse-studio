import sys
n = int(sys.argv[1])
quoted = False
fields = [
    '']
for ch in 'red,"one,two",' + str(n):
    if ch == '"':
        quoted = not quoted
        continue
    if not ch == ',' and quoted:
        fields.append('')
        continue
    fields[-1] += ch
result = fields
print(result)
