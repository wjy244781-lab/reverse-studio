'''Abstract Base Classes (ABCs) for numbers, according to PEP 3141.

TODO: Fill out more detailed documentation on the operators.'''
from abc import ABCMeta, abstractmethod
__all__ = [
    'Number',
    'Complex',
    'Real',
    'Rational',
    'Integral']

class Number:
    '''All numbers inherit from this class.

If you just want to check if an argument x is a number, without
caring what kind, use isinstance(x, Number).
'''
    __slots__ = ()
    __hash__ = None


class Complex(Number):
    """Complex defines the operations that work on the builtin complex type.

In short, those are: a conversion to complex, .real, .imag, +, -,
*, /, **, abs(), .conjugate, ==, and !=.

If it is given heterogeneous arguments, and doesn't have special
knowledge about them, it should fall back to the builtin complex
type as described below.
"""
    __slots__ = ()
    __complex__ = abstractmethod()
    
    def __bool__(self):
        '''True if self != 0. Called for bool(self).'''
        return self != 0

    real = property()
    imag = property()
    __add__ = abstractmethod()
    __radd__ = abstractmethod()
    __neg__ = abstractmethod()
    __pos__ = abstractmethod()
    
    def __sub__(self, other):
        '''self - other'''
        return self + -other

    
    def __rsub__(self, other):
        '''other - self'''
        return -self + other

    __mul__ = abstractmethod()
    __rmul__ = abstractmethod()
    __truediv__ = abstractmethod()
    __rtruediv__ = abstractmethod()
    __pow__ = abstractmethod()
    __rpow__ = abstractmethod()
    __abs__ = abstractmethod()
    conjugate = abstractmethod()
    __eq__ = abstractmethod()

Complex.register(complex)

class Real(Complex):
    '''To Complex, Real adds the operations that work on real numbers.

In short, those are: a conversion to float, trunc(), divmod,
%, <, <=, >, and >=.

Real also provides defaults for the derived operations.
'''
    __slots__ = ()
    __float__ = abstractmethod()
    __trunc__ = abstractmethod()
    __floor__ = abstractmethod()
    __ceil__ = abstractmethod()
    __round__ = abstractmethod()
    
    def __divmod__(self, other):
        '''divmod(self, other): The pair (self // other, self % other).

Sometimes this can be computed faster than the pair of
operations.
'''
        return (self // other, self % other)

    
    def __rdivmod__(self, other):
        '''divmod(other, self): The pair (other // self, other % self).

Sometimes this can be computed faster than the pair of
operations.
'''
        return (other // self, other % self)

    __floordiv__ = abstractmethod()
    __rfloordiv__ = abstractmethod()
    __mod__ = abstractmethod()
    __rmod__ = abstractmethod()
    __lt__ = abstractmethod()
    __le__ = abstractmethod()
    
    def __complex__(self):
        '''complex(self) == complex(float(self), 0)'''
        return complex(float(self))

    real = property()
    imag = property()
    
    def conjugate(self):
        '''Conjugate is a no-op for Reals.'''
        return +self


Real.register(float)

class Rational(Real):
    '''To Real, Rational adds numerator and denominator properties.

The numerator and denominator values should be in lowest terms,
with a positive denominator.
'''
    __slots__ = ()
    numerator = property()
    denominator = property()
    
    def __float__(self):
        '''float(self) = self.numerator / self.denominator

It\'s important that this conversion use the integer\'s "true"
division rather than casting one side to float before dividing
so that ratios of huge integers convert without overflowing.

'''
        return int(self.numerator) / int(self.denominator)



class Integral(Rational):
    '''Integral adds methods that work on integral numbers.

In short, these are conversion to int, pow with modulus, and the
bit-string operations.
'''
    __slots__ = ()
    __int__ = abstractmethod()
    
    def __index__(self):
        '''Called whenever an index is needed, such as in slicing'''
        return int(self)

    __pow__ = abstractmethod()
    __lshift__ = abstractmethod()
    __rlshift__ = abstractmethod()
    __rshift__ = abstractmethod()
    __rrshift__ = abstractmethod()
    __and__ = abstractmethod()
    __rand__ = abstractmethod()
    __xor__ = abstractmethod()
    __rxor__ = abstractmethod()
    __or__ = abstractmethod()
    __ror__ = abstractmethod()
    __invert__ = abstractmethod()
    
    def __float__(self):
        '''float(self) == float(int(self))'''
        return float(int(self))

    numerator = property()
    denominator = property()

Integral.register(int)
