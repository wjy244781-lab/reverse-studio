from __future__ import annotations
from dataclasses import dataclass, field
import traceback
TYPE_CHECKING = False
if TYPE_CHECKING:
    from threading import Thread
    from types import TracebackType
    from typing import Protocol
    
    class ExceptHookArgs(Protocol):
        exc_type = property()
        exc_value = property()
        exc_traceback = property()
        thread = property()

    
    class ShowExceptions(Protocol):
        
        def __call__(self):
            pass

        
        def add(self, s):
            pass


from reader import Reader

def install_threading_hook(reader):
    import threading
    ExceptHookHandler = dataclass()
    handler = ExceptHookHandler()
    reader.threading_hook = handler
    threading.excepthook = handler.exception
