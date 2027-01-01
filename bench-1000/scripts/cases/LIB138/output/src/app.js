"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.default = void 0));
var _genMapping = require("@jridgewell/gen-mapping"),
  _traceMapping = require("@jridgewell/trace-mapping");
class SourceMap {
  constructor(a, e) {
    var s;
    ((this._map = void 0),
      (this._rawMappings = void 0),
      (this._sourceFileName = void 0),
      (this._lastGenLine = 0),
      (this._lastSourceLine = 0),
      (this._lastSourceColumn = 0),
      (this._inputMap = null));
    const t = (this._map = new _genMapping.GenMapping({
      sourceRoot: a.sourceRoot,
    }));
    if (
      ((this._sourceFileName =
        (s = a.sourceFileName) == null ? void 0 : s.replace(/\\/g, "/")),
      (this._rawMappings = void 0),
      a.inputSourceMap)
    ) {
      this._inputMap = new _traceMapping.TraceMap(a.inputSourceMap);
      const i = this._inputMap.resolvedSources;
      if (i.length)
        for (let n = 0; n < i.length; n++) {
          var o;
          (0, _genMapping.setSourceContent)(
            t,
            i[n],
            (o = this._inputMap.sourcesContent) == null ? void 0 : o[n],
          );
        }
    }
    if (typeof e == "string" && !a.inputSourceMap)
      (0, _genMapping.setSourceContent)(t, this._sourceFileName, e);
    else if (typeof e == "object")
      for (const i of Object.keys(e))
        (0, _genMapping.setSourceContent)(t, i.replace(/\\/g, "/"), e[i]);
  }
  get() {
    return (0, _genMapping.toEncodedMap)(this._map);
  }
  getDecoded() {
    return (0, _genMapping.toDecodedMap)(this._map);
  }
  getRawMappings() {
    return this._rawMappings || (this._rawMappings = (0, _genMapping.allMappings)(this._map));
  }
  mark(a, e, s, t, o, i) {
    var n;
    this._rawMappings = void 0;
    let r;
    if (e != null)
      if (this._inputMap) {
        if (
          ((r = (0, _traceMapping.originalPositionFor)(this._inputMap, {
            line: e,
            column: s,
          })),
          r.name && (o || (t != null && r.column === s)))
        )
          t = r.name;
        else if (o) {
          const p = (0, _traceMapping.originalPositionFor)(this._inputMap, o);
          p.name && (t = p.name);
        }
      } else
        r = {
          name: null,
          source: i?.replace(/\\/g, "/") || this._sourceFileName,
          line: e,
          column: s,
        };
    (0, _genMapping.maybeAddMapping)(this._map, {
      name: t,
      generated: a,
      source: (n = r) == null ? void 0 : n.source,
      original: r,
    });
  }
}
exports.default = SourceMap;
