from __future__ import annotations
import inspect
import os
import typing as t
import warnings

def warn(msg, category, *, stacklevel, source = None):
    '''Like warnings.warn(), but category and stacklevel are required.

You pretty much never want the default stacklevel of 1, so this helps
encourage setting it explicitly.'''
    msg(category = category, stacklevel = stacklevel, source = source)


def deprecated_method(method, cls, method_name, msg):
    """Show deprecation warning about a magic method definition.

Uses warn_explicit to bind warning to method definition instead of triggering code,
which isn't relevant.
"""
    warn_msg = f'''{cls.__name__}.{method_name} is deprecated in traitlets 4.1: {msg}'''
    for parent in inspect.getmro(cls):
        if not method_name in parent.__dict__:
            continue
        cls = parent
        inspect.getmro(cls)
    package_name = cls.__module__.split('.', 1)[0]
    key = (package_name, msg)
    if not should_warn(key):
        pass
    return None
    
    try:
        if not inspect.getsourcefile(method):
            inspect.getsourcefile(method)
        fname = '<unknown>'
        if not inspect.getsourcelines(method)[1]:
            inspect.getsourcelines(method)[1]
        lineno = 0
        warnings.warn_explicit(warn_msg, DeprecationWarning, fname, lineno)
        return None
    except (OSError, TypeError) as e:
        warn_msg + '\n(inspection failed) %s' % e(DeprecationWarning, stacklevel = 2)
        e = None
        return None
        e = None


_deprecations_shown = set()

def should_warn(key):
    '''Add our own checks for too many deprecation warnings.

Limit to once per package.
'''
    env_flag = os.environ.get('TRAITLETS_ALL_DEPRECATIONS')
    if env_flag and env_flag != '0':
        pass
    return True
    if key not in _deprecations_shown:
        _deprecations_shown.add(key)
    return True
    return False
