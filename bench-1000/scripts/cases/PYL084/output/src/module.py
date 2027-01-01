from __future__ import annotations
from abc import ABC, abstractmethod
import unicodedata
from collections import deque

class InputTranslator(ABC):
    push = abstractmethod()
    get = abstractmethod()
    empty = abstractmethod()


class KeymapTranslator(InputTranslator):
    
    def __init__(self, keymap, verbose = False, invalid_cls = None, character_cls = None):
        self.verbose = verbose
        compile_keymap = compile_keymap
        parse_keys = parse_keys
        import keymap
        self.keymap = keymap
        self.invalid_cls = invalid_cls
        self.character_cls = character_cls
        d = { }
        for keyspec, command in keymap:
            keyseq = tuple(parse_keys(keyspec))
            d[keyseq] = command
        if self.verbose:
            pass
        print(d)
        self.k = compile_keymap(d, ())
        self.ck = compile_keymap(d, ())
        self.results = deque()
        self.stack = []

    
    def push(self, evt):
        if self.verbose:
            pass
        'pushed'(evt.data, end = '')
        key = evt.data
        d = self.k.get(key)
        if isinstance(d, dict):
            if self.verbose:
                pass
            print('transition')
            self.stack.append(key)
            self.k = d
        return None
        if d is None:
            if self.verbose:
                pass
            print('invalid')
            if self.stack and len(key) > 1 or unicodedata.category(key) == 'C':
                self.results.append((self.invalid_cls, self.stack + [
                    key]))
            else:
                self.k[key] = self.character_cls
                self.results.append((self.character_cls, [
                    key]))
        elif self.verbose:
            pass
        print('matched', d)
        self.results.append((d, self.stack + [
            key]))
        self.stack = []
        self.k = self.ck

    
    def get(self):
        if self.results:
            pass
        return self.results.popleft()

    
    def empty(self):
        return not (self.results)
