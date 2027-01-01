'''
Internal helpers
'''
from collections.abc import Callable
from functools import wraps
from inspect import signature
from types import ModuleType
from typing import TypeVar
_T = TypeVar('_T')

def get_xp(xp):
    '''
Decorator to automatically replace xp with the corresponding array module.

Use like

import numpy as np

@get_xp(np)
def func(x, /, xp, kwarg=None):
    return xp.func(x, kwarg=kwarg)

Note that xp must be a keyword argument and come after all non-keyword
arguments.

'''
    
    def inner(f):
        wrapped_f = wraps(f)()
        sig = signature(f)
        new_sig = None(parameters = [ par for i, par in sig.parameters.items() if i != 'xp' ])
        if wrapped_f.__doc__ is None:
            wrapped_f.__doc__ = f'''Array API compatibility wrapper for {f.__name__}.\n\nSee the corresponding documentation in NumPy/CuPy and/or the array API\nspecification for more details.\n\n'''
        wrapped_f.__signature__ = new_sig
        return wrapped_f
        sig.replace

    return inner

__all__ = [
    'get_xp']

def __dir__():
    return __all__
