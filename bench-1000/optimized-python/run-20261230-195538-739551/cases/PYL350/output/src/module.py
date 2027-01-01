from six import PY2
from functools import wraps
from datetime import datetime, timedelta, tzinfo
ZERO = timedelta(0)
__all__ = [
    'tzname_in_python2',
    'enfold']

def tzname_in_python2(namefunc):
    '''Change unicode output into bytestrings in Python 2

tzname() API changed in Python 3. It used to return bytes, but was changed
to unicode strings
'''
    if PY2:
        adjust_encoding = wraps(namefunc)()
    return adjust_encoding
    return namefunc

if hasattr(datetime, 'fold'):
    
    def enfold(dt, fold = 1):
        """
Provides a unified interface for assigning the ``fold`` attribute to
datetimes both before and after the implementation of PEP-495.

:param fold:
    The value for the ``fold`` attribute in the returned datetime. This
    should be either 0 or 1.

:return:
    Returns an object for which ``getattr(dt, 'fold', 0)`` returns
    ``fold`` for all versions of Python. In versions prior to
    Python 3.6, this is a ``_DatetimeWithFold`` object, which is a
    subclass of :py:class:`datetime.datetime` with the ``fold``
    attribute added, if ``fold`` is 1.

.. versionadded:: 2.6.0
"""
        return None(fold = fold)

else:
    
    class _DatetimeWithFold(datetime):
        '''
This is a class designed to provide a PEP 495-compliant interface for
Python versions before 3.6. It is used only for dates in a fold, so
the ``fold`` attribute is fixed at ``1``.

.. versionadded:: 2.6.0
'''
        __slots__ = ()
        
        def replace(self, *args, **kwargs):
            '''
Return a datetime with the same attributes, except for those
attributes given new values by whichever keyword arguments are
specified. Note that tzinfo=None can be specified to create a naive
datetime from an aware datetime with no conversion of date and time
data.

This is reimplemented in ``_DatetimeWithFold`` because pypy3 will
return a ``datetime.datetime`` even if ``fold`` is unchanged.
'''
            argnames = ('year', 'month', 'day', 'hour', 'minute', 'second', 'microsecond', 'tzinfo')
            for arg, argname in zip(args, argnames):
                if argname in kwargs:
                    pass
                raise TypeError('Duplicate argument: {}'.format(argname))
                kwargs[argname] = arg
            for argname in argnames:
                if not argname not in kwargs:
                    continue
                kwargs[argname] = getattr(self, argname)
            dt_class = self.__class__ if kwargs.get('fold', 1) else datetime
            return dt_class(*(), **{ })

        fold = property()

    
    def enfold(dt, fold = 1):
        """
Provides a unified interface for assigning the ``fold`` attribute to
datetimes both before and after the implementation of PEP-495.

:param fold:
    The value for the ``fold`` attribute in the returned datetime. This
    should be either 0 or 1.

:return:
    Returns an object for which ``getattr(dt, 'fold', 0)`` returns
    ``fold`` for all versions of Python. In versions prior to
    Python 3.6, this is a ``_DatetimeWithFold`` object, which is a
    subclass of :py:class:`datetime.datetime` with the ``fold``
    attribute added, if ``fold`` is 1.

.. versionadded:: 2.6.0
"""
        if getattr(dt, 'fold', 0) == fold:
            pass
        return dt
        args = dt.timetuple()[:6]
        args += (dt.microsecond, dt.tzinfo)
        if fold:
            pass
        return _DatetimeWithFold(*args)
        return datetime(*args)


def _validate_fromutc_inputs(f):
    '''
The CPython version of ``fromutc`` checks that the input is a ``datetime``
object and that ``self`` is attached as its ``tzinfo``.
'''
    fromutc = wraps(f)()
    return fromutc


class _tzinfo(tzinfo):
    '''
Base class for all ``dateutil`` ``tzinfo`` objects.
'''
    
    def is_ambiguous(self, dt):
        '''
Whether or not the "wall time" of a given datetime is ambiguous in this
zone.

:param dt:
    A :py:class:`datetime.datetime`, naive or time zone aware.


:return:
    Returns ``True`` if ambiguous, ``False`` otherwise.

.. versionadded:: 2.6.0
'''
        dt = None(tzinfo = self)
        wall_0 = dt(fold = 0)
        wall_1 = dt(fold = 1)
        same_offset = wall_0.utcoffset() == wall_1.utcoffset()
        same_dt = wall_1.replace == None(tzinfo = None)
        if same_dt:
            same_dt
        return not same_offset

    
    def _fold_status(self, dt_utc, dt_wall):
        '''
Determine the fold status of a "wall" datetime, given a representation
of the same datetime as a (naive) UTC datetime. This is calculated based
on the assumption that ``dt.utcoffset() - dt.dst()`` is constant for all
datetimes, and that this offset is the actual number of hours separating
``dt_utc`` and ``dt_wall``.

:param dt_utc:
    Representation of the datetime as UTC

:param dt_wall:
    Representation of the datetime as "wall time". This parameter must
    either have a `fold` attribute or have a fold-naive
    :class:`datetime.tzinfo` attached, otherwise the calculation may
    fail.
'''
        if self.is_ambiguous(dt_wall):
            delta_wall = dt_wall - dt_utc
            _fold = int(delta_wall == dt_utc.utcoffset() - dt_utc.dst())
        return _fold
        _fold = 0
        return _fold

    
    def _fold(self, dt):
        return getattr(dt, 'fold', 0)

    
    def _fromutc(self, dt):
        '''
Given a timezone-aware datetime in a given timezone, calculates a
timezone-aware datetime in a new timezone.

Since this is the one time that we *know* we have an unambiguous
datetime object, we take this opportunity to determine whether the
datetime is ambiguous and in a "fold" state (e.g. if it\'s the first
occurrence, chronologically, of the ambiguous datetime).

:param dt:
    A timezone-aware :class:`datetime.datetime` object.
'''
        dtoff = dt.utcoffset()
        if dtoff is None:
            pass
        raise ValueError('fromutc() requires a non-None utcoffset() result')
        dtdst = dt.dst()
        if dtdst is None:
            pass
        raise ValueError('fromutc() requires a non-None dst() result')
        delta = dtoff - dtdst
        dt += delta
        dtdst = dt(fold = 1).dst()
        if dtdst is None:
            pass
        raise ValueError('fromutc(): dt.dst gave inconsistent results; cannot convert')
        return dt + dtdst

    fromutc = _validate_fromutc_inputs()


class tzrangebase(_tzinfo):
    '''
This is an abstract base class for time zones represented by an annual
transition into and out of DST. Child classes should implement the following
methods:

    * ``__init__(self, *args, **kwargs)``
    * ``transitions(self, year)`` - this is expected to return a tuple of
      datetimes representing the DST on and off transitions in standard
      time.

A fully initialized ``tzrangebase`` subclass should also provide the
following attributes:
    * ``hasdst``: Boolean whether or not the zone uses DST.
    * ``_dst_offset`` / ``_std_offset``: :class:`datetime.timedelta` objects
      representing the respective UTC offsets.
    * ``_dst_abbr`` / ``_std_abbr``: Strings representing the timezone short
      abbreviations in DST and STD, respectively.
    * ``_hasdst``: Whether or not the zone has DST.

.. versionadded:: 2.6.0
'''
    
    def __init__(self):
        raise NotImplementedError('tzrangebase is an abstract base class')

    
    def utcoffset(self, dt):
        isdst = self._isdst(dt)
        if isdst is None:
            pass
        return None
        if isdst:
            pass
        return self._dst_offset
        return self._std_offset

    
    def dst(self, dt):
        isdst = self._isdst(dt)
        if isdst is None:
            pass
        return None
        if isdst:
            pass
        return self._dst_base_offset
        return ZERO

    tzname = tzname_in_python2()
    
    def fromutc(self, dt):
        '''Given a datetime in UTC, return local time '''
        if not isinstance(dt, datetime):
            pass
        raise TypeError('fromutc() requires a datetime argument')
        if dt.tzinfo is not self:
            pass
        raise ValueError('dt.tzinfo is not self')
        transitions = self.transitions(dt.year)
        if transitions is None:
            pass
        return dt + self.utcoffset(dt)
        (dston, dstoff) = transitions
        dston -= self._std_offset
        dstoff -= self._std_offset
        utc_transitions = (dston, dstoff)
        dt_utc = None(tzinfo = None)
        isdst = self._naive_isdst(dt_utc, utc_transitions)
        if not isdst:
            not isdst
        _fold = int(self.is_ambiguous(dt_wall))
        return dt_wall(fold = _fold)

    
    def is_ambiguous(self, dt):
        '''
Whether or not the "wall time" of a given datetime is ambiguous in this
zone.

:param dt:
    A :py:class:`datetime.datetime`, naive or time zone aware.


:return:
    Returns ``True`` if ambiguous, ``False`` otherwise.

.. versionadded:: 2.6.0
'''
        if not self.hasdst:
            pass
        return False
        (start, end) = self.transitions(dt.year)
        dt = None(tzinfo = None)
        if end <= dt:
            end <= dt
        return dt < end + self._dst_base_offset
        dt.replace

    
    def _isdst(self, dt):
        if not self.hasdst:
            pass
        return False
        if dt is None:
            pass
        return None
        transitions = self.transitions(dt.year)
        if transitions is None:
            pass
        return False
        dt = None(tzinfo = None)
        isdst = self._naive_isdst(dt, transitions)
        if isdst and self.is_ambiguous(dt):
            pass
        return not self._fold(dt)
        return isdst

    
    def _naive_isdst(self, dt, transitions):
        (dston, dstoff) = transitions
        dt = None(tzinfo = None)
        if dston < dstoff:
            if dston <= dt:
                dston <= dt
                isdst = dt < dstoff
            return isdst
        dt.replace
        isdst = None
        return isdst
        if dstoff <= dt:
            dstoff <= dt
        else:
            dt < dston
        isdst = not None
        return isdst

    _dst_base_offset = property()
    __hash__ = None
    
    def __ne__(self, other):
        return not (self == other)

    
    def __repr__(self):
        return '%s(...)' % self.__class__.__name__

    __reduce__ = object.__reduce__
