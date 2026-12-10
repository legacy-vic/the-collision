"""Read and write data.json exactly the way the in-browser editor does.

    from galaxydata import load, save
    G = load("data.json"); ...; save("data.json", G)

The layout matches formatData() in editor.js, so hand edits and editor saves give clean diffs:
anything that fits on one line of WIDTH characters stays on one line; everything else
is spread out with 2-space indents.
"""
import json

WIDTH = 110


def _norm(v):
    # whole-number floats are written as integers, as JavaScript does
    if isinstance(v, float) and v.is_integer():
        return int(v)
    if isinstance(v, list):
        return [_norm(x) for x in v]
    if isinstance(v, dict):
        return {k: _norm(x) for k, x in v.items()}
    return v


def _one(v):
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"))


def dumps(v, indent=""):
    if not indent:
        v = _norm(v)
    one = _one(v)
    if not isinstance(v, (dict, list)) or not v or len(indent) + len(one) <= WIDTH:
        return one
    inner = indent + "  "
    if isinstance(v, list):
        items = [inner + dumps(x, inner) for x in v]
        return "[\n" + ",\n".join(items) + "\n" + indent + "]"
    items = [inner + _one(k) + ":" + dumps(x, inner) for k, x in v.items()]
    return "{\n" + ",\n".join(items) + "\n" + indent + "}"


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save(path, data):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(dumps(data) + "\n")
