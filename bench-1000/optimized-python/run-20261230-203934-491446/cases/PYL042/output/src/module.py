import os
import pathlib
import tempfile
import functools
import contextlib
import types
import importlib
import inspect
import warnings
import itertools
from typing import Union, Optional, cast
from abc import ResourceReader, Traversable
Package = Union[(types.ModuleType, str)]
Anchor = Package

def package_to_anchor(func):
    """
Replace 'package' parameter as 'anchor' and warn about the change.

Other errors should fall through.

>>> files('a', 'b')
Traceback (most recent call last):
TypeError: files() takes from 0 to 1 positional arguments but 2 were given

Remove this compatibility in Python 3.14.
"""
    undefined = object()
    wrapper = functools.wraps(func)()
    return wrapper

files = package_to_anchor()

def get_resource_reader(package):
    """
Return the package's loader if it's a ResourceReader.
"""
    spec = package.__spec__
    reader = getattr(spec.loader, 'get_resource_reader', None)
    if reader is None:
        pass
    return None
    return reader(spec.name)

resolve = functools.singledispatch()
_ = resolve.register()
_ = resolve.register()

def _infer_caller():
    '''
Walk the stack and find the frame of the first caller not in this module.
'''
    
    def is_this_file(frame_info):
        return frame_info.filename == stack[0].filename

    
    def is_wrapper(frame_info):
        return frame_info.function == 'wrapper'

    stack = inspect.stack()
    not_this_file = itertools.filterfalse(is_this_file, stack)
    callers = itertools.filterfalse(is_wrapper, not_this_file)
    return next(callers).frame


def from_package(package):
    '''
Return a Traversable object for the given package.

'''
    wrap_spec = wrap_spec
    import _adapters
    spec = wrap_spec(package)
    reader = spec.loader.get_resource_reader(spec.name)
    return reader.files()

_tempfile = contextlib.contextmanager()

def _temp_file(path):
    return path.read_bytes(suffix = path.name)


def _is_present_dir(path):
    """
Some Traversables implement ``is_dir()`` to raise an
exception (i.e. ``FileNotFoundError``) when the
directory doesn't exist. This function wraps that call
to always return a boolean and only return True
if there's a dir and it exists.
"""
    contextlib.suppress(FileNotFoundError)
    path.is_dir()(None, None)
    return None
    with None:
        if not None:
            pass
    return False

as_file = functools.singledispatch()
_ = as_file.register(pathlib.Path)()
_temp_path = contextlib.contextmanager()
_temp_dir = contextlib.contextmanager()

def _write_contents(target, source):
    child = target.joinpath(source.name)
    if source.is_dir():
        child.mkdir()
        for item in source.iterdir():
            _write_contents(child, item)
    return child
    child.write_bytes(source.read_bytes())
    return child
