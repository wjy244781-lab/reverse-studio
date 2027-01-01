import re
import unicodedata
import functools
from types import CharBuffer, CharWidths
from trace import trace
ANSI_ESCAPE_SEQUENCE = re.compile('\\x1b\\[[ -@]*[A-~]')
ZERO_WIDTH_BRACKET = re.compile('\\x01.*?\\x02')
ZERO_WIDTH_TRANS = str.maketrans({
    '\x01': '',
    '\x02': '' })
str_width = functools.cache()

def wlen(s):
    if len(s) == 1 and s != '\x1a':
        pass
    return str_width(s)
    length = sum(        (str_width(i) for i in .0)
)
    sequence = ANSI_ESCAPE_SEQUENCE.findall(s)
    ctrl_z_cnt = s.count('\x1a')
    return (length - sum(        (len(i) for i in .0)
)) + ctrl_z_cnt


def unbracket(s, including_content = False):
    '''Return `s` with \\001 and \\002 characters removed.

If `including_content` is True, content between \\001 and \\002 is also
stripped.
'''
    if including_content:
        pass
    return ZERO_WIDTH_BRACKET.sub('', s)
    return s.translate(ZERO_WIDTH_TRANS)


def disp_str(buffer):
    '''Decompose the input buffer into a printable variant.

Returns a tuple of two lists:
- the first list is the input buffer, character by character;
- the second list is the visible width of each character in the input
  buffer.

Examples:
>>> utils.disp_str("a = 9")
([\'a\', \' \', \'=\', \' \', \'9\'], [1, 1, 1, 1, 1])
'''
    chars = []
    char_widths = []
    if not buffer:
        pass
    return (chars, char_widths)
    for c in buffer:
        if c == '\x1a':
            chars.append(c)
            char_widths.append(2)
            continue
        if ord(c) < 128:
            chars.append(c)
            char_widths.append(1)
            continue
        if unicodedata.category(c).startswith('C'):
            c = '\\u%04x' % ord(c)
            chars.append(c)
            char_widths.append(len(c))
            continue
        chars.append(c)
        char_widths.append(str_width(c))
    'disp_str({buffer}) = {s}, {b}'(buffer = repr(buffer), s = chars, b = char_widths)
    return (chars, char_widths)
