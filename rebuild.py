"""Create a new recovery from immutable inputs and carry over compatible edits."""

from __future__ import annotations

from collections import defaultdict
import datetime as dt
import filecmp
from pathlib import Path
import shutil

import recovery as core


def _inside(folder, relative):
    path = folder / relative
    if (
        path.resolve() != path.absolute()
        or not path.is_file()
        or not path.resolve().is_relative_to(folder.resolve())
    ):
        raise ValueError("原记录中存在外部链接或缺失文件。")
    return path


def catalog(folder, meta):
    from folder_import import category, relative

    if meta.get("operation") == "convert":
        raise ValueError("请选择恢复记录作为输入。")
    root = folder / "input"
    files = {}
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        name = path.relative_to(root).as_posix()
        if category(name):
            files[relative(name)] = _inside(root, name).stat().st_size
    entry = meta.get("entry", meta["name"])
    if entry not in files or category(entry) not in {"script", "module"}:
        raise ValueError("原始输入不支持联合恢复，请重新选择程序目录。")
    return dict(
        id=meta["id"],
        name=meta["name"],
        files=list(files.items()),
        entry=entry,
        scope=meta.get("scope", "all"),
        resources=meta.get("copyResources", True),
        edits=len(meta["edited"]),
    )


def reuse(manifest):
    """Return only files already present in the selected record's input directory."""
    paths = manifest.get("reuse", [])
    if not paths and not manifest.get("baseId"):
        return {}
    if (
        not isinstance(paths, list)
        or not isinstance(manifest.get("baseId"), str)
        or len(paths) > len(manifest["files"])
        or any(not isinstance(name, str) for name in paths)
    ):
        raise ValueError("复用的文件清单无效。")
    folder, meta = core.project(manifest["baseId"], describe=False)
    known = dict(catalog(folder, meta)["files"])
    requested = dict(manifest["files"])
    result = {}
    for path in paths:
        if path in result or path not in known or requested.get(path) != known[path]:
            raise ValueError("原记录的文件清单已变化，请重新打开工程。")
        result[path] = _inside(folder / "input", path)
    return result


def _identities(meta):
    # The numeric module prefix changes when dependencies are added or the entry changes.
    roots = {
        m["path"]: m["root"] for m in meta.get("folderGraph", {}).get("modules", [])
    }
    single_script = not roots and meta["engine"] in {
        "Python AST",
        "Babel + Prettier",
        "源码导入",
    }
    for path in meta["files"]:
        owner = meta.get("inputMap", {}).get(path, meta["name"])
        if path.startswith("Resources/"):
            yield path, owner, path
        elif Path(path).suffix.lower() in core.SOURCE:
            root = roots.get(owner, "")
            # A standalone script is formatted as src/app.js, while joint recovery
            # keeps the original scripts/app.min.js so relative imports still work.
            if single_script and path == meta["primary"]:
                yield path, owner, owner
            else:
                yield path, owner, path.removeprefix(root + "/") if root else path


def prepare_edits(folder, meta, source_id, retained):
    """Snapshot matching edits before dependency selection, keeping inputs immutable."""
    from folder_import import category

    old, previous = core.project(source_id, describe=False)
    old_paths = {path: (owner, rel) for path, owner, rel in _identities(previous)}
    unchanged = set(retained)
    # Adding the whole application folder commonly uploads the same entry file again.
    # Only compare owners with edits, and keep actual upload statistics separate.
    for owner in {
        old_paths[p][0] for p in previous["edited"] if p in old_paths
    } - unchanged:
        try:
            if filecmp.cmp(
                _inside(old / "input", owner),
                _inside(folder / "input", owner),
                shallow=False,
            ):
                unchanged.add(owner)
        except (ValueError, OSError):
            continue
    snapshots = {}
    for number, path in enumerate(previous["edited"]):
        owner, rel = old_paths.get(path, ("", ""))
        if owner not in unchanged or meta["scope"] == "graph":
            continue
        try:
            baseline = _inside(old / "baseline", path)
            edited = _inside(old / "output", path)
            if max(baseline.stat().st_size, edited.stat().st_size) > core.PREVIEW_LIMIT:
                continue
            data = edited.read_bytes()
        except (ValueError, OSError):
            continue
        # Only plain scripts map one-to-one to input names. A source map may
        # change that mapping, so keep mapped sources out of dependency analysis.
        direct = (
            owner == rel
            and category(owner) == "script"
            and not (folder / "input" / (owner + ".map")).exists()
        )
        snapshot = (
            folder / "pending" / ("scripts/" + owner if direct else f"files/{number}")
        )
        snapshot.parent.mkdir(parents=True, exist_ok=True)
        snapshot.write_bytes(data)
        snapshots[path] = (owner, rel, baseline, snapshot)
    return previous["edited"], snapshots


def carry_edits(folder, meta, source_id, retained, staged):
    """Only reapply text edits if the new recovery reproduces the old baseline exactly."""
    edits, snapshots = staged
    applied = []
    unresolved = []
    candidates = defaultdict(list)
    for path, owner, rel in _identities(meta):
        candidates[owner, rel].append(path)
    for path in edits:
        if path not in snapshots:
            unresolved.append(path)
            continue
        owner, rel, baseline, edited = snapshots[path]
        options = candidates.get((owner, rel), [])
        if len(options) != 1:
            unresolved.append(path)
            continue
        target = options[0]
        fresh = core.output_file(folder, meta, target)
        try:
            if (
                fresh.stat().st_size != baseline.stat().st_size
                or fresh.read_bytes() != baseline.read_bytes()
            ):
                unresolved.append(path)
                continue
            data = edited.read_bytes()
        except (OSError, ValueError):
            unresolved.append(path)
            continue
        backup = folder / "baseline" / target
        backup.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(fresh, backup)
        fresh.write_bytes(data)
        meta["edited"].append(target)
        applied.append(target)
    if snapshots:
        shutil.rmtree(folder / "pending")
    meta["rebuild"] = dict(
        source=source_id, reused=len(retained), applied=applied, conflicts=unresolved
    )
    summary = f"复用 {len(retained)} 个原始文件，迁移 {len(applied)} 份源码或资源修改"
    if unresolved:
        summary += f"，{len(unresolved)} 份修改需在原记录中核对"
        meta["warnings"].insert(
            0, f"以下修改仅保留在原记录中。{'、'.join(unresolved[:8])}"
        )
    meta["events"].append(
        dict(time=dt.datetime.now().strftime("%H:%M:%S"), message=summary)
    )
    if applied:
        core.file_list(folder / "output")
        core.finish_import(folder, meta)
    else:
        core.write_json(folder / "report.json", meta)
