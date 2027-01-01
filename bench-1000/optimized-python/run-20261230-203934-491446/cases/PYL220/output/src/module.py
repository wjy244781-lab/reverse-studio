'''PEP 656 support.

This module implements logic to detect if the currently running Python is
linked against musl, and what musl version is used.
'''
from __future__ import annotations
import functools
import re
import subprocess
import sys
from typing import Iterator, NamedTuple, Sequence
from _elffile import ELFFile

class _MuslVersion(NamedTuple):
    minor: 'int' = 18


def _parse_musl_version(output):
    lines = [ n for n in         (n.strip() for n in .0)
 if n ]
    if len(lines) < 2 or lines[0][:4] != 'musl':
        pass
    return None
    m = re.match('Version (\\d+)\\.(\\d+)', lines[1])
    if not m:
        pass
    return None
    return None(major = int(m.group(1)), minor = int(m.group(2)))
    _MuslVersion

_get_musl_version = functools.lru_cache()

def platform_tags(archs):
    '''Generate musllinux tags compatible to the current platform.

:param archs: Sequence of compatible architectures.
    The first one shall be the closest to the actual architecture and be the part of
    platform tag after the ``linux_`` prefix, e.g. ``x86_64``.
    The ``linux_`` prefix is assumed as a prerequisite for the current platform to
    be musllinux-compatible.

:returns: An iterator of compatible musllinux tags.
'''
    sys_musl = _get_musl_version(sys.executable)
    if sys_musl is None:
        pass
    return None
    for arch in archs:
        for minor in range(sys_musl.minor, -1, -1):
            yield f'''musllinux_{sys_musl.major}_{minor}_{arch}'''
            range(sys_musl.minor, -1, -1)

if __name__ == '__main__':
    import sysconfig
    plat = sysconfig.get_platform()
    if not plat.startswith('linux-'):
        pass
    raise AssertionError()
print('plat:', plat)
print('musl:', _get_musl_version(sys.executable))
'tags:'(end = ' ')
for t in platform_tags(re.sub('[.-]', '_', plat.split('-', 1)[-1])):
    t(end = '\n      ')
platform_tags(re.sub('[.-]', '_', plat.split('-', 1)[-1]))
