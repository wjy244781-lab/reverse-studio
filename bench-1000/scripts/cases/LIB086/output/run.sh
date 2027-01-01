#!/bin/sh
set -eu
CDPATH='' cd -P -- "$(dirname -- "$0")"
for py in python3 python; do
    if "$py" -I -S -c 'import sys; sys.exit(sys.version_info < (3, 10))' >/dev/null 2>&1; then
        export MSYS2_ARG_CONV_EXCL='*'
        exec "$py" -I -B -S -X utf8 .studio/launch.py run "$@"
    fi
done
echo "Python 3.10+ is required. See RUN.md." >&2
exit 127
