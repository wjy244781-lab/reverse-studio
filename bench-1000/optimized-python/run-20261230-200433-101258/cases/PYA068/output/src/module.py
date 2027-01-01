import sys
n = int(sys.argv[1])

def render(**kwargs):
    return sorted(kwargs.items())

result = render(*(), **{
    'item': 'tea' })
print(result)
