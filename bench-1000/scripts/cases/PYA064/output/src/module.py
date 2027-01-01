import sys
n = int(sys.argv[1])
from graphlib import TopologicalSorter
graph = TopologicalSorter({
    'build': [
        'read'],
    'launch': [
        'build'],
    'report': [
        'launch'] if n > 0 else [] })
result = list(graph.static_order())
print(result)
