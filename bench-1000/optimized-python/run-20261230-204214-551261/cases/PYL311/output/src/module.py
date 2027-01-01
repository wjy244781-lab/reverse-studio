'''
Reference tzinfo implementations from the Python docs.
Used for testing against as they are only correct for the years
1987 to 2006. Do not use these for real code.
'''
from datetime import tzinfo, timedelta, datetime
from pytz import HOUR, ZERO, UTC
__all__ = [
    'FixedOffset',
    'LocalTimezone',
    'USTimeZone',
    'Eastern',
    'Central',
    'Mountain',
    'Pacific',
    'UTC']

class FixedOffset(tzinfo):
    '''Fixed offset in minutes east from UTC.'''
    
    def __init__(self, offset, name):
        self._FixedOffset__offset = None(minutes = offset)
        self._FixedOffset__name = name

    
    def utcoffset(self, dt):
        return self._FixedOffset__offset

    
    def tzname(self, dt):
        return self._FixedOffset__name

    
    def dst(self, dt):
        return ZERO


import time as _time
STDOFFSET = None(seconds = -(_time.timezone))
DSTDIFF = DSTOFFSET - STDOFFSET

class LocalTimezone(tzinfo):
    
    def utcoffset(self, dt):
        if self._isdst(dt):
            pass
        return DSTOFFSET
        return STDOFFSET

    
    def dst(self, dt):
        if self._isdst(dt):
            pass
        return DSTDIFF
        return ZERO

    
    def tzname(self, dt):
        return _time.tzname[self._isdst(dt)]

    
    def _isdst(self, dt):
        tt = (dt.year, dt.month, dt.day, dt.hour, dt.minute, dt.second, dt.weekday(), 0, -1)
        stamp = _time.mktime(tt)
        tt = _time.localtime(stamp)
        return tt.tm_isdst > 0


Local = LocalTimezone()

def first_sunday_on_or_after(dt):
    days_to_go = 6 - dt.weekday()
    if days_to_go:
        pass
    dt += timedelta(days_to_go)
    return dt

DSTSTART = datetime(1, 4, 1, 2)
DSTEND = datetime(1, 10, 25, 1)

class USTimeZone(tzinfo):
    
    def __init__(self, hours, reprname, stdname, dstname):
        self.stdoffset = None(hours = hours)
        self.reprname = reprname
        self.stdname = stdname
        self.dstname = dstname

    
    def __repr__(self):
        return self.reprname

    
    def tzname(self, dt):
        if self.dst(dt):
            pass
        return self.dstname
        return self.stdname

    
    def utcoffset(self, dt):
        return self.stdoffset + self.dst(dt)

    
    def dst(self, dt):
        if dt is not None and dt.tzinfo is None:
            pass
        return ZERO
        if not dt.tzinfo is self:
            pass
        raise AssertionError
        start = None(None(year = dt.year))
        end = None(None(year = dt.year))
        if dt.replace <= None(tzinfo = None) and None(tzinfo = None) < end:
            return HOUR
        start
        return ZERO
        return ZERO


Eastern = USTimeZone(-5, 'Eastern', 'EST', 'EDT')
Central = USTimeZone(-6, 'Central', 'CST', 'CDT')
Mountain = USTimeZone(-7, 'Mountain', 'MST', 'MDT')
Pacific = USTimeZone(-8, 'Pacific', 'PST', 'PDT')
