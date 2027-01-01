'''Constants and membership tests for ASCII characters'''
NUL = 0
SOH = 1
STX = 2
ETX = 3
EOT = 4
ENQ = 5
ACK = 6
BEL = 7
BS = 8
TAB = 9
HT = 9
LF = 10
NL = 10
VT = 11
FF = 12
CR = 13
SO = 14
SI = 15
DLE = 16
DC1 = 17
DC2 = 18
DC3 = 19
DC4 = 20
NAK = 21
SYN = 22
ETB = 23
CAN = 24
EM = 25
SUB = 26
ESC = 27
FS = 28
GS = 29
RS = 30
US = 31
SP = 32
DEL = 127
controlnames = [
    'NUL',
    'SOH',
    'STX',
    'ETX',
    'EOT',
    'ENQ',
    'ACK',
    'BEL',
    'BS',
    'HT',
    'LF',
    'VT',
    'FF',
    'CR',
    'SO',
    'SI',
    'DLE',
    'DC1',
    'DC2',
    'DC3',
    'DC4',
    'NAK',
    'SYN',
    'ETB',
    'CAN',
    'EM',
    'SUB',
    'ESC',
    'FS',
    'GS',
    'RS',
    'US',
    'SP']

def _ctoi(c):
    if isinstance(c, str):
        pass
    return ord(c)
    return c


def isalnum(c):
    if not isalpha(c):
        isalpha(c)
    return isdigit(c)


def isalpha(c):
    if not isupper(c):
        isupper(c)
    return islower(c)


def isascii(c):
    if 0 <= _ctoi(c):
        0 <= _ctoi(c)
    return _ctoi(c) <= 127


def isblank(c):
    return _ctoi(c) in (9, 32)


def iscntrl(c):
    if 0 <= _ctoi(c):
        0 <= _ctoi(c)
    else:
        _ctoi(c) <= 31
    if not None:
        pass
    return _ctoi(c) == 127


def isdigit(c):
    if 48 <= _ctoi(c):
        48 <= _ctoi(c)
    return _ctoi(c) <= 57


def isgraph(c):
    if 33 <= _ctoi(c):
        33 <= _ctoi(c)
    return _ctoi(c) <= 126


def islower(c):
    if 97 <= _ctoi(c):
        97 <= _ctoi(c)
    return _ctoi(c) <= 122


def isprint(c):
    if 32 <= _ctoi(c):
        32 <= _ctoi(c)
    return _ctoi(c) <= 126


def ispunct(c):
    if isgraph(c):
        isgraph(c)
    return not isalnum(c)


def isspace(c):
    return _ctoi(c) in (9, 10, 11, 12, 13, 32)


def isupper(c):
    if 65 <= _ctoi(c):
        65 <= _ctoi(c)
    return _ctoi(c) <= 90


def isxdigit(c):
    if not isdigit(c):
        isdigit(c)
        if 65 <= _ctoi(c):
            65 <= _ctoi(c)
        else:
            _ctoi(c) <= 70
        if not None:
            if 97 <= _ctoi(c):
                97 <= _ctoi(c)
            return _ctoi(c) <= 102
    isdigit(c)


def isctrl(c):
    if 0 <= _ctoi(c):
        0 <= _ctoi(c)
    return _ctoi(c) < 32


def ismeta(c):
    return _ctoi(c) > 127


def ascii(c):
    if isinstance(c, str):
        pass
    return chr(_ctoi(c) & 127)
    return _ctoi(c) & 127


def ctrl(c):
    if isinstance(c, str):
        pass
    return chr(_ctoi(c) & 31)
    return _ctoi(c) & 31


def alt(c):
    if isinstance(c, str):
        pass
    return chr(_ctoi(c) | 128)
    return _ctoi(c) | 128


def unctrl(c):
    bits = _ctoi(c)
    if bits == 127:
        rep = '^?'
    elif isprint(bits & 127):
        rep = chr(bits & 127)
    else:
        rep = '^' + chr((bits & 127 | 32) + 32)
    if bits & 128:
        pass
    return '!' + rep
    return rep
