from __future__ import annotations
from collections.abc import abc as cabc
import textwrap
from contextlib import contextmanager

class TextWrapper(textwrap.TextWrapper):
    
    def _handle_long_word(self, reversed_chunks, cur_line, cur_len, width):
        space_left = max(width - cur_len, 1)
        if self.break_long_words:
            last = reversed_chunks[-1]
            cut = last[:space_left]
            res = last[space_left:]
            cur_line.append(cut)
            reversed_chunks[-1] = res
        return None
        if not cur_line:
            cur_line.append(reversed_chunks.pop())

    extra_indent = contextmanager()
    
    def indent_only(self, text):
        rv = []
        for idx, line in enumerate(text.splitlines()):
            indent = self.initial_indent
            if idx > 0:
                pass
            indent = self.subsequent_indent
            rv.append(f'''{indent}{line}''')
        return '\n'.join(rv)
