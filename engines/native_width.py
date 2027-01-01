"""Preserve AIL integer widths that an ordinary C multiplication would discard."""

from angr.analyses.decompiler.structured_codegen.c import CBinaryOp, CTypeCast


def render(codegen):
    """Extend each narrow input before a signed or unsigned double-width product."""
    changed = False
    for node, expression in codegen.cnode2ailexpr.items():
        if not isinstance(node, CBinaryOp) or node.op != "Mull":
            continue
        if str(getattr(expression, "op", None)) != "Mull":
            continue
        left, right = expression.operands
        bits = left.bits
        if bits not in (8, 16, 32) or right.bits != bits or expression.bits != bits * 2:
            continue
        signed = expression.signed
        narrow = codegen.default_simtype_from_bits(bits, signed=signed)
        wide = codegen.default_simtype_from_bits(expression.bits, signed=signed)
        # The AIL operands have already wrapped at their original width. C
        # variable types can carry a different sign or a wider constant type.
        # Narrow first, then extend so these C conversions cannot change the
        # machine multiplication or cause a shift of a 32-bit result by >=32.
        node.lhs = CTypeCast(
            narrow, wide, CTypeCast(None, narrow, node.lhs, codegen=codegen), codegen=codegen
        )
        node.rhs = CTypeCast(
            narrow, wide, CTypeCast(None, narrow, node.rhs, codegen=codegen), codegen=codegen
        )
        node.common_type = wide
        node.set_type(wide)
        changed = True
    if changed:
        codegen.regenerate_text()
    return codegen.text
