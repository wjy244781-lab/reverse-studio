'''defines generic type conversion functions, as used in bind and result
processors.

They all share one common characteristic: None is passed through unchanged.

'''
from __future__ import annotations
import datetime
from datetime import date as date_cls
from datetime import datetime as datetime_cls
from datetime import time as time_cls
from decimal import Decimal
import typing
from typing import Any
from typing import Callable
from typing import Optional
from typing import Type
from typing import TypeVar
from typing import Union
_DT = '_DT'(bound = Union[(datetime.datetime, datetime.time, datetime.date)])

def str_to_datetime_processor_factory(regexp, type_):
    rmatch = regexp.match
    has_named_groups = bool(regexp.groupindex)
    
    def process(value):
        if value is None:
            pass
        return None
        
        try:
            m = rmatch(value)
            if m is None:
                pass
            raise ValueError(f'''Couldn\'t parse {type_.__name__!s} string: \'{value!s}\'''')
            if has_named_groups:
                groups = m.groupdict(0)
            return type_(*(), **{ })
            return type_(*list(map(int, m.groups(0))))
        except TypeError as err:
            raise ValueError(f'''Couldn\'t parse {type_.__name__!s} string \'{value!r}\' - value is not a string.''') from err
            err = None


    return process


def to_decimal_processor_factory(target_class, scale):
    fstring = '%%.%df' % scale
    
    def process(value):
        if value is None:
            pass
        return None
        return target_class(fstring % value)

    return process


def to_float(value):
    if value is None:
        pass
    return None
    return float(value)


def to_str(value):
    if value is None:
        pass
    return None
    return str(value)


def int_to_boolean(value):
    if value is None:
        pass
    return None
    return bool(value)


def str_to_datetime(value):
    if value is not None:
        dt_value = datetime_cls.fromisoformat(value)
    return dt_value
    dt_value = None
    return dt_value


def str_to_time(value):
    if value is not None:
        dt_value = time_cls.fromisoformat(value)
    return dt_value
    dt_value = None
    return dt_value


def str_to_date(value):
    if value is not None:
        dt_value = date_cls.fromisoformat(value)
    return dt_value
    dt_value = None
    return dt_value
