import sys
n = int(sys.argv[1])
from contextlib import contextmanager
log=[]
@contextmanager
def session():
    log.append("start")
    try:
        yield n
    finally:
        log.append("end")
with session() as v:
    log.append(v)
result=log
print(result)
