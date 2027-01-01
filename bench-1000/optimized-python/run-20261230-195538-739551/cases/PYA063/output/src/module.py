import sys
n = int(sys.argv[1])

def walk(tree):
    if tree is None:
        return []
    value, left, right = tree
    return [value] + walk(left) + walk(right)
result = walk((n, (1, None, None), (2, (3, None, None), None)))
print(result)
