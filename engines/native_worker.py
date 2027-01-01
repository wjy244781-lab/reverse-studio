"""Internal subprocess entry point for LIEF, Capstone and angr."""

from itertools import islice
import json
import logging
from pathlib import Path
import sys

if not __package__:
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from engines.native_limits import LOG, MAX_FUNCTIONS, select_functions


def _disassembler(header):
    import capstone as cs

    bits = cs.CS_MODE_64 if header.is_64 else cs.CS_MODE_32
    modes = {
        "X86": (cs.CS_ARCH_X86, cs.CS_MODE_32),
        "X86_64": (cs.CS_ARCH_X86, cs.CS_MODE_64),
        "ARM": (cs.CS_ARCH_ARM, cs.CS_MODE_THUMB if header.entrypoint & 1 else cs.CS_MODE_ARM),
        "ARM64": (cs.CS_ARCH_ARM64, cs.CS_MODE_ARM),
        "MIPS": (cs.CS_ARCH_MIPS, bits),
        "PPC": (cs.CS_ARCH_PPC, bits),
        "RISCV": (cs.CS_ARCH_RISCV, cs.CS_MODE_RISCV64 if header.is_64 else cs.CS_MODE_RISCV32),
    }
    pair = modes.get(header.architecture.name)
    if not pair:
        return None
    arch, mode = pair
    if header.endianness.name == "BIG":
        mode |= cs.CS_MODE_BIG_ENDIAN
    decoder = cs.Cs(arch, mode)
    decoder.skipdata = True
    return decoder


def _executable(section, file_type):
    if file_type == "PE":
        return section.has_characteristic(section.CHARACTERISTICS.MEM_EXECUTE)
    if file_type == "ELF":
        return section.has(section.FLAGS.EXECINSTR)
    return section.name in ("__text", "__stubs", "__stub_helper")


def _assembly(src, dest, binary):
    decoder = _disassembler(binary.abstract.header)
    if not decoder:
        return 0, False
    count = 0
    offset = binary.imagebase if binary.format.name == "PE" else 0
    with src.open("rb") as stream, dest.open("w", encoding="utf-8", errors="replace") as out:
        for section in binary.sections:
            if not _executable(section, binary.format.name):
                continue
            address = section.virtual_address + offset
            stream.seek(section.offset)
            # Bounded reads limit Capstone's internal instruction allocation.
            size = section.size
            if binary.format.name == "PE" and section.virtual_size:
                size = min(section.virtual_size, size)
            data = stream.read(min(size, 256 * 1024))
            out.write(f"; {section.name} @ {address:#x}\n")
            for va, _, op, args in decoder.disasm_lite(data, address):
                out.write(f"{va:016x}    {op:<10} {args}\n")
                count += 1
                if count == 50000:
                    return count, True
            if len(data) < size:
                return count, True
    return count, False


def _language(src, sections):
    with src.open("rb") as stream:
        sample = stream.read(4 * 1024**2)
    if b"Go build ID:" in sample or b"\xff Go buildinf:" in sample or ".gopclntab" in sections:
        return "Go"
    if (
        b"/rustc/" in sample
        or b"\\rustc\\" in sample
        or b"rust_eh_personality" in sample
        or ".rustc" in sections
    ):
        return "Rust"
    return ""


def inspect_file(src, out):
    import lief

    lief.logging.disable()
    # Open through Python so Unicode filenames work on Windows with all locales.
    with src.open("rb") as stream:
        binary = lief.parse(stream)
    if not binary or binary.format.name not in {"PE", "ELF", "MACHO"}:
        raise ValueError("需要完整的 PE、ELF 或 Mach-O 二进制文件。")
    abstract = binary.abstract
    sections = [
        {"name": section.name, "address": hex(section.virtual_address), "size": section.size}
        for section in islice(binary.sections, 4096)
    ]
    details = {
        "格式": binary.format.name,
        "架构": abstract.header.architecture.name,
        "入口点": hex(abstract.entrypoint),
        "节区数": str(len(binary.sections)),
    }
    language = _language(src, {s["name"] for s in sections})
    if language:
        details["推测语言"] = language
    directory = out / "analysis"
    exported = list(islice(abstract.exported_functions, MAX_FUNCTIONS + 1))
    metadata = {
        "header": details,
        "imageBase": hex(abstract.imagebase),
        "sections": sections,
        "libraries": list(islice(abstract.libraries, 2048)),
        "imports": [f.name[:512] for f in islice(abstract.imported_functions, 10000)],
        "exports": [
            {"name": f.name[:512], "address": hex(f.address)}
            for f in exported[:MAX_FUNCTIONS]
        ],
        "exportsTruncated": len(exported) > MAX_FUNCTIONS,
    }
    (directory / "binary.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    warnings = []
    engine = "LIEF"
    dest = directory / "assembly.asm"
    try:
        count, truncated = _assembly(src, dest, binary)
        details["反汇编指令数"] = str(count)
        if count:
            engine += " · Capstone"
        else:
            dest.unlink(missing_ok=True)
            warnings.append("未找到可解码的代码段。")
        if truncated:
            warnings.append("反汇编预览上限为 50,000 条指令或单节 256 KiB。")
    except Exception as exc:
        warnings.append(f"Capstone 无法完成反汇编。{str(exc)[:200]}")
    return {"level": "analysis", "engine": engine, "details": details, "warnings": warnings}


def decompile(src, out):
    import angr
    from engines import native_width

    logging.disable(logging.CRITICAL)
    project = angr.Project(str(src), auto_load_libs=False, use_system_libs=False, load_debug_info=False)
    # Start from entry points, symbols, unwind tables and call edges. Scanning
    # unreferenced padding can produce spurious functions from alignment bytes.
    cfg = project.analyses.CFGFast(normalize=True, force_smart_scan=False)
    module = project.loader.main_object
    exports = {sym.rebased_addr for sym in module.symbols if sym.is_export}

    def priority(fn):
        if fn.name in {"main", "_main", "main.main", "WinMain", "wWinMain"}:
            return 0, fn.addr
        if fn.addr == project.entry:
            return 1, fn.addr
        if fn.addr in exports:
            return 2, fn.addr
        return 3 if not fn.name.startswith(("_", "sub_")) else 4, fn.addr

    functions = sorted(
        (
            fn
            for fn in cfg.kb.functions.values()
            if not fn.is_simprocedure and not fn.is_plt and module.contains_addr(fn.addr)
        ),
        key=priority,
    )
    graph = cfg.kb.functions.callgraph
    selected, oversized = select_functions(functions)
    abi_targets = (
        {fn.addr for fn in selected}
        if type(module).__name__ == "PE" and project.arch.name == "AMD64" and len(exports) <= MAX_FUNCTIONS
        else set()
    )
    listing = []
    for fn in functions[:20000]:
        calls = graph.successors(fn.addr) if fn.addr in graph else ()
        listing.append(
            {
                "address": hex(fn.addr),
                "name": fn.name[:512],
                "calls": [hex(address) for address in islice(calls, 64)],
            }
        )
        # Preserve exact CFG extents for validating x64 argument and store widths.
        # Large functions keep their ordinary decompiler output.
        if fn.addr in abi_targets and fn.size <= 65536 and len(fn.block_addrs_set) <= 256:
            listing[-1]["blocks"] = [
                [addr, fn.get_block_size(addr)] for addr in sorted(fn.block_addrs_set)
            ]
    (out / "analysis" / "functions.json").write_text(json.dumps(listing, indent=2), encoding="utf-8")
    (out / "src").mkdir(exist_ok=True)
    with (out / "analysis" / LOG).open("w", encoding="utf8", buffering=1) as log:
        def record(action, **fields):
            log.write(json.dumps(dict(action=action, **fields)) + "\n")

        record("plan", found=len(functions), selected=len(selected), oversized=len(oversized),
               overLimit=len(functions) - len(selected) - len(oversized))
        for fn in oversized:
            record("oversized", address=hex(fn.addr), size=fn.size)
        with (out / "src/recovered.c").open("wb") as dest:
            for fn in selected:
                address = hex(fn.addr)
                record("start", address=address, size=fn.size)
                try:
                    code = project.analyses.Decompiler(fn, cfg=cfg.model).codegen
                    if not code or not code.text:
                        record("failed", address=address, reason="no-code")
                        continue
                    text = native_width.render(code)
                except Exception as exc:
                    record("failed", address=address, reason=type(exc).__name__)
                    continue
                dest.write(f"/* {address} */\n{text}\n\n".encode("utf8", errors="replace"))
                dest.flush()
                record("written", address=address, end=dest.tell())
        record("finished")
    return {}


if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parents[1] / ".tools" / "native" / "python"))
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    action = {"inspect": inspect_file, "decompile": decompile}[sys.argv[1]]
    print(json.dumps(action(Path(sys.argv[2]), Path(sys.argv[3]))))
