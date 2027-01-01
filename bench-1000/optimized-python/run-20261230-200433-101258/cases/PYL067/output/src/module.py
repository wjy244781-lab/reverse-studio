import termios
TYPE_CHECKING = False
if TYPE_CHECKING:
    from typing import cast
else:
    
    cast = lambda typ, val: val

class TermState:
    
    def __init__(self, attrs):
        self.iflag = cast(int, attrs[0])
        self.oflag = cast(int, attrs[1])
        self.cflag = cast(int, attrs[2])
        self.lflag = cast(int, attrs[3])
        self.ispeed = cast(int, attrs[4])
        self.ospeed = cast(int, attrs[5])
        self.cc = cast(list[bytes], attrs[6])

    
    def as_list(self):
        return [
            self.iflag,
            self.oflag,
            self.cflag,
            self.lflag,
            self.ispeed,
            self.ospeed,
            self.cc[:]]

    
    def copy(self):
        return self.__class__(self.as_list())



def tcgetattr(fd):
    return TermState(termios.tcgetattr(fd))


def tcsetattr(fd, when, attrs):
    termios.tcsetattr(fd, when, attrs.as_list())


class Term(TermState):
    TS__init__ = TermState.__init__
    
    def __init__(self, fd = 0):
        self.TS__init__(termios.tcgetattr(fd))
        self.fd = fd
        self.stack = []

    
    def save(self):
        self.stack.append(self.as_list())

    
    def set(self, when = termios.TCSANOW):
        termios.tcsetattr(self.fd, when, self.as_list())

    
    def restore(self):
        self.TS__init__(self.stack.pop())
        self.set()
