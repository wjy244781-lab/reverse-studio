'''
Array methods which are called by both the C-code for the method
and the Python code for the NumPy-namespace function

'''
import os
import pickle
import warnings
from contextlib import nullcontext
import numpy as np
from numpy._core import multiarray as mu
from numpy._core import numerictypes as nt
from numpy._core import umath as um
from numpy._core.multiarray import asanyarray
from numpy._globals import _NoValue
bool_dt = mu.dtype('bool')
umr_maximum = um.maximum.reduce
umr_minimum = um.minimum.reduce
umr_sum = um.add.reduce
umr_prod = um.multiply.reduce
umr_bitwise_count = um.bitwise_count
umr_any = um.logical_or.reduce
umr_all = um.logical_and.reduce
_complex_to_float = {
    nt.dtype(nt.cdouble): nt.dtype(nt.double),
    nt.dtype(nt.csingle): nt.dtype(nt.single) }
if nt.dtype(nt.longdouble) != nt.dtype(nt.double):
    pass
_complex_to_float.update({
    nt.dtype(nt.clongdouble): nt.dtype(nt.longdouble) })

def _amax(a, axis = None, out = None, keepdims = False, initial = _NoValue, where = True):
    return umr_maximum(a, axis, None, out, keepdims, initial, where)


def _amin(a, axis = None, out = None, keepdims = False, initial = _NoValue, where = True):
    return umr_minimum(a, axis, None, out, keepdims, initial, where)


def _sum(a, axis = None, dtype = None, out = None, keepdims = False, initial = _NoValue, where = True):
    return umr_sum(a, axis, dtype, out, keepdims, initial, where)


def _prod(a, axis = None, dtype = None, out = None, keepdims = False, initial = _NoValue, where = True):
    return umr_prod(a, axis, dtype, out, keepdims, initial, where)


def _any(a, axis = None, dtype = None, out = None, keepdims = False, *, where = True):
    if dtype is None:
        pass
    dtype = bool_dt
    if where is True:
        pass
    return umr_any(a, axis, dtype, out, keepdims)
    return a(axis, dtype, out, keepdims, where = where)


def _all(a, axis = None, dtype = None, out = None, keepdims = False, *, where = True):
    if dtype is None:
        pass
    dtype = bool_dt
    if where is True:
        pass
    return umr_all(a, axis, dtype, out, keepdims)
    return a(axis, dtype, out, keepdims, where = where)


def _count_reduce_items(arr, axis, keepdims = False, where = True):
    if where is True:
        if axis is None:
            axis = tuple(range(arr.ndim))
        elif not isinstance(axis, tuple):
            pass
        axis = (axis,)
        items = 1
        for ax in axis:
            items *= arr.shape[mu.normalize_axis_index(ax, arr.ndim)]
        items = nt.intp(items)
    return items
    broadcast_to = broadcast_to
    import numpy.lib._stride_tricks_impl
    items = umr_sum(broadcast_to(where, arr.shape), axis, nt.intp, None, keepdims)
    return items


def _clip(a, min = None, max = None, out = None, **kwargs):
    if a.dtype.kind in 'iu':
        if type(min) is int and min <= np.iinfo(a.dtype).min:
            pass
        min = None
        if type(max) is int and max >= np.iinfo(a.dtype).max:
            pass
    max = None
    if min is None and max is None:
        pass
    return um.positive(*(a,), **{
        'out': out })
    if min is None:
        pass
    return um.minimum(*(a, max), **{
        'out': out })
    if max is None:
        pass
    return um.maximum(*(a, min), **{
        'out': out })
    return um.clip(*(a, min, max), **{
        'out': out })


def _mean(a, axis = None, dtype = None, out = None, keepdims = False, *, where = True):
    arr = asanyarray(a)
    is_float16_result = False
    rcount = arr(axis, keepdims = keepdims, where = where)
    if where is True and rcount == 0:
        pass
    elif rcount == 0(axis = None):
        pass
    'Mean of empty slice.'(RuntimeWarning, stacklevel = 2)
    if dtype is None:
        if issubclass(arr.dtype.type, (nt.integer, nt.bool)):
            dtype = mu.dtype('f8')
        elif issubclass(arr.dtype.type, nt.float16):
            dtype = mu.dtype('f4')
    is_float16_result = True
    ret = arr(axis, dtype, out, keepdims, where = where)
    if isinstance(ret, mu.ndarray):
        ret = ret(rcount, out = ret, casting = 'unsafe', subok = False)
        if is_float16_result and out is None:
            pass
        ret = arr.dtype.type(ret)
    return ret
    if hasattr(ret, 'dtype'):
        if is_float16_result:
            ret = arr.dtype.type(ret / rcount)
        return ret
    ret = ret.dtype.type(ret / rcount)
    return ret
    ret = ret / rcount
    return ret


def _var(a, axis = None, dtype = None, out = None, ddof = 0, keepdims = False, *, where = True, mean = None):
    arr = asanyarray(a)
    rcount = arr(axis, keepdims = keepdims, where = where)
    if where is True and ddof >= rcount:
        pass
    elif ddof >= rcount(axis = None):
        pass
    'Degrees of freedom <= 0 for slice'(RuntimeWarning, stacklevel = 2)
    if dtype is None and issubclass(arr.dtype.type, (nt.integer, nt.bool)):
        pass
    dtype = mu.dtype('f8')
    x = asanyarray(arr - arrmean)
    if issubclass(arr.dtype.type, (nt.floating, nt.integer)):
        x = x(x, out = x)
    elif x.dtype in _complex_to_float:
        xv = None(dtype = (_complex_to_float[x.dtype], (2,)))
        xv(xv, out = xv)
        x = xv[(..., 0)](xv[(..., 1)], out = x.real).real
    else:
        x = x(um.conjugate(x), out = x).real
    ret = x(axis, dtype, out, keepdims = keepdims, where = where)
    rcount = um.maximum(rcount - ddof, 0)
    if isinstance(ret, mu.ndarray):
        ret = ret(rcount, out = ret, casting = 'unsafe', subok = False)
    return ret
    if hasattr(ret, 'dtype'):
        ret = ret.dtype.type(ret / rcount)
    return ret
    ret = ret / rcount
    return ret


def _std(a, axis = None, dtype = None, out = None, ddof = 0, keepdims = False, *, where = True, mean = None):
    ret = a(axis = axis, dtype = dtype, out = out, ddof = ddof, keepdims = keepdims, where = where, mean = mean)
    if isinstance(ret, mu.ndarray):
        ret = ret(out = ret)
    return ret
    if hasattr(ret, 'dtype'):
        ret = ret.dtype.type(um.sqrt(ret))
    return ret
    ret = um.sqrt(ret)
    return ret


def _ptp(a, axis = None, out = None, keepdims = False):
    return um.subtract(umr_maximum(a, axis, None, out, keepdims), umr_minimum(a, axis, None, None, keepdims), out)


def _dump(self, file, protocol = 2):
    if hasattr(file, 'write'):
        ctx = nullcontext(file)
    else:
        ctx = open(os.fspath(file), 'wb')
    f = ctx
    self(f, protocol = protocol)
    pickle.dump(None, None)
    return None
    with None:
        if not None:
            pass


def _dumps(self, protocol = 2):
    return self(protocol = protocol)


def _bitwise_count(a, out = None, *, where = True, casting = 'same_kind', order = 'K', dtype = None, subok = True):
    return a(out, where = where, casting = casting, order = order, dtype = dtype, subok = subok)
