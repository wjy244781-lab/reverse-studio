"use strict";

process.env.NODE_ENV !== "production" &&
  (function () {
    function C(l, e) {
      var r = l.length;
      l.push(e);
      l: for (; 0 < r;) {
        var n = (r - 1) >>> 1,
          u = l[n];
        if (0 < Y(u, e)) ((l[n] = e), (l[r] = u), (r = n));
        else break l;
      }
    }
    function c(l) {
      return l.length === 0 ? null : l[0];
    }
    function E(l) {
      if (l.length === 0) return null;
      var e = l[0],
        r = l.pop();
      if (r !== e) {
        l[0] = r;
        l: for (var n = 0, u = l.length, p = u >>> 1; n < p;) {
          var k = 2 * (n + 1) - 1,
            A = l[k],
            h = k + 1,
            N = l[h];
          if (0 > Y(A, r))
            h < u && 0 > Y(N, A)
              ? ((l[n] = N), (l[h] = r), (n = h))
              : ((l[n] = A), (l[k] = r), (n = k));
          else if (h < u && 0 > Y(N, r)) ((l[n] = N), (l[h] = r), (n = h));
          else break l;
        }
      }
      return e;
    }
    function Y(l, e) {
      var r = l.sortIndex - e.sortIndex;
      return r !== 0 ? r : l.id - e.id;
    }
    function T(l) {
      for (var e = c(v); e !== null;) {
        if (e.callback === null) E(v);
        else if (e.startTime <= l) (E(v), (e.sortIndex = e.expirationTime), C(b, e));
        else break;
        e = c(v);
      }
    }
    function F(l) {
      if (((g = !1), T(l), !_))
        if (c(b) !== null) ((_ = !0), (t = L));
        else {
          var e = c(v);
          e !== null && ((l = e.startTime - l), (d = F), (y = a + l));
        }
    }
    function L(l, e) {
      ((_ = !1), g && ((g = !1), (d = null), (y = -1)), (V = !0));
      var r = s;
      try {
        l: {
          for (T(e), f = c(b); f !== null && (!(f.expirationTime > e) || (l && !O()));) {
            var n = f.callback;
            if (typeof n == "function") {
              ((f.callback = null), (s = f.priorityLevel));
              var u = n(f.expirationTime <= e);
              if (((e = a), typeof u == "function")) {
                if (((f.callback = u), T(e), m)) {
                  var p = (P = !0);
                  break l;
                }
              } else (f === c(b) && E(b), T(e));
            } else E(b);
            f = c(b);
          }
          if (f !== null) p = !0;
          else {
            var k = c(v);
            if (k !== null) {
              var A = k.startTime - e;
              ((d = F), (y = a + A));
            }
            p = !1;
          }
        }
        return p;
      } finally {
        ((f = null), (s = r), (V = !1));
      }
    }
    function O() {
      return (x === 0 && i === null) || (x !== -1 && i !== null && i.length >= x) || (m && P)
        ? (w = !0)
        : !1;
    }
    function U() {
      if (o) throw Error("Already flushing work.");
      if (t !== null) {
        var l = t;
        o = !0;
        try {
          var e = !0;
          do e = l(!0, a);
          while (e);
          return (e || (t = null), !0);
        } finally {
          o = !1;
        }
      } else return !1;
    }
    var b = [],
      v = [],
      W = 1,
      f = null,
      s = 3,
      V = !1,
      _ = !1,
      g = !1,
      a = 0,
      t = null,
      d = null,
      y = -1,
      i = null,
      x = -1,
      w = !1,
      o = !1,
      P = !1,
      m = !1,
      H = !1;
    ((exports.log = function (l) {
      console.log.name === "disabledLog" || H || (i === null ? (i = [l]) : i.push(l));
    }),
      (exports.reset = function () {
        if (o) throw Error("Cannot reset while already flushing work.");
        ((a = 0), (d = t = null), (y = -1), (i = null), (x = -1), (P = o = w = !1));
      }),
      (exports.unstable_IdlePriority = 5),
      (exports.unstable_ImmediatePriority = 1),
      (exports.unstable_LowPriority = 4),
      (exports.unstable_NormalPriority = 3),
      (exports.unstable_Profiling = null),
      (exports.unstable_UserBlockingPriority = 2),
      (exports.unstable_advanceTime = function (l) {
        console.log.name === "disabledLog" ||
          H ||
          ((a += l), d !== null && y <= a && (d(a), (y = -1), (d = null)));
      }),
      (exports.unstable_cancelCallback = function (l) {
        l.callback = null;
      }),
      (exports.unstable_clearLog = function () {
        if (i === null) return [];
        var l = i;
        return ((i = null), l);
      }),
      (exports.unstable_flushAll = function () {
        if (i !== null)
          throw Error(
            "Log is not empty. Assert on the log of yielded values before flushing additional work.",
          );
        if ((U(), i !== null))
          throw Error(
            "While flushing work, something yielded a value. Use an assertion helper to assert on the log of yielded values, e.g. expect(Scheduler).toFlushAndYield([...])",
          );
      }),
      (exports.unstable_flushAllWithoutAsserting = U),
      (exports.unstable_flushExpired = function () {
        if (o) throw Error("Already flushing work.");
        if (t !== null) {
          o = !0;
          try {
            t(!1, a) || (t = null);
          } finally {
            o = !1;
          }
        }
      }),
      (exports.unstable_flushNumberOfYields = function (l) {
        if (o) throw Error("Already flushing work.");
        if (t !== null) {
          var e = t;
          ((x = l), (o = !0));
          try {
            l = !0;
            do l = e(!0, a);
            while (l && !w);
            l || (t = null);
          } finally {
            ((x = -1), (o = w = !1));
          }
        }
      }),
      (exports.unstable_flushUntilNextPaint = function () {
        if (o) throw Error("Already flushing work.");
        if (t !== null) {
          var l = t;
          ((m = !0), (P = !1), (o = !0));
          try {
            var e = !0;
            do e = l(!0, a);
            while (e && !w);
            e || (t = null);
          } finally {
            o = w = m = !1;
          }
        }
        return !1;
      }),
      (exports.unstable_forceFrameRate = function () {}),
      (exports.unstable_getCurrentPriorityLevel = function () {
        return s;
      }),
      (exports.unstable_hasPendingWork = function () {
        return t !== null;
      }),
      (exports.unstable_next = function (l) {
        switch (s) {
          case 1:
          case 2:
          case 3:
            var e = 3;
            break;
          default:
            e = s;
        }
        var r = s;
        s = e;
        try {
          return l();
        } finally {
          s = r;
        }
      }),
      (exports.unstable_now = function () {
        return a;
      }),
      (exports.unstable_requestPaint = function () {
        P = !0;
      }),
      (exports.unstable_runWithPriority = function (l, e) {
        switch (l) {
          case 1:
          case 2:
          case 3:
          case 4:
          case 5:
            break;
          default:
            l = 3;
        }
        var r = s;
        s = l;
        try {
          return e();
        } finally {
          s = r;
        }
      }),
      (exports.unstable_scheduleCallback = function (l, e, r) {
        var n = a;
        switch (
          (typeof r == "object" && r !== null
            ? ((r = r.delay), (r = typeof r == "number" && 0 < r ? n + r : n))
            : (r = n),
          l)
        ) {
          case 1:
            var u = -1;
            break;
          case 2:
            u = 250;
            break;
          case 5:
            u = 1073741823;
            break;
          case 4:
            u = 1e4;
            break;
          default:
            u = 5e3;
        }
        return (
          (u = r + u),
          (l = {
            id: W++,
            callback: e,
            priorityLevel: l,
            startTime: r,
            expirationTime: u,
            sortIndex: -1,
          }),
          r > n
            ? ((l.sortIndex = r),
              C(v, l),
              c(b) === null &&
                l === c(v) &&
                (g ? ((d = null), (y = -1)) : (g = !0), (d = F), (y = a + (r - n))))
            : ((l.sortIndex = u), C(b, l), _ || V || ((_ = !0), (t = L))),
          l
        );
      }),
      (exports.unstable_setDisableYieldValue = function (l) {
        H = l;
      }),
      (exports.unstable_shouldYield = O),
      (exports.unstable_wrapCallback = function (l) {
        var e = s;
        return function () {
          var r = s;
          s = e;
          try {
            return l.apply(this, arguments);
          } finally {
            s = r;
          }
        };
      }));
  })();
