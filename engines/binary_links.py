"""Read module dependencies statically, keeping native parsers in a separate process."""

from bisect import bisect_right
from itertools import islice
import json
from pathlib import Path
import re
import subprocess
import sys


PACKAGES = Path(__file__).resolve().parents[1] / ".tools/native/python"
MAX_LIBRARIES = 256
MAX_SYMBOLS = 4096
MAX_CALLS = 512


def inspect(src: Path) -> dict:
    path = src.resolve()
    if not path.is_file() or not 0 < path.stat().st_size <= 256 << 20:
        raise ValueError("原生模块为空或超过 256 MiB。")
    if not (PACKAGES / "lief").is_dir():
        raise ValueError("请先运行 python setup-native.py 安装原生模块分析组件。")
    try:
        run = subprocess.run(
            [sys.executable, "-I", "-X", "utf8", Path(__file__).resolve(), path],
            cwd=PACKAGES.parent,
            capture_output=True,
            timeout=15,
        )
    except subprocess.TimeoutExpired:
        raise ValueError("原生模块依赖分析超过 15 秒。") from None
    if run.returncode:
        error = run.stderr.decode("utf-8", "replace").strip().splitlines()
        raise ValueError("原生模块解析失败。" + (error[-1][:220] if error else f"进程退出 {run.returncode}"))
    try:
        return json.loads(run.stdout)
    except ValueError:
        raise ValueError("原生模块解析结果不完整。") from None


def _text(value):
    if isinstance(value, bytes):
        value = value.decode("utf-8", "replace")
    return value[:256]


def _reference(name, kind="native"):
    return dict(name=_text(name), kind=kind, symbols=[], calls=[])


# We only recognize unambiguous, constant references to IAT slots. Never infer
# a call merely from the presence of a symbol in an import table.
_MEMORY = re.compile(r"(?:dword|qword) ptr \[(?:(rip) ([+-]) )?(0x[0-9a-f]+|\d+)\]")


def _slot(operand, next_va):
    match = _MEMORY.fullmatch(operand)
    if not match:
        return None
    base, sign, displacement = match.groups()
    offset = int(displacement, 0)
    if base:
        return next_va - offset if sign == "-" else next_va + offset
    return offset


def _pe_sites(src, binary, slots, warnings):
    """Map calls to imports through IAT operands, load/call pairs and import thunks."""
    import capstone

    arch = binary.abstract.header.architecture.name
    mode = capstone.CS_MODE_64 if arch == "X86_64" else capstone.CS_MODE_32
    decoder = capstone.Cs(capstone.CS_ARCH_X86, mode)
    decoder.skipdata = True
    thunks = {}
    calls = []
    budget = 512 << 10
    with src.open("rb") as stream:
        for section in islice(binary.sections, 4096):
            if not section.has_characteristic(section.CHARACTERISTICS.MEM_EXECUTE):
                continue
            length = min(section.size, section.virtual_size or section.size)
            if length > budget:
                warnings.append("跨模块调用仅检查前 512 KiB 的可执行节内容。")
            stream.seek(section.offset)
            data = stream.read(min(length, budget))
            budget -= len(data)
            base = binary.imagebase + section.virtual_address
            loaded = None
            for va, size, op, operand in decoder.disasm_lite(data, base):
                if op == "jmp":
                    slot = _slot(operand, va + size)
                    if slot in slots:
                        thunks[va] = slot
                elif op == "call":
                    if loaded and loaded[0] == operand:
                        calls.append((va, loaded[1]))
                    elif operand.startswith("0x"):
                        calls.append((va, int(operand, 16)))
                    else:
                        slot = _slot(operand, va + size)
                        if slot in slots:
                            calls.append((va, slot))
                loaded = None
                if op == "mov" and "ptr [" in operand:
                    register, _, mem = operand.partition(", ")
                    slot = _slot(mem, va + size)
                    if slot in slots:
                        loaded = register, slot
            if not budget:
                break
    for va, dest in calls:
        target = slots.get(thunks.get(dest, dest))
        if target:
            yield va, target


def _pe_calls(src, binary, slots, names, warnings):
    sections = list(islice(binary.sections, 4096))
    for symbol in islice(binary.symbols, 50000):
        if symbol.is_function and 0 < symbol.section_idx <= len(sections) and symbol.name:
            rva = sections[symbol.section_idx - 1].virtual_address + symbol.value
            names.setdefault(rva, _text(symbol.name))
    # Address ranges from the unwind table avoid assigning an unnamed call site
    # to an unrelated nearby export.
    ranges = {x.rva_start: x.rva_end for x in islice(binary.exceptions, 50000) if hasattr(x, "rva_end")}
    starts = sorted(ranges)
    seen = set()
    for va, (reference, callee) in _pe_sites(src, binary, slots, warnings):
        rva = va - binary.imagebase
        pos = bisect_right(starts, rva) - 1
        if pos >= 0 and rva < ranges[starts[pos]]:
            caller = names.get(starts[pos]) or f"sub_{binary.imagebase + starts[pos]:x}"
        else:
            caller = f"调用点 {va:#x}"
        key = (id(reference), caller, callee)
        if key in seen:
            continue
        if len(seen) >= MAX_CALLS:
            warnings.append(f"仅记录前 {MAX_CALLS} 组跨模块调用。")
            break
        seen.add(key)
        reference["calls"].append(dict(caller=caller, callee=callee))


def _pe(src, binary, result):
    warnings = result["warnings"]
    names = {}
    if binary.has_exports:
        exports = binary.get_export()
        for index, item in enumerate(islice(exports.entries, MAX_SYMBOLS + 1)):
            if index == MAX_SYMBOLS:
                warnings.append("导出符号列表已截断。")
                break
            name = _text(item.name) if item.name else f"#{item.ordinal}"
            names[item.address] = name
            result["exports"].append(name)
    slots = {}
    remaining = MAX_SYMBOLS
    width = 8 if binary.abstract.header.is_64 else 4
    for kind, table in (("native", binary.imports), ("delay", binary.delay_imports)):
        for descriptor in table:
            if len(result["references"]) >= MAX_LIBRARIES:
                warnings.append("导入模块列表已截断。")
                break
            reference = _reference(descriptor.name, kind)
            result["references"].append(reference)
            for index, entry in enumerate(descriptor.entries):
                if remaining <= 0:
                    break
                remaining -= 1
                name = f"#{entry.ordinal}" if entry.is_ordinal else _text(entry.name)
                if not name:
                    continue
                reference["symbols"].append(name)
                if kind == "delay":
                    base = binary.imagebase if descriptor.attribute & 1 else 0
                    slot = base + descriptor.iat + index * width
                else:
                    slot = binary.imagebase + entry.iat_address
                slots[slot] = (reference, name)
    if remaining <= 0:
        warnings.append("导入符号列表已达到上限。")
    if slots and result["architecture"] in ("X86", "X86_64"):
        try:
            _pe_calls(src, binary, slots, names, warnings)
        except Exception:
            warnings.append("已读取导入表，无法进一步定位调用点。")


def _unix(binary, result, lief):
    libraries = {}
    macho = binary.format.name == "MACHO"
    if not macho:
        soname = binary.get(lief.ELF.DynamicEntry.TAG.SONAME)
        if soname and soname.name:
            result["name"] = _text(soname.name)
    for index, lib in enumerate(binary.libraries):
        if index >= MAX_LIBRARIES:
            result["warnings"].append("动态库列表已截断。")
            break
        if macho and lib.command == lief.MachO.LoadCommand.TYPE.ID_DYLIB:
            result["name"] = _text(lib.name).rsplit("/", 1)[-1]
            continue
        name = _text(lib.name if macho else lib)
        libraries[name] = _reference(name)
    result["references"] = list(libraries.values())
    version_owner = {}
    if not macho:
        # An unversioned ELF import can be satisfied by different libraries
        # at runtime. Associate a symbol only when a version record identifies
        # its library explicitly.
        for requirement in islice(binary.symbols_version_requirement, MAX_LIBRARIES):
            for aux in islice(requirement.get_auxiliary_symbols(), MAX_SYMBOLS):
                version_owner[aux.other & 0x7FFF] = _text(requirement.name)
    unbound = 0
    for index, symbol in enumerate(islice(binary.imported_symbols, MAX_SYMBOLS + 1)):
        if index == MAX_SYMBOLS:
            result["warnings"].append("导入符号列表已截断。")
            break
        owner = None
        if macho and symbol.library:
            owner = _text(symbol.library.name)
        elif not macho and symbol.symbol_version:
            owner = version_owner.get(symbol.symbol_version.value & 0x7FFF)
        if owner in libraries:
            libraries[owner]["symbols"].append(_text(symbol.name))
        else:
            unbound += 1
    if unbound:
        result["warnings"].append(f"{unbound} 个导入符号缺少明确的所属库。")
    for link in libraries.values():
        link["symbols"] = list(dict.fromkeys(link["symbols"]))
    # ELF functions can be listed in both the dynamic and regular symbol table.
    result["exports"] = list(
        dict.fromkeys(_text(x.name) for x in islice(binary.exported_functions, MAX_SYMBOLS) if x.name)
    )


def _read(src):
    import lief

    lief.logging.disable()
    with src.open("rb") as stream:
        magic = stream.read(4)
        stream.seek(0)
        if magic.startswith(b"MZ"):
            config = lief.PE.ParserConfig()
            config.parse_exceptions = True
            config.parse_signature = config.parse_rsrc = config.parse_reloc = False
            binary = lief.PE.parse(stream, config)
        else:
            binary = lief.parse(stream)
    if binary is None or binary.format.name not in {"PE", "ELF", "MACHO"}:
        raise ValueError("无法识别有效的 PE、ELF 或 Mach-O 模块。")
    result = dict(
        name=src.name,
        architecture=binary.abstract.header.architecture.name,
        references=[],
        warnings=[],
        exports=[],
    )
    if binary.format.name == "PE":
        _pe(src, binary, result)
    else:
        _unix(binary, result, lief)
        if magic in (b"\xca\xfe\xba\xbe", b"\xca\xfe\xba\xbf"):
            result["warnings"].append("通用 Mach-O 仅分析首个架构的依赖。")
    return result


if __name__ == "__main__":
    sys.path.insert(0, str(PACKAGES))
    try:
        print(json.dumps(_read(Path(sys.argv[1])), ensure_ascii=False))
    except Exception as error:
        sys.exit(str(error)[:240])
