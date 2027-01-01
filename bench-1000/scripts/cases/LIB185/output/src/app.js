"use strict";

process.env.NODE_ENV !== "production" &&
  (function () {
    function s(t, n, r, a) {
      b = i() + 5;
      try {
        e = t;
        var l = a(!1);
        if (typeof l == "function") {
          var f = {
              signal: r._controller.signal,
            },
            d = s.bind(null, t, n, r, l);
          o.yield !== void 0 ? o.yield(f).then(d).catch(u) : o.postTask(d, f).catch(u);
        }
      } catch (v) {
        _(function () {
          throw v;
        });
      } finally {
        e = 3;
      }
    }
    function u() {}
    var c = window.performance,
      _ = window.setTimeout,
      o = global.scheduler,
      i = c.now.bind(c),
      b = 0,
      e = 3;
    ((exports.unstable_IdlePriority = 5),
      (exports.unstable_ImmediatePriority = 1),
      (exports.unstable_LowPriority = 4),
      (exports.unstable_NormalPriority = 3),
      (exports.unstable_Profiling = null),
      (exports.unstable_UserBlockingPriority = 2),
      (exports.unstable_cancelCallback = function (t) {
        t._controller.abort();
      }),
      (exports.unstable_forceFrameRate = function () {}),
      (exports.unstable_getCurrentPriorityLevel = function () {
        return e;
      }),
      (exports.unstable_next = function (t) {
        switch (e) {
          case 1:
          case 2:
          case 3:
            var n = 3;
            break;
          default:
            n = e;
        }
        var r = e;
        e = n;
        try {
          return t();
        } finally {
          e = r;
        }
      }),
      (exports.unstable_now = i),
      (exports.unstable_requestPaint = function () {}),
      (exports.unstable_runWithPriority = function (t, n) {
        var r = e;
        e = t;
        try {
          return n();
        } finally {
          e = r;
        }
      }),
      (exports.unstable_scheduleCallback = function (t, n, r) {
        switch (t) {
          case 1:
          case 2:
            var a = "user-blocking";
            break;
          case 4:
          case 3:
            a = "user-visible";
            break;
          case 5:
            a = "background";
            break;
          default:
            a = "user-visible";
        }
        var l = new TaskController({
          priority: a,
        });
        return (
          (r = {
            delay: typeof r == "object" && r !== null ? r.delay : 0,
            signal: l.signal,
          }),
          (l = {
            _controller: l,
          }),
          o.postTask(s.bind(null, t, a, l, n), r).catch(u),
          l
        );
      }),
      (exports.unstable_shouldYield = function () {
        return i() >= b;
      }),
      (exports.unstable_wrapCallback = function (t) {
        var n = e;
        return function () {
          var r = e;
          e = n;
          try {
            return t();
          } finally {
            e = r;
          }
        };
      }));
  })();
