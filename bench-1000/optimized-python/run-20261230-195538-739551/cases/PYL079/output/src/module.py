import abc
import io
import itertools
import os
import pathlib
from typing import Any, BinaryIO, Iterable, Iterator, NoReturn, Text, Optional
from typing import runtime_checkable, Protocol
from typing import Union
StrPath = Union[(str, os.PathLike[str])]
__all__ = [
    'ResourceReader',
    'Traversable',
    'TraversableResources']

class ResourceReader:
    '''Abstract base class for loaders to provide resource reading support.'''
    open_resource = abc.abstractmethod()
    resource_path = abc.abstractmethod()
    is_resource = abc.abstractmethod()
    contents = abc.abstractmethod()


class TraversalError(Exception):
    pass

Traversable = runtime_checkable()

class TraversableResources(ResourceReader):
    '''
The required interface for providing traversable
resources.
'''
    files = abc.abstractmethod()
    
    def open_resource(self, resource):
        return self.files().joinpath(resource).open('rb')

    
    def resource_path(self, resource):
        raise FileNotFoundError(resource)

    
    def is_resource(self, path):
        return self.files().joinpath(path).is_file()

    
    def contents(self):
        return             (item.name for item in .0)
