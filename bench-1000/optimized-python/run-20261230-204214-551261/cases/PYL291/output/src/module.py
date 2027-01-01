'''
Communicability.
'''
import networkx as nx
from networkx.utils import not_implemented_for
__all__ = [
    'communicability',
    'communicability_exp']
communicability = not_implemented_for('directed')()
communicability_exp = not_implemented_for('directed')()
