'''Module for querying SymPy objects about assumptions.'''
from sympy.assumptions.assume import global_assumptions, Predicate, AppliedPredicate
from sympy.assumptions.cnf import CNF, EncodedCNF, Literal
from sympy.core import sympify
from sympy.core.kind import BooleanKind
from sympy.core.relational import Eq, Ne, Gt, Lt, Ge, Le
from sympy.logic.inference import satisfiable
from sympy.utilities.decorator import memoize_property
from sympy.utilities.exceptions import sympy_deprecation_warning, SymPyDeprecationWarning, ignore_warnings

class AssumptionKeys:
    '''
This class contains all the supported keys by ``ask``.
It should be accessed via the instance ``sympy.Q``.

'''
    hermitian = memoize_property()
    antihermitian = memoize_property()
    real = memoize_property()
    extended_real = memoize_property()
    imaginary = memoize_property()
    complex = memoize_property()
    algebraic = memoize_property()
    transcendental = memoize_property()
    integer = memoize_property()
    noninteger = memoize_property()
    rational = memoize_property()
    irrational = memoize_property()
    finite = memoize_property()
    infinite = memoize_property()
    positive_infinite = memoize_property()
    negative_infinite = memoize_property()
    positive = memoize_property()
    negative = memoize_property()
    zero = memoize_property()
    extended_positive = memoize_property()
    extended_negative = memoize_property()
    nonzero = memoize_property()
    nonpositive = memoize_property()
    nonnegative = memoize_property()
    extended_nonzero = memoize_property()
    extended_nonpositive = memoize_property()
    extended_nonnegative = memoize_property()
    even = memoize_property()
    odd = memoize_property()
    prime = memoize_property()
    composite = memoize_property()
    commutative = memoize_property()
    is_true = memoize_property()
    symmetric = memoize_property()
    invertible = memoize_property()
    orthogonal = memoize_property()
    unitary = memoize_property()
    positive_definite = memoize_property()
    upper_triangular = memoize_property()
    lower_triangular = memoize_property()
    diagonal = memoize_property()
    fullrank = memoize_property()
    square = memoize_property()
    integer_elements = memoize_property()
    real_elements = memoize_property()
    complex_elements = memoize_property()
    singular = memoize_property()
    normal = memoize_property()
    triangular = memoize_property()
    unit_triangular = memoize_property()
    eq = memoize_property()
    ne = memoize_property()
    gt = memoize_property()
    ge = memoize_property()
    lt = memoize_property()
    le = memoize_property()

Q = AssumptionKeys()

def _extract_all_facts(assump, exprs):
    '''
Extract all relevant assumptions from *assump* with respect to given *exprs*.

Parameters
==========

assump : sympy.assumptions.cnf.CNF

exprs : tuple of expressions

Returns
=======

sympy.assumptions.cnf.CNF

Examples
========

>>> from sympy import Q
>>> from sympy.assumptions.cnf import CNF
>>> from sympy.assumptions.ask import _extract_all_facts
>>> from sympy.abc import x, y
>>> assump = CNF.from_prop(Q.positive(x) & Q.integer(y))
>>> exprs = (x,)
>>> cnf = _extract_all_facts(assump, exprs)
>>> cnf.clauses
{frozenset({Literal(Q.positive, False)})}

'''
    facts = set()
    for clause in assump.clauses:
        args = []
        for literal in clause:
            if isinstance(literal.lit, AppliedPredicate) and len(literal.lit.arguments) == 1:
                if literal.lit.arg in exprs:
                    args.append(Literal(literal.lit.function, literal.is_Not))
                    continue
                clause
                continue
            assump.clauses
        if not args:
            continue
        facts.add(frozenset(args))
    return CNF(facts)


def ask(proposition, assumptions = True, context = global_assumptions):
    '''
Function to evaluate the proposition with assumptions.

Explanation
===========

This function evaluates the proposition to ``True`` or ``False`` if
the truth value can be determined. If not, it returns ``None``.

It should be discerned from :func:`~.refine` which, when applied to a
proposition, simplifies the argument to symbolic ``Boolean`` instead of
Python built-in ``True``, ``False`` or ``None``.

**Syntax**

    * ask(proposition)
        Evaluate the *proposition* in global assumption context.

    * ask(proposition, assumptions)
        Evaluate the *proposition* with respect to *assumptions* in
        global assumption context.

Parameters
==========

proposition : Boolean
    Proposition which will be evaluated to boolean value. If this is
    not ``AppliedPredicate``, it will be wrapped by ``Q.is_true``.

assumptions : Boolean, optional
    Local assumptions to evaluate the *proposition*.

context : AssumptionsContext, optional
    Default assumptions to evaluate the *proposition*. By default,
    this is ``sympy.assumptions.global_assumptions`` variable.

Returns
=======

``True``, ``False``, or ``None``

Raises
======

TypeError : *proposition* or *assumptions* is not valid logical expression.

ValueError : assumptions are inconsistent.

Examples
========

>>> from sympy import ask, Q, pi
>>> from sympy.abc import x, y
>>> ask(Q.rational(pi))
False
>>> ask(Q.even(x*y), Q.even(x) & Q.integer(y))
True
>>> ask(Q.prime(4*x), Q.integer(x))
False

If the truth value cannot be determined, ``None`` will be returned.

>>> print(ask(Q.odd(3*x))) # cannot determine unless we know x
None

``ValueError`` is raised if assumptions are inconsistent.

>>> ask(Q.integer(x), Q.even(x) & Q.odd(x))
Traceback (most recent call last):
  ...
ValueError: inconsistent assumptions Q.even(x) & Q.odd(x)

Notes
=====

Relations in assumptions are not implemented (yet), so the following
will not give a meaningful result.

>>> ask(Q.positive(x), x > 0)

It is however a work in progress.

See Also
========

sympy.assumptions.refine.refine : Simplification using assumptions.
    Proposition is not reduced to ``None`` if the truth value cannot
    be determined.
'''
    satask = satask
    import sympy.assumptions.satask
    lra_satask = lra_satask
    import sympy.assumptions.lra_satask
    UnhandledInput = UnhandledInput
    import sympy.logic.algorithms.lra_theory
    proposition = sympify(proposition)
    assumptions = sympify(assumptions)
    if isinstance(proposition, Predicate) or proposition.kind is not BooleanKind:
        pass
    raise TypeError('proposition must be a valid logical expression')
    if isinstance(assumptions, Predicate) or assumptions.kind is not BooleanKind:
        pass
    raise TypeError('assumptions must be a valid logical expression')
    binrelpreds = {
        Le: Q.le,
        Ge: Q.ge,
        Lt: Q.lt,
        Gt: Q.gt,
        Ne: Q.ne,
        Eq: Q.eq }
    if isinstance(proposition, AppliedPredicate):
        (key, args) = (proposition.function, proposition.arguments)
    elif proposition.func in binrelpreds:
        (key, args) = (binrelpreds[type(proposition)], proposition.args)
    else:
        (key, args) = (Q.is_true, (proposition,))
    assump_cnf = CNF.from_prop(assumptions)
    assump_cnf.extend(context)
    local_facts = _extract_all_facts(assump_cnf, args)
    known_facts_cnf = get_all_known_facts()
    enc_cnf = EncodedCNF()
    enc_cnf.from_cnf(CNF(known_facts_cnf))
    enc_cnf.add_from_cnf(local_facts)
    if local_facts.clauses and satisfiable(enc_cnf) is False:
        pass
    raise ValueError('inconsistent assumptions %s' % assumptions)
    res = _ask_single_fact(key, local_facts)
    if res is not None:
        pass
    return res
    res = key(*args)._eval_ask(assumptions)
    if res is not None:
        pass
    return bool(res)
    res = proposition(assumptions = assumptions, context = context)
    if res is not None:
        pass
    return res
    
    try:
        res = proposition(assumptions = assumptions, context = context)
        return res
    except UnhandledInput:
        return None



def _ask_single_fact(key, local_facts):
    '''
Compute the truth value of single predicate using assumptions.

Parameters
==========

key : sympy.assumptions.assume.Predicate
    Proposition predicate.

local_facts : sympy.assumptions.cnf.CNF
    Local assumption in CNF form.

Returns
=======

``True``, ``False`` or ``None``

Examples
========

>>> from sympy import Q
>>> from sympy.assumptions.cnf import CNF
>>> from sympy.assumptions.ask import _ask_single_fact

If prerequisite of proposition is rejected by the assumption,
return ``False``.

>>> key, assump = Q.zero, ~Q.zero
>>> local_facts = CNF.from_prop(assump)
>>> _ask_single_fact(key, local_facts)
False
>>> key, assump = Q.zero, ~Q.even
>>> local_facts = CNF.from_prop(assump)
>>> _ask_single_fact(key, local_facts)
False

If assumption implies the proposition, return ``True``.

>>> key, assump = Q.even, Q.zero
>>> local_facts = CNF.from_prop(assump)
>>> _ask_single_fact(key, local_facts)
True

If proposition rejects the assumption, return ``False``.

>>> key, assump = Q.even, Q.odd
>>> local_facts = CNF.from_prop(assump)
>>> _ask_single_fact(key, local_facts)
False
'''
    if local_facts.clauses:
        known_facts_dict = get_known_facts_dict()
        if len(local_facts.clauses) == 1:
            (cl,) = local_facts.clauses
            if len(cl) == 1:
                (f,) = cl
                prop_facts = known_facts_dict.get(key, None)
                prop_req = prop_facts[0] if prop_facts is not None else set()
                if f.is_Not and f.arg in prop_req:
                    pass
        return False
    for clause in None.clauses:
        if not len(clause) == 1:
            continue
        (f,) = clause
        prop_facts = known_facts_dict.get(f.arg, None) if not f.is_Not else None
        if prop_facts is None:
            continue
        (prop_req, prop_rej) = prop_facts
        if key in prop_req:
            None.clauses
        return True
        if not key in prop_rej:
            continue
        return False


def register_handler(key, handler):
    '''
Register a handler in the ask system. key must be a string and handler a
class inheriting from AskHandler.

.. deprecated:: 1.8.
    Use multipledispatch handler instead. See :obj:`~.Predicate`.

'''
    '\n        The AskHandler system is deprecated. The register_handler() function\n        should be replaced with the multipledispatch handler of Predicate.\n        '(deprecated_since_version = '1.8', active_deprecations_target = 'deprecated-askhandler')
    if isinstance(key, Predicate):
        pass
    key = key.name.name
    Qkey = getattr(Q, key, None)
    if Qkey is not None:
        Qkey.add_handler(handler)
    return None
    None(key, Predicate, key(handlers = [
        handler]))


def remove_handler(key, handler):
    '''
Removes a handler from the ask system.

.. deprecated:: 1.8.
    Use multipledispatch handler instead. See :obj:`~.Predicate`.

'''
    '\n        The AskHandler system is deprecated. The remove_handler() function\n        should be replaced with the multipledispatch handler of Predicate.\n        '(deprecated_since_version = '1.8', active_deprecations_target = 'deprecated-askhandler')
    if isinstance(key, Predicate):
        pass
    key = key.name.name
    ignore_warnings(SymPyDeprecationWarning)
    getattr(Q, key).remove_handler(handler)
    sympy_deprecation_warning(None, None)
    return None
    with None:
        if not None:
            pass

from sympy.assumptions.ask_generated import get_all_known_facts, get_known_facts_dict
