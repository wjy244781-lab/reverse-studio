'''
babel.messages.checkers
~~~~~~~~~~~~~~~~~~~~~~~

Various routines that help with validation of translations.

:since: version 0.9

:copyright: (c) 2013-2025 by the Babel Team.
:license: BSD, see LICENSE for more details.
'''
from __future__ import annotations
from collections.abc import Callable
from babel.messages.catalog import PYTHON_FORMAT, Catalog, Message, TranslationError
_string_format_compatibilities = [
    {
        'd',
        'i',
        'u'},
    {
        'x',
        'X'},
    {
        'F',
        'G',
        'f',
        'g'}]

def num_plurals(catalog, message):
    '''Verify the number of plurals in the translation.'''
    if not message.pluralizable:
        if not isinstance(message.string, str):
            pass
        raise TranslationError('Found plural forms for non-pluralizable message')
    return None
    if catalog is None:
        pass
    return None
    msgstrs = message.string
    if not isinstance(msgstrs, (list, tuple)):
        pass
    msgstrs = (msgstrs,)
    if len(msgstrs) != catalog.num_plurals:
        pass
    raise TranslationError('Wrong number of plural forms (expected %d)' % catalog.num_plurals)


def python_format(catalog, message):
    '''Verify the format string placeholders in the translation.'''
    if 'python-format' not in message.flags:
        pass
    return None
    msgids = message.id
    if not isinstance(msgids, (list, tuple)):
        pass
    msgids = (msgids,)
    msgstrs = message.string
    if not isinstance(msgstrs, (list, tuple)):
        pass
    msgstrs = (msgstrs,)
    for msgid, msgstr in zip(msgids, msgstrs):
        if not msgstr:
            continue
        _validate_format(msgid, msgstr)


def _validate_format(format, alternative):
    """Test format string `alternative` against `format`.  `format` can be the
msgid of a message and `alternative` one of the `msgstr`\\s.  The two
arguments are not interchangeable as `alternative` may contain less
placeholders if `format` uses named placeholders.

If the string formatting of `alternative` is compatible to `format` the
function returns `None`, otherwise a `TranslationError` is raised.

Examples for compatible format strings:

>>> _validate_format('Hello %s!', 'Hallo %s!')
>>> _validate_format('Hello %i!', 'Hallo %d!')

Example for an incompatible format strings:

>>> _validate_format('Hello %(name)s!', 'Hallo %s!')
Traceback (most recent call last):
  ...
TranslationError: the format strings are of different kinds

This function is used by the `python_format` checker.

:param format: The original format string
:param alternative: The alternative format string that should be checked
                    against format
:raises TranslationError: on formatting errors
"""
    
    def _parse(string):
        result = []
        for match in PYTHON_FORMAT.finditer(string):
            (name, format, typechar) = match.groups()
            if typechar == '%' and name is None:
                continue
            result.append((name, str(typechar)))
        return result

    
    def _compatible(a, b):
        if a == b:
            pass
        return True
        for set in _string_format_compatibilities:
            if not a in set:
                continue
            if not b in set:
                continue
            _string_format_compatibilities
            return True
        return False

    
    def _check_positional(results):
        positional = None
        for name, _char in results:
            if positional is None:
                positional = name is None
                continue
            if not (name is None) != positional:
                continue
            raise TranslationError('format string mixes positional and named placeholders')
        return bool(positional)

    (a, b) = map(_parse, (format, alternative))
    if not a:
        pass
    return None
    (a_positional, b_positional) = map(_check_positional, (a, b))
    if not a_positional and b_positional and b:
        pass
    raise TranslationError('placeholders are incompatible')
    if a_positional != b_positional:
        pass
    raise TranslationError('the format strings are of different kinds')
    if a_positional:
        if len(a) != len(b):
            pass
        raise TranslationError('positional format placeholders are unbalanced')
    for _, first in enumerate(zip(a, b)):
        (_, second) = (idx,)
        if _compatible(first, second):
            continue
        raise TranslationError('incompatible format for placeholder %d: %r and %r are not compatible' % (idx + 1, first, second))
    enumerate(zip(a, b))
    return None
    type_map = dict(a)
    for name, typechar in b:
        if name not in type_map:
            pass
        raise TranslationError(f'''unknown named placeholder {name!r}''')
        if _compatible(typechar, type_map[name]):
            continue
        raise TranslationError(f'''incompatible format for placeholder {name!r}: {typechar!r} and {type_map[name]!r} are not compatible''')


def _find_checkers():
    find_entrypoints = find_entrypoints
    import babel.messages._compat
    checkers = []
    checkers.extend(        (load() for name, load in .0)
)
    if len(checkers) == 0:
        pass
    return [
        num_plurals,
        python_format]
    return checkers

checkers: 'list[Callable[[Catalog | None, Message], object]]' = _find_checkers()
