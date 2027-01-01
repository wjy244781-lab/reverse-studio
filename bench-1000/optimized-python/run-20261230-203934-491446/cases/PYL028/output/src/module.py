'''WSGI-related types for static type checking'''
from collections.abc import Callable, Iterable, Iterator
from types import TracebackType
from typing import Any, Protocol, TypeAlias
__all__ = [
    'StartResponse',
    'WSGIEnvironment',
    'WSGIApplication',
    'InputStream',
    'ErrorStream',
    'FileWrapper']
_ExcInfo: TypeAlias = tuple[(type[BaseException], BaseException, TracebackType)]
_OptExcInfo: TypeAlias = _ExcInfo | tuple[(None, None, None)]

class StartResponse(Protocol):
    '''start_response() callable as defined in PEP 3333'''
    
    def __call__(self, status, headers, exc_info = ...):
        pass


WSGIEnvironment: TypeAlias = dict[(str, Any)]
WSGIApplication: TypeAlias = Callable[([
    WSGIEnvironment,
    StartResponse], Iterable[bytes])]

class InputStream(Protocol):
    '''WSGI input stream as defined in PEP 3333'''
    
    def read(self, size = ...):
        pass

    
    def readline(self, size = ...):
        pass

    
    def readlines(self, hint = ...):
        pass

    
    def __iter__(self):
        pass



class ErrorStream(Protocol):
    '''WSGI error stream as defined in PEP 3333'''
    
    def flush(self):
        pass

    
    def write(self, s):
        pass

    
    def writelines(self, seq):
        pass



class _Readable(Protocol):
    
    def read(self, size = ...):
        pass



class FileWrapper(Protocol):
    '''WSGI file wrapper as defined in PEP 3333'''
    
    def __call__(self, file, block_size = ...):
        pass
