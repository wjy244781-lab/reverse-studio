from typing import Iterable, Tuple, TypeVar
T = TypeVar('T')

def loop_first(values):
    '''Iterate and generate a tuple with a flag for first value.'''
    iter_values = iter(values)
    
    try:
        value = next(iter_values)
        yield (True, value)
        for value in iter_values:
            yield (False, value)
            iter_values
        return None
    except StopIteration:
        return None



def loop_last(values):
    '''Iterate and generate a tuple with a flag for last value.'''
    iter_values = iter(values)
    
    try:
        previous_value = next(iter_values)
        for value in iter_values:
            yield (False, previous_value)
            iter_values
            previous_value = value
        yield (True, previous_value)
        return None
    except StopIteration:
        return None



def loop_first_last(values):
    '''Iterate and generate a tuple with a flag for first and last value.'''
    iter_values = iter(values)
    
    try:
        previous_value = next(iter_values)
        first = True
        for value in iter_values:
            yield (first, False, previous_value)
            iter_values
            first = False
            previous_value = value
        yield (first, True, previous_value)
        return None
    except StopIteration:
        return None
