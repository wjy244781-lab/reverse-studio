"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.DecimalLiteral = DecimalLiteral),
  (exports.Noop = Noop),
  (exports.RecordExpression = RecordExpression),
  (exports.TSExpressionWithTypeArguments = TSExpressionWithTypeArguments),
  (exports.TupleExpression = TupleExpression));
function Noop() {}
function TSExpressionWithTypeArguments(e) {
  (this.print(e.expression), this.print(e.typeParameters));
}
function DecimalLiteral(e) {
  const t = this.getPossibleRaw(e);
  if (!this.format.minified && t !== void 0) {
    this.word(t);
    return;
  }
  this.word(e.value + "m");
}
function RecordExpression(e) {
  const t = e.properties;
  let i, r;
  if (this.format.recordAndTupleSyntaxType === "bar") ((i = "{|"), (r = "|}"));
  else {
    if (
      this.format.recordAndTupleSyntaxType !== "hash" &&
      this.format.recordAndTupleSyntaxType != null
    )
      throw new Error(
        `The "recordAndTupleSyntaxType" generator option must be "bar" or "hash" (${JSON.stringify(this.format.recordAndTupleSyntaxType)} received).`,
      );
    ((i = "#{"), (r = "}"));
  }
  (this.token(i),
    t.length &&
      (this.space(),
      this.printList(t, this.shouldPrintTrailingComma(r), !0, !0),
      this.space()),
    this.token(r));
}
function TupleExpression(e) {
  const t = e.elements,
    i = t.length;
  let r, n;
  if (this.format.recordAndTupleSyntaxType === "bar") ((r = "[|"), (n = "|]"));
  else if (this.format.recordAndTupleSyntaxType === "hash") ((r = "#["), (n = "]"));
  else
    throw new Error(
      `${this.format.recordAndTupleSyntaxType} is not a valid recordAndTuple syntax type`,
    );
  this.token(r);
  for (let s = 0; s < t.length; s++) {
    const o = t[s];
    o &&
      (s > 0 && this.space(),
      this.print(o),
      (s < i - 1 || this.shouldPrintTrailingComma(n)) && this.token(",", !1, s));
  }
  this.token(n);
}
