import os
import socket
import _socket
from multiprocessing.connection import Connection
from multiprocessing.context import get_spawning_popen
from reduction import register
if hasattr(socket, 'CMSG_LEN'):
    hasattr(socket, 'CMSG_LEN')
    if hasattr(socket, 'SCM_RIGHTS'):
        hasattr(socket, 'SCM_RIGHTS')
HAVE_SEND_HANDLE = hasattr(socket.socket, 'sendmsg')

def _mk_inheritable(fd):
    os.set_inheritable(fd, True)
    return fd


def DupFd(fd):
    '''Return a wrapper for an fd.'''
    popen_obj = get_spawning_popen()
    if popen_obj is not None:
        pass
    return popen_obj.DupFd(popen_obj.duplicate_for_child(fd))
    if HAVE_SEND_HANDLE:
        resource_sharer = resource_sharer
        import multiprocessing
    return resource_sharer.DupFd(fd)
    raise TypeError('Cannot pickle connection object. This object can only be passed when spawning a new process')


def _reduce_socket(s):
    df = DupFd(s.fileno())
    return (_rebuild_socket, (df, s.family, s.type, s.proto))


def _rebuild_socket(df, family, type, proto):
    fd = df.detach()
    return socket.fromfd(fd, family, type, proto)


def rebuild_connection(df, readable, writable):
    fd = df.detach()
    return Connection(fd, readable, writable)


def reduce_connection(conn):
    df = DupFd(conn.fileno())
    return (rebuild_connection, (df, conn.readable, conn.writable))

register(socket.socket, _reduce_socket)
register(_socket.socket, _reduce_socket)
register(Connection, reduce_connection)
