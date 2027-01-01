"use strict";

var perf = window.performance,
  setTimeout = window.setTimeout,
  scheduler = global.scheduler,
  getCurrentTime = perf.now.bind(perf),
  deadline = 0,
  currentPriorityLevel_DEPRECATED = 3;
function runTask(r, t, e, l) {
  deadline = getCurrentTime() + 5;
  try {
    currentPriorityLevel_DEPRECATED = r;
    var n = l(!1);
    if (typeof n == "function") {
      var a = {
          signal: e._controller.signal,
        },
        u = runTask.bind(null, r, t, e, n);
      scheduler.yield !== void 0
        ? scheduler.yield(a).then(u).catch(handleAbortError)
        : scheduler.postTask(u, a).catch(handleAbortError);
    }
  } catch (o) {
    setTimeout(function () {
      throw o;
    });
  } finally {
    currentPriorityLevel_DEPRECATED = 3;
  }
}
function handleAbortError() {}
((exports.unstable_IdlePriority = 5),
  (exports.unstable_ImmediatePriority = 1),
  (exports.unstable_LowPriority = 4),
  (exports.unstable_NormalPriority = 3),
  (exports.unstable_Profiling = null),
  (exports.unstable_UserBlockingPriority = 2),
  (exports.unstable_cancelCallback = function (r) {
    r._controller.abort();
  }),
  (exports.unstable_forceFrameRate = function () {}),
  (exports.unstable_getCurrentPriorityLevel = function () {
    return currentPriorityLevel_DEPRECATED;
  }),
  (exports.unstable_next = function (r) {
    switch (currentPriorityLevel_DEPRECATED) {
      case 1:
      case 2:
      case 3:
        var t = 3;
        break;
      default:
        t = currentPriorityLevel_DEPRECATED;
    }
    var e = currentPriorityLevel_DEPRECATED;
    currentPriorityLevel_DEPRECATED = t;
    try {
      return r();
    } finally {
      currentPriorityLevel_DEPRECATED = e;
    }
  }),
  (exports.unstable_now = getCurrentTime),
  (exports.unstable_requestPaint = function () {}),
  (exports.unstable_runWithPriority = function (r, t) {
    var e = currentPriorityLevel_DEPRECATED;
    currentPriorityLevel_DEPRECATED = r;
    try {
      return t();
    } finally {
      currentPriorityLevel_DEPRECATED = e;
    }
  }),
  (exports.unstable_scheduleCallback = function (r, t, e) {
    switch (r) {
      case 1:
      case 2:
        var l = "user-blocking";
        break;
      case 4:
      case 3:
        l = "user-visible";
        break;
      case 5:
        l = "background";
        break;
      default:
        l = "user-visible";
    }
    var n = new TaskController({
      priority: l,
    });
    return (
      (e = {
        delay: typeof e == "object" && e !== null ? e.delay : 0,
        signal: n.signal,
      }),
      (n = {
        _controller: n,
      }),
      scheduler.postTask(runTask.bind(null, r, l, n, t), e).catch(handleAbortError),
      n
    );
  }),
  (exports.unstable_shouldYield = function () {
    return getCurrentTime() >= deadline;
  }),
  (exports.unstable_wrapCallback = function (r) {
    var t = currentPriorityLevel_DEPRECATED;
    return function () {
      var e = currentPriorityLevel_DEPRECATED;
      currentPriorityLevel_DEPRECATED = t;
      try {
        return r();
      } finally {
        currentPriorityLevel_DEPRECATED = e;
      }
    };
  }));
