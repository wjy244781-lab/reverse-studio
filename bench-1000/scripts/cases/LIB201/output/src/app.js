"use strict";

function push(l, e) {
  var r = l.length;
  l.push(e);
  l: for (; 0 < r;) {
    var n = (r - 1) >>> 1,
      u = l[n];
    if (0 < compare(u, e)) ((l[n] = e), (l[r] = u), (r = n));
    else break l;
  }
}
function peek(l) {
  return l.length === 0 ? null : l[0];
}
function pop(l) {
  if (l.length === 0) return null;
  var e = l[0],
    r = l.pop();
  if (r !== e) {
    l[0] = r;
    l: for (var n = 0, u = l.length, a = u >>> 1; n < a;) {
      var s = 2 * (n + 1) - 1,
        o = l[s],
        t = s + 1,
        f = l[t];
      if (0 > compare(o, r))
        t < u && 0 > compare(f, o)
          ? ((l[n] = f), (l[t] = r), (n = t))
          : ((l[n] = o), (l[s] = r), (n = s));
      else if (t < u && 0 > compare(f, r)) ((l[n] = f), (l[t] = r), (n = t));
      else break l;
    }
  }
  return e;
}
function compare(l, e) {
  var r = l.sortIndex - e.sortIndex;
  return r !== 0 ? r : l.id - e.id;
}
var taskQueue = [],
  timerQueue = [],
  taskIdCounter = 1,
  currentTask = null,
  currentPriorityLevel = 3,
  isPerformingWork = !1,
  isHostCallbackScheduled = !1,
  isHostTimeoutScheduled = !1,
  currentMockTime = 0,
  scheduledCallback = null,
  scheduledTimeout = null,
  timeoutTime = -1,
  yieldedValues = null,
  expectedNumberOfYields = -1,
  didStop = !1,
  isFlushing = !1,
  needsPaint = !1,
  shouldYieldForPaint = !1,
  disableYieldValue = !1;
function advanceTimers(l) {
  for (var e = peek(timerQueue); e !== null;) {
    if (e.callback === null) pop(timerQueue);
    else if (e.startTime <= l)
      (pop(timerQueue), (e.sortIndex = e.expirationTime), push(taskQueue, e));
    else break;
    e = peek(timerQueue);
  }
}
function handleTimeout(l) {
  if (((isHostTimeoutScheduled = !1), advanceTimers(l), !isHostCallbackScheduled))
    if (peek(taskQueue) !== null)
      ((isHostCallbackScheduled = !0), (scheduledCallback = flushWork));
    else {
      var e = peek(timerQueue);
      e !== null &&
        ((l = e.startTime - l),
        (scheduledTimeout = handleTimeout),
        (timeoutTime = currentMockTime + l));
    }
}
function flushWork(l, e) {
  ((isHostCallbackScheduled = !1),
    isHostTimeoutScheduled &&
      ((isHostTimeoutScheduled = !1), (scheduledTimeout = null), (timeoutTime = -1)),
    (isPerformingWork = !0));
  var r = currentPriorityLevel;
  try {
    l: {
      for (
        advanceTimers(e), currentTask = peek(taskQueue);
        currentTask !== null &&
        (!(currentTask.expirationTime > e) || (l && !shouldYieldToHost()));
      ) {
        var n = currentTask.callback;
        if (typeof n == "function") {
          ((currentTask.callback = null), (currentPriorityLevel = currentTask.priorityLevel));
          var u = n(currentTask.expirationTime <= e);
          if (((e = currentMockTime), typeof u == "function")) {
            if (((currentTask.callback = u), advanceTimers(e), shouldYieldForPaint)) {
              var a = (needsPaint = !0);
              break l;
            }
          } else (currentTask === peek(taskQueue) && pop(taskQueue), advanceTimers(e));
        } else pop(taskQueue);
        currentTask = peek(taskQueue);
      }
      if (currentTask !== null) a = !0;
      else {
        var s = peek(timerQueue);
        if (s !== null) {
          var o = s.startTime - e;
          ((scheduledTimeout = handleTimeout), (timeoutTime = currentMockTime + o));
        }
        a = !1;
      }
    }
    return a;
  } finally {
    ((currentTask = null), (currentPriorityLevel = r), (isPerformingWork = !1));
  }
}
function shouldYieldToHost() {
  return (expectedNumberOfYields === 0 && yieldedValues === null) ||
    (expectedNumberOfYields !== -1 &&
      yieldedValues !== null &&
      yieldedValues.length >= expectedNumberOfYields) ||
    (shouldYieldForPaint && needsPaint)
    ? (didStop = !0)
    : !1;
}
function unstable_flushAllWithoutAsserting() {
  if (isFlushing) throw Error("Already flushing work.");
  if (scheduledCallback !== null) {
    var l = scheduledCallback;
    isFlushing = !0;
    try {
      var e = !0;
      do e = l(!0, currentMockTime);
      while (e);
      return (e || (scheduledCallback = null), !0);
    } finally {
      isFlushing = !1;
    }
  } else return !1;
}
((exports.log = function (l) {
  console.log.name === "disabledLog" ||
    disableYieldValue ||
    (yieldedValues === null ? (yieldedValues = [l]) : yieldedValues.push(l));
}),
  (exports.reset = function () {
    if (isFlushing) throw Error("Cannot reset while already flushing work.");
    ((currentMockTime = 0),
      (scheduledTimeout = scheduledCallback = null),
      (timeoutTime = -1),
      (yieldedValues = null),
      (expectedNumberOfYields = -1),
      (needsPaint = isFlushing = didStop = !1));
  }),
  (exports.unstable_IdlePriority = 5),
  (exports.unstable_ImmediatePriority = 1),
  (exports.unstable_LowPriority = 4),
  (exports.unstable_NormalPriority = 3),
  (exports.unstable_Profiling = null),
  (exports.unstable_UserBlockingPriority = 2),
  (exports.unstable_advanceTime = function (l) {
    console.log.name === "disabledLog" ||
      disableYieldValue ||
      ((currentMockTime += l),
      scheduledTimeout !== null &&
        timeoutTime <= currentMockTime &&
        (scheduledTimeout(currentMockTime), (timeoutTime = -1), (scheduledTimeout = null)));
  }),
  (exports.unstable_cancelCallback = function (l) {
    l.callback = null;
  }),
  (exports.unstable_clearLog = function () {
    if (yieldedValues === null) return [];
    var l = yieldedValues;
    return ((yieldedValues = null), l);
  }),
  (exports.unstable_flushAll = function () {
    if (yieldedValues !== null)
      throw Error(
        "Log is not empty. Assert on the log of yielded values before flushing additional work.",
      );
    if ((unstable_flushAllWithoutAsserting(), yieldedValues !== null))
      throw Error(
        "While flushing work, something yielded a value. Use an assertion helper to assert on the log of yielded values, e.g. expect(Scheduler).toFlushAndYield([...])",
      );
  }),
  (exports.unstable_flushAllWithoutAsserting = unstable_flushAllWithoutAsserting),
  (exports.unstable_flushExpired = function () {
    if (isFlushing) throw Error("Already flushing work.");
    if (scheduledCallback !== null) {
      isFlushing = !0;
      try {
        scheduledCallback(!1, currentMockTime) || (scheduledCallback = null);
      } finally {
        isFlushing = !1;
      }
    }
  }),
  (exports.unstable_flushNumberOfYields = function (l) {
    if (isFlushing) throw Error("Already flushing work.");
    if (scheduledCallback !== null) {
      var e = scheduledCallback;
      ((expectedNumberOfYields = l), (isFlushing = !0));
      try {
        l = !0;
        do l = e(!0, currentMockTime);
        while (l && !didStop);
        l || (scheduledCallback = null);
      } finally {
        ((expectedNumberOfYields = -1), (isFlushing = didStop = !1));
      }
    }
  }),
  (exports.unstable_flushUntilNextPaint = function () {
    if (isFlushing) throw Error("Already flushing work.");
    if (scheduledCallback !== null) {
      var l = scheduledCallback;
      ((shouldYieldForPaint = !0), (needsPaint = !1), (isFlushing = !0));
      try {
        var e = !0;
        do e = l(!0, currentMockTime);
        while (e && !didStop);
        e || (scheduledCallback = null);
      } finally {
        isFlushing = didStop = shouldYieldForPaint = !1;
      }
    }
    return !1;
  }),
  (exports.unstable_forceFrameRate = function () {}),
  (exports.unstable_getCurrentPriorityLevel = function () {
    return currentPriorityLevel;
  }),
  (exports.unstable_hasPendingWork = function () {
    return scheduledCallback !== null;
  }),
  (exports.unstable_next = function (l) {
    switch (currentPriorityLevel) {
      case 1:
      case 2:
      case 3:
        var e = 3;
        break;
      default:
        e = currentPriorityLevel;
    }
    var r = currentPriorityLevel;
    currentPriorityLevel = e;
    try {
      return l();
    } finally {
      currentPriorityLevel = r;
    }
  }),
  (exports.unstable_now = function () {
    return currentMockTime;
  }),
  (exports.unstable_requestPaint = function () {
    needsPaint = !0;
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
    var r = currentPriorityLevel;
    currentPriorityLevel = l;
    try {
      return e();
    } finally {
      currentPriorityLevel = r;
    }
  }),
  (exports.unstable_scheduleCallback = function (l, e, r) {
    var n = currentMockTime;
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
        id: taskIdCounter++,
        callback: e,
        priorityLevel: l,
        startTime: r,
        expirationTime: u,
        sortIndex: -1,
      }),
      r > n
        ? ((l.sortIndex = r),
          push(timerQueue, l),
          peek(taskQueue) === null &&
            l === peek(timerQueue) &&
            (isHostTimeoutScheduled
              ? ((scheduledTimeout = null), (timeoutTime = -1))
              : (isHostTimeoutScheduled = !0),
            (scheduledTimeout = handleTimeout),
            (timeoutTime = currentMockTime + (r - n))))
        : ((l.sortIndex = u),
          push(taskQueue, l),
          isHostCallbackScheduled ||
            isPerformingWork ||
            ((isHostCallbackScheduled = !0), (scheduledCallback = flushWork))),
      l
    );
  }),
  (exports.unstable_setDisableYieldValue = function (l) {
    disableYieldValue = l;
  }),
  (exports.unstable_shouldYield = shouldYieldToHost),
  (exports.unstable_wrapCallback = function (l) {
    var e = currentPriorityLevel;
    return function () {
      var r = currentPriorityLevel;
      currentPriorityLevel = e;
      try {
        return l.apply(this, arguments);
      } finally {
        currentPriorityLevel = r;
      }
    };
  }));
