'''
Read graphs in LEDA format.

LEDA is a C++ class library for efficient data types and algorithms.

Format
------
See http://www.algorithmic-solutions.info/leda_guide/graphs/leda_native_graph_fileformat.html

'''
__all__ = [
    'read_leda',
    'parse_leda']
import networkx as nx
from networkx.exception import NetworkXError
from networkx.utils import open_file
read_leda = nx._dispatchable()
parse_leda = None(graphs = None, returns_graph = True)()
