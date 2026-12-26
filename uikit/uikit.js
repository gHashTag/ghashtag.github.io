var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf, __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from == "object" || typeof from == "function")
    for (let key of __getOwnPropNames(from))
      !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: !0 }) : target,
  mod
));

// ../../../../../opt/npm-tools/node_modules/scheduler/cjs/scheduler.production.js
var require_scheduler_production = __commonJS({
  "../../../../../opt/npm-tools/node_modules/scheduler/cjs/scheduler.production.js"(exports) {
    "use strict";
    function push(heap, node) {
      var index = heap.length;
      heap.push(node);
      a: for (; 0 < index; ) {
        var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
        if (0 < compare(parent, node))
          heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
        else break a;
      }
    }
    function peek(heap) {
      return heap.length === 0 ? null : heap[0];
    }
    function pop(heap) {
      if (heap.length === 0) return null;
      var first = heap[0], last = heap.pop();
      if (last !== first) {
        heap[0] = last;
        a: for (var index = 0, length = heap.length, halfLength = length >>> 1; index < halfLength; ) {
          var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
          if (0 > compare(left, last))
            rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
          else if (rightIndex < length && 0 > compare(right, last))
            heap[index] = right, heap[rightIndex] = last, index = rightIndex;
          else break a;
        }
      }
      return first;
    }
    function compare(a, b) {
      var diff = a.sortIndex - b.sortIndex;
      return diff !== 0 ? diff : a.id - b.id;
    }
    exports.unstable_now = void 0;
    typeof performance == "object" && typeof performance.now == "function" ? (localPerformance = performance, exports.unstable_now = function() {
      return localPerformance.now();
    }) : (localDate = Date, initialTime = localDate.now(), exports.unstable_now = function() {
      return localDate.now() - initialTime;
    });
    var localPerformance, localDate, initialTime, taskQueue = [], timerQueue = [], taskIdCounter = 1, currentTask = null, currentPriorityLevel = 3, isPerformingWork = !1, isHostCallbackScheduled = !1, isHostTimeoutScheduled = !1, needsPaint = !1, localSetTimeout = typeof setTimeout == "function" ? setTimeout : null, localClearTimeout = typeof clearTimeout == "function" ? clearTimeout : null, localSetImmediate = typeof setImmediate < "u" ? setImmediate : null;
    function advanceTimers(currentTime) {
      for (var timer = peek(timerQueue); timer !== null; ) {
        if (timer.callback === null) pop(timerQueue);
        else if (timer.startTime <= currentTime)
          pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
        else break;
        timer = peek(timerQueue);
      }
    }
    function handleTimeout(currentTime) {
      if (isHostTimeoutScheduled = !1, advanceTimers(currentTime), !isHostCallbackScheduled)
        if (peek(taskQueue) !== null)
          isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline());
        else {
          var firstTimer = peek(timerQueue);
          firstTimer !== null && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
        }
    }
    var isMessageLoopRunning = !1, taskTimeoutID = -1, frameInterval = 5, startTime = -1;
    function shouldYieldToHost() {
      return needsPaint ? !0 : !(exports.unstable_now() - startTime < frameInterval);
    }
    function performWorkUntilDeadline() {
      if (needsPaint = !1, isMessageLoopRunning) {
        var currentTime = exports.unstable_now();
        startTime = currentTime;
        var hasMoreWork = !0;
        try {
          a: {
            isHostCallbackScheduled = !1, isHostTimeoutScheduled && (isHostTimeoutScheduled = !1, localClearTimeout(taskTimeoutID), taskTimeoutID = -1), isPerformingWork = !0;
            var previousPriorityLevel = currentPriorityLevel;
            try {
              b: {
                for (advanceTimers(currentTime), currentTask = peek(taskQueue); currentTask !== null && !(currentTask.expirationTime > currentTime && shouldYieldToHost()); ) {
                  var callback = currentTask.callback;
                  if (typeof callback == "function") {
                    currentTask.callback = null, currentPriorityLevel = currentTask.priorityLevel;
                    var continuationCallback = callback(
                      currentTask.expirationTime <= currentTime
                    );
                    if (currentTime = exports.unstable_now(), typeof continuationCallback == "function") {
                      currentTask.callback = continuationCallback, advanceTimers(currentTime), hasMoreWork = !0;
                      break b;
                    }
                    currentTask === peek(taskQueue) && pop(taskQueue), advanceTimers(currentTime);
                  } else pop(taskQueue);
                  currentTask = peek(taskQueue);
                }
                if (currentTask !== null) hasMoreWork = !0;
                else {
                  var firstTimer = peek(timerQueue);
                  firstTimer !== null && requestHostTimeout(
                    handleTimeout,
                    firstTimer.startTime - currentTime
                  ), hasMoreWork = !1;
                }
              }
              break a;
            } finally {
              currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = !1;
            }
            hasMoreWork = void 0;
          }
        } finally {
          hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = !1;
        }
      }
    }
    var schedulePerformWorkUntilDeadline;
    typeof localSetImmediate == "function" ? schedulePerformWorkUntilDeadline = function() {
      localSetImmediate(performWorkUntilDeadline);
    } : typeof MessageChannel < "u" ? (channel = new MessageChannel(), port = channel.port2, channel.port1.onmessage = performWorkUntilDeadline, schedulePerformWorkUntilDeadline = function() {
      port.postMessage(null);
    }) : schedulePerformWorkUntilDeadline = function() {
      localSetTimeout(performWorkUntilDeadline, 0);
    };
    var channel, port;
    function requestHostTimeout(callback, ms) {
      taskTimeoutID = localSetTimeout(function() {
        callback(exports.unstable_now());
      }, ms);
    }
    exports.unstable_IdlePriority = 5;
    exports.unstable_ImmediatePriority = 1;
    exports.unstable_LowPriority = 4;
    exports.unstable_NormalPriority = 3;
    exports.unstable_Profiling = null;
    exports.unstable_UserBlockingPriority = 2;
    exports.unstable_cancelCallback = function(task) {
      task.callback = null;
    };
    exports.unstable_forceFrameRate = function(fps) {
      0 > fps || 125 < fps ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
    };
    exports.unstable_getCurrentPriorityLevel = function() {
      return currentPriorityLevel;
    };
    exports.unstable_next = function(eventHandler) {
      switch (currentPriorityLevel) {
        case 1:
        case 2:
        case 3:
          var priorityLevel = 3;
          break;
        default:
          priorityLevel = currentPriorityLevel;
      }
      var previousPriorityLevel = currentPriorityLevel;
      currentPriorityLevel = priorityLevel;
      try {
        return eventHandler();
      } finally {
        currentPriorityLevel = previousPriorityLevel;
      }
    };
    exports.unstable_requestPaint = function() {
      needsPaint = !0;
    };
    exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
      switch (priorityLevel) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          priorityLevel = 3;
      }
      var previousPriorityLevel = currentPriorityLevel;
      currentPriorityLevel = priorityLevel;
      try {
        return eventHandler();
      } finally {
        currentPriorityLevel = previousPriorityLevel;
      }
    };
    exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
      var currentTime = exports.unstable_now();
      switch (typeof options == "object" && options !== null ? (options = options.delay, options = typeof options == "number" && 0 < options ? currentTime + options : currentTime) : options = currentTime, priorityLevel) {
        case 1:
          var timeout = -1;
          break;
        case 2:
          timeout = 250;
          break;
        case 5:
          timeout = 1073741823;
          break;
        case 4:
          timeout = 1e4;
          break;
        default:
          timeout = 5e3;
      }
      return timeout = options + timeout, priorityLevel = {
        id: taskIdCounter++,
        callback,
        priorityLevel,
        startTime: options,
        expirationTime: timeout,
        sortIndex: -1
      }, options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), peek(taskQueue) === null && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = !0, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline()))), priorityLevel;
    };
    exports.unstable_shouldYield = shouldYieldToHost;
    exports.unstable_wrapCallback = function(callback) {
      var parentPriorityLevel = currentPriorityLevel;
      return function() {
        var previousPriorityLevel = currentPriorityLevel;
        currentPriorityLevel = parentPriorityLevel;
        try {
          return callback.apply(this, arguments);
        } finally {
          currentPriorityLevel = previousPriorityLevel;
        }
      };
    };
  }
});

// ../../../../../opt/npm-tools/node_modules/scheduler/index.js
var require_scheduler = __commonJS({
  "../../../../../opt/npm-tools/node_modules/scheduler/index.js"(exports, module) {
    "use strict";
    module.exports = require_scheduler_production();
  }
});

// ../../../../../opt/npm-tools/node_modules/react/cjs/react.production.js
var require_react_production = __commonJS({
  "../../../../../opt/npm-tools/node_modules/react/cjs/react.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense"), REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo"), REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      return maybeIterable === null || typeof maybeIterable != "object" ? null : (maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"], typeof maybeIterable == "function" ? maybeIterable : null);
    }
    var ReactNoopUpdateQueue = {
      isMounted: function() {
        return !1;
      },
      enqueueForceUpdate: function() {
      },
      enqueueReplaceState: function() {
      },
      enqueueSetState: function() {
      }
    }, assign = Object.assign, emptyObject = {};
    function Component(props, context, updater) {
      this.props = props, this.context = context, this.refs = emptyObject, this.updater = updater || ReactNoopUpdateQueue;
    }
    Component.prototype.isReactComponent = {};
    Component.prototype.setState = function(partialState, callback) {
      if (typeof partialState != "object" && typeof partialState != "function" && partialState != null)
        throw Error(
          "takes an object of state variables to update or a function which returns an object of state variables."
        );
      this.updater.enqueueSetState(this, partialState, callback, "setState");
    };
    Component.prototype.forceUpdate = function(callback) {
      this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
    };
    function ComponentDummy() {
    }
    ComponentDummy.prototype = Component.prototype;
    function PureComponent(props, context, updater) {
      this.props = props, this.context = context, this.refs = emptyObject, this.updater = updater || ReactNoopUpdateQueue;
    }
    var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
    pureComponentPrototype.constructor = PureComponent;
    assign(pureComponentPrototype, Component.prototype);
    pureComponentPrototype.isPureReactComponent = !0;
    var isArrayImpl = Array.isArray;
    function noop() {
    }
    var ReactSharedInternals = { H: null, A: null, T: null, S: null }, hasOwnProperty = Object.prototype.hasOwnProperty;
    function ReactElement(type, key, props) {
      var refProp = props.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: refProp !== void 0 ? refProp : null,
        props
      };
    }
    function cloneAndReplaceKey(oldElement, newKey) {
      return ReactElement(oldElement.type, newKey, oldElement.props);
    }
    function isValidElement(object) {
      return typeof object == "object" && object !== null && object.$$typeof === REACT_ELEMENT_TYPE;
    }
    function escape(key) {
      var escaperLookup = { "=": "=0", ":": "=2" };
      return "$" + key.replace(/[=:]/g, function(match) {
        return escaperLookup[match];
      });
    }
    var userProvidedKeyEscapeRegex = /\/+/g;
    function getElementKey(element, index) {
      return typeof element == "object" && element !== null && element.key != null ? escape("" + element.key) : index.toString(36);
    }
    function resolveThenable(thenable) {
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenable.reason;
        default:
          switch (typeof thenable.status == "string" ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
            function(fulfilledValue) {
              thenable.status === "pending" && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
            },
            function(error) {
              thenable.status === "pending" && (thenable.status = "rejected", thenable.reason = error);
            }
          )), thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenable.reason;
          }
      }
      throw thenable;
    }
    function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
      var type = typeof children;
      (type === "undefined" || type === "boolean") && (children = null);
      var invokeCallback = !1;
      if (children === null) invokeCallback = !0;
      else
        switch (type) {
          case "bigint":
          case "string":
          case "number":
            invokeCallback = !0;
            break;
          case "object":
            switch (children.$$typeof) {
              case REACT_ELEMENT_TYPE:
              case REACT_PORTAL_TYPE:
                invokeCallback = !0;
                break;
              case REACT_LAZY_TYPE:
                return invokeCallback = children._init, mapIntoArray(
                  invokeCallback(children._payload),
                  array,
                  escapedPrefix,
                  nameSoFar,
                  callback
                );
            }
        }
      if (invokeCallback)
        return callback = callback(children), invokeCallback = nameSoFar === "" ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", invokeCallback != null && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
          return c;
        })) : callback != null && (isValidElement(callback) && (callback = cloneAndReplaceKey(
          callback,
          escapedPrefix + (callback.key == null || children && children.key === callback.key ? "" : ("" + callback.key).replace(
            userProvidedKeyEscapeRegex,
            "$&/"
          ) + "/") + invokeCallback
        )), array.push(callback)), 1;
      invokeCallback = 0;
      var nextNamePrefix = nameSoFar === "" ? "." : nameSoFar + ":";
      if (isArrayImpl(children))
        for (var i = 0; i < children.length; i++)
          nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if (i = getIteratorFn(children), typeof i == "function")
        for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
          nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if (type === "object") {
        if (typeof children.then == "function")
          return mapIntoArray(
            resolveThenable(children),
            array,
            escapedPrefix,
            nameSoFar,
            callback
          );
        throw array = String(children), Error(
          "Objects are not valid as a React child (found: " + (array === "[object Object]" ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
        );
      }
      return invokeCallback;
    }
    function mapChildren(children, func, context) {
      if (children == null) return children;
      var result = [], count = 0;
      return mapIntoArray(children, result, "", "", function(child) {
        return func.call(context, child, count++);
      }), result;
    }
    function lazyInitializer(payload) {
      if (payload._status === -1) {
        var ctor = payload._result;
        ctor = ctor(), ctor.then(
          function(moduleObject) {
            (payload._status === 0 || payload._status === -1) && (payload._status = 1, payload._result = moduleObject);
          },
          function(error) {
            (payload._status === 0 || payload._status === -1) && (payload._status = 2, payload._result = error);
          }
        ), payload._status === -1 && (payload._status = 0, payload._result = ctor);
      }
      if (payload._status === 1) return payload._result.default;
      throw payload._result;
    }
    var reportGlobalError = typeof reportError == "function" ? reportError : function(error) {
      if (typeof window == "object" && typeof window.ErrorEvent == "function") {
        var event = new window.ErrorEvent("error", {
          bubbles: !0,
          cancelable: !0,
          message: typeof error == "object" && error !== null && typeof error.message == "string" ? String(error.message) : String(error),
          error
        });
        if (!window.dispatchEvent(event)) return;
      } else if (typeof process == "object" && typeof process.emit == "function") {
        process.emit("uncaughtException", error);
        return;
      }
      console.error(error);
    }, Children = {
      map: mapChildren,
      forEach: function(children, forEachFunc, forEachContext) {
        mapChildren(
          children,
          function() {
            forEachFunc.apply(this, arguments);
          },
          forEachContext
        );
      },
      count: function(children) {
        var n = 0;
        return mapChildren(children, function() {
          n++;
        }), n;
      },
      toArray: function(children) {
        return mapChildren(children, function(child) {
          return child;
        }) || [];
      },
      only: function(children) {
        if (!isValidElement(children))
          throw Error(
            "React.Children.only expected to receive a single React element child."
          );
        return children;
      }
    };
    exports.Activity = REACT_ACTIVITY_TYPE;
    exports.Children = Children;
    exports.Component = Component;
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.Profiler = REACT_PROFILER_TYPE;
    exports.PureComponent = PureComponent;
    exports.StrictMode = REACT_STRICT_MODE_TYPE;
    exports.Suspense = REACT_SUSPENSE_TYPE;
    exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
    exports.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function(size) {
        return ReactSharedInternals.H.useMemoCache(size);
      }
    };
    exports.cache = function(fn) {
      return function() {
        return fn.apply(null, arguments);
      };
    };
    exports.cacheSignal = function() {
      return null;
    };
    exports.cloneElement = function(element, config, children) {
      if (element == null)
        throw Error(
          "The argument must be a React element, but you passed " + element + "."
        );
      var props = assign({}, element.props), key = element.key;
      if (config != null)
        for (propName in config.key !== void 0 && (key = "" + config.key), config)
          !hasOwnProperty.call(config, propName) || propName === "key" || propName === "__self" || propName === "__source" || propName === "ref" && config.ref === void 0 || (props[propName] = config[propName]);
      var propName = arguments.length - 2;
      if (propName === 1) props.children = children;
      else if (1 < propName) {
        for (var childArray = Array(propName), i = 0; i < propName; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      return ReactElement(element.type, key, props);
    };
    exports.createContext = function(defaultValue) {
      return defaultValue = {
        $$typeof: REACT_CONTEXT_TYPE,
        _currentValue: defaultValue,
        _currentValue2: defaultValue,
        _threadCount: 0,
        Provider: null,
        Consumer: null
      }, defaultValue.Provider = defaultValue, defaultValue.Consumer = {
        $$typeof: REACT_CONSUMER_TYPE,
        _context: defaultValue
      }, defaultValue;
    };
    exports.createElement = function(type, config, children) {
      var propName, props = {}, key = null;
      if (config != null)
        for (propName in config.key !== void 0 && (key = "" + config.key), config)
          hasOwnProperty.call(config, propName) && propName !== "key" && propName !== "__self" && propName !== "__source" && (props[propName] = config[propName]);
      var childrenLength = arguments.length - 2;
      if (childrenLength === 1) props.children = children;
      else if (1 < childrenLength) {
        for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      if (type && type.defaultProps)
        for (propName in childrenLength = type.defaultProps, childrenLength)
          props[propName] === void 0 && (props[propName] = childrenLength[propName]);
      return ReactElement(type, key, props);
    };
    exports.createRef = function() {
      return { current: null };
    };
    exports.forwardRef = function(render) {
      return { $$typeof: REACT_FORWARD_REF_TYPE, render };
    };
    exports.isValidElement = isValidElement;
    exports.lazy = function(ctor) {
      return {
        $$typeof: REACT_LAZY_TYPE,
        _payload: { _status: -1, _result: ctor },
        _init: lazyInitializer
      };
    };
    exports.memo = function(type, compare) {
      return {
        $$typeof: REACT_MEMO_TYPE,
        type,
        compare: compare === void 0 ? null : compare
      };
    };
    exports.startTransition = function(scope) {
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      ReactSharedInternals.T = currentTransition;
      try {
        var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
        onStartTransitionFinish !== null && onStartTransitionFinish(currentTransition, returnValue), typeof returnValue == "object" && returnValue !== null && typeof returnValue.then == "function" && returnValue.then(noop, reportGlobalError);
      } catch (error) {
        reportGlobalError(error);
      } finally {
        prevTransition !== null && currentTransition.types !== null && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
      }
    };
    exports.unstable_useCacheRefresh = function() {
      return ReactSharedInternals.H.useCacheRefresh();
    };
    exports.use = function(usable) {
      return ReactSharedInternals.H.use(usable);
    };
    exports.useActionState = function(action, initialState, permalink) {
      return ReactSharedInternals.H.useActionState(action, initialState, permalink);
    };
    exports.useCallback = function(callback, deps) {
      return ReactSharedInternals.H.useCallback(callback, deps);
    };
    exports.useContext = function(Context) {
      return ReactSharedInternals.H.useContext(Context);
    };
    exports.useDebugValue = function() {
    };
    exports.useDeferredValue = function(value, initialValue) {
      return ReactSharedInternals.H.useDeferredValue(value, initialValue);
    };
    exports.useEffect = function(create, deps) {
      return ReactSharedInternals.H.useEffect(create, deps);
    };
    exports.useEffectEvent = function(callback) {
      return ReactSharedInternals.H.useEffectEvent(callback);
    };
    exports.useId = function() {
      return ReactSharedInternals.H.useId();
    };
    exports.useImperativeHandle = function(ref, create, deps) {
      return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
    };
    exports.useInsertionEffect = function(create, deps) {
      return ReactSharedInternals.H.useInsertionEffect(create, deps);
    };
    exports.useLayoutEffect = function(create, deps) {
      return ReactSharedInternals.H.useLayoutEffect(create, deps);
    };
    exports.useMemo = function(create, deps) {
      return ReactSharedInternals.H.useMemo(create, deps);
    };
    exports.useOptimistic = function(passthrough, reducer) {
      return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
    };
    exports.useReducer = function(reducer, initialArg, init) {
      return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
    };
    exports.useRef = function(initialValue) {
      return ReactSharedInternals.H.useRef(initialValue);
    };
    exports.useState = function(initialState) {
      return ReactSharedInternals.H.useState(initialState);
    };
    exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
      return ReactSharedInternals.H.useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
      );
    };
    exports.useTransition = function() {
      return ReactSharedInternals.H.useTransition();
    };
    exports.version = "19.2.8";
  }
});

// ../../../../../opt/npm-tools/node_modules/react/index.js
var require_react = __commonJS({
  "../../../../../opt/npm-tools/node_modules/react/index.js"(exports, module) {
    "use strict";
    module.exports = require_react_production();
  }
});

// ../../../../../opt/npm-tools/node_modules/react-dom/cjs/react-dom.production.js
var require_react_dom_production = __commonJS({
  "../../../../../opt/npm-tools/node_modules/react-dom/cjs/react-dom.production.js"(exports) {
    "use strict";
    var React = require_react();
    function formatProdErrorMessage(code) {
      var url = "https://react.dev/errors/" + code;
      if (1 < arguments.length) {
        url += "?args[]=" + encodeURIComponent(arguments[1]);
        for (var i = 2; i < arguments.length; i++)
          url += "&args[]=" + encodeURIComponent(arguments[i]);
      }
      return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    function noop() {
    }
    var Internals = {
      d: {
        f: noop,
        r: function() {
          throw Error(formatProdErrorMessage(522));
        },
        D: noop,
        C: noop,
        L: noop,
        m: noop,
        X: noop,
        S: noop,
        M: noop
      },
      p: 0,
      findDOMNode: null
    }, REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal");
    function createPortal$1(children, containerInfo, implementation) {
      var key = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
      return {
        $$typeof: REACT_PORTAL_TYPE,
        key: key == null ? null : "" + key,
        children,
        containerInfo,
        implementation
      };
    }
    var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    function getCrossOriginStringAs(as, input) {
      if (as === "font") return "";
      if (typeof input == "string")
        return input === "use-credentials" ? input : "";
    }
    exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
    exports.createPortal = function(children, container) {
      var key = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!container || container.nodeType !== 1 && container.nodeType !== 9 && container.nodeType !== 11)
        throw Error(formatProdErrorMessage(299));
      return createPortal$1(children, container, null, key);
    };
    exports.flushSync = function(fn) {
      var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
      try {
        if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
      } finally {
        ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
      }
    };
    exports.preconnect = function(href, options) {
      typeof href == "string" && (options ? (options = options.crossOrigin, options = typeof options == "string" ? options === "use-credentials" ? options : "" : void 0) : options = null, Internals.d.C(href, options));
    };
    exports.prefetchDNS = function(href) {
      typeof href == "string" && Internals.d.D(href);
    };
    exports.preinit = function(href, options) {
      if (typeof href == "string" && options && typeof options.as == "string") {
        var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = typeof options.integrity == "string" ? options.integrity : void 0, fetchPriority = typeof options.fetchPriority == "string" ? options.fetchPriority : void 0;
        as === "style" ? Internals.d.S(
          href,
          typeof options.precedence == "string" ? options.precedence : void 0,
          {
            crossOrigin,
            integrity,
            fetchPriority
          }
        ) : as === "script" && Internals.d.X(href, {
          crossOrigin,
          integrity,
          fetchPriority,
          nonce: typeof options.nonce == "string" ? options.nonce : void 0
        });
      }
    };
    exports.preinitModule = function(href, options) {
      if (typeof href == "string")
        if (typeof options == "object" && options !== null) {
          if (options.as == null || options.as === "script") {
            var crossOrigin = getCrossOriginStringAs(
              options.as,
              options.crossOrigin
            );
            Internals.d.M(href, {
              crossOrigin,
              integrity: typeof options.integrity == "string" ? options.integrity : void 0,
              nonce: typeof options.nonce == "string" ? options.nonce : void 0
            });
          }
        } else options == null && Internals.d.M(href);
    };
    exports.preload = function(href, options) {
      if (typeof href == "string" && typeof options == "object" && options !== null && typeof options.as == "string") {
        var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
        Internals.d.L(href, as, {
          crossOrigin,
          integrity: typeof options.integrity == "string" ? options.integrity : void 0,
          nonce: typeof options.nonce == "string" ? options.nonce : void 0,
          type: typeof options.type == "string" ? options.type : void 0,
          fetchPriority: typeof options.fetchPriority == "string" ? options.fetchPriority : void 0,
          referrerPolicy: typeof options.referrerPolicy == "string" ? options.referrerPolicy : void 0,
          imageSrcSet: typeof options.imageSrcSet == "string" ? options.imageSrcSet : void 0,
          imageSizes: typeof options.imageSizes == "string" ? options.imageSizes : void 0,
          media: typeof options.media == "string" ? options.media : void 0
        });
      }
    };
    exports.preloadModule = function(href, options) {
      if (typeof href == "string")
        if (options) {
          var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
          Internals.d.m(href, {
            as: typeof options.as == "string" && options.as !== "script" ? options.as : void 0,
            crossOrigin,
            integrity: typeof options.integrity == "string" ? options.integrity : void 0
          });
        } else Internals.d.m(href);
    };
    exports.requestFormReset = function(form) {
      Internals.d.r(form);
    };
    exports.unstable_batchedUpdates = function(fn, a) {
      return fn(a);
    };
    exports.useFormState = function(action, initialState, permalink) {
      return ReactSharedInternals.H.useFormState(action, initialState, permalink);
    };
    exports.useFormStatus = function() {
      return ReactSharedInternals.H.useHostTransitionStatus();
    };
    exports.version = "19.2.8";
  }
});

// ../../../../../opt/npm-tools/node_modules/react-dom/index.js
var require_react_dom = __commonJS({
  "../../../../../opt/npm-tools/node_modules/react-dom/index.js"(exports, module) {
    "use strict";
    function checkDCE() {
      if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
        } catch (err) {
          console.error(err);
        }
    }
    checkDCE(), module.exports = require_react_dom_production();
  }
});

// ../../../../../opt/npm-tools/node_modules/react-dom/cjs/react-dom-client.production.js
var require_react_dom_client_production = __commonJS({
  "../../../../../opt/npm-tools/node_modules/react-dom/cjs/react-dom-client.production.js"(exports) {
    "use strict";
    var Scheduler = require_scheduler(), React = require_react(), ReactDOM = require_react_dom();
    function formatProdErrorMessage(code) {
      var url = "https://react.dev/errors/" + code;
      if (1 < arguments.length) {
        url += "?args[]=" + encodeURIComponent(arguments[1]);
        for (var i = 2; i < arguments.length; i++)
          url += "&args[]=" + encodeURIComponent(arguments[i]);
      }
      return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    function isValidContainer(node) {
      return !(!node || node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11);
    }
    function getNearestMountedFiber(fiber) {
      var node = fiber, nearestMounted = fiber;
      if (fiber.alternate) for (; node.return; ) node = node.return;
      else {
        fiber = node;
        do
          node = fiber, (node.flags & 4098) !== 0 && (nearestMounted = node.return), fiber = node.return;
        while (fiber);
      }
      return node.tag === 3 ? nearestMounted : null;
    }
    function getSuspenseInstanceFromFiber(fiber) {
      if (fiber.tag === 13) {
        var suspenseState = fiber.memoizedState;
        if (suspenseState === null && (fiber = fiber.alternate, fiber !== null && (suspenseState = fiber.memoizedState)), suspenseState !== null) return suspenseState.dehydrated;
      }
      return null;
    }
    function getActivityInstanceFromFiber(fiber) {
      if (fiber.tag === 31) {
        var activityState = fiber.memoizedState;
        if (activityState === null && (fiber = fiber.alternate, fiber !== null && (activityState = fiber.memoizedState)), activityState !== null) return activityState.dehydrated;
      }
      return null;
    }
    function assertIsMounted(fiber) {
      if (getNearestMountedFiber(fiber) !== fiber)
        throw Error(formatProdErrorMessage(188));
    }
    function findCurrentFiberUsingSlowPath(fiber) {
      var alternate = fiber.alternate;
      if (!alternate) {
        if (alternate = getNearestMountedFiber(fiber), alternate === null) throw Error(formatProdErrorMessage(188));
        return alternate !== fiber ? null : fiber;
      }
      for (var a = fiber, b = alternate; ; ) {
        var parentA = a.return;
        if (parentA === null) break;
        var parentB = parentA.alternate;
        if (parentB === null) {
          if (b = parentA.return, b !== null) {
            a = b;
            continue;
          }
          break;
        }
        if (parentA.child === parentB.child) {
          for (parentB = parentA.child; parentB; ) {
            if (parentB === a) return assertIsMounted(parentA), fiber;
            if (parentB === b) return assertIsMounted(parentA), alternate;
            parentB = parentB.sibling;
          }
          throw Error(formatProdErrorMessage(188));
        }
        if (a.return !== b.return) a = parentA, b = parentB;
        else {
          for (var didFindChild = !1, child$0 = parentA.child; child$0; ) {
            if (child$0 === a) {
              didFindChild = !0, a = parentA, b = parentB;
              break;
            }
            if (child$0 === b) {
              didFindChild = !0, b = parentA, a = parentB;
              break;
            }
            child$0 = child$0.sibling;
          }
          if (!didFindChild) {
            for (child$0 = parentB.child; child$0; ) {
              if (child$0 === a) {
                didFindChild = !0, a = parentB, b = parentA;
                break;
              }
              if (child$0 === b) {
                didFindChild = !0, b = parentB, a = parentA;
                break;
              }
              child$0 = child$0.sibling;
            }
            if (!didFindChild) throw Error(formatProdErrorMessage(189));
          }
        }
        if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
      }
      if (a.tag !== 3) throw Error(formatProdErrorMessage(188));
      return a.stateNode.current === a ? fiber : alternate;
    }
    function findCurrentHostFiberImpl(node) {
      var tag = node.tag;
      if (tag === 5 || tag === 26 || tag === 27 || tag === 6) return node;
      for (node = node.child; node !== null; ) {
        if (tag = findCurrentHostFiberImpl(node), tag !== null) return tag;
        node = node.sibling;
      }
      return null;
    }
    var assign = Object.assign, REACT_LEGACY_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.element"), REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = /* @__PURE__ */ Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo"), REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity"), REACT_MEMO_CACHE_SENTINEL = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      return maybeIterable === null || typeof maybeIterable != "object" ? null : (maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"], typeof maybeIterable == "function" ? maybeIterable : null);
    }
    var REACT_CLIENT_REFERENCE = /* @__PURE__ */ Symbol.for("react.client.reference");
    function getComponentNameFromType(type) {
      if (type == null) return null;
      if (typeof type == "function")
        return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
      if (typeof type == "string") return type;
      switch (type) {
        case REACT_FRAGMENT_TYPE:
          return "Fragment";
        case REACT_PROFILER_TYPE:
          return "Profiler";
        case REACT_STRICT_MODE_TYPE:
          return "StrictMode";
        case REACT_SUSPENSE_TYPE:
          return "Suspense";
        case REACT_SUSPENSE_LIST_TYPE:
          return "SuspenseList";
        case REACT_ACTIVITY_TYPE:
          return "Activity";
      }
      if (typeof type == "object")
        switch (type.$$typeof) {
          case REACT_PORTAL_TYPE:
            return "Portal";
          case REACT_CONTEXT_TYPE:
            return type.displayName || "Context";
          case REACT_CONSUMER_TYPE:
            return (type._context.displayName || "Context") + ".Consumer";
          case REACT_FORWARD_REF_TYPE:
            var innerType = type.render;
            return type = type.displayName, type || (type = innerType.displayName || innerType.name || "", type = type !== "" ? "ForwardRef(" + type + ")" : "ForwardRef"), type;
          case REACT_MEMO_TYPE:
            return innerType = type.displayName || null, innerType !== null ? innerType : getComponentNameFromType(type.type) || "Memo";
          case REACT_LAZY_TYPE:
            innerType = type._payload, type = type._init;
            try {
              return getComponentNameFromType(type(innerType));
            } catch {
            }
        }
      return null;
    }
    var isArrayImpl = Array.isArray, ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, sharedNotPendingObject = {
      pending: !1,
      data: null,
      method: null,
      action: null
    }, valueStack = [], index = -1;
    function createCursor(defaultValue) {
      return { current: defaultValue };
    }
    function pop(cursor) {
      0 > index || (cursor.current = valueStack[index], valueStack[index] = null, index--);
    }
    function push(cursor, value) {
      index++, valueStack[index] = cursor.current, cursor.current = value;
    }
    var contextStackCursor = createCursor(null), contextFiberStackCursor = createCursor(null), rootInstanceStackCursor = createCursor(null), hostTransitionProviderCursor = createCursor(null);
    function pushHostContainer(fiber, nextRootInstance) {
      switch (push(rootInstanceStackCursor, nextRootInstance), push(contextFiberStackCursor, fiber), push(contextStackCursor, null), nextRootInstance.nodeType) {
        case 9:
        case 11:
          fiber = (fiber = nextRootInstance.documentElement) && (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0;
          break;
        default:
          if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI)
            nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
          else
            switch (fiber) {
              case "svg":
                fiber = 1;
                break;
              case "math":
                fiber = 2;
                break;
              default:
                fiber = 0;
            }
      }
      pop(contextStackCursor), push(contextStackCursor, fiber);
    }
    function popHostContainer() {
      pop(contextStackCursor), pop(contextFiberStackCursor), pop(rootInstanceStackCursor);
    }
    function pushHostContext(fiber) {
      fiber.memoizedState !== null && push(hostTransitionProviderCursor, fiber);
      var context = contextStackCursor.current, JSCompiler_inline_result = getChildHostContextProd(context, fiber.type);
      context !== JSCompiler_inline_result && (push(contextFiberStackCursor, fiber), push(contextStackCursor, JSCompiler_inline_result));
    }
    function popHostContext(fiber) {
      contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor)), hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
    }
    var prefix, suffix;
    function describeBuiltInComponentFrame(name) {
      if (prefix === void 0)
        try {
          throw Error();
        } catch (x) {
          var match = x.stack.trim().match(/\n( *(at )?)/);
          prefix = match && match[1] || "", suffix = -1 < x.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
        }
      return `
` + prefix + name + suffix;
    }
    var reentry = !1;
    function describeNativeComponentFrame(fn, construct) {
      if (!fn || reentry) return "";
      reentry = !0;
      var previousPrepareStackTrace = Error.prepareStackTrace;
      Error.prepareStackTrace = void 0;
      try {
        var RunInRootFrame = {
          DetermineComponentFrameRoot: function() {
            try {
              if (construct) {
                var Fake = function() {
                  throw Error();
                };
                if (Object.defineProperty(Fake.prototype, "props", {
                  set: function() {
                    throw Error();
                  }
                }), typeof Reflect == "object" && Reflect.construct) {
                  try {
                    Reflect.construct(Fake, []);
                  } catch (x) {
                    var control = x;
                  }
                  Reflect.construct(fn, [], Fake);
                } else {
                  try {
                    Fake.call();
                  } catch (x$1) {
                    control = x$1;
                  }
                  fn.call(Fake.prototype);
                }
              } else {
                try {
                  throw Error();
                } catch (x$2) {
                  control = x$2;
                }
                (Fake = fn()) && typeof Fake.catch == "function" && Fake.catch(function() {
                });
              }
            } catch (sample) {
              if (sample && control && typeof sample.stack == "string")
                return [sample.stack, control.stack];
            }
            return [null, null];
          }
        };
        RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
        var namePropDescriptor = Object.getOwnPropertyDescriptor(
          RunInRootFrame.DetermineComponentFrameRoot,
          "name"
        );
        namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(
          RunInRootFrame.DetermineComponentFrameRoot,
          "name",
          { value: "DetermineComponentFrameRoot" }
        );
        var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
        if (sampleStack && controlStack) {
          var sampleLines = sampleStack.split(`
`), controlLines = controlStack.split(`
`);
          for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot"); )
            RunInRootFrame++;
          for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes(
            "DetermineComponentFrameRoot"
          ); )
            namePropDescriptor++;
          if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length)
            for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]; )
              namePropDescriptor--;
          for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--)
            if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
              if (RunInRootFrame !== 1 || namePropDescriptor !== 1)
                do
                  if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
                    var frame = `
` + sampleLines[RunInRootFrame].replace(" at new ", " at ");
                    return fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName)), frame;
                  }
                while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
              break;
            }
        }
      } finally {
        reentry = !1, Error.prepareStackTrace = previousPrepareStackTrace;
      }
      return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
    }
    function describeFiber(fiber, childFiber) {
      switch (fiber.tag) {
        case 26:
        case 27:
        case 5:
          return describeBuiltInComponentFrame(fiber.type);
        case 16:
          return describeBuiltInComponentFrame("Lazy");
        case 13:
          return fiber.child !== childFiber && childFiber !== null ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
        case 19:
          return describeBuiltInComponentFrame("SuspenseList");
        case 0:
        case 15:
          return describeNativeComponentFrame(fiber.type, !1);
        case 11:
          return describeNativeComponentFrame(fiber.type.render, !1);
        case 1:
          return describeNativeComponentFrame(fiber.type, !0);
        case 31:
          return describeBuiltInComponentFrame("Activity");
        default:
          return "";
      }
    }
    function getStackByFiberInDevAndProd(workInProgress2) {
      try {
        var info = "", previous = null;
        do
          info += describeFiber(workInProgress2, previous), previous = workInProgress2, workInProgress2 = workInProgress2.return;
        while (workInProgress2);
        return info;
      } catch (x) {
        return `
Error generating stack: ` + x.message + `
` + x.stack;
      }
    }
    var hasOwnProperty = Object.prototype.hasOwnProperty, scheduleCallback$3 = Scheduler.unstable_scheduleCallback, cancelCallback$1 = Scheduler.unstable_cancelCallback, shouldYield = Scheduler.unstable_shouldYield, requestPaint = Scheduler.unstable_requestPaint, now = Scheduler.unstable_now, getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel, ImmediatePriority = Scheduler.unstable_ImmediatePriority, UserBlockingPriority = Scheduler.unstable_UserBlockingPriority, NormalPriority$1 = Scheduler.unstable_NormalPriority, LowPriority = Scheduler.unstable_LowPriority, IdlePriority = Scheduler.unstable_IdlePriority, log$1 = Scheduler.log, unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue, rendererID = null, injectedHook = null;
    function setIsStrictModeForDevtools(newIsStrictMode) {
      if (typeof log$1 == "function" && unstable_setDisableYieldValue(newIsStrictMode), injectedHook && typeof injectedHook.setStrictMode == "function")
        try {
          injectedHook.setStrictMode(rendererID, newIsStrictMode);
        } catch {
        }
    }
    var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback, log = Math.log, LN2 = Math.LN2;
    function clz32Fallback(x) {
      return x >>>= 0, x === 0 ? 32 : 31 - (log(x) / LN2 | 0) | 0;
    }
    var nextTransitionUpdateLane = 256, nextTransitionDeferredLane = 262144, nextRetryLane = 4194304;
    function getHighestPriorityLanes(lanes) {
      var pendingSyncLanes = lanes & 42;
      if (pendingSyncLanes !== 0) return pendingSyncLanes;
      switch (lanes & -lanes) {
        case 1:
          return 1;
        case 2:
          return 2;
        case 4:
          return 4;
        case 8:
          return 8;
        case 16:
          return 16;
        case 32:
          return 32;
        case 64:
          return 64;
        case 128:
          return 128;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
          return lanes & 261888;
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return lanes & 3932160;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return lanes & 62914560;
        case 67108864:
          return 67108864;
        case 134217728:
          return 134217728;
        case 268435456:
          return 268435456;
        case 536870912:
          return 536870912;
        case 1073741824:
          return 0;
        default:
          return lanes;
      }
    }
    function getNextLanes(root2, wipLanes, rootHasPendingCommit) {
      var pendingLanes = root2.pendingLanes;
      if (pendingLanes === 0) return 0;
      var nextLanes = 0, suspendedLanes = root2.suspendedLanes, pingedLanes = root2.pingedLanes;
      root2 = root2.warmLanes;
      var nonIdlePendingLanes = pendingLanes & 134217727;
      return nonIdlePendingLanes !== 0 ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, pendingLanes !== 0 ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, pingedLanes !== 0 ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root2, rootHasPendingCommit !== 0 && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, nonIdlePendingLanes !== 0 ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : pingedLanes !== 0 ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root2, rootHasPendingCommit !== 0 && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit)))), nextLanes === 0 ? 0 : wipLanes !== 0 && wipLanes !== nextLanes && (wipLanes & suspendedLanes) === 0 && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || suspendedLanes === 32 && (rootHasPendingCommit & 4194048) !== 0) ? wipLanes : nextLanes;
    }
    function checkIfRootIsPrerendering(root2, renderLanes2) {
      return (root2.pendingLanes & ~(root2.suspendedLanes & ~root2.pingedLanes) & renderLanes2) === 0;
    }
    function computeExpirationTime(lane, currentTime) {
      switch (lane) {
        case 1:
        case 2:
        case 4:
        case 8:
        case 64:
          return currentTime + 250;
        case 16:
        case 32:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return currentTime + 5e3;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return -1;
        case 67108864:
        case 134217728:
        case 268435456:
        case 536870912:
        case 1073741824:
          return -1;
        default:
          return -1;
      }
    }
    function claimNextRetryLane() {
      var lane = nextRetryLane;
      return nextRetryLane <<= 1, (nextRetryLane & 62914560) === 0 && (nextRetryLane = 4194304), lane;
    }
    function createLaneMap(initial) {
      for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
      return laneMap;
    }
    function markRootUpdated$1(root2, updateLane) {
      root2.pendingLanes |= updateLane, updateLane !== 268435456 && (root2.suspendedLanes = 0, root2.pingedLanes = 0, root2.warmLanes = 0);
    }
    function markRootFinished(root2, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
      var previouslyPendingLanes = root2.pendingLanes;
      root2.pendingLanes = remainingLanes, root2.suspendedLanes = 0, root2.pingedLanes = 0, root2.warmLanes = 0, root2.expiredLanes &= remainingLanes, root2.entangledLanes &= remainingLanes, root2.errorRecoveryDisabledLanes &= remainingLanes, root2.shellSuspendCounter = 0;
      var entanglements = root2.entanglements, expirationTimes = root2.expirationTimes, hiddenUpdates = root2.hiddenUpdates;
      for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes; ) {
        var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
        entanglements[index$7] = 0, expirationTimes[index$7] = -1;
        var hiddenUpdatesForLane = hiddenUpdates[index$7];
        if (hiddenUpdatesForLane !== null)
          for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
            var update = hiddenUpdatesForLane[index$7];
            update !== null && (update.lane &= -536870913);
          }
        remainingLanes &= ~lane;
      }
      spawnedLane !== 0 && markSpawnedDeferredLane(root2, spawnedLane, 0), suspendedRetryLanes !== 0 && updatedLanes === 0 && root2.tag !== 0 && (root2.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
    }
    function markSpawnedDeferredLane(root2, spawnedLane, entangledLanes) {
      root2.pendingLanes |= spawnedLane, root2.suspendedLanes &= ~spawnedLane;
      var spawnedLaneIndex = 31 - clz32(spawnedLane);
      root2.entangledLanes |= spawnedLane, root2.entanglements[spawnedLaneIndex] = root2.entanglements[spawnedLaneIndex] | 1073741824 | entangledLanes & 261930;
    }
    function markRootEntangled(root2, entangledLanes) {
      var rootEntangledLanes = root2.entangledLanes |= entangledLanes;
      for (root2 = root2.entanglements; rootEntangledLanes; ) {
        var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
        lane & entangledLanes | root2[index$8] & entangledLanes && (root2[index$8] |= entangledLanes), rootEntangledLanes &= ~lane;
      }
    }
    function getBumpedLaneForHydration(root2, renderLanes2) {
      var renderLane = renderLanes2 & -renderLanes2;
      return renderLane = (renderLane & 42) !== 0 ? 1 : getBumpedLaneForHydrationByLane(renderLane), (renderLane & (root2.suspendedLanes | renderLanes2)) !== 0 ? 0 : renderLane;
    }
    function getBumpedLaneForHydrationByLane(lane) {
      switch (lane) {
        case 2:
          lane = 1;
          break;
        case 8:
          lane = 4;
          break;
        case 32:
          lane = 16;
          break;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          lane = 128;
          break;
        case 268435456:
          lane = 134217728;
          break;
        default:
          lane = 0;
      }
      return lane;
    }
    function lanesToEventPriority(lanes) {
      return lanes &= -lanes, 2 < lanes ? 8 < lanes ? (lanes & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
    }
    function resolveUpdatePriority() {
      var updatePriority = ReactDOMSharedInternals.p;
      return updatePriority !== 0 ? updatePriority : (updatePriority = window.event, updatePriority === void 0 ? 32 : getEventPriority(updatePriority.type));
    }
    function runWithPriority(priority, fn) {
      var previousPriority = ReactDOMSharedInternals.p;
      try {
        return ReactDOMSharedInternals.p = priority, fn();
      } finally {
        ReactDOMSharedInternals.p = previousPriority;
      }
    }
    var randomKey = Math.random().toString(36).slice(2), internalInstanceKey = "__reactFiber$" + randomKey, internalPropsKey = "__reactProps$" + randomKey, internalContainerInstanceKey = "__reactContainer$" + randomKey, internalEventHandlersKey = "__reactEvents$" + randomKey, internalEventHandlerListenersKey = "__reactListeners$" + randomKey, internalEventHandlesSetKey = "__reactHandles$" + randomKey, internalRootNodeResourcesKey = "__reactResources$" + randomKey, internalHoistableMarker = "__reactMarker$" + randomKey;
    function detachDeletedInstance(node) {
      delete node[internalInstanceKey], delete node[internalPropsKey], delete node[internalEventHandlersKey], delete node[internalEventHandlerListenersKey], delete node[internalEventHandlesSetKey];
    }
    function getClosestInstanceFromNode(targetNode) {
      var targetInst = targetNode[internalInstanceKey];
      if (targetInst) return targetInst;
      for (var parentNode = targetNode.parentNode; parentNode; ) {
        if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
          if (parentNode = targetInst.alternate, targetInst.child !== null || parentNode !== null && parentNode.child !== null)
            for (targetNode = getParentHydrationBoundary(targetNode); targetNode !== null; ) {
              if (parentNode = targetNode[internalInstanceKey]) return parentNode;
              targetNode = getParentHydrationBoundary(targetNode);
            }
          return targetInst;
        }
        targetNode = parentNode, parentNode = targetNode.parentNode;
      }
      return null;
    }
    function getInstanceFromNode(node) {
      if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
        var tag = node.tag;
        if (tag === 5 || tag === 6 || tag === 13 || tag === 31 || tag === 26 || tag === 27 || tag === 3)
          return node;
      }
      return null;
    }
    function getNodeFromInstance(inst) {
      var tag = inst.tag;
      if (tag === 5 || tag === 26 || tag === 27 || tag === 6) return inst.stateNode;
      throw Error(formatProdErrorMessage(33));
    }
    function getResourcesFromRoot(root2) {
      var resources = root2[internalRootNodeResourcesKey];
      return resources || (resources = root2[internalRootNodeResourcesKey] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), resources;
    }
    function markNodeAsHoistable(node) {
      node[internalHoistableMarker] = !0;
    }
    var allNativeEvents = /* @__PURE__ */ new Set(), registrationNameDependencies = {};
    function registerTwoPhaseEvent(registrationName, dependencies) {
      registerDirectEvent(registrationName, dependencies), registerDirectEvent(registrationName + "Capture", dependencies);
    }
    function registerDirectEvent(registrationName, dependencies) {
      for (registrationNameDependencies[registrationName] = dependencies, registrationName = 0; registrationName < dependencies.length; registrationName++)
        allNativeEvents.add(dependencies[registrationName]);
    }
    var VALID_ATTRIBUTE_NAME_REGEX = RegExp(
      "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
    ), illegalAttributeNameCache = {}, validatedAttributeNameCache = {};
    function isAttributeNameSafe(attributeName) {
      return hasOwnProperty.call(validatedAttributeNameCache, attributeName) ? !0 : hasOwnProperty.call(illegalAttributeNameCache, attributeName) ? !1 : VALID_ATTRIBUTE_NAME_REGEX.test(attributeName) ? validatedAttributeNameCache[attributeName] = !0 : (illegalAttributeNameCache[attributeName] = !0, !1);
    }
    function setValueForAttribute(node, name, value) {
      if (isAttributeNameSafe(name))
        if (value === null) node.removeAttribute(name);
        else {
          switch (typeof value) {
            case "undefined":
            case "function":
            case "symbol":
              node.removeAttribute(name);
              return;
            case "boolean":
              var prefix$10 = name.toLowerCase().slice(0, 5);
              if (prefix$10 !== "data-" && prefix$10 !== "aria-") {
                node.removeAttribute(name);
                return;
              }
          }
          node.setAttribute(name, "" + value);
        }
    }
    function setValueForKnownAttribute(node, name, value) {
      if (value === null) node.removeAttribute(name);
      else {
        switch (typeof value) {
          case "undefined":
          case "function":
          case "symbol":
          case "boolean":
            node.removeAttribute(name);
            return;
        }
        node.setAttribute(name, "" + value);
      }
    }
    function setValueForNamespacedAttribute(node, namespace, name, value) {
      if (value === null) node.removeAttribute(name);
      else {
        switch (typeof value) {
          case "undefined":
          case "function":
          case "symbol":
          case "boolean":
            node.removeAttribute(name);
            return;
        }
        node.setAttributeNS(namespace, name, "" + value);
      }
    }
    function getToStringValue(value) {
      switch (typeof value) {
        case "bigint":
        case "boolean":
        case "number":
        case "string":
        case "undefined":
          return value;
        case "object":
          return value;
        default:
          return "";
      }
    }
    function isCheckable(elem) {
      var type = elem.type;
      return (elem = elem.nodeName) && elem.toLowerCase() === "input" && (type === "checkbox" || type === "radio");
    }
    function trackValueOnNode(node, valueField, currentValue) {
      var descriptor = Object.getOwnPropertyDescriptor(
        node.constructor.prototype,
        valueField
      );
      if (!node.hasOwnProperty(valueField) && typeof descriptor < "u" && typeof descriptor.get == "function" && typeof descriptor.set == "function") {
        var get = descriptor.get, set = descriptor.set;
        return Object.defineProperty(node, valueField, {
          configurable: !0,
          get: function() {
            return get.call(this);
          },
          set: function(value) {
            currentValue = "" + value, set.call(this, value);
          }
        }), Object.defineProperty(node, valueField, {
          enumerable: descriptor.enumerable
        }), {
          getValue: function() {
            return currentValue;
          },
          setValue: function(value) {
            currentValue = "" + value;
          },
          stopTracking: function() {
            node._valueTracker = null, delete node[valueField];
          }
        };
      }
    }
    function track(node) {
      if (!node._valueTracker) {
        var valueField = isCheckable(node) ? "checked" : "value";
        node._valueTracker = trackValueOnNode(
          node,
          valueField,
          "" + node[valueField]
        );
      }
    }
    function updateValueIfChanged(node) {
      if (!node) return !1;
      var tracker = node._valueTracker;
      if (!tracker) return !0;
      var lastValue = tracker.getValue(), value = "";
      return node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value), node = value, node !== lastValue ? (tracker.setValue(node), !0) : !1;
    }
    function getActiveElement(doc) {
      if (doc = doc || (typeof document < "u" ? document : void 0), typeof doc > "u") return null;
      try {
        return doc.activeElement || doc.body;
      } catch {
        return doc.body;
      }
    }
    var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
    function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
      return value.replace(
        escapeSelectorAttributeValueInsideDoubleQuotesRegex,
        function(ch) {
          return "\\" + ch.charCodeAt(0).toString(16) + " ";
        }
      );
    }
    function updateInput(element, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name) {
      element.name = "", type != null && typeof type != "function" && typeof type != "symbol" && typeof type != "boolean" ? element.type = type : element.removeAttribute("type"), value != null ? type === "number" ? (value === 0 && element.value === "" || element.value != value) && (element.value = "" + getToStringValue(value)) : element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value)) : type !== "submit" && type !== "reset" || element.removeAttribute("value"), value != null ? setDefaultValue(element, type, getToStringValue(value)) : defaultValue != null ? setDefaultValue(element, type, getToStringValue(defaultValue)) : lastDefaultValue != null && element.removeAttribute("value"), checked == null && defaultChecked != null && (element.defaultChecked = !!defaultChecked), checked != null && (element.checked = checked && typeof checked != "function" && typeof checked != "symbol"), name != null && typeof name != "function" && typeof name != "symbol" && typeof name != "boolean" ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
    }
    function initInput(element, value, defaultValue, checked, defaultChecked, type, name, isHydrating2) {
      if (type != null && typeof type != "function" && typeof type != "symbol" && typeof type != "boolean" && (element.type = type), value != null || defaultValue != null) {
        if (!(type !== "submit" && type !== "reset" || value != null)) {
          track(element);
          return;
        }
        defaultValue = defaultValue != null ? "" + getToStringValue(defaultValue) : "", value = value != null ? "" + getToStringValue(value) : defaultValue, isHydrating2 || value === element.value || (element.value = value), element.defaultValue = value;
      }
      checked = checked ?? defaultChecked, checked = typeof checked != "function" && typeof checked != "symbol" && !!checked, element.checked = isHydrating2 ? element.checked : !!checked, element.defaultChecked = !!checked, name != null && typeof name != "function" && typeof name != "symbol" && typeof name != "boolean" && (element.name = name), track(element);
    }
    function setDefaultValue(node, type, value) {
      type === "number" && getActiveElement(node.ownerDocument) === node || node.defaultValue === "" + value || (node.defaultValue = "" + value);
    }
    function updateOptions(node, multiple, propValue, setDefaultSelected) {
      if (node = node.options, multiple) {
        multiple = {};
        for (var i = 0; i < propValue.length; i++)
          multiple["$" + propValue[i]] = !0;
        for (propValue = 0; propValue < node.length; propValue++)
          i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = !0);
      } else {
        for (propValue = "" + getToStringValue(propValue), multiple = null, i = 0; i < node.length; i++) {
          if (node[i].value === propValue) {
            node[i].selected = !0, setDefaultSelected && (node[i].defaultSelected = !0);
            return;
          }
          multiple !== null || node[i].disabled || (multiple = node[i]);
        }
        multiple !== null && (multiple.selected = !0);
      }
    }
    function updateTextarea(element, value, defaultValue) {
      if (value != null && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), defaultValue == null)) {
        element.defaultValue !== value && (element.defaultValue = value);
        return;
      }
      element.defaultValue = defaultValue != null ? "" + getToStringValue(defaultValue) : "";
    }
    function initTextarea(element, value, defaultValue, children) {
      if (value == null) {
        if (children != null) {
          if (defaultValue != null) throw Error(formatProdErrorMessage(92));
          if (isArrayImpl(children)) {
            if (1 < children.length) throw Error(formatProdErrorMessage(93));
            children = children[0];
          }
          defaultValue = children;
        }
        defaultValue == null && (defaultValue = ""), value = defaultValue;
      }
      defaultValue = getToStringValue(value), element.defaultValue = defaultValue, children = element.textContent, children === defaultValue && children !== "" && children !== null && (element.value = children), track(element);
    }
    function setTextContent(node, text) {
      if (text) {
        var firstChild = node.firstChild;
        if (firstChild && firstChild === node.lastChild && firstChild.nodeType === 3) {
          firstChild.nodeValue = text;
          return;
        }
      }
      node.textContent = text;
    }
    var unitlessNumbers = new Set(
      "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
        " "
      )
    );
    function setValueForStyle(style2, styleName, value) {
      var isCustomProperty = styleName.indexOf("--") === 0;
      value == null || typeof value == "boolean" || value === "" ? isCustomProperty ? style2.setProperty(styleName, "") : styleName === "float" ? style2.cssFloat = "" : style2[styleName] = "" : isCustomProperty ? style2.setProperty(styleName, value) : typeof value != "number" || value === 0 || unitlessNumbers.has(styleName) ? styleName === "float" ? style2.cssFloat = value : style2[styleName] = ("" + value).trim() : style2[styleName] = value + "px";
    }
    function setValueForStyles(node, styles, prevStyles) {
      if (styles != null && typeof styles != "object")
        throw Error(formatProdErrorMessage(62));
      if (node = node.style, prevStyles != null) {
        for (var styleName in prevStyles)
          !prevStyles.hasOwnProperty(styleName) || styles != null && styles.hasOwnProperty(styleName) || (styleName.indexOf("--") === 0 ? node.setProperty(styleName, "") : styleName === "float" ? node.cssFloat = "" : node[styleName] = "");
        for (var styleName$16 in styles)
          styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && setValueForStyle(node, styleName$16, styleName);
      } else
        for (var styleName$17 in styles)
          styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
    }
    function isCustomElement(tagName) {
      if (tagName.indexOf("-") === -1) return !1;
      switch (tagName) {
        case "annotation-xml":
        case "color-profile":
        case "font-face":
        case "font-face-src":
        case "font-face-uri":
        case "font-face-format":
        case "font-face-name":
        case "missing-glyph":
          return !1;
        default:
          return !0;
      }
    }
    var aliases = /* @__PURE__ */ new Map([
      ["acceptCharset", "accept-charset"],
      ["htmlFor", "for"],
      ["httpEquiv", "http-equiv"],
      ["crossOrigin", "crossorigin"],
      ["accentHeight", "accent-height"],
      ["alignmentBaseline", "alignment-baseline"],
      ["arabicForm", "arabic-form"],
      ["baselineShift", "baseline-shift"],
      ["capHeight", "cap-height"],
      ["clipPath", "clip-path"],
      ["clipRule", "clip-rule"],
      ["colorInterpolation", "color-interpolation"],
      ["colorInterpolationFilters", "color-interpolation-filters"],
      ["colorProfile", "color-profile"],
      ["colorRendering", "color-rendering"],
      ["dominantBaseline", "dominant-baseline"],
      ["enableBackground", "enable-background"],
      ["fillOpacity", "fill-opacity"],
      ["fillRule", "fill-rule"],
      ["floodColor", "flood-color"],
      ["floodOpacity", "flood-opacity"],
      ["fontFamily", "font-family"],
      ["fontSize", "font-size"],
      ["fontSizeAdjust", "font-size-adjust"],
      ["fontStretch", "font-stretch"],
      ["fontStyle", "font-style"],
      ["fontVariant", "font-variant"],
      ["fontWeight", "font-weight"],
      ["glyphName", "glyph-name"],
      ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
      ["glyphOrientationVertical", "glyph-orientation-vertical"],
      ["horizAdvX", "horiz-adv-x"],
      ["horizOriginX", "horiz-origin-x"],
      ["imageRendering", "image-rendering"],
      ["letterSpacing", "letter-spacing"],
      ["lightingColor", "lighting-color"],
      ["markerEnd", "marker-end"],
      ["markerMid", "marker-mid"],
      ["markerStart", "marker-start"],
      ["overlinePosition", "overline-position"],
      ["overlineThickness", "overline-thickness"],
      ["paintOrder", "paint-order"],
      ["panose-1", "panose-1"],
      ["pointerEvents", "pointer-events"],
      ["renderingIntent", "rendering-intent"],
      ["shapeRendering", "shape-rendering"],
      ["stopColor", "stop-color"],
      ["stopOpacity", "stop-opacity"],
      ["strikethroughPosition", "strikethrough-position"],
      ["strikethroughThickness", "strikethrough-thickness"],
      ["strokeDasharray", "stroke-dasharray"],
      ["strokeDashoffset", "stroke-dashoffset"],
      ["strokeLinecap", "stroke-linecap"],
      ["strokeLinejoin", "stroke-linejoin"],
      ["strokeMiterlimit", "stroke-miterlimit"],
      ["strokeOpacity", "stroke-opacity"],
      ["strokeWidth", "stroke-width"],
      ["textAnchor", "text-anchor"],
      ["textDecoration", "text-decoration"],
      ["textRendering", "text-rendering"],
      ["transformOrigin", "transform-origin"],
      ["underlinePosition", "underline-position"],
      ["underlineThickness", "underline-thickness"],
      ["unicodeBidi", "unicode-bidi"],
      ["unicodeRange", "unicode-range"],
      ["unitsPerEm", "units-per-em"],
      ["vAlphabetic", "v-alphabetic"],
      ["vHanging", "v-hanging"],
      ["vIdeographic", "v-ideographic"],
      ["vMathematical", "v-mathematical"],
      ["vectorEffect", "vector-effect"],
      ["vertAdvY", "vert-adv-y"],
      ["vertOriginX", "vert-origin-x"],
      ["vertOriginY", "vert-origin-y"],
      ["wordSpacing", "word-spacing"],
      ["writingMode", "writing-mode"],
      ["xmlnsXlink", "xmlns:xlink"],
      ["xHeight", "x-height"]
    ]), isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
    function sanitizeURL(url) {
      return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
    }
    function noop$1() {
    }
    var currentReplayingEvent = null;
    function getEventTarget(nativeEvent) {
      return nativeEvent = nativeEvent.target || nativeEvent.srcElement || window, nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement), nativeEvent.nodeType === 3 ? nativeEvent.parentNode : nativeEvent;
    }
    var restoreTarget = null, restoreQueue = null;
    function restoreStateOfTarget(target) {
      var internalInstance = getInstanceFromNode(target);
      if (internalInstance && (target = internalInstance.stateNode)) {
        var props = target[internalPropsKey] || null;
        a: switch (target = internalInstance.stateNode, internalInstance.type) {
          case "input":
            if (updateInput(
              target,
              props.value,
              props.defaultValue,
              props.defaultValue,
              props.checked,
              props.defaultChecked,
              props.type,
              props.name
            ), internalInstance = props.name, props.type === "radio" && internalInstance != null) {
              for (props = target; props.parentNode; ) props = props.parentNode;
              for (props = props.querySelectorAll(
                'input[name="' + escapeSelectorAttributeValueInsideDoubleQuotes(
                  "" + internalInstance
                ) + '"][type="radio"]'
              ), internalInstance = 0; internalInstance < props.length; internalInstance++) {
                var otherNode = props[internalInstance];
                if (otherNode !== target && otherNode.form === target.form) {
                  var otherProps = otherNode[internalPropsKey] || null;
                  if (!otherProps) throw Error(formatProdErrorMessage(90));
                  updateInput(
                    otherNode,
                    otherProps.value,
                    otherProps.defaultValue,
                    otherProps.defaultValue,
                    otherProps.checked,
                    otherProps.defaultChecked,
                    otherProps.type,
                    otherProps.name
                  );
                }
              }
              for (internalInstance = 0; internalInstance < props.length; internalInstance++)
                otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
            }
            break a;
          case "textarea":
            updateTextarea(target, props.value, props.defaultValue);
            break a;
          case "select":
            internalInstance = props.value, internalInstance != null && updateOptions(target, !!props.multiple, internalInstance, !1);
        }
      }
    }
    var isInsideEventHandler = !1;
    function batchedUpdates$1(fn, a, b) {
      if (isInsideEventHandler) return fn(a, b);
      isInsideEventHandler = !0;
      try {
        var JSCompiler_inline_result = fn(a);
        return JSCompiler_inline_result;
      } finally {
        if (isInsideEventHandler = !1, (restoreTarget !== null || restoreQueue !== null) && (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn)))
          for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
      }
    }
    function getListener(inst, registrationName) {
      var stateNode = inst.stateNode;
      if (stateNode === null) return null;
      var props = stateNode[internalPropsKey] || null;
      if (props === null) return null;
      stateNode = props[registrationName];
      a: switch (registrationName) {
        case "onClick":
        case "onClickCapture":
        case "onDoubleClick":
        case "onDoubleClickCapture":
        case "onMouseDown":
        case "onMouseDownCapture":
        case "onMouseMove":
        case "onMouseMoveCapture":
        case "onMouseUp":
        case "onMouseUpCapture":
        case "onMouseEnter":
          (props = !props.disabled) || (inst = inst.type, props = !(inst === "button" || inst === "input" || inst === "select" || inst === "textarea")), inst = !props;
          break a;
        default:
          inst = !1;
      }
      if (inst) return null;
      if (stateNode && typeof stateNode != "function")
        throw Error(
          formatProdErrorMessage(231, registrationName, typeof stateNode)
        );
      return stateNode;
    }
    var canUseDOM = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), passiveBrowserEventsSupported = !1;
    if (canUseDOM)
      try {
        options = {}, Object.defineProperty(options, "passive", {
          get: function() {
            passiveBrowserEventsSupported = !0;
          }
        }), window.addEventListener("test", options, options), window.removeEventListener("test", options, options);
      } catch {
        passiveBrowserEventsSupported = !1;
      }
    var options, root = null, startText = null, fallbackText = null;
    function getData() {
      if (fallbackText) return fallbackText;
      var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
      for (start = 0; start < startLength && startValue[start] === endValue[start]; start++) ;
      var minEnd = startLength - start;
      for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++) ;
      return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
    }
    function getEventCharCode(nativeEvent) {
      var keyCode = nativeEvent.keyCode;
      return "charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, nativeEvent === 0 && keyCode === 13 && (nativeEvent = 13)) : nativeEvent = keyCode, nativeEvent === 10 && (nativeEvent = 13), 32 <= nativeEvent || nativeEvent === 13 ? nativeEvent : 0;
    }
    function functionThatReturnsTrue() {
      return !0;
    }
    function functionThatReturnsFalse() {
      return !1;
    }
    function createSyntheticEvent(Interface) {
      function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
        this._reactName = reactName, this._targetInst = targetInst, this.type = reactEventType, this.nativeEvent = nativeEvent, this.target = nativeEventTarget, this.currentTarget = null;
        for (var propName in Interface)
          Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
        return this.isDefaultPrevented = (nativeEvent.defaultPrevented != null ? nativeEvent.defaultPrevented : nativeEvent.returnValue === !1) ? functionThatReturnsTrue : functionThatReturnsFalse, this.isPropagationStopped = functionThatReturnsFalse, this;
      }
      return assign(SyntheticBaseEvent.prototype, {
        preventDefault: function() {
          this.defaultPrevented = !0;
          var event = this.nativeEvent;
          event && (event.preventDefault ? event.preventDefault() : typeof event.returnValue != "unknown" && (event.returnValue = !1), this.isDefaultPrevented = functionThatReturnsTrue);
        },
        stopPropagation: function() {
          var event = this.nativeEvent;
          event && (event.stopPropagation ? event.stopPropagation() : typeof event.cancelBubble != "unknown" && (event.cancelBubble = !0), this.isPropagationStopped = functionThatReturnsTrue);
        },
        persist: function() {
        },
        isPersistent: functionThatReturnsTrue
      }), SyntheticBaseEvent;
    }
    var EventInterface = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function(event) {
        return event.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0
    }, SyntheticEvent = createSyntheticEvent(EventInterface), UIEventInterface = assign({}, EventInterface, { view: 0, detail: 0 }), SyntheticUIEvent = createSyntheticEvent(UIEventInterface), lastMovementX, lastMovementY, lastMouseEvent, MouseEventInterface = assign({}, UIEventInterface, {
      screenX: 0,
      screenY: 0,
      clientX: 0,
      clientY: 0,
      pageX: 0,
      pageY: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      getModifierState: getEventModifierState,
      button: 0,
      buttons: 0,
      relatedTarget: function(event) {
        return event.relatedTarget === void 0 ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
      },
      movementX: function(event) {
        return "movementX" in event ? event.movementX : (event !== lastMouseEvent && (lastMouseEvent && event.type === "mousemove" ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event), lastMovementX);
      },
      movementY: function(event) {
        return "movementY" in event ? event.movementY : lastMovementY;
      }
    }), SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface), DragEventInterface = assign({}, MouseEventInterface, { dataTransfer: 0 }), SyntheticDragEvent = createSyntheticEvent(DragEventInterface), FocusEventInterface = assign({}, UIEventInterface, { relatedTarget: 0 }), SyntheticFocusEvent = createSyntheticEvent(FocusEventInterface), AnimationEventInterface = assign({}, EventInterface, {
      animationName: 0,
      elapsedTime: 0,
      pseudoElement: 0
    }), SyntheticAnimationEvent = createSyntheticEvent(AnimationEventInterface), ClipboardEventInterface = assign({}, EventInterface, {
      clipboardData: function(event) {
        return "clipboardData" in event ? event.clipboardData : window.clipboardData;
      }
    }), SyntheticClipboardEvent = createSyntheticEvent(ClipboardEventInterface), CompositionEventInterface = assign({}, EventInterface, { data: 0 }), SyntheticCompositionEvent = createSyntheticEvent(CompositionEventInterface), normalizeKey = {
      Esc: "Escape",
      Spacebar: " ",
      Left: "ArrowLeft",
      Up: "ArrowUp",
      Right: "ArrowRight",
      Down: "ArrowDown",
      Del: "Delete",
      Win: "OS",
      Menu: "ContextMenu",
      Apps: "ContextMenu",
      Scroll: "ScrollLock",
      MozPrintableKey: "Unidentified"
    }, translateToKey = {
      8: "Backspace",
      9: "Tab",
      12: "Clear",
      13: "Enter",
      16: "Shift",
      17: "Control",
      18: "Alt",
      19: "Pause",
      20: "CapsLock",
      27: "Escape",
      32: " ",
      33: "PageUp",
      34: "PageDown",
      35: "End",
      36: "Home",
      37: "ArrowLeft",
      38: "ArrowUp",
      39: "ArrowRight",
      40: "ArrowDown",
      45: "Insert",
      46: "Delete",
      112: "F1",
      113: "F2",
      114: "F3",
      115: "F4",
      116: "F5",
      117: "F6",
      118: "F7",
      119: "F8",
      120: "F9",
      121: "F10",
      122: "F11",
      123: "F12",
      144: "NumLock",
      145: "ScrollLock",
      224: "Meta"
    }, modifierKeyToProp = {
      Alt: "altKey",
      Control: "ctrlKey",
      Meta: "metaKey",
      Shift: "shiftKey"
    };
    function modifierStateGetter(keyArg) {
      var nativeEvent = this.nativeEvent;
      return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : !1;
    }
    function getEventModifierState() {
      return modifierStateGetter;
    }
    var KeyboardEventInterface = assign({}, UIEventInterface, {
      key: function(nativeEvent) {
        if (nativeEvent.key) {
          var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
          if (key !== "Unidentified") return key;
        }
        return nativeEvent.type === "keypress" ? (nativeEvent = getEventCharCode(nativeEvent), nativeEvent === 13 ? "Enter" : String.fromCharCode(nativeEvent)) : nativeEvent.type === "keydown" || nativeEvent.type === "keyup" ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
      },
      code: 0,
      location: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      repeat: 0,
      locale: 0,
      getModifierState: getEventModifierState,
      charCode: function(event) {
        return event.type === "keypress" ? getEventCharCode(event) : 0;
      },
      keyCode: function(event) {
        return event.type === "keydown" || event.type === "keyup" ? event.keyCode : 0;
      },
      which: function(event) {
        return event.type === "keypress" ? getEventCharCode(event) : event.type === "keydown" || event.type === "keyup" ? event.keyCode : 0;
      }
    }), SyntheticKeyboardEvent = createSyntheticEvent(KeyboardEventInterface), PointerEventInterface = assign({}, MouseEventInterface, {
      pointerId: 0,
      width: 0,
      height: 0,
      pressure: 0,
      tangentialPressure: 0,
      tiltX: 0,
      tiltY: 0,
      twist: 0,
      pointerType: 0,
      isPrimary: 0
    }), SyntheticPointerEvent = createSyntheticEvent(PointerEventInterface), TouchEventInterface = assign({}, UIEventInterface, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: getEventModifierState
    }), SyntheticTouchEvent = createSyntheticEvent(TouchEventInterface), TransitionEventInterface = assign({}, EventInterface, {
      propertyName: 0,
      elapsedTime: 0,
      pseudoElement: 0
    }), SyntheticTransitionEvent = createSyntheticEvent(TransitionEventInterface), WheelEventInterface = assign({}, MouseEventInterface, {
      deltaX: function(event) {
        return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
      },
      deltaY: function(event) {
        return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
      },
      deltaZ: 0,
      deltaMode: 0
    }), SyntheticWheelEvent = createSyntheticEvent(WheelEventInterface), ToggleEventInterface = assign({}, EventInterface, {
      newState: 0,
      oldState: 0
    }), SyntheticToggleEvent = createSyntheticEvent(ToggleEventInterface), END_KEYCODES = [9, 13, 27, 32], canUseCompositionEvent = canUseDOM && "CompositionEvent" in window, documentMode = null;
    canUseDOM && "documentMode" in document && (documentMode = document.documentMode);
    var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode, useFallbackCompositionData = canUseDOM && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode), SPACEBAR_CHAR = " ", hasSpaceKeypress = !1;
    function isFallbackCompositionEnd(domEventName, nativeEvent) {
      switch (domEventName) {
        case "keyup":
          return END_KEYCODES.indexOf(nativeEvent.keyCode) !== -1;
        case "keydown":
          return nativeEvent.keyCode !== 229;
        case "keypress":
        case "mousedown":
        case "focusout":
          return !0;
        default:
          return !1;
      }
    }
    function getDataFromCustomEvent(nativeEvent) {
      return nativeEvent = nativeEvent.detail, typeof nativeEvent == "object" && "data" in nativeEvent ? nativeEvent.data : null;
    }
    var isComposing = !1;
    function getNativeBeforeInputChars(domEventName, nativeEvent) {
      switch (domEventName) {
        case "compositionend":
          return getDataFromCustomEvent(nativeEvent);
        case "keypress":
          return nativeEvent.which !== 32 ? null : (hasSpaceKeypress = !0, SPACEBAR_CHAR);
        case "textInput":
          return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
        default:
          return null;
      }
    }
    function getFallbackBeforeInputChars(domEventName, nativeEvent) {
      if (isComposing)
        return domEventName === "compositionend" || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = !1, domEventName) : null;
      switch (domEventName) {
        case "paste":
          return null;
        case "keypress":
          if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
            if (nativeEvent.char && 1 < nativeEvent.char.length)
              return nativeEvent.char;
            if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
          }
          return null;
        case "compositionend":
          return useFallbackCompositionData && nativeEvent.locale !== "ko" ? null : nativeEvent.data;
        default:
          return null;
      }
    }
    var supportedInputTypes = {
      color: !0,
      date: !0,
      datetime: !0,
      "datetime-local": !0,
      email: !0,
      month: !0,
      number: !0,
      password: !0,
      range: !0,
      search: !0,
      tel: !0,
      text: !0,
      time: !0,
      url: !0,
      week: !0
    };
    function isTextInputElement(elem) {
      var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
      return nodeName === "input" ? !!supportedInputTypes[elem.type] : nodeName === "textarea";
    }
    function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
      restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target, inst = accumulateTwoPhaseListeners(inst, "onChange"), 0 < inst.length && (nativeEvent = new SyntheticEvent(
        "onChange",
        "change",
        null,
        nativeEvent,
        target
      ), dispatchQueue.push({ event: nativeEvent, listeners: inst }));
    }
    var activeElement$1 = null, activeElementInst$1 = null;
    function runEventInBatch(dispatchQueue) {
      processDispatchQueue(dispatchQueue, 0);
    }
    function getInstIfValueChanged(targetInst) {
      var targetNode = getNodeFromInstance(targetInst);
      if (updateValueIfChanged(targetNode)) return targetInst;
    }
    function getTargetInstForChangeEvent(domEventName, targetInst) {
      if (domEventName === "change") return targetInst;
    }
    var isInputEventSupported = !1;
    canUseDOM && (canUseDOM ? (isSupported$jscomp$inline_427 = "oninput" in document, isSupported$jscomp$inline_427 || (element$jscomp$inline_428 = document.createElement("div"), element$jscomp$inline_428.setAttribute("oninput", "return;"), isSupported$jscomp$inline_427 = typeof element$jscomp$inline_428.oninput == "function"), JSCompiler_inline_result$jscomp$286 = isSupported$jscomp$inline_427) : JSCompiler_inline_result$jscomp$286 = !1, isInputEventSupported = JSCompiler_inline_result$jscomp$286 && (!document.documentMode || 9 < document.documentMode));
    var JSCompiler_inline_result$jscomp$286, isSupported$jscomp$inline_427, element$jscomp$inline_428;
    function stopWatchingForValueChange() {
      activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
    }
    function handlePropertyChange(nativeEvent) {
      if (nativeEvent.propertyName === "value" && getInstIfValueChanged(activeElementInst$1)) {
        var dispatchQueue = [];
        createAndAccumulateChangeEvent(
          dispatchQueue,
          activeElementInst$1,
          nativeEvent,
          getEventTarget(nativeEvent)
        ), batchedUpdates$1(runEventInBatch, dispatchQueue);
      }
    }
    function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
      domEventName === "focusin" ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : domEventName === "focusout" && stopWatchingForValueChange();
    }
    function getTargetInstForInputEventPolyfill(domEventName) {
      if (domEventName === "selectionchange" || domEventName === "keyup" || domEventName === "keydown")
        return getInstIfValueChanged(activeElementInst$1);
    }
    function getTargetInstForClickEvent(domEventName, targetInst) {
      if (domEventName === "click") return getInstIfValueChanged(targetInst);
    }
    function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
      if (domEventName === "input" || domEventName === "change")
        return getInstIfValueChanged(targetInst);
    }
    function is(x, y) {
      return x === y && (x !== 0 || 1 / x === 1 / y) || x !== x && y !== y;
    }
    var objectIs = typeof Object.is == "function" ? Object.is : is;
    function shallowEqual(objA, objB) {
      if (objectIs(objA, objB)) return !0;
      if (typeof objA != "object" || objA === null || typeof objB != "object" || objB === null)
        return !1;
      var keysA = Object.keys(objA), keysB = Object.keys(objB);
      if (keysA.length !== keysB.length) return !1;
      for (keysB = 0; keysB < keysA.length; keysB++) {
        var currentKey = keysA[keysB];
        if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey]))
          return !1;
      }
      return !0;
    }
    function getLeafNode(node) {
      for (; node && node.firstChild; ) node = node.firstChild;
      return node;
    }
    function getNodeForCharacterOffset(root2, offset) {
      var node = getLeafNode(root2);
      root2 = 0;
      for (var nodeEnd; node; ) {
        if (node.nodeType === 3) {
          if (nodeEnd = root2 + node.textContent.length, root2 <= offset && nodeEnd >= offset)
            return { node, offset: offset - root2 };
          root2 = nodeEnd;
        }
        a: {
          for (; node; ) {
            if (node.nextSibling) {
              node = node.nextSibling;
              break a;
            }
            node = node.parentNode;
          }
          node = void 0;
        }
        node = getLeafNode(node);
      }
    }
    function containsNode(outerNode, innerNode) {
      return outerNode && innerNode ? outerNode === innerNode ? !0 : outerNode && outerNode.nodeType === 3 ? !1 : innerNode && innerNode.nodeType === 3 ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : !1 : !1;
    }
    function getActiveElementDeep(containerInfo) {
      containerInfo = containerInfo != null && containerInfo.ownerDocument != null && containerInfo.ownerDocument.defaultView != null ? containerInfo.ownerDocument.defaultView : window;
      for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement; ) {
        try {
          var JSCompiler_inline_result = typeof element.contentWindow.location.href == "string";
        } catch {
          JSCompiler_inline_result = !1;
        }
        if (JSCompiler_inline_result) containerInfo = element.contentWindow;
        else break;
        element = getActiveElement(containerInfo.document);
      }
      return element;
    }
    function hasSelectionCapabilities(elem) {
      var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
      return nodeName && (nodeName === "input" && (elem.type === "text" || elem.type === "search" || elem.type === "tel" || elem.type === "url" || elem.type === "password") || nodeName === "textarea" || elem.contentEditable === "true");
    }
    var skipSelectionChangeEvent = canUseDOM && "documentMode" in document && 11 >= document.documentMode, activeElement = null, activeElementInst = null, lastSelection = null, mouseDown = !1;
    function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
      var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : nativeEventTarget.nodeType === 9 ? nativeEventTarget : nativeEventTarget.ownerDocument;
      mouseDown || activeElement == null || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = { start: doc.selectionStart, end: doc.selectionEnd } : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
        anchorNode: doc.anchorNode,
        anchorOffset: doc.anchorOffset,
        focusNode: doc.focusNode,
        focusOffset: doc.focusOffset
      }), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent(
        "onSelect",
        "select",
        null,
        nativeEvent,
        nativeEventTarget
      ), dispatchQueue.push({ event: nativeEvent, listeners: doc }), nativeEvent.target = activeElement)));
    }
    function makePrefixMap(styleProp, eventName) {
      var prefixes = {};
      return prefixes[styleProp.toLowerCase()] = eventName.toLowerCase(), prefixes["Webkit" + styleProp] = "webkit" + eventName, prefixes["Moz" + styleProp] = "moz" + eventName, prefixes;
    }
    var vendorPrefixes = {
      animationend: makePrefixMap("Animation", "AnimationEnd"),
      animationiteration: makePrefixMap("Animation", "AnimationIteration"),
      animationstart: makePrefixMap("Animation", "AnimationStart"),
      transitionrun: makePrefixMap("Transition", "TransitionRun"),
      transitionstart: makePrefixMap("Transition", "TransitionStart"),
      transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
      transitionend: makePrefixMap("Transition", "TransitionEnd")
    }, prefixedEventNames = {}, style = {};
    canUseDOM && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
    function getVendorPrefixedEventName(eventName) {
      if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
      if (!vendorPrefixes[eventName]) return eventName;
      var prefixMap = vendorPrefixes[eventName], styleProp;
      for (styleProp in prefixMap)
        if (prefixMap.hasOwnProperty(styleProp) && styleProp in style)
          return prefixedEventNames[eventName] = prefixMap[styleProp];
      return eventName;
    }
    var ANIMATION_END = getVendorPrefixedEventName("animationend"), ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration"), ANIMATION_START = getVendorPrefixedEventName("animationstart"), TRANSITION_RUN = getVendorPrefixedEventName("transitionrun"), TRANSITION_START = getVendorPrefixedEventName("transitionstart"), TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel"), TRANSITION_END = getVendorPrefixedEventName("transitionend"), topLevelEventsToReactNames = /* @__PURE__ */ new Map(), simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
      " "
    );
    simpleEventPluginEvents.push("scrollEnd");
    function registerSimpleEvent(domEventName, reactName) {
      topLevelEventsToReactNames.set(domEventName, reactName), registerTwoPhaseEvent(reactName, [domEventName]);
    }
    var reportGlobalError = typeof reportError == "function" ? reportError : function(error) {
      if (typeof window == "object" && typeof window.ErrorEvent == "function") {
        var event = new window.ErrorEvent("error", {
          bubbles: !0,
          cancelable: !0,
          message: typeof error == "object" && error !== null && typeof error.message == "string" ? String(error.message) : String(error),
          error
        });
        if (!window.dispatchEvent(event)) return;
      } else if (typeof process == "object" && typeof process.emit == "function") {
        process.emit("uncaughtException", error);
        return;
      }
      console.error(error);
    }, concurrentQueues = [], concurrentQueuesIndex = 0, concurrentlyUpdatedLanes = 0;
    function finishQueueingConcurrentUpdates() {
      for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex; ) {
        var fiber = concurrentQueues[i];
        concurrentQueues[i++] = null;
        var queue = concurrentQueues[i];
        concurrentQueues[i++] = null;
        var update = concurrentQueues[i];
        concurrentQueues[i++] = null;
        var lane = concurrentQueues[i];
        if (concurrentQueues[i++] = null, queue !== null && update !== null) {
          var pending = queue.pending;
          pending === null ? update.next = update : (update.next = pending.next, pending.next = update), queue.pending = update;
        }
        lane !== 0 && markUpdateLaneFromFiberToRoot(fiber, update, lane);
      }
    }
    function enqueueUpdate$1(fiber, queue, update, lane) {
      concurrentQueues[concurrentQueuesIndex++] = fiber, concurrentQueues[concurrentQueuesIndex++] = queue, concurrentQueues[concurrentQueuesIndex++] = update, concurrentQueues[concurrentQueuesIndex++] = lane, concurrentlyUpdatedLanes |= lane, fiber.lanes |= lane, fiber = fiber.alternate, fiber !== null && (fiber.lanes |= lane);
    }
    function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
      return enqueueUpdate$1(fiber, queue, update, lane), getRootForUpdatedFiber(fiber);
    }
    function enqueueConcurrentRenderForLane(fiber, lane) {
      return enqueueUpdate$1(fiber, null, null, lane), getRootForUpdatedFiber(fiber);
    }
    function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
      sourceFiber.lanes |= lane;
      var alternate = sourceFiber.alternate;
      alternate !== null && (alternate.lanes |= lane);
      for (var isHidden = !1, parent = sourceFiber.return; parent !== null; )
        parent.childLanes |= lane, alternate = parent.alternate, alternate !== null && (alternate.childLanes |= lane), parent.tag === 22 && (sourceFiber = parent.stateNode, sourceFiber === null || sourceFiber._visibility & 1 || (isHidden = !0)), sourceFiber = parent, parent = parent.return;
      return sourceFiber.tag === 3 ? (parent = sourceFiber.stateNode, isHidden && update !== null && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], alternate === null ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
    }
    function getRootForUpdatedFiber(sourceFiber) {
      if (50 < nestedUpdateCount)
        throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
      for (var parent = sourceFiber.return; parent !== null; )
        sourceFiber = parent, parent = sourceFiber.return;
      return sourceFiber.tag === 3 ? sourceFiber.stateNode : null;
    }
    var emptyContextObject = {};
    function FiberNode(tag, pendingProps, key, mode) {
      this.tag = tag, this.key = key, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = pendingProps, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = mode, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
    }
    function createFiberImplClass(tag, pendingProps, key, mode) {
      return new FiberNode(tag, pendingProps, key, mode);
    }
    function shouldConstruct(Component) {
      return Component = Component.prototype, !(!Component || !Component.isReactComponent);
    }
    function createWorkInProgress(current, pendingProps) {
      var workInProgress2 = current.alternate;
      return workInProgress2 === null ? (workInProgress2 = createFiberImplClass(
        current.tag,
        pendingProps,
        current.key,
        current.mode
      ), workInProgress2.elementType = current.elementType, workInProgress2.type = current.type, workInProgress2.stateNode = current.stateNode, workInProgress2.alternate = current, current.alternate = workInProgress2) : (workInProgress2.pendingProps = pendingProps, workInProgress2.type = current.type, workInProgress2.flags = 0, workInProgress2.subtreeFlags = 0, workInProgress2.deletions = null), workInProgress2.flags = current.flags & 65011712, workInProgress2.childLanes = current.childLanes, workInProgress2.lanes = current.lanes, workInProgress2.child = current.child, workInProgress2.memoizedProps = current.memoizedProps, workInProgress2.memoizedState = current.memoizedState, workInProgress2.updateQueue = current.updateQueue, pendingProps = current.dependencies, workInProgress2.dependencies = pendingProps === null ? null : { lanes: pendingProps.lanes, firstContext: pendingProps.firstContext }, workInProgress2.sibling = current.sibling, workInProgress2.index = current.index, workInProgress2.ref = current.ref, workInProgress2.refCleanup = current.refCleanup, workInProgress2;
    }
    function resetWorkInProgress(workInProgress2, renderLanes2) {
      workInProgress2.flags &= 65011714;
      var current = workInProgress2.alternate;
      return current === null ? (workInProgress2.childLanes = 0, workInProgress2.lanes = renderLanes2, workInProgress2.child = null, workInProgress2.subtreeFlags = 0, workInProgress2.memoizedProps = null, workInProgress2.memoizedState = null, workInProgress2.updateQueue = null, workInProgress2.dependencies = null, workInProgress2.stateNode = null) : (workInProgress2.childLanes = current.childLanes, workInProgress2.lanes = current.lanes, workInProgress2.child = current.child, workInProgress2.subtreeFlags = 0, workInProgress2.deletions = null, workInProgress2.memoizedProps = current.memoizedProps, workInProgress2.memoizedState = current.memoizedState, workInProgress2.updateQueue = current.updateQueue, workInProgress2.type = current.type, renderLanes2 = current.dependencies, workInProgress2.dependencies = renderLanes2 === null ? null : {
        lanes: renderLanes2.lanes,
        firstContext: renderLanes2.firstContext
      }), workInProgress2;
    }
    function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
      var fiberTag = 0;
      if (owner = type, typeof type == "function") shouldConstruct(type) && (fiberTag = 1);
      else if (typeof type == "string")
        fiberTag = isHostHoistableType(
          type,
          pendingProps,
          contextStackCursor.current
        ) ? 26 : type === "html" || type === "head" || type === "body" ? 27 : 5;
      else
        a: switch (type) {
          case REACT_ACTIVITY_TYPE:
            return type = createFiberImplClass(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
          case REACT_FRAGMENT_TYPE:
            return createFiberFromFragment(pendingProps.children, mode, lanes, key);
          case REACT_STRICT_MODE_TYPE:
            fiberTag = 8, mode |= 24;
            break;
          case REACT_PROFILER_TYPE:
            return type = createFiberImplClass(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
          case REACT_SUSPENSE_TYPE:
            return type = createFiberImplClass(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
          case REACT_SUSPENSE_LIST_TYPE:
            return type = createFiberImplClass(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
          default:
            if (typeof type == "object" && type !== null)
              switch (type.$$typeof) {
                case REACT_CONTEXT_TYPE:
                  fiberTag = 10;
                  break a;
                case REACT_CONSUMER_TYPE:
                  fiberTag = 9;
                  break a;
                case REACT_FORWARD_REF_TYPE:
                  fiberTag = 11;
                  break a;
                case REACT_MEMO_TYPE:
                  fiberTag = 14;
                  break a;
                case REACT_LAZY_TYPE:
                  fiberTag = 16, owner = null;
                  break a;
              }
            fiberTag = 29, pendingProps = Error(
              formatProdErrorMessage(130, type === null ? "null" : typeof type, "")
            ), owner = null;
        }
      return key = createFiberImplClass(fiberTag, pendingProps, key, mode), key.elementType = type, key.type = owner, key.lanes = lanes, key;
    }
    function createFiberFromFragment(elements, mode, lanes, key) {
      return elements = createFiberImplClass(7, elements, key, mode), elements.lanes = lanes, elements;
    }
    function createFiberFromText(content, mode, lanes) {
      return content = createFiberImplClass(6, content, null, mode), content.lanes = lanes, content;
    }
    function createFiberFromDehydratedFragment(dehydratedNode) {
      var fiber = createFiberImplClass(18, null, null, 0);
      return fiber.stateNode = dehydratedNode, fiber;
    }
    function createFiberFromPortal(portal, mode, lanes) {
      return mode = createFiberImplClass(
        4,
        portal.children !== null ? portal.children : [],
        portal.key,
        mode
      ), mode.lanes = lanes, mode.stateNode = {
        containerInfo: portal.containerInfo,
        pendingChildren: null,
        implementation: portal.implementation
      }, mode;
    }
    var CapturedStacks = /* @__PURE__ */ new WeakMap();
    function createCapturedValueAtFiber(value, source) {
      if (typeof value == "object" && value !== null) {
        var existing = CapturedStacks.get(value);
        return existing !== void 0 ? existing : (source = {
          value,
          source,
          stack: getStackByFiberInDevAndProd(source)
        }, CapturedStacks.set(value, source), source);
      }
      return {
        value,
        source,
        stack: getStackByFiberInDevAndProd(source)
      };
    }
    var forkStack = [], forkStackIndex = 0, treeForkProvider = null, treeForkCount = 0, idStack = [], idStackIndex = 0, treeContextProvider = null, treeContextId = 1, treeContextOverflow = "";
    function pushTreeFork(workInProgress2, totalChildren) {
      forkStack[forkStackIndex++] = treeForkCount, forkStack[forkStackIndex++] = treeForkProvider, treeForkProvider = workInProgress2, treeForkCount = totalChildren;
    }
    function pushTreeId(workInProgress2, totalChildren, index2) {
      idStack[idStackIndex++] = treeContextId, idStack[idStackIndex++] = treeContextOverflow, idStack[idStackIndex++] = treeContextProvider, treeContextProvider = workInProgress2;
      var baseIdWithLeadingBit = treeContextId;
      workInProgress2 = treeContextOverflow;
      var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
      baseIdWithLeadingBit &= ~(1 << baseLength), index2 += 1;
      var length = 32 - clz32(totalChildren) + baseLength;
      if (30 < length) {
        var numberOfOverflowBits = baseLength - baseLength % 5;
        length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32), baseIdWithLeadingBit >>= numberOfOverflowBits, baseLength -= numberOfOverflowBits, treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index2 << baseLength | baseIdWithLeadingBit, treeContextOverflow = length + workInProgress2;
      } else
        treeContextId = 1 << length | index2 << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress2;
    }
    function pushMaterializedTreeId(workInProgress2) {
      workInProgress2.return !== null && (pushTreeFork(workInProgress2, 1), pushTreeId(workInProgress2, 1, 0));
    }
    function popTreeContext(workInProgress2) {
      for (; workInProgress2 === treeForkProvider; )
        treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
      for (; workInProgress2 === treeContextProvider; )
        treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
    }
    function restoreSuspendedTreeContext(workInProgress2, suspendedContext) {
      idStack[idStackIndex++] = treeContextId, idStack[idStackIndex++] = treeContextOverflow, idStack[idStackIndex++] = treeContextProvider, treeContextId = suspendedContext.id, treeContextOverflow = suspendedContext.overflow, treeContextProvider = workInProgress2;
    }
    var hydrationParentFiber = null, nextHydratableInstance = null, isHydrating = !1, hydrationErrors = null, rootOrSingletonContext = !1, HydrationMismatchException = Error(formatProdErrorMessage(519));
    function throwOnHydrationMismatch(fiber) {
      var error = Error(
        formatProdErrorMessage(
          418,
          1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
          ""
        )
      );
      throw queueHydrationError(createCapturedValueAtFiber(error, fiber)), HydrationMismatchException;
    }
    function prepareToHydrateHostInstance(fiber) {
      var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
      switch (instance[internalInstanceKey] = fiber, instance[internalPropsKey] = props, type) {
        case "dialog":
          listenToNonDelegatedEvent("cancel", instance), listenToNonDelegatedEvent("close", instance);
          break;
        case "iframe":
        case "object":
        case "embed":
          listenToNonDelegatedEvent("load", instance);
          break;
        case "video":
        case "audio":
          for (type = 0; type < mediaEventTypes.length; type++)
            listenToNonDelegatedEvent(mediaEventTypes[type], instance);
          break;
        case "source":
          listenToNonDelegatedEvent("error", instance);
          break;
        case "img":
        case "image":
        case "link":
          listenToNonDelegatedEvent("error", instance), listenToNonDelegatedEvent("load", instance);
          break;
        case "details":
          listenToNonDelegatedEvent("toggle", instance);
          break;
        case "input":
          listenToNonDelegatedEvent("invalid", instance), initInput(
            instance,
            props.value,
            props.defaultValue,
            props.checked,
            props.defaultChecked,
            props.type,
            props.name,
            !0
          );
          break;
        case "select":
          listenToNonDelegatedEvent("invalid", instance);
          break;
        case "textarea":
          listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
      }
      type = props.children, typeof type != "string" && typeof type != "number" && typeof type != "bigint" || instance.textContent === "" + type || props.suppressHydrationWarning === !0 || checkForUnmatchedText(instance.textContent, type) ? (props.popover != null && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), props.onScroll != null && listenToNonDelegatedEvent("scroll", instance), props.onScrollEnd != null && listenToNonDelegatedEvent("scrollend", instance), props.onClick != null && (instance.onclick = noop$1), instance = !0) : instance = !1, instance || throwOnHydrationMismatch(fiber, !0);
    }
    function popToNextHostParent(fiber) {
      for (hydrationParentFiber = fiber.return; hydrationParentFiber; )
        switch (hydrationParentFiber.tag) {
          case 5:
          case 31:
          case 13:
            rootOrSingletonContext = !1;
            return;
          case 27:
          case 3:
            rootOrSingletonContext = !0;
            return;
          default:
            hydrationParentFiber = hydrationParentFiber.return;
        }
    }
    function popHydrationState(fiber) {
      if (fiber !== hydrationParentFiber) return !1;
      if (!isHydrating) return popToNextHostParent(fiber), isHydrating = !0, !1;
      var tag = fiber.tag, JSCompiler_temp;
      if ((JSCompiler_temp = tag !== 3 && tag !== 27) && ((JSCompiler_temp = tag === 5) && (JSCompiler_temp = fiber.type, JSCompiler_temp = !(JSCompiler_temp !== "form" && JSCompiler_temp !== "button") || shouldSetTextContent(fiber.type, fiber.memoizedProps)), JSCompiler_temp = !JSCompiler_temp), JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber), popToNextHostParent(fiber), tag === 13) {
        if (fiber = fiber.memoizedState, fiber = fiber !== null ? fiber.dehydrated : null, !fiber) throw Error(formatProdErrorMessage(317));
        nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
      } else if (tag === 31) {
        if (fiber = fiber.memoizedState, fiber = fiber !== null ? fiber.dehydrated : null, !fiber) throw Error(formatProdErrorMessage(317));
        nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
      } else
        tag === 27 ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
      return !0;
    }
    function resetHydrationState() {
      nextHydratableInstance = hydrationParentFiber = null, isHydrating = !1;
    }
    function upgradeHydrationErrorsToRecoverable() {
      var queuedErrors = hydrationErrors;
      return queuedErrors !== null && (workInProgressRootRecoverableErrors === null ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(
        workInProgressRootRecoverableErrors,
        queuedErrors
      ), hydrationErrors = null), queuedErrors;
    }
    function queueHydrationError(error) {
      hydrationErrors === null ? hydrationErrors = [error] : hydrationErrors.push(error);
    }
    var valueCursor = createCursor(null), currentlyRenderingFiber$1 = null, lastContextDependency = null;
    function pushProvider(providerFiber, context, nextValue) {
      push(valueCursor, context._currentValue), context._currentValue = nextValue;
    }
    function popProvider(context) {
      context._currentValue = valueCursor.current, pop(valueCursor);
    }
    function scheduleContextWorkOnParentPath(parent, renderLanes2, propagationRoot) {
      for (; parent !== null; ) {
        var alternate = parent.alternate;
        if ((parent.childLanes & renderLanes2) !== renderLanes2 ? (parent.childLanes |= renderLanes2, alternate !== null && (alternate.childLanes |= renderLanes2)) : alternate !== null && (alternate.childLanes & renderLanes2) !== renderLanes2 && (alternate.childLanes |= renderLanes2), parent === propagationRoot) break;
        parent = parent.return;
      }
    }
    function propagateContextChanges(workInProgress2, contexts, renderLanes2, forcePropagateEntireTree) {
      var fiber = workInProgress2.child;
      for (fiber !== null && (fiber.return = workInProgress2); fiber !== null; ) {
        var list = fiber.dependencies;
        if (list !== null) {
          var nextFiber = fiber.child;
          list = list.firstContext;
          a: for (; list !== null; ) {
            var dependency = list;
            list = fiber;
            for (var i = 0; i < contexts.length; i++)
              if (dependency.context === contexts[i]) {
                list.lanes |= renderLanes2, dependency = list.alternate, dependency !== null && (dependency.lanes |= renderLanes2), scheduleContextWorkOnParentPath(
                  list.return,
                  renderLanes2,
                  workInProgress2
                ), forcePropagateEntireTree || (nextFiber = null);
                break a;
              }
            list = dependency.next;
          }
        } else if (fiber.tag === 18) {
          if (nextFiber = fiber.return, nextFiber === null) throw Error(formatProdErrorMessage(341));
          nextFiber.lanes |= renderLanes2, list = nextFiber.alternate, list !== null && (list.lanes |= renderLanes2), scheduleContextWorkOnParentPath(nextFiber, renderLanes2, workInProgress2), nextFiber = null;
        } else nextFiber = fiber.child;
        if (nextFiber !== null) nextFiber.return = fiber;
        else
          for (nextFiber = fiber; nextFiber !== null; ) {
            if (nextFiber === workInProgress2) {
              nextFiber = null;
              break;
            }
            if (fiber = nextFiber.sibling, fiber !== null) {
              fiber.return = nextFiber.return, nextFiber = fiber;
              break;
            }
            nextFiber = nextFiber.return;
          }
        fiber = nextFiber;
      }
    }
    function propagateParentContextChanges(current, workInProgress2, renderLanes2, forcePropagateEntireTree) {
      current = null;
      for (var parent = workInProgress2, isInsidePropagationBailout = !1; parent !== null; ) {
        if (!isInsidePropagationBailout) {
          if ((parent.flags & 524288) !== 0) isInsidePropagationBailout = !0;
          else if ((parent.flags & 262144) !== 0) break;
        }
        if (parent.tag === 10) {
          var currentParent = parent.alternate;
          if (currentParent === null) throw Error(formatProdErrorMessage(387));
          if (currentParent = currentParent.memoizedProps, currentParent !== null) {
            var context = parent.type;
            objectIs(parent.pendingProps.value, currentParent.value) || (current !== null ? current.push(context) : current = [context]);
          }
        } else if (parent === hostTransitionProviderCursor.current) {
          if (currentParent = parent.alternate, currentParent === null) throw Error(formatProdErrorMessage(387));
          currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (current !== null ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
        }
        parent = parent.return;
      }
      current !== null && propagateContextChanges(
        workInProgress2,
        current,
        renderLanes2,
        forcePropagateEntireTree
      ), workInProgress2.flags |= 262144;
    }
    function checkIfContextChanged(currentDependencies) {
      for (currentDependencies = currentDependencies.firstContext; currentDependencies !== null; ) {
        if (!objectIs(
          currentDependencies.context._currentValue,
          currentDependencies.memoizedValue
        ))
          return !0;
        currentDependencies = currentDependencies.next;
      }
      return !1;
    }
    function prepareToReadContext(workInProgress2) {
      currentlyRenderingFiber$1 = workInProgress2, lastContextDependency = null, workInProgress2 = workInProgress2.dependencies, workInProgress2 !== null && (workInProgress2.firstContext = null);
    }
    function readContext(context) {
      return readContextForConsumer(currentlyRenderingFiber$1, context);
    }
    function readContextDuringReconciliation(consumer, context) {
      return currentlyRenderingFiber$1 === null && prepareToReadContext(consumer), readContextForConsumer(consumer, context);
    }
    function readContextForConsumer(consumer, context) {
      var value = context._currentValue;
      if (context = { context, memoizedValue: value, next: null }, lastContextDependency === null) {
        if (consumer === null) throw Error(formatProdErrorMessage(308));
        lastContextDependency = context, consumer.dependencies = { lanes: 0, firstContext: context }, consumer.flags |= 524288;
      } else lastContextDependency = lastContextDependency.next = context;
      return value;
    }
    var AbortControllerLocal = typeof AbortController < "u" ? AbortController : function() {
      var listeners = [], signal = this.signal = {
        aborted: !1,
        addEventListener: function(type, listener) {
          listeners.push(listener);
        }
      };
      this.abort = function() {
        signal.aborted = !0, listeners.forEach(function(listener) {
          return listener();
        });
      };
    }, scheduleCallback$2 = Scheduler.unstable_scheduleCallback, NormalPriority = Scheduler.unstable_NormalPriority, CacheContext = {
      $$typeof: REACT_CONTEXT_TYPE,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0
    };
    function createCache() {
      return {
        controller: new AbortControllerLocal(),
        data: /* @__PURE__ */ new Map(),
        refCount: 0
      };
    }
    function releaseCache(cache) {
      cache.refCount--, cache.refCount === 0 && scheduleCallback$2(NormalPriority, function() {
        cache.controller.abort();
      });
    }
    var currentEntangledListeners = null, currentEntangledPendingCount = 0, currentEntangledLane = 0, currentEntangledActionThenable = null;
    function entangleAsyncAction(transition, thenable) {
      if (currentEntangledListeners === null) {
        var entangledListeners = currentEntangledListeners = [];
        currentEntangledPendingCount = 0, currentEntangledLane = requestTransitionLane(), currentEntangledActionThenable = {
          status: "pending",
          value: void 0,
          then: function(resolve) {
            entangledListeners.push(resolve);
          }
        };
      }
      return currentEntangledPendingCount++, thenable.then(pingEngtangledActionScope, pingEngtangledActionScope), thenable;
    }
    function pingEngtangledActionScope() {
      if (--currentEntangledPendingCount === 0 && currentEntangledListeners !== null) {
        currentEntangledActionThenable !== null && (currentEntangledActionThenable.status = "fulfilled");
        var listeners = currentEntangledListeners;
        currentEntangledListeners = null, currentEntangledLane = 0, currentEntangledActionThenable = null;
        for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
      }
    }
    function chainThenableValue(thenable, result) {
      var listeners = [], thenableWithOverride = {
        status: "pending",
        value: null,
        reason: null,
        then: function(resolve) {
          listeners.push(resolve);
        }
      };
      return thenable.then(
        function() {
          thenableWithOverride.status = "fulfilled", thenableWithOverride.value = result;
          for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
        },
        function(error) {
          for (thenableWithOverride.status = "rejected", thenableWithOverride.reason = error, error = 0; error < listeners.length; error++)
            (0, listeners[error])(void 0);
        }
      ), thenableWithOverride;
    }
    var prevOnStartTransitionFinish = ReactSharedInternals.S;
    ReactSharedInternals.S = function(transition, returnValue) {
      globalMostRecentTransitionTime = now(), typeof returnValue == "object" && returnValue !== null && typeof returnValue.then == "function" && entangleAsyncAction(transition, returnValue), prevOnStartTransitionFinish !== null && prevOnStartTransitionFinish(transition, returnValue);
    };
    var resumedCache = createCursor(null);
    function peekCacheFromPool() {
      var cacheResumedFromPreviousRender = resumedCache.current;
      return cacheResumedFromPreviousRender !== null ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
    }
    function pushTransition(offscreenWorkInProgress, prevCachePool) {
      prevCachePool === null ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
    }
    function getSuspendedCache() {
      var cacheFromPool = peekCacheFromPool();
      return cacheFromPool === null ? null : { parent: CacheContext._currentValue, pool: cacheFromPool };
    }
    var SuspenseException = Error(formatProdErrorMessage(460)), SuspenseyCommitException = Error(formatProdErrorMessage(474)), SuspenseActionException = Error(formatProdErrorMessage(542)), noopSuspenseyCommitThenable = { then: function() {
    } };
    function isThenableResolved(thenable) {
      return thenable = thenable.status, thenable === "fulfilled" || thenable === "rejected";
    }
    function trackUsedThenable(thenableState2, thenable, index2) {
      switch (index2 = thenableState2[index2], index2 === void 0 ? thenableState2.push(thenable) : index2 !== thenable && (thenable.then(noop$1, noop$1), thenable = index2), thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenableState2 = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState2), thenableState2;
        default:
          if (typeof thenable.status == "string") thenable.then(noop$1, noop$1);
          else {
            if (thenableState2 = workInProgressRoot, thenableState2 !== null && 100 < thenableState2.shellSuspendCounter)
              throw Error(formatProdErrorMessage(482));
            thenableState2 = thenable, thenableState2.status = "pending", thenableState2.then(
              function(fulfilledValue) {
                if (thenable.status === "pending") {
                  var fulfilledThenable = thenable;
                  fulfilledThenable.status = "fulfilled", fulfilledThenable.value = fulfilledValue;
                }
              },
              function(error) {
                if (thenable.status === "pending") {
                  var rejectedThenable = thenable;
                  rejectedThenable.status = "rejected", rejectedThenable.reason = error;
                }
              }
            );
          }
          switch (thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenableState2 = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState2), thenableState2;
          }
          throw suspendedThenable = thenable, SuspenseException;
      }
    }
    function resolveLazy(lazyType) {
      try {
        var init = lazyType._init;
        return init(lazyType._payload);
      } catch (x) {
        throw x !== null && typeof x == "object" && typeof x.then == "function" ? (suspendedThenable = x, SuspenseException) : x;
      }
    }
    var suspendedThenable = null;
    function getSuspendedThenable() {
      if (suspendedThenable === null) throw Error(formatProdErrorMessage(459));
      var thenable = suspendedThenable;
      return suspendedThenable = null, thenable;
    }
    function checkIfUseWrappedInAsyncCatch(rejectedReason) {
      if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException)
        throw Error(formatProdErrorMessage(483));
    }
    var thenableState$1 = null, thenableIndexCounter$1 = 0;
    function unwrapThenable(thenable) {
      var index2 = thenableIndexCounter$1;
      return thenableIndexCounter$1 += 1, thenableState$1 === null && (thenableState$1 = []), trackUsedThenable(thenableState$1, thenable, index2);
    }
    function coerceRef(workInProgress2, element) {
      element = element.props.ref, workInProgress2.ref = element !== void 0 ? element : null;
    }
    function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
      throw newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE ? Error(formatProdErrorMessage(525)) : (returnFiber = Object.prototype.toString.call(newChild), Error(
        formatProdErrorMessage(
          31,
          returnFiber === "[object Object]" ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber
        )
      ));
    }
    function createChildReconciler(shouldTrackSideEffects) {
      function deleteChild(returnFiber, childToDelete) {
        if (shouldTrackSideEffects) {
          var deletions = returnFiber.deletions;
          deletions === null ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
        }
      }
      function deleteRemainingChildren(returnFiber, currentFirstChild) {
        if (!shouldTrackSideEffects) return null;
        for (; currentFirstChild !== null; )
          deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
        return null;
      }
      function mapRemainingChildren(currentFirstChild) {
        for (var existingChildren = /* @__PURE__ */ new Map(); currentFirstChild !== null; )
          currentFirstChild.key !== null ? existingChildren.set(currentFirstChild.key, currentFirstChild) : existingChildren.set(currentFirstChild.index, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
        return existingChildren;
      }
      function useFiber(fiber, pendingProps) {
        return fiber = createWorkInProgress(fiber, pendingProps), fiber.index = 0, fiber.sibling = null, fiber;
      }
      function placeChild(newFiber, lastPlacedIndex, newIndex) {
        return newFiber.index = newIndex, shouldTrackSideEffects ? (newIndex = newFiber.alternate, newIndex !== null ? (newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 67108866, lastPlacedIndex) : newIndex) : (newFiber.flags |= 67108866, lastPlacedIndex)) : (newFiber.flags |= 1048576, lastPlacedIndex);
      }
      function placeSingleChild(newFiber) {
        return shouldTrackSideEffects && newFiber.alternate === null && (newFiber.flags |= 67108866), newFiber;
      }
      function updateTextNode(returnFiber, current, textContent, lanes) {
        return current === null || current.tag !== 6 ? (current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current) : (current = useFiber(current, textContent), current.return = returnFiber, current);
      }
      function updateElement(returnFiber, current, element, lanes) {
        var elementType = element.type;
        return elementType === REACT_FRAGMENT_TYPE ? updateFragment(
          returnFiber,
          current,
          element.props.children,
          lanes,
          element.key
        ) : current !== null && (current.elementType === elementType || typeof elementType == "object" && elementType !== null && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type) ? (current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current) : (current = createFiberFromTypeAndProps(
          element.type,
          element.key,
          element.props,
          null,
          returnFiber.mode,
          lanes
        ), coerceRef(current, element), current.return = returnFiber, current);
      }
      function updatePortal(returnFiber, current, portal, lanes) {
        return current === null || current.tag !== 4 || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation ? (current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current) : (current = useFiber(current, portal.children || []), current.return = returnFiber, current);
      }
      function updateFragment(returnFiber, current, fragment, lanes, key) {
        return current === null || current.tag !== 7 ? (current = createFiberFromFragment(
          fragment,
          returnFiber.mode,
          lanes,
          key
        ), current.return = returnFiber, current) : (current = useFiber(current, fragment), current.return = returnFiber, current);
      }
      function createChild(returnFiber, newChild, lanes) {
        if (typeof newChild == "string" && newChild !== "" || typeof newChild == "number" || typeof newChild == "bigint")
          return newChild = createFiberFromText(
            "" + newChild,
            returnFiber.mode,
            lanes
          ), newChild.return = returnFiber, newChild;
        if (typeof newChild == "object" && newChild !== null) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              return lanes = createFiberFromTypeAndProps(
                newChild.type,
                newChild.key,
                newChild.props,
                null,
                returnFiber.mode,
                lanes
              ), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
            case REACT_PORTAL_TYPE:
              return newChild = createFiberFromPortal(
                newChild,
                returnFiber.mode,
                lanes
              ), newChild.return = returnFiber, newChild;
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
          }
          if (isArrayImpl(newChild) || getIteratorFn(newChild))
            return newChild = createFiberFromFragment(
              newChild,
              returnFiber.mode,
              lanes,
              null
            ), newChild.return = returnFiber, newChild;
          if (typeof newChild.then == "function")
            return createChild(returnFiber, unwrapThenable(newChild), lanes);
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return createChild(
              returnFiber,
              readContextDuringReconciliation(returnFiber, newChild),
              lanes
            );
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return null;
      }
      function updateSlot(returnFiber, oldFiber, newChild, lanes) {
        var key = oldFiber !== null ? oldFiber.key : null;
        if (typeof newChild == "string" && newChild !== "" || typeof newChild == "number" || typeof newChild == "bigint")
          return key !== null ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
        if (typeof newChild == "object" && newChild !== null) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
            case REACT_PORTAL_TYPE:
              return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
          }
          if (isArrayImpl(newChild) || getIteratorFn(newChild))
            return key !== null ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
          if (typeof newChild.then == "function")
            return updateSlot(
              returnFiber,
              oldFiber,
              unwrapThenable(newChild),
              lanes
            );
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return updateSlot(
              returnFiber,
              oldFiber,
              readContextDuringReconciliation(returnFiber, newChild),
              lanes
            );
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return null;
      }
      function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
        if (typeof newChild == "string" && newChild !== "" || typeof newChild == "number" || typeof newChild == "bigint")
          return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
        if (typeof newChild == "object" && newChild !== null) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              return existingChildren = existingChildren.get(
                newChild.key === null ? newIdx : newChild.key
              ) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
            case REACT_PORTAL_TYPE:
              return existingChildren = existingChildren.get(
                newChild.key === null ? newIdx : newChild.key
              ) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), updateFromMap(
                existingChildren,
                returnFiber,
                newIdx,
                newChild,
                lanes
              );
          }
          if (isArrayImpl(newChild) || getIteratorFn(newChild))
            return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
          if (typeof newChild.then == "function")
            return updateFromMap(
              existingChildren,
              returnFiber,
              newIdx,
              unwrapThenable(newChild),
              lanes
            );
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return updateFromMap(
              existingChildren,
              returnFiber,
              newIdx,
              readContextDuringReconciliation(returnFiber, newChild),
              lanes
            );
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return null;
      }
      function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
        for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; oldFiber !== null && newIdx < newChildren.length; newIdx++) {
          oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
          var newFiber = updateSlot(
            returnFiber,
            oldFiber,
            newChildren[newIdx],
            lanes
          );
          if (newFiber === null) {
            oldFiber === null && (oldFiber = nextOldFiber);
            break;
          }
          shouldTrackSideEffects && oldFiber && newFiber.alternate === null && deleteChild(returnFiber, oldFiber), currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx), previousNewFiber === null ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber, previousNewFiber = newFiber, oldFiber = nextOldFiber;
        }
        if (newIdx === newChildren.length)
          return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
        if (oldFiber === null) {
          for (; newIdx < newChildren.length; newIdx++)
            oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), oldFiber !== null && (currentFirstChild = placeChild(
              oldFiber,
              currentFirstChild,
              newIdx
            ), previousNewFiber === null ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
          return isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
        }
        for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++)
          nextOldFiber = updateFromMap(
            oldFiber,
            returnFiber,
            newIdx,
            newChildren[newIdx],
            lanes
          ), nextOldFiber !== null && (shouldTrackSideEffects && nextOldFiber.alternate !== null && oldFiber.delete(
            nextOldFiber.key === null ? newIdx : nextOldFiber.key
          ), currentFirstChild = placeChild(
            nextOldFiber,
            currentFirstChild,
            newIdx
          ), previousNewFiber === null ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
        return shouldTrackSideEffects && oldFiber.forEach(function(child) {
          return deleteChild(returnFiber, child);
        }), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
      }
      function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
        if (newChildren == null) throw Error(formatProdErrorMessage(151));
        for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); oldFiber !== null && !step.done; newIdx++, step = newChildren.next()) {
          oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
          var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
          if (newFiber === null) {
            oldFiber === null && (oldFiber = nextOldFiber);
            break;
          }
          shouldTrackSideEffects && oldFiber && newFiber.alternate === null && deleteChild(returnFiber, oldFiber), currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx), previousNewFiber === null ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber, previousNewFiber = newFiber, oldFiber = nextOldFiber;
        }
        if (step.done)
          return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
        if (oldFiber === null) {
          for (; !step.done; newIdx++, step = newChildren.next())
            step = createChild(returnFiber, step.value, lanes), step !== null && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), previousNewFiber === null ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
          return isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
        }
        for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next())
          step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), step !== null && (shouldTrackSideEffects && step.alternate !== null && oldFiber.delete(step.key === null ? newIdx : step.key), currentFirstChild = placeChild(step, currentFirstChild, newIdx), previousNewFiber === null ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
        return shouldTrackSideEffects && oldFiber.forEach(function(child) {
          return deleteChild(returnFiber, child);
        }), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
      }
      function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
        if (typeof newChild == "object" && newChild !== null && newChild.type === REACT_FRAGMENT_TYPE && newChild.key === null && (newChild = newChild.props.children), typeof newChild == "object" && newChild !== null) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              a: {
                for (var key = newChild.key; currentFirstChild !== null; ) {
                  if (currentFirstChild.key === key) {
                    if (key = newChild.type, key === REACT_FRAGMENT_TYPE) {
                      if (currentFirstChild.tag === 7) {
                        deleteRemainingChildren(
                          returnFiber,
                          currentFirstChild.sibling
                        ), lanes = useFiber(
                          currentFirstChild,
                          newChild.props.children
                        ), lanes.return = returnFiber, returnFiber = lanes;
                        break a;
                      }
                    } else if (currentFirstChild.elementType === key || typeof key == "object" && key !== null && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
                      deleteRemainingChildren(
                        returnFiber,
                        currentFirstChild.sibling
                      ), lanes = useFiber(currentFirstChild, newChild.props), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes;
                      break a;
                    }
                    deleteRemainingChildren(returnFiber, currentFirstChild);
                    break;
                  } else deleteChild(returnFiber, currentFirstChild);
                  currentFirstChild = currentFirstChild.sibling;
                }
                newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(
                  newChild.props.children,
                  returnFiber.mode,
                  lanes,
                  newChild.key
                ), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(
                  newChild.type,
                  newChild.key,
                  newChild.props,
                  null,
                  returnFiber.mode,
                  lanes
                ), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
              }
              return placeSingleChild(returnFiber);
            case REACT_PORTAL_TYPE:
              a: {
                for (key = newChild.key; currentFirstChild !== null; ) {
                  if (currentFirstChild.key === key)
                    if (currentFirstChild.tag === 4 && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
                      deleteRemainingChildren(
                        returnFiber,
                        currentFirstChild.sibling
                      ), lanes = useFiber(currentFirstChild, newChild.children || []), lanes.return = returnFiber, returnFiber = lanes;
                      break a;
                    } else {
                      deleteRemainingChildren(returnFiber, currentFirstChild);
                      break;
                    }
                  else deleteChild(returnFiber, currentFirstChild);
                  currentFirstChild = currentFirstChild.sibling;
                }
                lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes;
              }
              return placeSingleChild(returnFiber);
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), reconcileChildFibersImpl(
                returnFiber,
                currentFirstChild,
                newChild,
                lanes
              );
          }
          if (isArrayImpl(newChild))
            return reconcileChildrenArray(
              returnFiber,
              currentFirstChild,
              newChild,
              lanes
            );
          if (getIteratorFn(newChild)) {
            if (key = getIteratorFn(newChild), typeof key != "function") throw Error(formatProdErrorMessage(150));
            return newChild = key.call(newChild), reconcileChildrenIterator(
              returnFiber,
              currentFirstChild,
              newChild,
              lanes
            );
          }
          if (typeof newChild.then == "function")
            return reconcileChildFibersImpl(
              returnFiber,
              currentFirstChild,
              unwrapThenable(newChild),
              lanes
            );
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return reconcileChildFibersImpl(
              returnFiber,
              currentFirstChild,
              readContextDuringReconciliation(returnFiber, newChild),
              lanes
            );
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return typeof newChild == "string" && newChild !== "" || typeof newChild == "number" || typeof newChild == "bigint" ? (newChild = "" + newChild, currentFirstChild !== null && currentFirstChild.tag === 6 ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
      }
      return function(returnFiber, currentFirstChild, newChild, lanes) {
        try {
          thenableIndexCounter$1 = 0;
          var firstChildFiber = reconcileChildFibersImpl(
            returnFiber,
            currentFirstChild,
            newChild,
            lanes
          );
          return thenableState$1 = null, firstChildFiber;
        } catch (x) {
          if (x === SuspenseException || x === SuspenseActionException) throw x;
          var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
          return fiber.lanes = lanes, fiber.return = returnFiber, fiber;
        }
      };
    }
    var reconcileChildFibers = createChildReconciler(!0), mountChildFibers = createChildReconciler(!1), hasForceUpdate = !1;
    function initializeUpdateQueue(fiber) {
      fiber.updateQueue = {
        baseState: fiber.memoizedState,
        firstBaseUpdate: null,
        lastBaseUpdate: null,
        shared: { pending: null, lanes: 0, hiddenCallbacks: null },
        callbacks: null
      };
    }
    function cloneUpdateQueue(current, workInProgress2) {
      current = current.updateQueue, workInProgress2.updateQueue === current && (workInProgress2.updateQueue = {
        baseState: current.baseState,
        firstBaseUpdate: current.firstBaseUpdate,
        lastBaseUpdate: current.lastBaseUpdate,
        shared: current.shared,
        callbacks: null
      });
    }
    function createUpdate(lane) {
      return { lane, tag: 0, payload: null, callback: null, next: null };
    }
    function enqueueUpdate(fiber, update, lane) {
      var updateQueue = fiber.updateQueue;
      if (updateQueue === null) return null;
      if (updateQueue = updateQueue.shared, (executionContext & 2) !== 0) {
        var pending = updateQueue.pending;
        return pending === null ? update.next = update : (update.next = pending.next, pending.next = update), updateQueue.pending = update, update = getRootForUpdatedFiber(fiber), markUpdateLaneFromFiberToRoot(fiber, null, lane), update;
      }
      return enqueueUpdate$1(fiber, updateQueue, update, lane), getRootForUpdatedFiber(fiber);
    }
    function entangleTransitions(root2, fiber, lane) {
      if (fiber = fiber.updateQueue, fiber !== null && (fiber = fiber.shared, (lane & 4194048) !== 0)) {
        var queueLanes = fiber.lanes;
        queueLanes &= root2.pendingLanes, lane |= queueLanes, fiber.lanes = lane, markRootEntangled(root2, lane);
      }
    }
    function enqueueCapturedUpdate(workInProgress2, capturedUpdate) {
      var queue = workInProgress2.updateQueue, current = workInProgress2.alternate;
      if (current !== null && (current = current.updateQueue, queue === current)) {
        var newFirst = null, newLast = null;
        if (queue = queue.firstBaseUpdate, queue !== null) {
          do {
            var clone = {
              lane: queue.lane,
              tag: queue.tag,
              payload: queue.payload,
              callback: null,
              next: null
            };
            newLast === null ? newFirst = newLast = clone : newLast = newLast.next = clone, queue = queue.next;
          } while (queue !== null);
          newLast === null ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
        } else newFirst = newLast = capturedUpdate;
        queue = {
          baseState: current.baseState,
          firstBaseUpdate: newFirst,
          lastBaseUpdate: newLast,
          shared: current.shared,
          callbacks: current.callbacks
        }, workInProgress2.updateQueue = queue;
        return;
      }
      workInProgress2 = queue.lastBaseUpdate, workInProgress2 === null ? queue.firstBaseUpdate = capturedUpdate : workInProgress2.next = capturedUpdate, queue.lastBaseUpdate = capturedUpdate;
    }
    var didReadFromEntangledAsyncAction = !1;
    function suspendIfUpdateReadFromEntangledAsyncAction() {
      if (didReadFromEntangledAsyncAction) {
        var entangledActionThenable = currentEntangledActionThenable;
        if (entangledActionThenable !== null) throw entangledActionThenable;
      }
    }
    function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes2) {
      didReadFromEntangledAsyncAction = !1;
      var queue = workInProgress$jscomp$0.updateQueue;
      hasForceUpdate = !1;
      var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
      if (pendingQueue !== null) {
        queue.shared.pending = null;
        var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
        lastPendingUpdate.next = null, lastBaseUpdate === null ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate, lastBaseUpdate = lastPendingUpdate;
        var current = workInProgress$jscomp$0.alternate;
        current !== null && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (pendingQueue === null ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
      }
      if (firstBaseUpdate !== null) {
        var newState = queue.baseState;
        lastBaseUpdate = 0, current = firstPendingUpdate = lastPendingUpdate = null, pendingQueue = firstBaseUpdate;
        do {
          var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
          if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes2 & updateLane) === updateLane) {
            updateLane !== 0 && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = !0), current !== null && (current = current.next = {
              lane: 0,
              tag: pendingQueue.tag,
              payload: pendingQueue.payload,
              callback: null,
              next: null
            });
            a: {
              var workInProgress2 = workInProgress$jscomp$0, update = pendingQueue;
              updateLane = props;
              var instance = instance$jscomp$0;
              switch (update.tag) {
                case 1:
                  if (workInProgress2 = update.payload, typeof workInProgress2 == "function") {
                    newState = workInProgress2.call(instance, newState, updateLane);
                    break a;
                  }
                  newState = workInProgress2;
                  break a;
                case 3:
                  workInProgress2.flags = workInProgress2.flags & -65537 | 128;
                case 0:
                  if (workInProgress2 = update.payload, updateLane = typeof workInProgress2 == "function" ? workInProgress2.call(instance, newState, updateLane) : workInProgress2, updateLane == null) break a;
                  newState = assign({}, newState, updateLane);
                  break a;
                case 2:
                  hasForceUpdate = !0;
              }
            }
            updateLane = pendingQueue.callback, updateLane !== null && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, isHiddenUpdate === null ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
          } else
            isHiddenUpdate = {
              lane: updateLane,
              tag: pendingQueue.tag,
              payload: pendingQueue.payload,
              callback: pendingQueue.callback,
              next: null
            }, current === null ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
          if (pendingQueue = pendingQueue.next, pendingQueue === null) {
            if (pendingQueue = queue.shared.pending, pendingQueue === null)
              break;
            isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
          }
        } while (!0);
        current === null && (lastPendingUpdate = newState), queue.baseState = lastPendingUpdate, queue.firstBaseUpdate = firstPendingUpdate, queue.lastBaseUpdate = current, firstBaseUpdate === null && (queue.shared.lanes = 0), workInProgressRootSkippedLanes |= lastBaseUpdate, workInProgress$jscomp$0.lanes = lastBaseUpdate, workInProgress$jscomp$0.memoizedState = newState;
      }
    }
    function callCallback(callback, context) {
      if (typeof callback != "function")
        throw Error(formatProdErrorMessage(191, callback));
      callback.call(context);
    }
    function commitCallbacks(updateQueue, context) {
      var callbacks = updateQueue.callbacks;
      if (callbacks !== null)
        for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++)
          callCallback(callbacks[updateQueue], context);
    }
    var currentTreeHiddenStackCursor = createCursor(null), prevEntangledRenderLanesCursor = createCursor(0);
    function pushHiddenContext(fiber, context) {
      fiber = entangledRenderLanes, push(prevEntangledRenderLanesCursor, fiber), push(currentTreeHiddenStackCursor, context), entangledRenderLanes = fiber | context.baseLanes;
    }
    function reuseHiddenContextOnStack() {
      push(prevEntangledRenderLanesCursor, entangledRenderLanes), push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
    }
    function popHiddenContext() {
      entangledRenderLanes = prevEntangledRenderLanesCursor.current, pop(currentTreeHiddenStackCursor), pop(prevEntangledRenderLanesCursor);
    }
    var suspenseHandlerStackCursor = createCursor(null), shellBoundary = null;
    function pushPrimaryTreeSuspenseHandler(handler) {
      var current = handler.alternate;
      push(suspenseStackCursor, suspenseStackCursor.current & 1), push(suspenseHandlerStackCursor, handler), shellBoundary === null && (current === null || currentTreeHiddenStackCursor.current !== null || current.memoizedState !== null) && (shellBoundary = handler);
    }
    function pushDehydratedActivitySuspenseHandler(fiber) {
      push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), shellBoundary === null && (shellBoundary = fiber);
    }
    function pushOffscreenSuspenseHandler(fiber) {
      fiber.tag === 22 ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), shellBoundary === null && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack(fiber);
    }
    function reuseSuspenseHandlerOnStack() {
      push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
    }
    function popSuspenseHandler(fiber) {
      pop(suspenseHandlerStackCursor), shellBoundary === fiber && (shellBoundary = null), pop(suspenseStackCursor);
    }
    var suspenseStackCursor = createCursor(0);
    function findFirstSuspended(row2) {
      for (var node = row2; node !== null; ) {
        if (node.tag === 13) {
          var state = node.memoizedState;
          if (state !== null && (state = state.dehydrated, state === null || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state)))
            return node;
        } else if (node.tag === 19 && (node.memoizedProps.revealOrder === "forwards" || node.memoizedProps.revealOrder === "backwards" || node.memoizedProps.revealOrder === "unstable_legacy-backwards" || node.memoizedProps.revealOrder === "together")) {
          if ((node.flags & 128) !== 0) return node;
        } else if (node.child !== null) {
          node.child.return = node, node = node.child;
          continue;
        }
        if (node === row2) break;
        for (; node.sibling === null; ) {
          if (node.return === null || node.return === row2) return null;
          node = node.return;
        }
        node.sibling.return = node.return, node = node.sibling;
      }
      return null;
    }
    var renderLanes = 0, currentlyRenderingFiber = null, currentHook = null, workInProgressHook = null, didScheduleRenderPhaseUpdate = !1, didScheduleRenderPhaseUpdateDuringThisPass = !1, shouldDoubleInvokeUserFnsInHooksDEV = !1, localIdCounter = 0, thenableIndexCounter = 0, thenableState = null, globalClientIdCounter = 0;
    function throwInvalidHookError() {
      throw Error(formatProdErrorMessage(321));
    }
    function areHookInputsEqual(nextDeps, prevDeps) {
      if (prevDeps === null) return !1;
      for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++)
        if (!objectIs(nextDeps[i], prevDeps[i])) return !1;
      return !0;
    }
    function renderWithHooks(current, workInProgress2, Component, props, secondArg, nextRenderLanes) {
      return renderLanes = nextRenderLanes, currentlyRenderingFiber = workInProgress2, workInProgress2.memoizedState = null, workInProgress2.updateQueue = null, workInProgress2.lanes = 0, ReactSharedInternals.H = current === null || current.memoizedState === null ? HooksDispatcherOnMount : HooksDispatcherOnUpdate, shouldDoubleInvokeUserFnsInHooksDEV = !1, nextRenderLanes = Component(props, secondArg), shouldDoubleInvokeUserFnsInHooksDEV = !1, didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(
        workInProgress2,
        Component,
        props,
        secondArg
      )), finishRenderingHooks(current), nextRenderLanes;
    }
    function finishRenderingHooks(current) {
      ReactSharedInternals.H = ContextOnlyDispatcher;
      var didRenderTooFewHooks = currentHook !== null && currentHook.next !== null;
      if (renderLanes = 0, workInProgressHook = currentHook = currentlyRenderingFiber = null, didScheduleRenderPhaseUpdate = !1, thenableIndexCounter = 0, thenableState = null, didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
      current === null || didReceiveUpdate || (current = current.dependencies, current !== null && checkIfContextChanged(current) && (didReceiveUpdate = !0));
    }
    function renderWithHooksAgain(workInProgress2, Component, props, secondArg) {
      currentlyRenderingFiber = workInProgress2;
      var numberOfReRenders = 0;
      do {
        if (didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null), thenableIndexCounter = 0, didScheduleRenderPhaseUpdateDuringThisPass = !1, 25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
        if (numberOfReRenders += 1, workInProgressHook = currentHook = null, workInProgress2.updateQueue != null) {
          var children = workInProgress2.updateQueue;
          children.lastEffect = null, children.events = null, children.stores = null, children.memoCache != null && (children.memoCache.index = 0);
        }
        ReactSharedInternals.H = HooksDispatcherOnRerender, children = Component(props, secondArg);
      } while (didScheduleRenderPhaseUpdateDuringThisPass);
      return children;
    }
    function TransitionAwareHostComponent() {
      var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
      return maybeThenable = typeof maybeThenable.then == "function" ? useThenable(maybeThenable) : maybeThenable, dispatcher = dispatcher.useState()[0], (currentHook !== null ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024), maybeThenable;
    }
    function checkDidRenderIdHook() {
      var didRenderIdHook = localIdCounter !== 0;
      return localIdCounter = 0, didRenderIdHook;
    }
    function bailoutHooks(current, workInProgress2, lanes) {
      workInProgress2.updateQueue = current.updateQueue, workInProgress2.flags &= -2053, current.lanes &= ~lanes;
    }
    function resetHooksOnUnwind(workInProgress2) {
      if (didScheduleRenderPhaseUpdate) {
        for (workInProgress2 = workInProgress2.memoizedState; workInProgress2 !== null; ) {
          var queue = workInProgress2.queue;
          queue !== null && (queue.pending = null), workInProgress2 = workInProgress2.next;
        }
        didScheduleRenderPhaseUpdate = !1;
      }
      renderLanes = 0, workInProgressHook = currentHook = currentlyRenderingFiber = null, didScheduleRenderPhaseUpdateDuringThisPass = !1, thenableIndexCounter = localIdCounter = 0, thenableState = null;
    }
    function mountWorkInProgressHook() {
      var hook = {
        memoizedState: null,
        baseState: null,
        baseQueue: null,
        queue: null,
        next: null
      };
      return workInProgressHook === null ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook, workInProgressHook;
    }
    function updateWorkInProgressHook() {
      if (currentHook === null) {
        var nextCurrentHook = currentlyRenderingFiber.alternate;
        nextCurrentHook = nextCurrentHook !== null ? nextCurrentHook.memoizedState : null;
      } else nextCurrentHook = currentHook.next;
      var nextWorkInProgressHook = workInProgressHook === null ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
      if (nextWorkInProgressHook !== null)
        workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
      else {
        if (nextCurrentHook === null)
          throw currentlyRenderingFiber.alternate === null ? Error(formatProdErrorMessage(467)) : Error(formatProdErrorMessage(310));
        currentHook = nextCurrentHook, nextCurrentHook = {
          memoizedState: currentHook.memoizedState,
          baseState: currentHook.baseState,
          baseQueue: currentHook.baseQueue,
          queue: currentHook.queue,
          next: null
        }, workInProgressHook === null ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
      }
      return workInProgressHook;
    }
    function createFunctionComponentUpdateQueue() {
      return { lastEffect: null, events: null, stores: null, memoCache: null };
    }
    function useThenable(thenable) {
      var index2 = thenableIndexCounter;
      return thenableIndexCounter += 1, thenableState === null && (thenableState = []), thenable = trackUsedThenable(thenableState, thenable, index2), index2 = currentlyRenderingFiber, (workInProgressHook === null ? index2.memoizedState : workInProgressHook.next) === null && (index2 = index2.alternate, ReactSharedInternals.H = index2 === null || index2.memoizedState === null ? HooksDispatcherOnMount : HooksDispatcherOnUpdate), thenable;
    }
    function use(usable) {
      if (usable !== null && typeof usable == "object") {
        if (typeof usable.then == "function") return useThenable(usable);
        if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
      }
      throw Error(formatProdErrorMessage(438, String(usable)));
    }
    function useMemoCache(size) {
      var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
      if (updateQueue !== null && (memoCache = updateQueue.memoCache), memoCache == null) {
        var current = currentlyRenderingFiber.alternate;
        current !== null && (current = current.updateQueue, current !== null && (current = current.memoCache, current != null && (memoCache = {
          data: current.data.map(function(array) {
            return array.slice();
          }),
          index: 0
        })));
      }
      if (memoCache == null && (memoCache = { data: [], index: 0 }), updateQueue === null && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue), updateQueue.memoCache = memoCache, updateQueue = memoCache.data[memoCache.index], updateQueue === void 0)
        for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++)
          updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
      return memoCache.index++, updateQueue;
    }
    function basicStateReducer(state, action) {
      return typeof action == "function" ? action(state) : action;
    }
    function updateReducer(reducer) {
      var hook = updateWorkInProgressHook();
      return updateReducerImpl(hook, currentHook, reducer);
    }
    function updateReducerImpl(hook, current, reducer) {
      var queue = hook.queue;
      if (queue === null) throw Error(formatProdErrorMessage(311));
      queue.lastRenderedReducer = reducer;
      var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
      if (pendingQueue !== null) {
        if (baseQueue !== null) {
          var baseFirst = baseQueue.next;
          baseQueue.next = pendingQueue.next, pendingQueue.next = baseFirst;
        }
        current.baseQueue = baseQueue = pendingQueue, queue.pending = null;
      }
      if (pendingQueue = hook.baseState, baseQueue === null) hook.memoizedState = pendingQueue;
      else {
        current = baseQueue.next;
        var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$60 = !1;
        do {
          var updateLane = update.lane & -536870913;
          if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
            var revertLane = update.revertLane;
            if (revertLane === 0)
              newBaseQueueLast !== null && (newBaseQueueLast = newBaseQueueLast.next = {
                lane: 0,
                revertLane: 0,
                gesture: null,
                action: update.action,
                hasEagerState: update.hasEagerState,
                eagerState: update.eagerState,
                next: null
              }), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$60 = !0);
            else if ((renderLanes & revertLane) === revertLane) {
              update = update.next, revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$60 = !0);
              continue;
            } else
              updateLane = {
                lane: 0,
                revertLane: update.revertLane,
                gesture: null,
                action: update.action,
                hasEagerState: update.hasEagerState,
                eagerState: update.eagerState,
                next: null
              }, newBaseQueueLast === null ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
            updateLane = update.action, shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane), pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
          } else
            revertLane = {
              lane: updateLane,
              revertLane: update.revertLane,
              gesture: update.gesture,
              action: update.action,
              hasEagerState: update.hasEagerState,
              eagerState: update.eagerState,
              next: null
            }, newBaseQueueLast === null ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
          update = update.next;
        } while (update !== null && update !== current);
        if (newBaseQueueLast === null ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst, !objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = !0, didReadFromEntangledAsyncAction$60 && (reducer = currentEntangledActionThenable, reducer !== null)))
          throw reducer;
        hook.memoizedState = pendingQueue, hook.baseState = baseFirst, hook.baseQueue = newBaseQueueLast, queue.lastRenderedState = pendingQueue;
      }
      return baseQueue === null && (queue.lanes = 0), [hook.memoizedState, queue.dispatch];
    }
    function rerenderReducer(reducer) {
      var hook = updateWorkInProgressHook(), queue = hook.queue;
      if (queue === null) throw Error(formatProdErrorMessage(311));
      queue.lastRenderedReducer = reducer;
      var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
      if (lastRenderPhaseUpdate !== null) {
        queue.pending = null;
        var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
        do
          newState = reducer(newState, update.action), update = update.next;
        while (update !== lastRenderPhaseUpdate);
        objectIs(newState, hook.memoizedState) || (didReceiveUpdate = !0), hook.memoizedState = newState, hook.baseQueue === null && (hook.baseState = newState), queue.lastRenderedState = newState;
      }
      return [newState, dispatch];
    }
    function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
      var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
      if (isHydrating$jscomp$0) {
        if (getServerSnapshot === void 0) throw Error(formatProdErrorMessage(407));
        getServerSnapshot = getServerSnapshot();
      } else getServerSnapshot = getSnapshot();
      var snapshotChanged = !objectIs(
        (currentHook || hook).memoizedState,
        getServerSnapshot
      );
      if (snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = !0), hook = hook.queue, updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [
        subscribe
      ]), hook.getSnapshot !== getSnapshot || snapshotChanged || workInProgressHook !== null && workInProgressHook.memoizedState.tag & 1) {
        if (fiber.flags |= 2048, pushSimpleEffect(
          9,
          { destroy: void 0 },
          updateStoreInstance.bind(
            null,
            fiber,
            hook,
            getServerSnapshot,
            getSnapshot
          ),
          null
        ), workInProgressRoot === null) throw Error(formatProdErrorMessage(349));
        isHydrating$jscomp$0 || (renderLanes & 127) !== 0 || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
      }
      return getServerSnapshot;
    }
    function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
      fiber.flags |= 16384, fiber = { getSnapshot, value: renderedSnapshot }, getSnapshot = currentlyRenderingFiber.updateQueue, getSnapshot === null ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, renderedSnapshot === null ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
    }
    function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
      inst.value = nextSnapshot, inst.getSnapshot = getSnapshot, checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
    }
    function subscribeToStore(fiber, inst, subscribe) {
      return subscribe(function() {
        checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
      });
    }
    function checkIfSnapshotChanged(inst) {
      var latestGetSnapshot = inst.getSnapshot;
      inst = inst.value;
      try {
        var nextValue = latestGetSnapshot();
        return !objectIs(inst, nextValue);
      } catch {
        return !0;
      }
    }
    function forceStoreRerender(fiber) {
      var root2 = enqueueConcurrentRenderForLane(fiber, 2);
      root2 !== null && scheduleUpdateOnFiber(root2, fiber, 2);
    }
    function mountStateImpl(initialState) {
      var hook = mountWorkInProgressHook();
      if (typeof initialState == "function") {
        var initialStateInitializer = initialState;
        if (initialState = initialStateInitializer(), shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(!0);
          try {
            initialStateInitializer();
          } finally {
            setIsStrictModeForDevtools(!1);
          }
        }
      }
      return hook.memoizedState = hook.baseState = initialState, hook.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: basicStateReducer,
        lastRenderedState: initialState
      }, hook;
    }
    function updateOptimisticImpl(hook, current, passthrough, reducer) {
      return hook.baseState = passthrough, updateReducerImpl(
        hook,
        currentHook,
        typeof reducer == "function" ? reducer : basicStateReducer
      );
    }
    function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
      if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
      if (fiber = actionQueue.action, fiber !== null) {
        var actionNode = {
          payload,
          action: fiber,
          next: null,
          isTransition: !0,
          status: "pending",
          value: null,
          reason: null,
          listeners: [],
          then: function(listener) {
            actionNode.listeners.push(listener);
          }
        };
        ReactSharedInternals.T !== null ? setPendingState(!0) : actionNode.isTransition = !1, setState(actionNode), setPendingState = actionQueue.pending, setPendingState === null ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
      }
    }
    function runActionStateAction(actionQueue, node) {
      var action = node.action, payload = node.payload, prevState = actionQueue.state;
      if (node.isTransition) {
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        ReactSharedInternals.T = currentTransition;
        try {
          var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
          onStartTransitionFinish !== null && onStartTransitionFinish(currentTransition, returnValue), handleActionReturnValue(actionQueue, node, returnValue);
        } catch (error) {
          onActionError(actionQueue, node, error);
        } finally {
          prevTransition !== null && currentTransition.types !== null && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      } else
        try {
          prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
        } catch (error$66) {
          onActionError(actionQueue, node, error$66);
        }
    }
    function handleActionReturnValue(actionQueue, node, returnValue) {
      returnValue !== null && typeof returnValue == "object" && typeof returnValue.then == "function" ? returnValue.then(
        function(nextState) {
          onActionSuccess(actionQueue, node, nextState);
        },
        function(error) {
          return onActionError(actionQueue, node, error);
        }
      ) : onActionSuccess(actionQueue, node, returnValue);
    }
    function onActionSuccess(actionQueue, actionNode, nextState) {
      actionNode.status = "fulfilled", actionNode.value = nextState, notifyActionListeners(actionNode), actionQueue.state = nextState, actionNode = actionQueue.pending, actionNode !== null && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
    }
    function onActionError(actionQueue, actionNode, error) {
      var last = actionQueue.pending;
      if (actionQueue.pending = null, last !== null) {
        last = last.next;
        do
          actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
        while (actionNode !== last);
      }
      actionQueue.action = null;
    }
    function notifyActionListeners(actionNode) {
      actionNode = actionNode.listeners;
      for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
    }
    function actionStateReducer(oldState, newState) {
      return newState;
    }
    function mountActionState(action, initialStateProp) {
      if (isHydrating) {
        var ssrFormState = workInProgressRoot.formState;
        if (ssrFormState !== null) {
          a: {
            var JSCompiler_inline_result = currentlyRenderingFiber;
            if (isHydrating) {
              if (nextHydratableInstance) {
                b: {
                  for (var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance, inRootOrSingleton = rootOrSingletonContext; JSCompiler_inline_result$jscomp$0.nodeType !== 8; ) {
                    if (!inRootOrSingleton) {
                      JSCompiler_inline_result$jscomp$0 = null;
                      break b;
                    }
                    if (JSCompiler_inline_result$jscomp$0 = getNextHydratable(
                      JSCompiler_inline_result$jscomp$0.nextSibling
                    ), JSCompiler_inline_result$jscomp$0 === null) {
                      JSCompiler_inline_result$jscomp$0 = null;
                      break b;
                    }
                  }
                  inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data, JSCompiler_inline_result$jscomp$0 = inRootOrSingleton === "F!" || inRootOrSingleton === "F" ? JSCompiler_inline_result$jscomp$0 : null;
                }
                if (JSCompiler_inline_result$jscomp$0) {
                  nextHydratableInstance = getNextHydratable(
                    JSCompiler_inline_result$jscomp$0.nextSibling
                  ), JSCompiler_inline_result = JSCompiler_inline_result$jscomp$0.data === "F!";
                  break a;
                }
              }
              throwOnHydrationMismatch(JSCompiler_inline_result);
            }
            JSCompiler_inline_result = !1;
          }
          JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
        }
      }
      return ssrFormState = mountWorkInProgressHook(), ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp, JSCompiler_inline_result = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: actionStateReducer,
        lastRenderedState: initialStateProp
      }, ssrFormState.queue = JSCompiler_inline_result, ssrFormState = dispatchSetState.bind(
        null,
        currentlyRenderingFiber,
        JSCompiler_inline_result
      ), JSCompiler_inline_result.dispatch = ssrFormState, JSCompiler_inline_result = mountStateImpl(!1), inRootOrSingleton = dispatchOptimisticSetState.bind(
        null,
        currentlyRenderingFiber,
        !1,
        JSCompiler_inline_result.queue
      ), JSCompiler_inline_result = mountWorkInProgressHook(), JSCompiler_inline_result$jscomp$0 = {
        state: initialStateProp,
        dispatch: null,
        action,
        pending: null
      }, JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0, ssrFormState = dispatchActionState.bind(
        null,
        currentlyRenderingFiber,
        JSCompiler_inline_result$jscomp$0,
        inRootOrSingleton,
        ssrFormState
      ), JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState, JSCompiler_inline_result.memoizedState = action, [initialStateProp, ssrFormState, !1];
    }
    function updateActionState(action) {
      var stateHook = updateWorkInProgressHook();
      return updateActionStateImpl(stateHook, currentHook, action);
    }
    function updateActionStateImpl(stateHook, currentStateHook, action) {
      if (currentStateHook = updateReducerImpl(
        stateHook,
        currentStateHook,
        actionStateReducer
      )[0], stateHook = updateReducer(basicStateReducer)[0], typeof currentStateHook == "object" && currentStateHook !== null && typeof currentStateHook.then == "function")
        try {
          var state = useThenable(currentStateHook);
        } catch (x) {
          throw x === SuspenseException ? SuspenseActionException : x;
        }
      else state = currentStateHook;
      currentStateHook = updateWorkInProgressHook();
      var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
      return action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(
        9,
        { destroy: void 0 },
        actionStateActionEffect.bind(null, actionQueue, action),
        null
      )), [state, dispatch, stateHook];
    }
    function actionStateActionEffect(actionQueue, action) {
      actionQueue.action = action;
    }
    function rerenderActionState(action) {
      var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
      if (currentStateHook !== null)
        return updateActionStateImpl(stateHook, currentStateHook, action);
      updateWorkInProgressHook(), stateHook = stateHook.memoizedState, currentStateHook = updateWorkInProgressHook();
      var dispatch = currentStateHook.queue.dispatch;
      return currentStateHook.memoizedState = action, [stateHook, dispatch, !1];
    }
    function pushSimpleEffect(tag, inst, create, deps) {
      return tag = { tag, create, deps, inst, next: null }, inst = currentlyRenderingFiber.updateQueue, inst === null && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst), create = inst.lastEffect, create === null ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag), tag;
    }
    function updateRef() {
      return updateWorkInProgressHook().memoizedState;
    }
    function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
      var hook = mountWorkInProgressHook();
      currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(
        1 | hookFlags,
        { destroy: void 0 },
        create,
        deps === void 0 ? null : deps
      );
    }
    function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
      var hook = updateWorkInProgressHook();
      deps = deps === void 0 ? null : deps;
      var inst = hook.memoizedState.inst;
      currentHook !== null && deps !== null && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(
        1 | hookFlags,
        inst,
        create,
        deps
      ));
    }
    function mountEffect(create, deps) {
      mountEffectImpl(8390656, 8, create, deps);
    }
    function updateEffect(create, deps) {
      updateEffectImpl(2048, 8, create, deps);
    }
    function useEffectEventImpl(payload) {
      currentlyRenderingFiber.flags |= 4;
      var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
      if (componentUpdateQueue === null)
        componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
      else {
        var events = componentUpdateQueue.events;
        events === null ? componentUpdateQueue.events = [payload] : events.push(payload);
      }
    }
    function updateEvent(callback) {
      var ref = updateWorkInProgressHook().memoizedState;
      return useEffectEventImpl({ ref, nextImpl: callback }), function() {
        if ((executionContext & 2) !== 0) throw Error(formatProdErrorMessage(440));
        return ref.impl.apply(void 0, arguments);
      };
    }
    function updateInsertionEffect(create, deps) {
      return updateEffectImpl(4, 2, create, deps);
    }
    function updateLayoutEffect(create, deps) {
      return updateEffectImpl(4, 4, create, deps);
    }
    function imperativeHandleEffect(create, ref) {
      if (typeof ref == "function") {
        create = create();
        var refCleanup = ref(create);
        return function() {
          typeof refCleanup == "function" ? refCleanup() : ref(null);
        };
      }
      if (ref != null)
        return create = create(), ref.current = create, function() {
          ref.current = null;
        };
    }
    function updateImperativeHandle(ref, create, deps) {
      deps = deps != null ? deps.concat([ref]) : null, updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
    }
    function mountDebugValue() {
    }
    function updateCallback(callback, deps) {
      var hook = updateWorkInProgressHook();
      deps = deps === void 0 ? null : deps;
      var prevState = hook.memoizedState;
      return deps !== null && areHookInputsEqual(deps, prevState[1]) ? prevState[0] : (hook.memoizedState = [callback, deps], callback);
    }
    function updateMemo(nextCreate, deps) {
      var hook = updateWorkInProgressHook();
      deps = deps === void 0 ? null : deps;
      var prevState = hook.memoizedState;
      if (deps !== null && areHookInputsEqual(deps, prevState[1]))
        return prevState[0];
      if (prevState = nextCreate(), shouldDoubleInvokeUserFnsInHooksDEV) {
        setIsStrictModeForDevtools(!0);
        try {
          nextCreate();
        } finally {
          setIsStrictModeForDevtools(!1);
        }
      }
      return hook.memoizedState = [prevState, deps], prevState;
    }
    function mountDeferredValueImpl(hook, value, initialValue) {
      return initialValue === void 0 || (renderLanes & 1073741824) !== 0 && (workInProgressRootRenderLanes & 261930) === 0 ? hook.memoizedState = value : (hook.memoizedState = initialValue, hook = requestDeferredLane(), currentlyRenderingFiber.lanes |= hook, workInProgressRootSkippedLanes |= hook, initialValue);
    }
    function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
      return objectIs(value, prevValue) ? value : currentTreeHiddenStackCursor.current !== null ? (hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = !0), hook) : (renderLanes & 42) === 0 || (renderLanes & 1073741824) !== 0 && (workInProgressRootRenderLanes & 261930) === 0 ? (didReceiveUpdate = !0, hook.memoizedState = value) : (hook = requestDeferredLane(), currentlyRenderingFiber.lanes |= hook, workInProgressRootSkippedLanes |= hook, prevValue);
    }
    function startTransition(fiber, queue, pendingState, finishedState, callback) {
      var previousPriority = ReactDOMSharedInternals.p;
      ReactDOMSharedInternals.p = previousPriority !== 0 && 8 > previousPriority ? previousPriority : 8;
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      ReactSharedInternals.T = currentTransition, dispatchOptimisticSetState(fiber, !1, queue, pendingState);
      try {
        var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
        if (onStartTransitionFinish !== null && onStartTransitionFinish(currentTransition, returnValue), returnValue !== null && typeof returnValue == "object" && typeof returnValue.then == "function") {
          var thenableForFinishedState = chainThenableValue(
            returnValue,
            finishedState
          );
          dispatchSetStateInternal(
            fiber,
            queue,
            thenableForFinishedState,
            requestUpdateLane(fiber)
          );
        } else
          dispatchSetStateInternal(
            fiber,
            queue,
            finishedState,
            requestUpdateLane(fiber)
          );
      } catch (error) {
        dispatchSetStateInternal(
          fiber,
          queue,
          { then: function() {
          }, status: "rejected", reason: error },
          requestUpdateLane()
        );
      } finally {
        ReactDOMSharedInternals.p = previousPriority, prevTransition !== null && currentTransition.types !== null && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
      }
    }
    function noop() {
    }
    function startHostTransition(formFiber, pendingState, action, formData) {
      if (formFiber.tag !== 5) throw Error(formatProdErrorMessage(476));
      var queue = ensureFormComponentIsStateful(formFiber).queue;
      startTransition(
        formFiber,
        queue,
        pendingState,
        sharedNotPendingObject,
        action === null ? noop : function() {
          return requestFormReset$1(formFiber), action(formData);
        }
      );
    }
    function ensureFormComponentIsStateful(formFiber) {
      var existingStateHook = formFiber.memoizedState;
      if (existingStateHook !== null) return existingStateHook;
      existingStateHook = {
        memoizedState: sharedNotPendingObject,
        baseState: sharedNotPendingObject,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: basicStateReducer,
          lastRenderedState: sharedNotPendingObject
        },
        next: null
      };
      var initialResetState = {};
      return existingStateHook.next = {
        memoizedState: initialResetState,
        baseState: initialResetState,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: basicStateReducer,
          lastRenderedState: initialResetState
        },
        next: null
      }, formFiber.memoizedState = existingStateHook, formFiber = formFiber.alternate, formFiber !== null && (formFiber.memoizedState = existingStateHook), existingStateHook;
    }
    function requestFormReset$1(formFiber) {
      var stateHook = ensureFormComponentIsStateful(formFiber);
      stateHook.next === null && (stateHook = formFiber.alternate.memoizedState), dispatchSetStateInternal(
        formFiber,
        stateHook.next.queue,
        {},
        requestUpdateLane()
      );
    }
    function useHostTransitionStatus() {
      return readContext(HostTransitionContext);
    }
    function updateId() {
      return updateWorkInProgressHook().memoizedState;
    }
    function updateRefresh() {
      return updateWorkInProgressHook().memoizedState;
    }
    function refreshCache(fiber) {
      for (var provider = fiber.return; provider !== null; ) {
        switch (provider.tag) {
          case 24:
          case 3:
            var lane = requestUpdateLane();
            fiber = createUpdate(lane);
            var root$69 = enqueueUpdate(provider, fiber, lane);
            root$69 !== null && (scheduleUpdateOnFiber(root$69, provider, lane), entangleTransitions(root$69, provider, lane)), provider = { cache: createCache() }, fiber.payload = provider;
            return;
        }
        provider = provider.return;
      }
    }
    function dispatchReducerAction(fiber, queue, action) {
      var lane = requestUpdateLane();
      action = {
        lane,
        revertLane: 0,
        gesture: null,
        action,
        hasEagerState: !1,
        eagerState: null,
        next: null
      }, isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), action !== null && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
    }
    function dispatchSetState(fiber, queue, action) {
      var lane = requestUpdateLane();
      dispatchSetStateInternal(fiber, queue, action, lane);
    }
    function dispatchSetStateInternal(fiber, queue, action, lane) {
      var update = {
        lane,
        revertLane: 0,
        gesture: null,
        action,
        hasEagerState: !1,
        eagerState: null,
        next: null
      };
      if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
      else {
        var alternate = fiber.alternate;
        if (fiber.lanes === 0 && (alternate === null || alternate.lanes === 0) && (alternate = queue.lastRenderedReducer, alternate !== null))
          try {
            var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
            if (update.hasEagerState = !0, update.eagerState = eagerState, objectIs(eagerState, currentState))
              return enqueueUpdate$1(fiber, queue, update, 0), workInProgressRoot === null && finishQueueingConcurrentUpdates(), !1;
          } catch {
          }
        if (action = enqueueConcurrentHookUpdate(fiber, queue, update, lane), action !== null)
          return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), !0;
      }
      return !1;
    }
    function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
      if (action = {
        lane: 2,
        revertLane: requestTransitionLane(),
        gesture: null,
        action,
        hasEagerState: !1,
        eagerState: null,
        next: null
      }, isRenderPhaseUpdate(fiber)) {
        if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
      } else
        throwIfDuringRender = enqueueConcurrentHookUpdate(
          fiber,
          queue,
          action,
          2
        ), throwIfDuringRender !== null && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
    }
    function isRenderPhaseUpdate(fiber) {
      var alternate = fiber.alternate;
      return fiber === currentlyRenderingFiber || alternate !== null && alternate === currentlyRenderingFiber;
    }
    function enqueueRenderPhaseUpdate(queue, update) {
      didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = !0;
      var pending = queue.pending;
      pending === null ? update.next = update : (update.next = pending.next, pending.next = update), queue.pending = update;
    }
    function entangleTransitionUpdate(root2, queue, lane) {
      if ((lane & 4194048) !== 0) {
        var queueLanes = queue.lanes;
        queueLanes &= root2.pendingLanes, lane |= queueLanes, queue.lanes = lane, markRootEntangled(root2, lane);
      }
    }
    var ContextOnlyDispatcher = {
      readContext,
      use,
      useCallback: throwInvalidHookError,
      useContext: throwInvalidHookError,
      useEffect: throwInvalidHookError,
      useImperativeHandle: throwInvalidHookError,
      useLayoutEffect: throwInvalidHookError,
      useInsertionEffect: throwInvalidHookError,
      useMemo: throwInvalidHookError,
      useReducer: throwInvalidHookError,
      useRef: throwInvalidHookError,
      useState: throwInvalidHookError,
      useDebugValue: throwInvalidHookError,
      useDeferredValue: throwInvalidHookError,
      useTransition: throwInvalidHookError,
      useSyncExternalStore: throwInvalidHookError,
      useId: throwInvalidHookError,
      useHostTransitionStatus: throwInvalidHookError,
      useFormState: throwInvalidHookError,
      useActionState: throwInvalidHookError,
      useOptimistic: throwInvalidHookError,
      useMemoCache: throwInvalidHookError,
      useCacheRefresh: throwInvalidHookError
    };
    ContextOnlyDispatcher.useEffectEvent = throwInvalidHookError;
    var HooksDispatcherOnMount = {
      readContext,
      use,
      useCallback: function(callback, deps) {
        return mountWorkInProgressHook().memoizedState = [
          callback,
          deps === void 0 ? null : deps
        ], callback;
      },
      useContext: readContext,
      useEffect: mountEffect,
      useImperativeHandle: function(ref, create, deps) {
        deps = deps != null ? deps.concat([ref]) : null, mountEffectImpl(
          4194308,
          4,
          imperativeHandleEffect.bind(null, create, ref),
          deps
        );
      },
      useLayoutEffect: function(create, deps) {
        return mountEffectImpl(4194308, 4, create, deps);
      },
      useInsertionEffect: function(create, deps) {
        mountEffectImpl(4, 2, create, deps);
      },
      useMemo: function(nextCreate, deps) {
        var hook = mountWorkInProgressHook();
        deps = deps === void 0 ? null : deps;
        var nextValue = nextCreate();
        if (shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(!0);
          try {
            nextCreate();
          } finally {
            setIsStrictModeForDevtools(!1);
          }
        }
        return hook.memoizedState = [nextValue, deps], nextValue;
      },
      useReducer: function(reducer, initialArg, init) {
        var hook = mountWorkInProgressHook();
        if (init !== void 0) {
          var initialState = init(initialArg);
          if (shouldDoubleInvokeUserFnsInHooksDEV) {
            setIsStrictModeForDevtools(!0);
            try {
              init(initialArg);
            } finally {
              setIsStrictModeForDevtools(!1);
            }
          }
        } else initialState = initialArg;
        return hook.memoizedState = hook.baseState = initialState, reducer = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: reducer,
          lastRenderedState: initialState
        }, hook.queue = reducer, reducer = reducer.dispatch = dispatchReducerAction.bind(
          null,
          currentlyRenderingFiber,
          reducer
        ), [hook.memoizedState, reducer];
      },
      useRef: function(initialValue) {
        var hook = mountWorkInProgressHook();
        return initialValue = { current: initialValue }, hook.memoizedState = initialValue;
      },
      useState: function(initialState) {
        initialState = mountStateImpl(initialState);
        var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
        return queue.dispatch = dispatch, [initialState.memoizedState, dispatch];
      },
      useDebugValue: mountDebugValue,
      useDeferredValue: function(value, initialValue) {
        var hook = mountWorkInProgressHook();
        return mountDeferredValueImpl(hook, value, initialValue);
      },
      useTransition: function() {
        var stateHook = mountStateImpl(!1);
        return stateHook = startTransition.bind(
          null,
          currentlyRenderingFiber,
          stateHook.queue,
          !0,
          !1
        ), mountWorkInProgressHook().memoizedState = stateHook, [!1, stateHook];
      },
      useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
        var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
        if (isHydrating) {
          if (getServerSnapshot === void 0)
            throw Error(formatProdErrorMessage(407));
          getServerSnapshot = getServerSnapshot();
        } else {
          if (getServerSnapshot = getSnapshot(), workInProgressRoot === null)
            throw Error(formatProdErrorMessage(349));
          (workInProgressRootRenderLanes & 127) !== 0 || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
        }
        hook.memoizedState = getServerSnapshot;
        var inst = { value: getServerSnapshot, getSnapshot };
        return hook.queue = inst, mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [
          subscribe
        ]), fiber.flags |= 2048, pushSimpleEffect(
          9,
          { destroy: void 0 },
          updateStoreInstance.bind(
            null,
            fiber,
            inst,
            getServerSnapshot,
            getSnapshot
          ),
          null
        ), getServerSnapshot;
      },
      useId: function() {
        var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
        if (isHydrating) {
          var JSCompiler_inline_result = treeContextOverflow, idWithLeadingBit = treeContextId;
          JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result, identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result, JSCompiler_inline_result = localIdCounter++, 0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32)), identifierPrefix += "_";
        } else
          JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
        return hook.memoizedState = identifierPrefix;
      },
      useHostTransitionStatus,
      useFormState: mountActionState,
      useActionState: mountActionState,
      useOptimistic: function(passthrough) {
        var hook = mountWorkInProgressHook();
        hook.memoizedState = hook.baseState = passthrough;
        var queue = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: null,
          lastRenderedState: null
        };
        return hook.queue = queue, hook = dispatchOptimisticSetState.bind(
          null,
          currentlyRenderingFiber,
          !0,
          queue
        ), queue.dispatch = hook, [passthrough, hook];
      },
      useMemoCache,
      useCacheRefresh: function() {
        return mountWorkInProgressHook().memoizedState = refreshCache.bind(
          null,
          currentlyRenderingFiber
        );
      },
      useEffectEvent: function(callback) {
        var hook = mountWorkInProgressHook(), ref = { impl: callback };
        return hook.memoizedState = ref, function() {
          if ((executionContext & 2) !== 0)
            throw Error(formatProdErrorMessage(440));
          return ref.impl.apply(void 0, arguments);
        };
      }
    }, HooksDispatcherOnUpdate = {
      readContext,
      use,
      useCallback: updateCallback,
      useContext: readContext,
      useEffect: updateEffect,
      useImperativeHandle: updateImperativeHandle,
      useInsertionEffect: updateInsertionEffect,
      useLayoutEffect: updateLayoutEffect,
      useMemo: updateMemo,
      useReducer: updateReducer,
      useRef: updateRef,
      useState: function() {
        return updateReducer(basicStateReducer);
      },
      useDebugValue: mountDebugValue,
      useDeferredValue: function(value, initialValue) {
        var hook = updateWorkInProgressHook();
        return updateDeferredValueImpl(
          hook,
          currentHook.memoizedState,
          value,
          initialValue
        );
      },
      useTransition: function() {
        var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
        return [
          typeof booleanOrThenable == "boolean" ? booleanOrThenable : useThenable(booleanOrThenable),
          start
        ];
      },
      useSyncExternalStore: updateSyncExternalStore,
      useId: updateId,
      useHostTransitionStatus,
      useFormState: updateActionState,
      useActionState: updateActionState,
      useOptimistic: function(passthrough, reducer) {
        var hook = updateWorkInProgressHook();
        return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
      },
      useMemoCache,
      useCacheRefresh: updateRefresh
    };
    HooksDispatcherOnUpdate.useEffectEvent = updateEvent;
    var HooksDispatcherOnRerender = {
      readContext,
      use,
      useCallback: updateCallback,
      useContext: readContext,
      useEffect: updateEffect,
      useImperativeHandle: updateImperativeHandle,
      useInsertionEffect: updateInsertionEffect,
      useLayoutEffect: updateLayoutEffect,
      useMemo: updateMemo,
      useReducer: rerenderReducer,
      useRef: updateRef,
      useState: function() {
        return rerenderReducer(basicStateReducer);
      },
      useDebugValue: mountDebugValue,
      useDeferredValue: function(value, initialValue) {
        var hook = updateWorkInProgressHook();
        return currentHook === null ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(
          hook,
          currentHook.memoizedState,
          value,
          initialValue
        );
      },
      useTransition: function() {
        var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
        return [
          typeof booleanOrThenable == "boolean" ? booleanOrThenable : useThenable(booleanOrThenable),
          start
        ];
      },
      useSyncExternalStore: updateSyncExternalStore,
      useId: updateId,
      useHostTransitionStatus,
      useFormState: rerenderActionState,
      useActionState: rerenderActionState,
      useOptimistic: function(passthrough, reducer) {
        var hook = updateWorkInProgressHook();
        return currentHook !== null ? updateOptimisticImpl(hook, currentHook, passthrough, reducer) : (hook.baseState = passthrough, [passthrough, hook.queue.dispatch]);
      },
      useMemoCache,
      useCacheRefresh: updateRefresh
    };
    HooksDispatcherOnRerender.useEffectEvent = updateEvent;
    function applyDerivedStateFromProps(workInProgress2, ctor, getDerivedStateFromProps, nextProps) {
      ctor = workInProgress2.memoizedState, getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor), getDerivedStateFromProps = getDerivedStateFromProps == null ? ctor : assign({}, ctor, getDerivedStateFromProps), workInProgress2.memoizedState = getDerivedStateFromProps, workInProgress2.lanes === 0 && (workInProgress2.updateQueue.baseState = getDerivedStateFromProps);
    }
    var classComponentUpdater = {
      enqueueSetState: function(inst, payload, callback) {
        inst = inst._reactInternals;
        var lane = requestUpdateLane(), update = createUpdate(lane);
        update.payload = payload, callback != null && (update.callback = callback), payload = enqueueUpdate(inst, update, lane), payload !== null && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
      },
      enqueueReplaceState: function(inst, payload, callback) {
        inst = inst._reactInternals;
        var lane = requestUpdateLane(), update = createUpdate(lane);
        update.tag = 1, update.payload = payload, callback != null && (update.callback = callback), payload = enqueueUpdate(inst, update, lane), payload !== null && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
      },
      enqueueForceUpdate: function(inst, callback) {
        inst = inst._reactInternals;
        var lane = requestUpdateLane(), update = createUpdate(lane);
        update.tag = 2, callback != null && (update.callback = callback), callback = enqueueUpdate(inst, update, lane), callback !== null && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
      }
    };
    function checkShouldComponentUpdate(workInProgress2, ctor, oldProps, newProps, oldState, newState, nextContext) {
      return workInProgress2 = workInProgress2.stateNode, typeof workInProgress2.shouldComponentUpdate == "function" ? workInProgress2.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : !0;
    }
    function callComponentWillReceiveProps(workInProgress2, instance, newProps, nextContext) {
      workInProgress2 = instance.state, typeof instance.componentWillReceiveProps == "function" && instance.componentWillReceiveProps(newProps, nextContext), typeof instance.UNSAFE_componentWillReceiveProps == "function" && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext), instance.state !== workInProgress2 && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
    }
    function resolveClassComponentProps(Component, baseProps) {
      var newProps = baseProps;
      if ("ref" in baseProps) {
        newProps = {};
        for (var propName in baseProps)
          propName !== "ref" && (newProps[propName] = baseProps[propName]);
      }
      if (Component = Component.defaultProps) {
        newProps === baseProps && (newProps = assign({}, newProps));
        for (var propName$73 in Component)
          newProps[propName$73] === void 0 && (newProps[propName$73] = Component[propName$73]);
      }
      return newProps;
    }
    function defaultOnUncaughtError(error) {
      reportGlobalError(error);
    }
    function defaultOnCaughtError(error) {
      console.error(error);
    }
    function defaultOnRecoverableError(error) {
      reportGlobalError(error);
    }
    function logUncaughtError(root2, errorInfo) {
      try {
        var onUncaughtError = root2.onUncaughtError;
        onUncaughtError(errorInfo.value, { componentStack: errorInfo.stack });
      } catch (e$74) {
        setTimeout(function() {
          throw e$74;
        });
      }
    }
    function logCaughtError(root2, boundary, errorInfo) {
      try {
        var onCaughtError = root2.onCaughtError;
        onCaughtError(errorInfo.value, {
          componentStack: errorInfo.stack,
          errorBoundary: boundary.tag === 1 ? boundary.stateNode : null
        });
      } catch (e$75) {
        setTimeout(function() {
          throw e$75;
        });
      }
    }
    function createRootErrorUpdate(root2, errorInfo, lane) {
      return lane = createUpdate(lane), lane.tag = 3, lane.payload = { element: null }, lane.callback = function() {
        logUncaughtError(root2, errorInfo);
      }, lane;
    }
    function createClassErrorUpdate(lane) {
      return lane = createUpdate(lane), lane.tag = 3, lane;
    }
    function initializeClassErrorUpdate(update, root2, fiber, errorInfo) {
      var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
      if (typeof getDerivedStateFromError == "function") {
        var error = errorInfo.value;
        update.payload = function() {
          return getDerivedStateFromError(error);
        }, update.callback = function() {
          logCaughtError(root2, fiber, errorInfo);
        };
      }
      var inst = fiber.stateNode;
      inst !== null && typeof inst.componentDidCatch == "function" && (update.callback = function() {
        logCaughtError(root2, fiber, errorInfo), typeof getDerivedStateFromError != "function" && (legacyErrorBoundariesThatAlreadyFailed === null ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
        var stack = errorInfo.stack;
        this.componentDidCatch(errorInfo.value, {
          componentStack: stack !== null ? stack : ""
        });
      });
    }
    function throwException(root2, returnFiber, sourceFiber, value, rootRenderLanes) {
      if (sourceFiber.flags |= 32768, value !== null && typeof value == "object" && typeof value.then == "function") {
        if (returnFiber = sourceFiber.alternate, returnFiber !== null && propagateParentContextChanges(
          returnFiber,
          sourceFiber,
          rootRenderLanes,
          !0
        ), sourceFiber = suspenseHandlerStackCursor.current, sourceFiber !== null) {
          switch (sourceFiber.tag) {
            case 31:
            case 13:
              return shellBoundary === null ? renderDidSuspendDelayIfPossible() : sourceFiber.alternate === null && workInProgressRootExitStatus === 0 && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, returnFiber === null ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root2, value, rootRenderLanes)), !1;
            case 22:
              return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, returnFiber === null ? (returnFiber = {
                transitions: null,
                markerInstances: null,
                retryQueue: /* @__PURE__ */ new Set([value])
              }, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, sourceFiber === null ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root2, value, rootRenderLanes)), !1;
          }
          throw Error(formatProdErrorMessage(435, sourceFiber.tag));
        }
        return attachPingListener(root2, value, rootRenderLanes), renderDidSuspendDelayIfPossible(), !1;
      }
      if (isHydrating)
        return returnFiber = suspenseHandlerStackCursor.current, returnFiber !== null ? ((returnFiber.flags & 65536) === 0 && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root2 = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root2, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), {
          cause: value
        }), queueHydrationError(
          createCapturedValueAtFiber(returnFiber, sourceFiber)
        )), root2 = root2.current.alternate, root2.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root2.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(
          root2.stateNode,
          value,
          rootRenderLanes
        ), enqueueCapturedUpdate(root2, rootRenderLanes), workInProgressRootExitStatus !== 4 && (workInProgressRootExitStatus = 2)), !1;
      var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
      if (wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber), workInProgressRootConcurrentErrors === null ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError), workInProgressRootExitStatus !== 4 && (workInProgressRootExitStatus = 2), returnFiber === null) return !0;
      value = createCapturedValueAtFiber(value, sourceFiber), sourceFiber = returnFiber;
      do {
        switch (sourceFiber.tag) {
          case 3:
            return sourceFiber.flags |= 65536, root2 = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root2, root2 = createRootErrorUpdate(sourceFiber.stateNode, value, root2), enqueueCapturedUpdate(sourceFiber, root2), !1;
          case 1:
            if (returnFiber = sourceFiber.type, wrapperError = sourceFiber.stateNode, (sourceFiber.flags & 128) === 0 && (typeof returnFiber.getDerivedStateFromError == "function" || wrapperError !== null && typeof wrapperError.componentDidCatch == "function" && (legacyErrorBoundariesThatAlreadyFailed === null || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError))))
              return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(
                rootRenderLanes,
                root2,
                sourceFiber,
                value
              ), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), !1;
        }
        sourceFiber = sourceFiber.return;
      } while (sourceFiber !== null);
      return !1;
    }
    var SelectiveHydrationException = Error(formatProdErrorMessage(461)), didReceiveUpdate = !1;
    function reconcileChildren(current, workInProgress2, nextChildren, renderLanes2) {
      workInProgress2.child = current === null ? mountChildFibers(workInProgress2, null, nextChildren, renderLanes2) : reconcileChildFibers(
        workInProgress2,
        current.child,
        nextChildren,
        renderLanes2
      );
    }
    function updateForwardRef(current, workInProgress2, Component, nextProps, renderLanes2) {
      Component = Component.render;
      var ref = workInProgress2.ref;
      if ("ref" in nextProps) {
        var propsWithoutRef = {};
        for (var key in nextProps)
          key !== "ref" && (propsWithoutRef[key] = nextProps[key]);
      } else propsWithoutRef = nextProps;
      return prepareToReadContext(workInProgress2), nextProps = renderWithHooks(
        current,
        workInProgress2,
        Component,
        propsWithoutRef,
        ref,
        renderLanes2
      ), key = checkDidRenderIdHook(), current !== null && !didReceiveUpdate ? (bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2)) : (isHydrating && key && pushMaterializedTreeId(workInProgress2), workInProgress2.flags |= 1, reconcileChildren(current, workInProgress2, nextProps, renderLanes2), workInProgress2.child);
    }
    function updateMemoComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
      if (current === null) {
        var type = Component.type;
        return typeof type == "function" && !shouldConstruct(type) && type.defaultProps === void 0 && Component.compare === null ? (workInProgress2.tag = 15, workInProgress2.type = type, updateSimpleMemoComponent(
          current,
          workInProgress2,
          type,
          nextProps,
          renderLanes2
        )) : (current = createFiberFromTypeAndProps(
          Component.type,
          null,
          nextProps,
          workInProgress2,
          workInProgress2.mode,
          renderLanes2
        ), current.ref = workInProgress2.ref, current.return = workInProgress2, workInProgress2.child = current);
      }
      if (type = current.child, !checkScheduledUpdateOrContext(current, renderLanes2)) {
        var prevProps = type.memoizedProps;
        if (Component = Component.compare, Component = Component !== null ? Component : shallowEqual, Component(prevProps, nextProps) && current.ref === workInProgress2.ref)
          return bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
      }
      return workInProgress2.flags |= 1, current = createWorkInProgress(type, nextProps), current.ref = workInProgress2.ref, current.return = workInProgress2, workInProgress2.child = current;
    }
    function updateSimpleMemoComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
      if (current !== null) {
        var prevProps = current.memoizedProps;
        if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress2.ref)
          if (didReceiveUpdate = !1, workInProgress2.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes2))
            (current.flags & 131072) !== 0 && (didReceiveUpdate = !0);
          else
            return workInProgress2.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
      }
      return updateFunctionComponent(
        current,
        workInProgress2,
        Component,
        nextProps,
        renderLanes2
      );
    }
    function updateOffscreenComponent(current, workInProgress2, renderLanes2, nextProps) {
      var nextChildren = nextProps.children, prevState = current !== null ? current.memoizedState : null;
      if (current === null && workInProgress2.stateNode === null && (workInProgress2.stateNode = {
        _visibility: 1,
        _pendingMarkers: null,
        _retryCache: null,
        _transitions: null
      }), nextProps.mode === "hidden") {
        if ((workInProgress2.flags & 128) !== 0) {
          if (prevState = prevState !== null ? prevState.baseLanes | renderLanes2 : renderLanes2, current !== null) {
            for (nextProps = workInProgress2.child = current.child, nextChildren = 0; nextProps !== null; )
              nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
            nextProps = nextChildren & ~prevState;
          } else nextProps = 0, workInProgress2.child = null;
          return deferHiddenOffscreenComponent(
            current,
            workInProgress2,
            prevState,
            renderLanes2,
            nextProps
          );
        }
        if ((renderLanes2 & 536870912) !== 0)
          workInProgress2.memoizedState = { baseLanes: 0, cachePool: null }, current !== null && pushTransition(
            workInProgress2,
            prevState !== null ? prevState.cachePool : null
          ), prevState !== null ? pushHiddenContext(workInProgress2, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress2);
        else
          return nextProps = workInProgress2.lanes = 536870912, deferHiddenOffscreenComponent(
            current,
            workInProgress2,
            prevState !== null ? prevState.baseLanes | renderLanes2 : renderLanes2,
            renderLanes2,
            nextProps
          );
      } else
        prevState !== null ? (pushTransition(workInProgress2, prevState.cachePool), pushHiddenContext(workInProgress2, prevState), reuseSuspenseHandlerOnStack(workInProgress2), workInProgress2.memoizedState = null) : (current !== null && pushTransition(workInProgress2, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack(workInProgress2));
      return reconcileChildren(current, workInProgress2, nextChildren, renderLanes2), workInProgress2.child;
    }
    function bailoutOffscreenComponent(current, workInProgress2) {
      return current !== null && current.tag === 22 || workInProgress2.stateNode !== null || (workInProgress2.stateNode = {
        _visibility: 1,
        _pendingMarkers: null,
        _retryCache: null,
        _transitions: null
      }), workInProgress2.sibling;
    }
    function deferHiddenOffscreenComponent(current, workInProgress2, nextBaseLanes, renderLanes2, remainingChildLanes) {
      var JSCompiler_inline_result = peekCacheFromPool();
      return JSCompiler_inline_result = JSCompiler_inline_result === null ? null : { parent: CacheContext._currentValue, pool: JSCompiler_inline_result }, workInProgress2.memoizedState = {
        baseLanes: nextBaseLanes,
        cachePool: JSCompiler_inline_result
      }, current !== null && pushTransition(workInProgress2, null), reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress2), current !== null && propagateParentContextChanges(current, workInProgress2, renderLanes2, !0), workInProgress2.childLanes = remainingChildLanes, null;
    }
    function mountActivityChildren(workInProgress2, nextProps) {
      return nextProps = mountWorkInProgressOffscreenFiber(
        { mode: nextProps.mode, children: nextProps.children },
        workInProgress2.mode
      ), nextProps.ref = workInProgress2.ref, workInProgress2.child = nextProps, nextProps.return = workInProgress2, nextProps;
    }
    function retryActivityComponentWithoutHydrating(current, workInProgress2, renderLanes2) {
      return reconcileChildFibers(workInProgress2, current.child, null, renderLanes2), current = mountActivityChildren(workInProgress2, workInProgress2.pendingProps), current.flags |= 2, popSuspenseHandler(workInProgress2), workInProgress2.memoizedState = null, current;
    }
    function updateActivityComponent(current, workInProgress2, renderLanes2) {
      var nextProps = workInProgress2.pendingProps, didSuspend = (workInProgress2.flags & 128) !== 0;
      if (workInProgress2.flags &= -129, current === null) {
        if (isHydrating) {
          if (nextProps.mode === "hidden")
            return current = mountActivityChildren(workInProgress2, nextProps), workInProgress2.lanes = 536870912, bailoutOffscreenComponent(null, current);
          if (pushDehydratedActivitySuspenseHandler(workInProgress2), (current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(
            current,
            rootOrSingletonContext
          ), current = current !== null && current.data === "&" ? current : null, current !== null && (workInProgress2.memoizedState = {
            dehydrated: current,
            treeContext: treeContextProvider !== null ? { id: treeContextId, overflow: treeContextOverflow } : null,
            retryLane: 536870912,
            hydrationErrors: null
          }, renderLanes2 = createFiberFromDehydratedFragment(current), renderLanes2.return = workInProgress2, workInProgress2.child = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null)) : current = null, current === null) throw throwOnHydrationMismatch(workInProgress2);
          return workInProgress2.lanes = 536870912, null;
        }
        return mountActivityChildren(workInProgress2, nextProps);
      }
      var prevState = current.memoizedState;
      if (prevState !== null) {
        var dehydrated = prevState.dehydrated;
        if (pushDehydratedActivitySuspenseHandler(workInProgress2), didSuspend)
          if (workInProgress2.flags & 256)
            workInProgress2.flags &= -257, workInProgress2 = retryActivityComponentWithoutHydrating(
              current,
              workInProgress2,
              renderLanes2
            );
          else if (workInProgress2.memoizedState !== null)
            workInProgress2.child = current.child, workInProgress2.flags |= 128, workInProgress2 = null;
          else throw Error(formatProdErrorMessage(558));
        else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress2, renderLanes2, !1), didSuspend = (renderLanes2 & current.childLanes) !== 0, didReceiveUpdate || didSuspend) {
          if (nextProps = workInProgressRoot, nextProps !== null && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes2), dehydrated !== 0 && dehydrated !== prevState.retryLane))
            throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
          renderDidSuspendDelayIfPossible(), workInProgress2 = retryActivityComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        } else
          current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress2, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !1, current !== null && restoreSuspendedTreeContext(workInProgress2, current), workInProgress2 = mountActivityChildren(workInProgress2, nextProps), workInProgress2.flags |= 4096;
        return workInProgress2;
      }
      return current = createWorkInProgress(current.child, {
        mode: nextProps.mode,
        children: nextProps.children
      }), current.ref = workInProgress2.ref, workInProgress2.child = current, current.return = workInProgress2, current;
    }
    function markRef(current, workInProgress2) {
      var ref = workInProgress2.ref;
      if (ref === null)
        current !== null && current.ref !== null && (workInProgress2.flags |= 4194816);
      else {
        if (typeof ref != "function" && typeof ref != "object")
          throw Error(formatProdErrorMessage(284));
        (current === null || current.ref !== ref) && (workInProgress2.flags |= 4194816);
      }
    }
    function updateFunctionComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
      return prepareToReadContext(workInProgress2), Component = renderWithHooks(
        current,
        workInProgress2,
        Component,
        nextProps,
        void 0,
        renderLanes2
      ), nextProps = checkDidRenderIdHook(), current !== null && !didReceiveUpdate ? (bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2)) : (isHydrating && nextProps && pushMaterializedTreeId(workInProgress2), workInProgress2.flags |= 1, reconcileChildren(current, workInProgress2, Component, renderLanes2), workInProgress2.child);
    }
    function replayFunctionComponent(current, workInProgress2, nextProps, Component, secondArg, renderLanes2) {
      return prepareToReadContext(workInProgress2), workInProgress2.updateQueue = null, nextProps = renderWithHooksAgain(
        workInProgress2,
        Component,
        nextProps,
        secondArg
      ), finishRenderingHooks(current), Component = checkDidRenderIdHook(), current !== null && !didReceiveUpdate ? (bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2)) : (isHydrating && Component && pushMaterializedTreeId(workInProgress2), workInProgress2.flags |= 1, reconcileChildren(current, workInProgress2, nextProps, renderLanes2), workInProgress2.child);
    }
    function updateClassComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
      if (prepareToReadContext(workInProgress2), workInProgress2.stateNode === null) {
        var context = emptyContextObject, contextType = Component.contextType;
        typeof contextType == "object" && contextType !== null && (context = readContext(contextType)), context = new Component(nextProps, context), workInProgress2.memoizedState = context.state !== null && context.state !== void 0 ? context.state : null, context.updater = classComponentUpdater, workInProgress2.stateNode = context, context._reactInternals = workInProgress2, context = workInProgress2.stateNode, context.props = nextProps, context.state = workInProgress2.memoizedState, context.refs = {}, initializeUpdateQueue(workInProgress2), contextType = Component.contextType, context.context = typeof contextType == "object" && contextType !== null ? readContext(contextType) : emptyContextObject, context.state = workInProgress2.memoizedState, contextType = Component.getDerivedStateFromProps, typeof contextType == "function" && (applyDerivedStateFromProps(
          workInProgress2,
          Component,
          contextType,
          nextProps
        ), context.state = workInProgress2.memoizedState), typeof Component.getDerivedStateFromProps == "function" || typeof context.getSnapshotBeforeUpdate == "function" || typeof context.UNSAFE_componentWillMount != "function" && typeof context.componentWillMount != "function" || (contextType = context.state, typeof context.componentWillMount == "function" && context.componentWillMount(), typeof context.UNSAFE_componentWillMount == "function" && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress2, nextProps, context, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress2.memoizedState), typeof context.componentDidMount == "function" && (workInProgress2.flags |= 4194308), nextProps = !0;
      } else if (current === null) {
        context = workInProgress2.stateNode;
        var unresolvedOldProps = workInProgress2.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
        context.props = oldProps;
        var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
        contextType = emptyContextObject, typeof contextType$jscomp$0 == "object" && contextType$jscomp$0 !== null && (contextType = readContext(contextType$jscomp$0));
        var getDerivedStateFromProps = Component.getDerivedStateFromProps;
        contextType$jscomp$0 = typeof getDerivedStateFromProps == "function" || typeof context.getSnapshotBeforeUpdate == "function", unresolvedOldProps = workInProgress2.pendingProps !== unresolvedOldProps, contextType$jscomp$0 || typeof context.UNSAFE_componentWillReceiveProps != "function" && typeof context.componentWillReceiveProps != "function" || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(
          workInProgress2,
          context,
          nextProps,
          contextType
        ), hasForceUpdate = !1;
        var oldState = workInProgress2.memoizedState;
        context.state = oldState, processUpdateQueue(workInProgress2, nextProps, context, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction(), oldContext = workInProgress2.memoizedState, unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? (typeof getDerivedStateFromProps == "function" && (applyDerivedStateFromProps(
          workInProgress2,
          Component,
          getDerivedStateFromProps,
          nextProps
        ), oldContext = workInProgress2.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(
          workInProgress2,
          Component,
          oldProps,
          nextProps,
          oldState,
          oldContext,
          contextType
        )) ? (contextType$jscomp$0 || typeof context.UNSAFE_componentWillMount != "function" && typeof context.componentWillMount != "function" || (typeof context.componentWillMount == "function" && context.componentWillMount(), typeof context.UNSAFE_componentWillMount == "function" && context.UNSAFE_componentWillMount()), typeof context.componentDidMount == "function" && (workInProgress2.flags |= 4194308)) : (typeof context.componentDidMount == "function" && (workInProgress2.flags |= 4194308), workInProgress2.memoizedProps = nextProps, workInProgress2.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : (typeof context.componentDidMount == "function" && (workInProgress2.flags |= 4194308), nextProps = !1);
      } else {
        context = workInProgress2.stateNode, cloneUpdateQueue(current, workInProgress2), contextType = workInProgress2.memoizedProps, contextType$jscomp$0 = resolveClassComponentProps(Component, contextType), context.props = contextType$jscomp$0, getDerivedStateFromProps = workInProgress2.pendingProps, oldState = context.context, oldContext = Component.contextType, oldProps = emptyContextObject, typeof oldContext == "object" && oldContext !== null && (oldProps = readContext(oldContext)), unresolvedOldProps = Component.getDerivedStateFromProps, (oldContext = typeof unresolvedOldProps == "function" || typeof context.getSnapshotBeforeUpdate == "function") || typeof context.UNSAFE_componentWillReceiveProps != "function" && typeof context.componentWillReceiveProps != "function" || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(
          workInProgress2,
          context,
          nextProps,
          oldProps
        ), hasForceUpdate = !1, oldState = workInProgress2.memoizedState, context.state = oldState, processUpdateQueue(workInProgress2, nextProps, context, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction();
        var newState = workInProgress2.memoizedState;
        contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || current !== null && current.dependencies !== null && checkIfContextChanged(current.dependencies) ? (typeof unresolvedOldProps == "function" && (applyDerivedStateFromProps(
          workInProgress2,
          Component,
          unresolvedOldProps,
          nextProps
        ), newState = workInProgress2.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(
          workInProgress2,
          Component,
          contextType$jscomp$0,
          nextProps,
          oldState,
          newState,
          oldProps
        ) || current !== null && current.dependencies !== null && checkIfContextChanged(current.dependencies)) ? (oldContext || typeof context.UNSAFE_componentWillUpdate != "function" && typeof context.componentWillUpdate != "function" || (typeof context.componentWillUpdate == "function" && context.componentWillUpdate(nextProps, newState, oldProps), typeof context.UNSAFE_componentWillUpdate == "function" && context.UNSAFE_componentWillUpdate(
          nextProps,
          newState,
          oldProps
        )), typeof context.componentDidUpdate == "function" && (workInProgress2.flags |= 4), typeof context.getSnapshotBeforeUpdate == "function" && (workInProgress2.flags |= 1024)) : (typeof context.componentDidUpdate != "function" || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 4), typeof context.getSnapshotBeforeUpdate != "function" || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 1024), workInProgress2.memoizedProps = nextProps, workInProgress2.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : (typeof context.componentDidUpdate != "function" || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 4), typeof context.getSnapshotBeforeUpdate != "function" || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 1024), nextProps = !1);
      }
      return context = nextProps, markRef(current, workInProgress2), nextProps = (workInProgress2.flags & 128) !== 0, context || nextProps ? (context = workInProgress2.stateNode, Component = nextProps && typeof Component.getDerivedStateFromError != "function" ? null : context.render(), workInProgress2.flags |= 1, current !== null && nextProps ? (workInProgress2.child = reconcileChildFibers(
        workInProgress2,
        current.child,
        null,
        renderLanes2
      ), workInProgress2.child = reconcileChildFibers(
        workInProgress2,
        null,
        Component,
        renderLanes2
      )) : reconcileChildren(current, workInProgress2, Component, renderLanes2), workInProgress2.memoizedState = context.state, current = workInProgress2.child) : current = bailoutOnAlreadyFinishedWork(
        current,
        workInProgress2,
        renderLanes2
      ), current;
    }
    function mountHostRootWithoutHydrating(current, workInProgress2, nextChildren, renderLanes2) {
      return resetHydrationState(), workInProgress2.flags |= 256, reconcileChildren(current, workInProgress2, nextChildren, renderLanes2), workInProgress2.child;
    }
    var SUSPENDED_MARKER = {
      dehydrated: null,
      treeContext: null,
      retryLane: 0,
      hydrationErrors: null
    };
    function mountSuspenseOffscreenState(renderLanes2) {
      return { baseLanes: renderLanes2, cachePool: getSuspendedCache() };
    }
    function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes2) {
      return current = current !== null ? current.childLanes & ~renderLanes2 : 0, primaryTreeDidDefer && (current |= workInProgressDeferredLane), current;
    }
    function updateSuspenseComponent(current, workInProgress2, renderLanes2) {
      var nextProps = workInProgress2.pendingProps, showFallback = !1, didSuspend = (workInProgress2.flags & 128) !== 0, JSCompiler_temp;
      if ((JSCompiler_temp = didSuspend) || (JSCompiler_temp = current !== null && current.memoizedState === null ? !1 : (suspenseStackCursor.current & 2) !== 0), JSCompiler_temp && (showFallback = !0, workInProgress2.flags &= -129), JSCompiler_temp = (workInProgress2.flags & 32) !== 0, workInProgress2.flags &= -33, current === null) {
        if (isHydrating) {
          if (showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress2) : reuseSuspenseHandlerOnStack(workInProgress2), (current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(
            current,
            rootOrSingletonContext
          ), current = current !== null && current.data !== "&" ? current : null, current !== null && (workInProgress2.memoizedState = {
            dehydrated: current,
            treeContext: treeContextProvider !== null ? { id: treeContextId, overflow: treeContextOverflow } : null,
            retryLane: 536870912,
            hydrationErrors: null
          }, renderLanes2 = createFiberFromDehydratedFragment(current), renderLanes2.return = workInProgress2, workInProgress2.child = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null)) : current = null, current === null) throw throwOnHydrationMismatch(workInProgress2);
          return isSuspenseInstanceFallback(current) ? workInProgress2.lanes = 32 : workInProgress2.lanes = 536870912, null;
        }
        var nextPrimaryChildren = nextProps.children;
        return nextProps = nextProps.fallback, showFallback ? (reuseSuspenseHandlerOnStack(workInProgress2), showFallback = workInProgress2.mode, nextPrimaryChildren = mountWorkInProgressOffscreenFiber(
          { mode: "hidden", children: nextPrimaryChildren },
          showFallback
        ), nextProps = createFiberFromFragment(
          nextProps,
          showFallback,
          renderLanes2,
          null
        ), nextPrimaryChildren.return = workInProgress2, nextProps.return = workInProgress2, nextPrimaryChildren.sibling = nextProps, workInProgress2.child = nextPrimaryChildren, nextProps = workInProgress2.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes2), nextProps.childLanes = getRemainingWorkInPrimaryTree(
          current,
          JSCompiler_temp,
          renderLanes2
        ), workInProgress2.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps)) : (pushPrimaryTreeSuspenseHandler(workInProgress2), mountSuspensePrimaryChildren(workInProgress2, nextPrimaryChildren));
      }
      var prevState = current.memoizedState;
      if (prevState !== null && (nextPrimaryChildren = prevState.dehydrated, nextPrimaryChildren !== null)) {
        if (didSuspend)
          workInProgress2.flags & 256 ? (pushPrimaryTreeSuspenseHandler(workInProgress2), workInProgress2.flags &= -257, workInProgress2 = retrySuspenseComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          )) : workInProgress2.memoizedState !== null ? (reuseSuspenseHandlerOnStack(workInProgress2), workInProgress2.child = current.child, workInProgress2.flags |= 128, workInProgress2 = null) : (reuseSuspenseHandlerOnStack(workInProgress2), nextPrimaryChildren = nextProps.fallback, showFallback = workInProgress2.mode, nextProps = mountWorkInProgressOffscreenFiber(
            { mode: "visible", children: nextProps.children },
            showFallback
          ), nextPrimaryChildren = createFiberFromFragment(
            nextPrimaryChildren,
            showFallback,
            renderLanes2,
            null
          ), nextPrimaryChildren.flags |= 2, nextProps.return = workInProgress2, nextPrimaryChildren.return = workInProgress2, nextProps.sibling = nextPrimaryChildren, workInProgress2.child = nextProps, reconcileChildFibers(
            workInProgress2,
            current.child,
            null,
            renderLanes2
          ), nextProps = workInProgress2.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes2), nextProps.childLanes = getRemainingWorkInPrimaryTree(
            current,
            JSCompiler_temp,
            renderLanes2
          ), workInProgress2.memoizedState = SUSPENDED_MARKER, workInProgress2 = bailoutOffscreenComponent(null, nextProps));
        else if (pushPrimaryTreeSuspenseHandler(workInProgress2), isSuspenseInstanceFallback(nextPrimaryChildren)) {
          if (JSCompiler_temp = nextPrimaryChildren.nextSibling && nextPrimaryChildren.nextSibling.dataset, JSCompiler_temp) var digest = JSCompiler_temp.dgst;
          JSCompiler_temp = digest, nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = JSCompiler_temp, queueHydrationError({ value: nextProps, source: null, stack: null }), workInProgress2 = retrySuspenseComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        } else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress2, renderLanes2, !1), JSCompiler_temp = (renderLanes2 & current.childLanes) !== 0, didReceiveUpdate || JSCompiler_temp) {
          if (JSCompiler_temp = workInProgressRoot, JSCompiler_temp !== null && (nextProps = getBumpedLaneForHydration(JSCompiler_temp, renderLanes2), nextProps !== 0 && nextProps !== prevState.retryLane))
            throw prevState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(JSCompiler_temp, current, nextProps), SelectiveHydrationException;
          isSuspenseInstancePending(nextPrimaryChildren) || renderDidSuspendDelayIfPossible(), workInProgress2 = retrySuspenseComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        } else
          isSuspenseInstancePending(nextPrimaryChildren) ? (workInProgress2.flags |= 192, workInProgress2.child = current.child, workInProgress2 = null) : (current = prevState.treeContext, nextHydratableInstance = getNextHydratable(
            nextPrimaryChildren.nextSibling
          ), hydrationParentFiber = workInProgress2, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !1, current !== null && restoreSuspendedTreeContext(workInProgress2, current), workInProgress2 = mountSuspensePrimaryChildren(
            workInProgress2,
            nextProps.children
          ), workInProgress2.flags |= 4096);
        return workInProgress2;
      }
      return showFallback ? (reuseSuspenseHandlerOnStack(workInProgress2), nextPrimaryChildren = nextProps.fallback, showFallback = workInProgress2.mode, prevState = current.child, digest = prevState.sibling, nextProps = createWorkInProgress(prevState, {
        mode: "hidden",
        children: nextProps.children
      }), nextProps.subtreeFlags = prevState.subtreeFlags & 65011712, digest !== null ? nextPrimaryChildren = createWorkInProgress(
        digest,
        nextPrimaryChildren
      ) : (nextPrimaryChildren = createFiberFromFragment(
        nextPrimaryChildren,
        showFallback,
        renderLanes2,
        null
      ), nextPrimaryChildren.flags |= 2), nextPrimaryChildren.return = workInProgress2, nextProps.return = workInProgress2, nextProps.sibling = nextPrimaryChildren, workInProgress2.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress2.child, nextPrimaryChildren = current.child.memoizedState, nextPrimaryChildren === null ? nextPrimaryChildren = mountSuspenseOffscreenState(renderLanes2) : (showFallback = nextPrimaryChildren.cachePool, showFallback !== null ? (prevState = CacheContext._currentValue, showFallback = showFallback.parent !== prevState ? { parent: prevState, pool: prevState } : showFallback) : showFallback = getSuspendedCache(), nextPrimaryChildren = {
        baseLanes: nextPrimaryChildren.baseLanes | renderLanes2,
        cachePool: showFallback
      }), nextProps.memoizedState = nextPrimaryChildren, nextProps.childLanes = getRemainingWorkInPrimaryTree(
        current,
        JSCompiler_temp,
        renderLanes2
      ), workInProgress2.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps)) : (pushPrimaryTreeSuspenseHandler(workInProgress2), renderLanes2 = current.child, current = renderLanes2.sibling, renderLanes2 = createWorkInProgress(renderLanes2, {
        mode: "visible",
        children: nextProps.children
      }), renderLanes2.return = workInProgress2, renderLanes2.sibling = null, current !== null && (JSCompiler_temp = workInProgress2.deletions, JSCompiler_temp === null ? (workInProgress2.deletions = [current], workInProgress2.flags |= 16) : JSCompiler_temp.push(current)), workInProgress2.child = renderLanes2, workInProgress2.memoizedState = null, renderLanes2);
    }
    function mountSuspensePrimaryChildren(workInProgress2, primaryChildren) {
      return primaryChildren = mountWorkInProgressOffscreenFiber(
        { mode: "visible", children: primaryChildren },
        workInProgress2.mode
      ), primaryChildren.return = workInProgress2, workInProgress2.child = primaryChildren;
    }
    function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
      return offscreenProps = createFiberImplClass(22, offscreenProps, null, mode), offscreenProps.lanes = 0, offscreenProps;
    }
    function retrySuspenseComponentWithoutHydrating(current, workInProgress2, renderLanes2) {
      return reconcileChildFibers(workInProgress2, current.child, null, renderLanes2), current = mountSuspensePrimaryChildren(
        workInProgress2,
        workInProgress2.pendingProps.children
      ), current.flags |= 2, workInProgress2.memoizedState = null, current;
    }
    function scheduleSuspenseWorkOnFiber(fiber, renderLanes2, propagationRoot) {
      fiber.lanes |= renderLanes2;
      var alternate = fiber.alternate;
      alternate !== null && (alternate.lanes |= renderLanes2), scheduleContextWorkOnParentPath(fiber.return, renderLanes2, propagationRoot);
    }
    function initSuspenseListRenderState(workInProgress2, isBackwards, tail, lastContentRow, tailMode, treeForkCount2) {
      var renderState = workInProgress2.memoizedState;
      renderState === null ? workInProgress2.memoizedState = {
        isBackwards,
        rendering: null,
        renderingStartTime: 0,
        last: lastContentRow,
        tail,
        tailMode,
        treeForkCount: treeForkCount2
      } : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount2);
    }
    function updateSuspenseListComponent(current, workInProgress2, renderLanes2) {
      var nextProps = workInProgress2.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
      nextProps = nextProps.children;
      var suspenseContext = suspenseStackCursor.current, shouldForceFallback = (suspenseContext & 2) !== 0;
      if (shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress2.flags |= 128) : suspenseContext &= 1, push(suspenseStackCursor, suspenseContext), reconcileChildren(current, workInProgress2, nextProps, renderLanes2), nextProps = isHydrating ? treeForkCount : 0, !shouldForceFallback && current !== null && (current.flags & 128) !== 0)
        a: for (current = workInProgress2.child; current !== null; ) {
          if (current.tag === 13)
            current.memoizedState !== null && scheduleSuspenseWorkOnFiber(current, renderLanes2, workInProgress2);
          else if (current.tag === 19)
            scheduleSuspenseWorkOnFiber(current, renderLanes2, workInProgress2);
          else if (current.child !== null) {
            current.child.return = current, current = current.child;
            continue;
          }
          if (current === workInProgress2) break a;
          for (; current.sibling === null; ) {
            if (current.return === null || current.return === workInProgress2)
              break a;
            current = current.return;
          }
          current.sibling.return = current.return, current = current.sibling;
        }
      switch (revealOrder) {
        case "forwards":
          for (renderLanes2 = workInProgress2.child, revealOrder = null; renderLanes2 !== null; )
            current = renderLanes2.alternate, current !== null && findFirstSuspended(current) === null && (revealOrder = renderLanes2), renderLanes2 = renderLanes2.sibling;
          renderLanes2 = revealOrder, renderLanes2 === null ? (revealOrder = workInProgress2.child, workInProgress2.child = null) : (revealOrder = renderLanes2.sibling, renderLanes2.sibling = null), initSuspenseListRenderState(
            workInProgress2,
            !1,
            revealOrder,
            renderLanes2,
            tailMode,
            nextProps
          );
          break;
        case "backwards":
        case "unstable_legacy-backwards":
          for (renderLanes2 = null, revealOrder = workInProgress2.child, workInProgress2.child = null; revealOrder !== null; ) {
            if (current = revealOrder.alternate, current !== null && findFirstSuspended(current) === null) {
              workInProgress2.child = revealOrder;
              break;
            }
            current = revealOrder.sibling, revealOrder.sibling = renderLanes2, renderLanes2 = revealOrder, revealOrder = current;
          }
          initSuspenseListRenderState(
            workInProgress2,
            !0,
            renderLanes2,
            null,
            tailMode,
            nextProps
          );
          break;
        case "together":
          initSuspenseListRenderState(
            workInProgress2,
            !1,
            null,
            null,
            void 0,
            nextProps
          );
          break;
        default:
          workInProgress2.memoizedState = null;
      }
      return workInProgress2.child;
    }
    function bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2) {
      if (current !== null && (workInProgress2.dependencies = current.dependencies), workInProgressRootSkippedLanes |= workInProgress2.lanes, (renderLanes2 & workInProgress2.childLanes) === 0)
        if (current !== null) {
          if (propagateParentContextChanges(
            current,
            workInProgress2,
            renderLanes2,
            !1
          ), (renderLanes2 & workInProgress2.childLanes) === 0)
            return null;
        } else return null;
      if (current !== null && workInProgress2.child !== current.child)
        throw Error(formatProdErrorMessage(153));
      if (workInProgress2.child !== null) {
        for (current = workInProgress2.child, renderLanes2 = createWorkInProgress(current, current.pendingProps), workInProgress2.child = renderLanes2, renderLanes2.return = workInProgress2; current.sibling !== null; )
          current = current.sibling, renderLanes2 = renderLanes2.sibling = createWorkInProgress(current, current.pendingProps), renderLanes2.return = workInProgress2;
        renderLanes2.sibling = null;
      }
      return workInProgress2.child;
    }
    function checkScheduledUpdateOrContext(current, renderLanes2) {
      return (current.lanes & renderLanes2) !== 0 ? !0 : (current = current.dependencies, !!(current !== null && checkIfContextChanged(current)));
    }
    function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress2, renderLanes2) {
      switch (workInProgress2.tag) {
        case 3:
          pushHostContainer(workInProgress2, workInProgress2.stateNode.containerInfo), pushProvider(workInProgress2, CacheContext, current.memoizedState.cache), resetHydrationState();
          break;
        case 27:
        case 5:
          pushHostContext(workInProgress2);
          break;
        case 4:
          pushHostContainer(workInProgress2, workInProgress2.stateNode.containerInfo);
          break;
        case 10:
          pushProvider(
            workInProgress2,
            workInProgress2.type,
            workInProgress2.memoizedProps.value
          );
          break;
        case 31:
          if (workInProgress2.memoizedState !== null)
            return workInProgress2.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress2), null;
          break;
        case 13:
          var state$102 = workInProgress2.memoizedState;
          if (state$102 !== null)
            return state$102.dehydrated !== null ? (pushPrimaryTreeSuspenseHandler(workInProgress2), workInProgress2.flags |= 128, null) : (renderLanes2 & workInProgress2.child.childLanes) !== 0 ? updateSuspenseComponent(current, workInProgress2, renderLanes2) : (pushPrimaryTreeSuspenseHandler(workInProgress2), current = bailoutOnAlreadyFinishedWork(
              current,
              workInProgress2,
              renderLanes2
            ), current !== null ? current.sibling : null);
          pushPrimaryTreeSuspenseHandler(workInProgress2);
          break;
        case 19:
          var didSuspendBefore = (current.flags & 128) !== 0;
          if (state$102 = (renderLanes2 & workInProgress2.childLanes) !== 0, state$102 || (propagateParentContextChanges(
            current,
            workInProgress2,
            renderLanes2,
            !1
          ), state$102 = (renderLanes2 & workInProgress2.childLanes) !== 0), didSuspendBefore) {
            if (state$102)
              return updateSuspenseListComponent(
                current,
                workInProgress2,
                renderLanes2
              );
            workInProgress2.flags |= 128;
          }
          if (didSuspendBefore = workInProgress2.memoizedState, didSuspendBefore !== null && (didSuspendBefore.rendering = null, didSuspendBefore.tail = null, didSuspendBefore.lastEffect = null), push(suspenseStackCursor, suspenseStackCursor.current), state$102) break;
          return null;
        case 22:
          return workInProgress2.lanes = 0, updateOffscreenComponent(
            current,
            workInProgress2,
            renderLanes2,
            workInProgress2.pendingProps
          );
        case 24:
          pushProvider(workInProgress2, CacheContext, current.memoizedState.cache);
      }
      return bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
    }
    function beginWork(current, workInProgress2, renderLanes2) {
      if (current !== null)
        if (current.memoizedProps !== workInProgress2.pendingProps)
          didReceiveUpdate = !0;
        else {
          if (!checkScheduledUpdateOrContext(current, renderLanes2) && (workInProgress2.flags & 128) === 0)
            return didReceiveUpdate = !1, attemptEarlyBailoutIfNoScheduledUpdate(
              current,
              workInProgress2,
              renderLanes2
            );
          didReceiveUpdate = (current.flags & 131072) !== 0;
        }
      else
        didReceiveUpdate = !1, isHydrating && (workInProgress2.flags & 1048576) !== 0 && pushTreeId(workInProgress2, treeForkCount, workInProgress2.index);
      switch (workInProgress2.lanes = 0, workInProgress2.tag) {
        case 16:
          a: {
            var props = workInProgress2.pendingProps;
            if (current = resolveLazy(workInProgress2.elementType), workInProgress2.type = current, typeof current == "function")
              shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress2.tag = 1, workInProgress2 = updateClassComponent(
                null,
                workInProgress2,
                current,
                props,
                renderLanes2
              )) : (workInProgress2.tag = 0, workInProgress2 = updateFunctionComponent(
                null,
                workInProgress2,
                current,
                props,
                renderLanes2
              ));
            else {
              if (current != null) {
                var $$typeof = current.$$typeof;
                if ($$typeof === REACT_FORWARD_REF_TYPE) {
                  workInProgress2.tag = 11, workInProgress2 = updateForwardRef(
                    null,
                    workInProgress2,
                    current,
                    props,
                    renderLanes2
                  );
                  break a;
                } else if ($$typeof === REACT_MEMO_TYPE) {
                  workInProgress2.tag = 14, workInProgress2 = updateMemoComponent(
                    null,
                    workInProgress2,
                    current,
                    props,
                    renderLanes2
                  );
                  break a;
                }
              }
              throw workInProgress2 = getComponentNameFromType(current) || current, Error(formatProdErrorMessage(306, workInProgress2, ""));
            }
          }
          return workInProgress2;
        case 0:
          return updateFunctionComponent(
            current,
            workInProgress2,
            workInProgress2.type,
            workInProgress2.pendingProps,
            renderLanes2
          );
        case 1:
          return props = workInProgress2.type, $$typeof = resolveClassComponentProps(
            props,
            workInProgress2.pendingProps
          ), updateClassComponent(
            current,
            workInProgress2,
            props,
            $$typeof,
            renderLanes2
          );
        case 3:
          a: {
            if (pushHostContainer(
              workInProgress2,
              workInProgress2.stateNode.containerInfo
            ), current === null) throw Error(formatProdErrorMessage(387));
            props = workInProgress2.pendingProps;
            var prevState = workInProgress2.memoizedState;
            $$typeof = prevState.element, cloneUpdateQueue(current, workInProgress2), processUpdateQueue(workInProgress2, props, null, renderLanes2);
            var nextState = workInProgress2.memoizedState;
            if (props = nextState.cache, pushProvider(workInProgress2, CacheContext, props), props !== prevState.cache && propagateContextChanges(
              workInProgress2,
              [CacheContext],
              renderLanes2,
              !0
            ), suspendIfUpdateReadFromEntangledAsyncAction(), props = nextState.element, prevState.isDehydrated)
              if (prevState = {
                element: props,
                isDehydrated: !1,
                cache: nextState.cache
              }, workInProgress2.updateQueue.baseState = prevState, workInProgress2.memoizedState = prevState, workInProgress2.flags & 256) {
                workInProgress2 = mountHostRootWithoutHydrating(
                  current,
                  workInProgress2,
                  props,
                  renderLanes2
                );
                break a;
              } else if (props !== $$typeof) {
                $$typeof = createCapturedValueAtFiber(
                  Error(formatProdErrorMessage(424)),
                  workInProgress2
                ), queueHydrationError($$typeof), workInProgress2 = mountHostRootWithoutHydrating(
                  current,
                  workInProgress2,
                  props,
                  renderLanes2
                );
                break a;
              } else
                for (current = workInProgress2.stateNode.containerInfo, current.nodeType === 9 ? current = current.body : current = current.nodeName === "HTML" ? current.ownerDocument.body : current, nextHydratableInstance = getNextHydratable(current.firstChild), hydrationParentFiber = workInProgress2, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !0, renderLanes2 = mountChildFibers(
                  workInProgress2,
                  null,
                  props,
                  renderLanes2
                ), workInProgress2.child = renderLanes2; renderLanes2; )
                  renderLanes2.flags = renderLanes2.flags & -3 | 4096, renderLanes2 = renderLanes2.sibling;
            else {
              if (resetHydrationState(), props === $$typeof) {
                workInProgress2 = bailoutOnAlreadyFinishedWork(
                  current,
                  workInProgress2,
                  renderLanes2
                );
                break a;
              }
              reconcileChildren(current, workInProgress2, props, renderLanes2);
            }
            workInProgress2 = workInProgress2.child;
          }
          return workInProgress2;
        case 26:
          return markRef(current, workInProgress2), current === null ? (renderLanes2 = getResource(
            workInProgress2.type,
            null,
            workInProgress2.pendingProps,
            null
          )) ? workInProgress2.memoizedState = renderLanes2 : isHydrating || (renderLanes2 = workInProgress2.type, current = workInProgress2.pendingProps, props = getOwnerDocumentFromRootContainer(
            rootInstanceStackCursor.current
          ).createElement(renderLanes2), props[internalInstanceKey] = workInProgress2, props[internalPropsKey] = current, setInitialProperties(props, renderLanes2, current), markNodeAsHoistable(props), workInProgress2.stateNode = props) : workInProgress2.memoizedState = getResource(
            workInProgress2.type,
            current.memoizedProps,
            workInProgress2.pendingProps,
            current.memoizedState
          ), null;
        case 27:
          return pushHostContext(workInProgress2), current === null && isHydrating && (props = workInProgress2.stateNode = resolveSingletonInstance(
            workInProgress2.type,
            workInProgress2.pendingProps,
            rootInstanceStackCursor.current
          ), hydrationParentFiber = workInProgress2, rootOrSingletonContext = !0, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress2.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(
            current,
            workInProgress2,
            workInProgress2.pendingProps.children,
            renderLanes2
          ), markRef(current, workInProgress2), current === null && (workInProgress2.flags |= 4194304), workInProgress2.child;
        case 5:
          return current === null && isHydrating && (($$typeof = props = nextHydratableInstance) && (props = canHydrateInstance(
            props,
            workInProgress2.type,
            workInProgress2.pendingProps,
            rootOrSingletonContext
          ), props !== null ? (workInProgress2.stateNode = props, hydrationParentFiber = workInProgress2, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = !1, $$typeof = !0) : $$typeof = !1), $$typeof || throwOnHydrationMismatch(workInProgress2)), pushHostContext(workInProgress2), $$typeof = workInProgress2.type, prevState = workInProgress2.pendingProps, nextState = current !== null ? current.memoizedProps : null, props = prevState.children, shouldSetTextContent($$typeof, prevState) ? props = null : nextState !== null && shouldSetTextContent($$typeof, nextState) && (workInProgress2.flags |= 32), workInProgress2.memoizedState !== null && ($$typeof = renderWithHooks(
            current,
            workInProgress2,
            TransitionAwareHostComponent,
            null,
            null,
            renderLanes2
          ), HostTransitionContext._currentValue = $$typeof), markRef(current, workInProgress2), reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
        case 6:
          return current === null && isHydrating && ((current = renderLanes2 = nextHydratableInstance) && (renderLanes2 = canHydrateTextInstance(
            renderLanes2,
            workInProgress2.pendingProps,
            rootOrSingletonContext
          ), renderLanes2 !== null ? (workInProgress2.stateNode = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null, current = !0) : current = !1), current || throwOnHydrationMismatch(workInProgress2)), null;
        case 13:
          return updateSuspenseComponent(current, workInProgress2, renderLanes2);
        case 4:
          return pushHostContainer(
            workInProgress2,
            workInProgress2.stateNode.containerInfo
          ), props = workInProgress2.pendingProps, current === null ? workInProgress2.child = reconcileChildFibers(
            workInProgress2,
            null,
            props,
            renderLanes2
          ) : reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
        case 11:
          return updateForwardRef(
            current,
            workInProgress2,
            workInProgress2.type,
            workInProgress2.pendingProps,
            renderLanes2
          );
        case 7:
          return reconcileChildren(
            current,
            workInProgress2,
            workInProgress2.pendingProps,
            renderLanes2
          ), workInProgress2.child;
        case 8:
          return reconcileChildren(
            current,
            workInProgress2,
            workInProgress2.pendingProps.children,
            renderLanes2
          ), workInProgress2.child;
        case 12:
          return reconcileChildren(
            current,
            workInProgress2,
            workInProgress2.pendingProps.children,
            renderLanes2
          ), workInProgress2.child;
        case 10:
          return props = workInProgress2.pendingProps, pushProvider(workInProgress2, workInProgress2.type, props.value), reconcileChildren(current, workInProgress2, props.children, renderLanes2), workInProgress2.child;
        case 9:
          return $$typeof = workInProgress2.type._context, props = workInProgress2.pendingProps.children, prepareToReadContext(workInProgress2), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress2.flags |= 1, reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
        case 14:
          return updateMemoComponent(
            current,
            workInProgress2,
            workInProgress2.type,
            workInProgress2.pendingProps,
            renderLanes2
          );
        case 15:
          return updateSimpleMemoComponent(
            current,
            workInProgress2,
            workInProgress2.type,
            workInProgress2.pendingProps,
            renderLanes2
          );
        case 19:
          return updateSuspenseListComponent(current, workInProgress2, renderLanes2);
        case 31:
          return updateActivityComponent(current, workInProgress2, renderLanes2);
        case 22:
          return updateOffscreenComponent(
            current,
            workInProgress2,
            renderLanes2,
            workInProgress2.pendingProps
          );
        case 24:
          return prepareToReadContext(workInProgress2), props = readContext(CacheContext), current === null ? ($$typeof = peekCacheFromPool(), $$typeof === null && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, prevState !== null && ($$typeof.pooledCacheLanes |= renderLanes2), $$typeof = prevState), workInProgress2.memoizedState = { parent: props, cache: $$typeof }, initializeUpdateQueue(workInProgress2), pushProvider(workInProgress2, CacheContext, $$typeof)) : ((current.lanes & renderLanes2) !== 0 && (cloneUpdateQueue(current, workInProgress2), processUpdateQueue(workInProgress2, null, null, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress2.memoizedState, $$typeof.parent !== props ? ($$typeof = { parent: props, cache: props }, workInProgress2.memoizedState = $$typeof, workInProgress2.lanes === 0 && (workInProgress2.memoizedState = workInProgress2.updateQueue.baseState = $$typeof), pushProvider(workInProgress2, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress2, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(
            workInProgress2,
            [CacheContext],
            renderLanes2,
            !0
          ))), reconcileChildren(
            current,
            workInProgress2,
            workInProgress2.pendingProps.children,
            renderLanes2
          ), workInProgress2.child;
        case 29:
          throw workInProgress2.pendingProps;
      }
      throw Error(formatProdErrorMessage(156, workInProgress2.tag));
    }
    function markUpdate(workInProgress2) {
      workInProgress2.flags |= 4;
    }
    function preloadInstanceAndSuspendIfNeeded(workInProgress2, type, oldProps, newProps, renderLanes2) {
      if ((type = (workInProgress2.mode & 32) !== 0) && (type = !1), type) {
        if (workInProgress2.flags |= 16777216, (renderLanes2 & 335544128) === renderLanes2)
          if (workInProgress2.stateNode.complete) workInProgress2.flags |= 8192;
          else if (shouldRemainOnPreviousScreen()) workInProgress2.flags |= 8192;
          else
            throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
      } else workInProgress2.flags &= -16777217;
    }
    function preloadResourceAndSuspendIfNeeded(workInProgress2, resource) {
      if (resource.type !== "stylesheet" || (resource.state.loading & 4) !== 0)
        workInProgress2.flags &= -16777217;
      else if (workInProgress2.flags |= 16777216, !preloadResource(resource))
        if (shouldRemainOnPreviousScreen()) workInProgress2.flags |= 8192;
        else
          throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
    }
    function scheduleRetryEffect(workInProgress2, retryQueue) {
      retryQueue !== null && (workInProgress2.flags |= 4), workInProgress2.flags & 16384 && (retryQueue = workInProgress2.tag !== 22 ? claimNextRetryLane() : 536870912, workInProgress2.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
    }
    function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
      if (!isHydrating)
        switch (renderState.tailMode) {
          case "hidden":
            hasRenderedATailFallback = renderState.tail;
            for (var lastTailNode = null; hasRenderedATailFallback !== null; )
              hasRenderedATailFallback.alternate !== null && (lastTailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
            lastTailNode === null ? renderState.tail = null : lastTailNode.sibling = null;
            break;
          case "collapsed":
            lastTailNode = renderState.tail;
            for (var lastTailNode$106 = null; lastTailNode !== null; )
              lastTailNode.alternate !== null && (lastTailNode$106 = lastTailNode), lastTailNode = lastTailNode.sibling;
            lastTailNode$106 === null ? hasRenderedATailFallback || renderState.tail === null ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode$106.sibling = null;
        }
    }
    function bubbleProperties(completedWork) {
      var didBailout = completedWork.alternate !== null && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
      if (didBailout)
        for (var child$107 = completedWork.child; child$107 !== null; )
          newChildLanes |= child$107.lanes | child$107.childLanes, subtreeFlags |= child$107.subtreeFlags & 65011712, subtreeFlags |= child$107.flags & 65011712, child$107.return = completedWork, child$107 = child$107.sibling;
      else
        for (child$107 = completedWork.child; child$107 !== null; )
          newChildLanes |= child$107.lanes | child$107.childLanes, subtreeFlags |= child$107.subtreeFlags, subtreeFlags |= child$107.flags, child$107.return = completedWork, child$107 = child$107.sibling;
      return completedWork.subtreeFlags |= subtreeFlags, completedWork.childLanes = newChildLanes, didBailout;
    }
    function completeWork(current, workInProgress2, renderLanes2) {
      var newProps = workInProgress2.pendingProps;
      switch (popTreeContext(workInProgress2), workInProgress2.tag) {
        case 16:
        case 15:
        case 0:
        case 11:
        case 7:
        case 8:
        case 12:
        case 9:
        case 14:
          return bubbleProperties(workInProgress2), null;
        case 1:
          return bubbleProperties(workInProgress2), null;
        case 3:
          return renderLanes2 = workInProgress2.stateNode, newProps = null, current !== null && (newProps = current.memoizedState.cache), workInProgress2.memoizedState.cache !== newProps && (workInProgress2.flags |= 2048), popProvider(CacheContext), popHostContainer(), renderLanes2.pendingContext && (renderLanes2.context = renderLanes2.pendingContext, renderLanes2.pendingContext = null), (current === null || current.child === null) && (popHydrationState(workInProgress2) ? markUpdate(workInProgress2) : current === null || current.memoizedState.isDehydrated && (workInProgress2.flags & 256) === 0 || (workInProgress2.flags |= 1024, upgradeHydrationErrorsToRecoverable())), bubbleProperties(workInProgress2), null;
        case 26:
          var type = workInProgress2.type, nextResource = workInProgress2.memoizedState;
          return current === null ? (markUpdate(workInProgress2), nextResource !== null ? (bubbleProperties(workInProgress2), preloadResourceAndSuspendIfNeeded(workInProgress2, nextResource)) : (bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
            workInProgress2,
            type,
            null,
            newProps,
            renderLanes2
          ))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress2), bubbleProperties(workInProgress2), preloadResourceAndSuspendIfNeeded(workInProgress2, nextResource)) : (bubbleProperties(workInProgress2), workInProgress2.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress2), bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
            workInProgress2,
            type,
            current,
            newProps,
            renderLanes2
          )), null;
        case 27:
          if (popHostContext(workInProgress2), renderLanes2 = rootInstanceStackCursor.current, type = workInProgress2.type, current !== null && workInProgress2.stateNode != null)
            current.memoizedProps !== newProps && markUpdate(workInProgress2);
          else {
            if (!newProps) {
              if (workInProgress2.stateNode === null)
                throw Error(formatProdErrorMessage(166));
              return bubbleProperties(workInProgress2), null;
            }
            current = contextStackCursor.current, popHydrationState(workInProgress2) ? prepareToHydrateHostInstance(workInProgress2, current) : (current = resolveSingletonInstance(type, newProps, renderLanes2), workInProgress2.stateNode = current, markUpdate(workInProgress2));
          }
          return bubbleProperties(workInProgress2), null;
        case 5:
          if (popHostContext(workInProgress2), type = workInProgress2.type, current !== null && workInProgress2.stateNode != null)
            current.memoizedProps !== newProps && markUpdate(workInProgress2);
          else {
            if (!newProps) {
              if (workInProgress2.stateNode === null)
                throw Error(formatProdErrorMessage(166));
              return bubbleProperties(workInProgress2), null;
            }
            if (nextResource = contextStackCursor.current, popHydrationState(workInProgress2))
              prepareToHydrateHostInstance(workInProgress2, nextResource);
            else {
              var ownerDocument = getOwnerDocumentFromRootContainer(
                rootInstanceStackCursor.current
              );
              switch (nextResource) {
                case 1:
                  nextResource = ownerDocument.createElementNS(
                    "http://www.w3.org/2000/svg",
                    type
                  );
                  break;
                case 2:
                  nextResource = ownerDocument.createElementNS(
                    "http://www.w3.org/1998/Math/MathML",
                    type
                  );
                  break;
                default:
                  switch (type) {
                    case "svg":
                      nextResource = ownerDocument.createElementNS(
                        "http://www.w3.org/2000/svg",
                        type
                      );
                      break;
                    case "math":
                      nextResource = ownerDocument.createElementNS(
                        "http://www.w3.org/1998/Math/MathML",
                        type
                      );
                      break;
                    case "script":
                      nextResource = ownerDocument.createElement("div"), nextResource.innerHTML = "<script><\/script>", nextResource = nextResource.removeChild(
                        nextResource.firstChild
                      );
                      break;
                    case "select":
                      nextResource = typeof newProps.is == "string" ? ownerDocument.createElement("select", {
                        is: newProps.is
                      }) : ownerDocument.createElement("select"), newProps.multiple ? nextResource.multiple = !0 : newProps.size && (nextResource.size = newProps.size);
                      break;
                    default:
                      nextResource = typeof newProps.is == "string" ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
                  }
              }
              nextResource[internalInstanceKey] = workInProgress2, nextResource[internalPropsKey] = newProps;
              a: for (ownerDocument = workInProgress2.child; ownerDocument !== null; ) {
                if (ownerDocument.tag === 5 || ownerDocument.tag === 6)
                  nextResource.appendChild(ownerDocument.stateNode);
                else if (ownerDocument.tag !== 4 && ownerDocument.tag !== 27 && ownerDocument.child !== null) {
                  ownerDocument.child.return = ownerDocument, ownerDocument = ownerDocument.child;
                  continue;
                }
                if (ownerDocument === workInProgress2) break a;
                for (; ownerDocument.sibling === null; ) {
                  if (ownerDocument.return === null || ownerDocument.return === workInProgress2)
                    break a;
                  ownerDocument = ownerDocument.return;
                }
                ownerDocument.sibling.return = ownerDocument.return, ownerDocument = ownerDocument.sibling;
              }
              workInProgress2.stateNode = nextResource;
              a: switch (setInitialProperties(nextResource, type, newProps), type) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  newProps = !!newProps.autoFocus;
                  break a;
                case "img":
                  newProps = !0;
                  break a;
                default:
                  newProps = !1;
              }
              newProps && markUpdate(workInProgress2);
            }
          }
          return bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
            workInProgress2,
            workInProgress2.type,
            current === null ? null : current.memoizedProps,
            workInProgress2.pendingProps,
            renderLanes2
          ), null;
        case 6:
          if (current && workInProgress2.stateNode != null)
            current.memoizedProps !== newProps && markUpdate(workInProgress2);
          else {
            if (typeof newProps != "string" && workInProgress2.stateNode === null)
              throw Error(formatProdErrorMessage(166));
            if (current = rootInstanceStackCursor.current, popHydrationState(workInProgress2)) {
              if (current = workInProgress2.stateNode, renderLanes2 = workInProgress2.memoizedProps, newProps = null, type = hydrationParentFiber, type !== null)
                switch (type.tag) {
                  case 27:
                  case 5:
                    newProps = type.memoizedProps;
                }
              current[internalInstanceKey] = workInProgress2, current = !!(current.nodeValue === renderLanes2 || newProps !== null && newProps.suppressHydrationWarning === !0 || checkForUnmatchedText(current.nodeValue, renderLanes2)), current || throwOnHydrationMismatch(workInProgress2, !0);
            } else
              current = getOwnerDocumentFromRootContainer(current).createTextNode(
                newProps
              ), current[internalInstanceKey] = workInProgress2, workInProgress2.stateNode = current;
          }
          return bubbleProperties(workInProgress2), null;
        case 31:
          if (renderLanes2 = workInProgress2.memoizedState, current === null || current.memoizedState !== null) {
            if (newProps = popHydrationState(workInProgress2), renderLanes2 !== null) {
              if (current === null) {
                if (!newProps) throw Error(formatProdErrorMessage(318));
                if (current = workInProgress2.memoizedState, current = current !== null ? current.dehydrated : null, !current) throw Error(formatProdErrorMessage(557));
                current[internalInstanceKey] = workInProgress2;
              } else
                resetHydrationState(), (workInProgress2.flags & 128) === 0 && (workInProgress2.memoizedState = null), workInProgress2.flags |= 4;
              bubbleProperties(workInProgress2), current = !1;
            } else
              renderLanes2 = upgradeHydrationErrorsToRecoverable(), current !== null && current.memoizedState !== null && (current.memoizedState.hydrationErrors = renderLanes2), current = !0;
            if (!current)
              return workInProgress2.flags & 256 ? (popSuspenseHandler(workInProgress2), workInProgress2) : (popSuspenseHandler(workInProgress2), null);
            if ((workInProgress2.flags & 128) !== 0)
              throw Error(formatProdErrorMessage(558));
          }
          return bubbleProperties(workInProgress2), null;
        case 13:
          if (newProps = workInProgress2.memoizedState, current === null || current.memoizedState !== null && current.memoizedState.dehydrated !== null) {
            if (type = popHydrationState(workInProgress2), newProps !== null && newProps.dehydrated !== null) {
              if (current === null) {
                if (!type) throw Error(formatProdErrorMessage(318));
                if (type = workInProgress2.memoizedState, type = type !== null ? type.dehydrated : null, !type) throw Error(formatProdErrorMessage(317));
                type[internalInstanceKey] = workInProgress2;
              } else
                resetHydrationState(), (workInProgress2.flags & 128) === 0 && (workInProgress2.memoizedState = null), workInProgress2.flags |= 4;
              bubbleProperties(workInProgress2), type = !1;
            } else
              type = upgradeHydrationErrorsToRecoverable(), current !== null && current.memoizedState !== null && (current.memoizedState.hydrationErrors = type), type = !0;
            if (!type)
              return workInProgress2.flags & 256 ? (popSuspenseHandler(workInProgress2), workInProgress2) : (popSuspenseHandler(workInProgress2), null);
          }
          return popSuspenseHandler(workInProgress2), (workInProgress2.flags & 128) !== 0 ? (workInProgress2.lanes = renderLanes2, workInProgress2) : (renderLanes2 = newProps !== null, current = current !== null && current.memoizedState !== null, renderLanes2 && (newProps = workInProgress2.child, type = null, newProps.alternate !== null && newProps.alternate.memoizedState !== null && newProps.alternate.memoizedState.cachePool !== null && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, newProps.memoizedState !== null && newProps.memoizedState.cachePool !== null && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048)), renderLanes2 !== current && renderLanes2 && (workInProgress2.child.flags |= 8192), scheduleRetryEffect(workInProgress2, workInProgress2.updateQueue), bubbleProperties(workInProgress2), null);
        case 4:
          return popHostContainer(), current === null && listenToAllSupportedEvents(workInProgress2.stateNode.containerInfo), bubbleProperties(workInProgress2), null;
        case 10:
          return popProvider(workInProgress2.type), bubbleProperties(workInProgress2), null;
        case 19:
          if (pop(suspenseStackCursor), newProps = workInProgress2.memoizedState, newProps === null) return bubbleProperties(workInProgress2), null;
          if (type = (workInProgress2.flags & 128) !== 0, nextResource = newProps.rendering, nextResource === null)
            if (type) cutOffTailIfNeeded(newProps, !1);
            else {
              if (workInProgressRootExitStatus !== 0 || current !== null && (current.flags & 128) !== 0)
                for (current = workInProgress2.child; current !== null; ) {
                  if (nextResource = findFirstSuspended(current), nextResource !== null) {
                    for (workInProgress2.flags |= 128, cutOffTailIfNeeded(newProps, !1), current = nextResource.updateQueue, workInProgress2.updateQueue = current, scheduleRetryEffect(workInProgress2, current), workInProgress2.subtreeFlags = 0, current = renderLanes2, renderLanes2 = workInProgress2.child; renderLanes2 !== null; )
                      resetWorkInProgress(renderLanes2, current), renderLanes2 = renderLanes2.sibling;
                    return push(
                      suspenseStackCursor,
                      suspenseStackCursor.current & 1 | 2
                    ), isHydrating && pushTreeFork(workInProgress2, newProps.treeForkCount), workInProgress2.child;
                  }
                  current = current.sibling;
                }
              newProps.tail !== null && now() > workInProgressRootRenderTargetTime && (workInProgress2.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress2.lanes = 4194304);
            }
          else {
            if (!type)
              if (current = findFirstSuspended(nextResource), current !== null) {
                if (workInProgress2.flags |= 128, type = !0, current = current.updateQueue, workInProgress2.updateQueue = current, scheduleRetryEffect(workInProgress2, current), cutOffTailIfNeeded(newProps, !0), newProps.tail === null && newProps.tailMode === "hidden" && !nextResource.alternate && !isHydrating)
                  return bubbleProperties(workInProgress2), null;
              } else
                2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && renderLanes2 !== 536870912 && (workInProgress2.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress2.lanes = 4194304);
            newProps.isBackwards ? (nextResource.sibling = workInProgress2.child, workInProgress2.child = nextResource) : (current = newProps.last, current !== null ? current.sibling = nextResource : workInProgress2.child = nextResource, newProps.last = nextResource);
          }
          return newProps.tail !== null ? (current = newProps.tail, newProps.rendering = current, newProps.tail = current.sibling, newProps.renderingStartTime = now(), current.sibling = null, renderLanes2 = suspenseStackCursor.current, push(
            suspenseStackCursor,
            type ? renderLanes2 & 1 | 2 : renderLanes2 & 1
          ), isHydrating && pushTreeFork(workInProgress2, newProps.treeForkCount), current) : (bubbleProperties(workInProgress2), null);
        case 22:
        case 23:
          return popSuspenseHandler(workInProgress2), popHiddenContext(), newProps = workInProgress2.memoizedState !== null, current !== null ? current.memoizedState !== null !== newProps && (workInProgress2.flags |= 8192) : newProps && (workInProgress2.flags |= 8192), newProps ? (renderLanes2 & 536870912) !== 0 && (workInProgress2.flags & 128) === 0 && (bubbleProperties(workInProgress2), workInProgress2.subtreeFlags & 6 && (workInProgress2.flags |= 8192)) : bubbleProperties(workInProgress2), renderLanes2 = workInProgress2.updateQueue, renderLanes2 !== null && scheduleRetryEffect(workInProgress2, renderLanes2.retryQueue), renderLanes2 = null, current !== null && current.memoizedState !== null && current.memoizedState.cachePool !== null && (renderLanes2 = current.memoizedState.cachePool.pool), newProps = null, workInProgress2.memoizedState !== null && workInProgress2.memoizedState.cachePool !== null && (newProps = workInProgress2.memoizedState.cachePool.pool), newProps !== renderLanes2 && (workInProgress2.flags |= 2048), current !== null && pop(resumedCache), null;
        case 24:
          return renderLanes2 = null, current !== null && (renderLanes2 = current.memoizedState.cache), workInProgress2.memoizedState.cache !== renderLanes2 && (workInProgress2.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress2), null;
        case 25:
          return null;
        case 30:
          return null;
      }
      throw Error(formatProdErrorMessage(156, workInProgress2.tag));
    }
    function unwindWork(current, workInProgress2) {
      switch (popTreeContext(workInProgress2), workInProgress2.tag) {
        case 1:
          return current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
        case 3:
          return popProvider(CacheContext), popHostContainer(), current = workInProgress2.flags, (current & 65536) !== 0 && (current & 128) === 0 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
        case 26:
        case 27:
        case 5:
          return popHostContext(workInProgress2), null;
        case 31:
          if (workInProgress2.memoizedState !== null) {
            if (popSuspenseHandler(workInProgress2), workInProgress2.alternate === null)
              throw Error(formatProdErrorMessage(340));
            resetHydrationState();
          }
          return current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
        case 13:
          if (popSuspenseHandler(workInProgress2), current = workInProgress2.memoizedState, current !== null && current.dehydrated !== null) {
            if (workInProgress2.alternate === null)
              throw Error(formatProdErrorMessage(340));
            resetHydrationState();
          }
          return current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
        case 19:
          return pop(suspenseStackCursor), null;
        case 4:
          return popHostContainer(), null;
        case 10:
          return popProvider(workInProgress2.type), null;
        case 22:
        case 23:
          return popSuspenseHandler(workInProgress2), popHiddenContext(), current !== null && pop(resumedCache), current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
        case 24:
          return popProvider(CacheContext), null;
        case 25:
          return null;
        default:
          return null;
      }
    }
    function unwindInterruptedWork(current, interruptedWork) {
      switch (popTreeContext(interruptedWork), interruptedWork.tag) {
        case 3:
          popProvider(CacheContext), popHostContainer();
          break;
        case 26:
        case 27:
        case 5:
          popHostContext(interruptedWork);
          break;
        case 4:
          popHostContainer();
          break;
        case 31:
          interruptedWork.memoizedState !== null && popSuspenseHandler(interruptedWork);
          break;
        case 13:
          popSuspenseHandler(interruptedWork);
          break;
        case 19:
          pop(suspenseStackCursor);
          break;
        case 10:
          popProvider(interruptedWork.type);
          break;
        case 22:
        case 23:
          popSuspenseHandler(interruptedWork), popHiddenContext(), current !== null && pop(resumedCache);
          break;
        case 24:
          popProvider(CacheContext);
      }
    }
    function commitHookEffectListMount(flags, finishedWork) {
      try {
        var updateQueue = finishedWork.updateQueue, lastEffect = updateQueue !== null ? updateQueue.lastEffect : null;
        if (lastEffect !== null) {
          var firstEffect = lastEffect.next;
          updateQueue = firstEffect;
          do {
            if ((updateQueue.tag & flags) === flags) {
              lastEffect = void 0;
              var create = updateQueue.create, inst = updateQueue.inst;
              lastEffect = create(), inst.destroy = lastEffect;
            }
            updateQueue = updateQueue.next;
          } while (updateQueue !== firstEffect);
        }
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
      try {
        var updateQueue = finishedWork.updateQueue, lastEffect = updateQueue !== null ? updateQueue.lastEffect : null;
        if (lastEffect !== null) {
          var firstEffect = lastEffect.next;
          updateQueue = firstEffect;
          do {
            if ((updateQueue.tag & flags) === flags) {
              var inst = updateQueue.inst, destroy = inst.destroy;
              if (destroy !== void 0) {
                inst.destroy = void 0, lastEffect = finishedWork;
                var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
                try {
                  destroy_();
                } catch (error) {
                  captureCommitPhaseError(
                    lastEffect,
                    nearestMountedAncestor,
                    error
                  );
                }
              }
            }
            updateQueue = updateQueue.next;
          } while (updateQueue !== firstEffect);
        }
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function commitClassCallbacks(finishedWork) {
      var updateQueue = finishedWork.updateQueue;
      if (updateQueue !== null) {
        var instance = finishedWork.stateNode;
        try {
          commitCallbacks(updateQueue, instance);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
    }
    function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
      instance.props = resolveClassComponentProps(
        current.type,
        current.memoizedProps
      ), instance.state = current.memoizedState;
      try {
        instance.componentWillUnmount();
      } catch (error) {
        captureCommitPhaseError(current, nearestMountedAncestor, error);
      }
    }
    function safelyAttachRef(current, nearestMountedAncestor) {
      try {
        var ref = current.ref;
        if (ref !== null) {
          switch (current.tag) {
            case 26:
            case 27:
            case 5:
              var instanceToUse = current.stateNode;
              break;
            case 30:
              instanceToUse = current.stateNode;
              break;
            default:
              instanceToUse = current.stateNode;
          }
          typeof ref == "function" ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
        }
      } catch (error) {
        captureCommitPhaseError(current, nearestMountedAncestor, error);
      }
    }
    function safelyDetachRef(current, nearestMountedAncestor) {
      var ref = current.ref, refCleanup = current.refCleanup;
      if (ref !== null)
        if (typeof refCleanup == "function")
          try {
            refCleanup();
          } catch (error) {
            captureCommitPhaseError(current, nearestMountedAncestor, error);
          } finally {
            current.refCleanup = null, current = current.alternate, current != null && (current.refCleanup = null);
          }
        else if (typeof ref == "function")
          try {
            ref(null);
          } catch (error$140) {
            captureCommitPhaseError(current, nearestMountedAncestor, error$140);
          }
        else ref.current = null;
    }
    function commitHostMount(finishedWork) {
      var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
      try {
        a: switch (type) {
          case "button":
          case "input":
          case "select":
          case "textarea":
            props.autoFocus && instance.focus();
            break a;
          case "img":
            props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
        }
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function commitHostUpdate(finishedWork, newProps, oldProps) {
      try {
        var domElement = finishedWork.stateNode;
        updateProperties(domElement, finishedWork.type, oldProps, newProps), domElement[internalPropsKey] = newProps;
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function isHostParent(fiber) {
      return fiber.tag === 5 || fiber.tag === 3 || fiber.tag === 26 || fiber.tag === 27 && isSingletonScope(fiber.type) || fiber.tag === 4;
    }
    function getHostSibling(fiber) {
      a: for (; ; ) {
        for (; fiber.sibling === null; ) {
          if (fiber.return === null || isHostParent(fiber.return)) return null;
          fiber = fiber.return;
        }
        for (fiber.sibling.return = fiber.return, fiber = fiber.sibling; fiber.tag !== 5 && fiber.tag !== 6 && fiber.tag !== 18; ) {
          if (fiber.tag === 27 && isSingletonScope(fiber.type) || fiber.flags & 2 || fiber.child === null || fiber.tag === 4) continue a;
          fiber.child.return = fiber, fiber = fiber.child;
        }
        if (!(fiber.flags & 2)) return fiber.stateNode;
      }
    }
    function insertOrAppendPlacementNodeIntoContainer(node, before, parent) {
      var tag = node.tag;
      if (tag === 5 || tag === 6)
        node = node.stateNode, before ? (parent.nodeType === 9 ? parent.body : parent.nodeName === "HTML" ? parent.ownerDocument.body : parent).insertBefore(node, before) : (before = parent.nodeType === 9 ? parent.body : parent.nodeName === "HTML" ? parent.ownerDocument.body : parent, before.appendChild(node), parent = parent._reactRootContainer, parent != null || before.onclick !== null || (before.onclick = noop$1));
      else if (tag !== 4 && (tag === 27 && isSingletonScope(node.type) && (parent = node.stateNode, before = null), node = node.child, node !== null))
        for (insertOrAppendPlacementNodeIntoContainer(node, before, parent), node = node.sibling; node !== null; )
          insertOrAppendPlacementNodeIntoContainer(node, before, parent), node = node.sibling;
    }
    function insertOrAppendPlacementNode(node, before, parent) {
      var tag = node.tag;
      if (tag === 5 || tag === 6)
        node = node.stateNode, before ? parent.insertBefore(node, before) : parent.appendChild(node);
      else if (tag !== 4 && (tag === 27 && isSingletonScope(node.type) && (parent = node.stateNode), node = node.child, node !== null))
        for (insertOrAppendPlacementNode(node, before, parent), node = node.sibling; node !== null; )
          insertOrAppendPlacementNode(node, before, parent), node = node.sibling;
    }
    function commitHostSingletonAcquisition(finishedWork) {
      var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
      try {
        for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length; )
          singleton.removeAttributeNode(attributes[0]);
        setInitialProperties(singleton, type, props), singleton[internalInstanceKey] = finishedWork, singleton[internalPropsKey] = props;
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    var offscreenSubtreeIsHidden = !1, offscreenSubtreeWasHidden = !1, needsFormReset = !1, PossiblyWeakSet = typeof WeakSet == "function" ? WeakSet : Set, nextEffect = null;
    function commitBeforeMutationEffects(root2, firstChild) {
      if (root2 = root2.containerInfo, eventsEnabled = _enabled, root2 = getActiveElementDeep(root2), hasSelectionCapabilities(root2)) {
        if ("selectionStart" in root2)
          var JSCompiler_temp = {
            start: root2.selectionStart,
            end: root2.selectionEnd
          };
        else
          a: {
            JSCompiler_temp = (JSCompiler_temp = root2.ownerDocument) && JSCompiler_temp.defaultView || window;
            var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
            if (selection && selection.rangeCount !== 0) {
              JSCompiler_temp = selection.anchorNode;
              var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
              selection = selection.focusOffset;
              try {
                JSCompiler_temp.nodeType, focusNode.nodeType;
              } catch {
                JSCompiler_temp = null;
                break a;
              }
              var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root2, parentNode = null;
              b: for (; ; ) {
                for (var next; node !== JSCompiler_temp || anchorOffset !== 0 && node.nodeType !== 3 || (start = length + anchorOffset), node !== focusNode || selection !== 0 && node.nodeType !== 3 || (end = length + selection), node.nodeType === 3 && (length += node.nodeValue.length), (next = node.firstChild) !== null; )
                  parentNode = node, node = next;
                for (; ; ) {
                  if (node === root2) break b;
                  if (parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length), parentNode === focusNode && ++indexWithinFocus === selection && (end = length), (next = node.nextSibling) !== null) break;
                  node = parentNode, parentNode = node.parentNode;
                }
                node = next;
              }
              JSCompiler_temp = start === -1 || end === -1 ? null : { start, end };
            } else JSCompiler_temp = null;
          }
        JSCompiler_temp = JSCompiler_temp || { start: 0, end: 0 };
      } else JSCompiler_temp = null;
      for (selectionInformation = { focusedElem: root2, selectionRange: JSCompiler_temp }, _enabled = !1, nextEffect = firstChild; nextEffect !== null; )
        if (firstChild = nextEffect, root2 = firstChild.child, (firstChild.subtreeFlags & 1028) !== 0 && root2 !== null)
          root2.return = firstChild, nextEffect = root2;
        else
          for (; nextEffect !== null; ) {
            switch (firstChild = nextEffect, focusNode = firstChild.alternate, root2 = firstChild.flags, firstChild.tag) {
              case 0:
                if ((root2 & 4) !== 0 && (root2 = firstChild.updateQueue, root2 = root2 !== null ? root2.events : null, root2 !== null))
                  for (JSCompiler_temp = 0; JSCompiler_temp < root2.length; JSCompiler_temp++)
                    anchorOffset = root2[JSCompiler_temp], anchorOffset.ref.impl = anchorOffset.nextImpl;
                break;
              case 11:
              case 15:
                break;
              case 1:
                if ((root2 & 1024) !== 0 && focusNode !== null) {
                  root2 = void 0, JSCompiler_temp = firstChild, anchorOffset = focusNode.memoizedProps, focusNode = focusNode.memoizedState, selection = JSCompiler_temp.stateNode;
                  try {
                    var resolvedPrevProps = resolveClassComponentProps(
                      JSCompiler_temp.type,
                      anchorOffset
                    );
                    root2 = selection.getSnapshotBeforeUpdate(
                      resolvedPrevProps,
                      focusNode
                    ), selection.__reactInternalSnapshotBeforeUpdate = root2;
                  } catch (error) {
                    captureCommitPhaseError(
                      JSCompiler_temp,
                      JSCompiler_temp.return,
                      error
                    );
                  }
                }
                break;
              case 3:
                if ((root2 & 1024) !== 0) {
                  if (root2 = firstChild.stateNode.containerInfo, JSCompiler_temp = root2.nodeType, JSCompiler_temp === 9)
                    clearContainerSparingly(root2);
                  else if (JSCompiler_temp === 1)
                    switch (root2.nodeName) {
                      case "HEAD":
                      case "HTML":
                      case "BODY":
                        clearContainerSparingly(root2);
                        break;
                      default:
                        root2.textContent = "";
                    }
                }
                break;
              case 5:
              case 26:
              case 27:
              case 6:
              case 4:
              case 17:
                break;
              default:
                if ((root2 & 1024) !== 0) throw Error(formatProdErrorMessage(163));
            }
            if (root2 = firstChild.sibling, root2 !== null) {
              root2.return = firstChild.return, nextEffect = root2;
              break;
            }
            nextEffect = firstChild.return;
          }
    }
    function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
      var flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 4 && commitHookEffectListMount(5, finishedWork);
          break;
        case 1:
          if (recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 4)
            if (finishedRoot = finishedWork.stateNode, current === null)
              try {
                finishedRoot.componentDidMount();
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            else {
              var prevProps = resolveClassComponentProps(
                finishedWork.type,
                current.memoizedProps
              );
              current = current.memoizedState;
              try {
                finishedRoot.componentDidUpdate(
                  prevProps,
                  current,
                  finishedRoot.__reactInternalSnapshotBeforeUpdate
                );
              } catch (error$139) {
                captureCommitPhaseError(
                  finishedWork,
                  finishedWork.return,
                  error$139
                );
              }
            }
          flags & 64 && commitClassCallbacks(finishedWork), flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 3:
          if (recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 64 && (finishedRoot = finishedWork.updateQueue, finishedRoot !== null)) {
            if (current = null, finishedWork.child !== null)
              switch (finishedWork.child.tag) {
                case 27:
                case 5:
                  current = finishedWork.child.stateNode;
                  break;
                case 1:
                  current = finishedWork.child.stateNode;
              }
            try {
              commitCallbacks(finishedRoot, current);
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          }
          break;
        case 27:
          current === null && flags & 4 && commitHostSingletonAcquisition(finishedWork);
        case 26:
        case 5:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), current === null && flags & 4 && commitHostMount(finishedWork), flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 12:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          break;
        case 31:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
          break;
        case 13:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork), flags & 64 && (finishedRoot = finishedWork.memoizedState, finishedRoot !== null && (finishedRoot = finishedRoot.dehydrated, finishedRoot !== null && (finishedWork = retryDehydratedSuspenseBoundary.bind(
            null,
            finishedWork
          ), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
          break;
        case 22:
          if (flags = finishedWork.memoizedState !== null || offscreenSubtreeIsHidden, !flags) {
            current = current !== null && current.memoizedState !== null || offscreenSubtreeWasHidden, prevProps = offscreenSubtreeIsHidden;
            var prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden;
            offscreenSubtreeIsHidden = flags, (offscreenSubtreeWasHidden = current) && !prevOffscreenSubtreeWasHidden ? recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              (finishedWork.subtreeFlags & 8772) !== 0
            ) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork), offscreenSubtreeIsHidden = prevProps, offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
          }
          break;
        case 30:
          break;
        default:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      }
    }
    function detachFiberAfterEffects(fiber) {
      var alternate = fiber.alternate;
      alternate !== null && (fiber.alternate = null, detachFiberAfterEffects(alternate)), fiber.child = null, fiber.deletions = null, fiber.sibling = null, fiber.tag === 5 && (alternate = fiber.stateNode, alternate !== null && detachDeletedInstance(alternate)), fiber.stateNode = null, fiber.return = null, fiber.dependencies = null, fiber.memoizedProps = null, fiber.memoizedState = null, fiber.pendingProps = null, fiber.stateNode = null, fiber.updateQueue = null;
    }
    var hostParent = null, hostParentIsContainer = !1;
    function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
      for (parent = parent.child; parent !== null; )
        commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
    }
    function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
      if (injectedHook && typeof injectedHook.onCommitFiberUnmount == "function")
        try {
          injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
        } catch {
        }
      switch (deletedFiber.tag) {
        case 26:
          offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          ), deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
          break;
        case 27:
          offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
          var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
          isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = !1), recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          ), releaseSingletonInstance(deletedFiber.stateNode), hostParent = prevHostParent, hostParentIsContainer = prevHostParentIsContainer;
          break;
        case 5:
          offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
        case 6:
          if (prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer, hostParent = null, recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          ), hostParent = prevHostParent, hostParentIsContainer = prevHostParentIsContainer, hostParent !== null)
            if (hostParentIsContainer)
              try {
                (hostParent.nodeType === 9 ? hostParent.body : hostParent.nodeName === "HTML" ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode);
              } catch (error) {
                captureCommitPhaseError(
                  deletedFiber,
                  nearestMountedAncestor,
                  error
                );
              }
            else
              try {
                hostParent.removeChild(deletedFiber.stateNode);
              } catch (error) {
                captureCommitPhaseError(
                  deletedFiber,
                  nearestMountedAncestor,
                  error
                );
              }
          break;
        case 18:
          hostParent !== null && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(
            finishedRoot.nodeType === 9 ? finishedRoot.body : finishedRoot.nodeName === "HTML" ? finishedRoot.ownerDocument.body : finishedRoot,
            deletedFiber.stateNode
          ), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
          break;
        case 4:
          prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer, hostParent = deletedFiber.stateNode.containerInfo, hostParentIsContainer = !0, recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          ), hostParent = prevHostParent, hostParentIsContainer = prevHostParentIsContainer;
          break;
        case 0:
        case 11:
        case 14:
        case 15:
          commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor), offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor), recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          break;
        case 1:
          offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, typeof prevHostParent.componentWillUnmount == "function" && safelyCallComponentWillUnmount(
            deletedFiber,
            nearestMountedAncestor,
            prevHostParent
          )), recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          break;
        case 21:
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          break;
        case 22:
          offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || deletedFiber.memoizedState !== null, recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          ), offscreenSubtreeWasHidden = prevHostParent;
          break;
        default:
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
      }
    }
    function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
      if (finishedWork.memoizedState === null && (finishedRoot = finishedWork.alternate, finishedRoot !== null && (finishedRoot = finishedRoot.memoizedState, finishedRoot !== null))) {
        finishedRoot = finishedRoot.dehydrated;
        try {
          retryIfBlockedOn(finishedRoot);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
    }
    function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
      if (finishedWork.memoizedState === null && (finishedRoot = finishedWork.alternate, finishedRoot !== null && (finishedRoot = finishedRoot.memoizedState, finishedRoot !== null && (finishedRoot = finishedRoot.dehydrated, finishedRoot !== null))))
        try {
          retryIfBlockedOn(finishedRoot);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
    }
    function getRetryCache(finishedWork) {
      switch (finishedWork.tag) {
        case 31:
        case 13:
        case 19:
          var retryCache = finishedWork.stateNode;
          return retryCache === null && (retryCache = finishedWork.stateNode = new PossiblyWeakSet()), retryCache;
        case 22:
          return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, retryCache === null && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
        default:
          throw Error(formatProdErrorMessage(435, finishedWork.tag));
      }
    }
    function attachSuspenseRetryListeners(finishedWork, wakeables) {
      var retryCache = getRetryCache(finishedWork);
      wakeables.forEach(function(wakeable) {
        if (!retryCache.has(wakeable)) {
          retryCache.add(wakeable);
          var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
          wakeable.then(retry, retry);
        }
      });
    }
    function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber) {
      var deletions = parentFiber.deletions;
      if (deletions !== null)
        for (var i = 0; i < deletions.length; i++) {
          var childToDelete = deletions[i], root2 = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
          a: for (; parent !== null; ) {
            switch (parent.tag) {
              case 27:
                if (isSingletonScope(parent.type)) {
                  hostParent = parent.stateNode, hostParentIsContainer = !1;
                  break a;
                }
                break;
              case 5:
                hostParent = parent.stateNode, hostParentIsContainer = !1;
                break a;
              case 3:
              case 4:
                hostParent = parent.stateNode.containerInfo, hostParentIsContainer = !0;
                break a;
            }
            parent = parent.return;
          }
          if (hostParent === null) throw Error(formatProdErrorMessage(160));
          commitDeletionEffectsOnFiber(root2, returnFiber, childToDelete), hostParent = null, hostParentIsContainer = !1, root2 = childToDelete.alternate, root2 !== null && (root2.return = null), childToDelete.return = null;
        }
      if (parentFiber.subtreeFlags & 13886)
        for (parentFiber = parentFiber.child; parentFiber !== null; )
          commitMutationEffectsOnFiber(parentFiber, root$jscomp$0), parentFiber = parentFiber.sibling;
    }
    var currentHoistableRoot = null;
    function commitMutationEffectsOnFiber(finishedWork, root2) {
      var current = finishedWork.alternate, flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork), flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
          break;
        case 1:
          recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork), flags & 512 && (offscreenSubtreeWasHidden || current === null || safelyDetachRef(current, current.return)), flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, finishedWork !== null && (flags = finishedWork.callbacks, flags !== null && (current = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = current === null ? flags : current.concat(flags))));
          break;
        case 26:
          var hoistableRoot = currentHoistableRoot;
          if (recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork), flags & 512 && (offscreenSubtreeWasHidden || current === null || safelyDetachRef(current, current.return)), flags & 4) {
            var currentResource = current !== null ? current.memoizedState : null;
            if (flags = finishedWork.memoizedState, current === null)
              if (flags === null)
                if (finishedWork.stateNode === null) {
                  a: {
                    flags = finishedWork.type, current = finishedWork.memoizedProps, hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
                    b: switch (flags) {
                      case "title":
                        currentResource = hoistableRoot.getElementsByTagName("title")[0], (!currentResource || currentResource[internalHoistableMarker] || currentResource[internalInstanceKey] || currentResource.namespaceURI === "http://www.w3.org/2000/svg" || currentResource.hasAttribute("itemprop")) && (currentResource = hoistableRoot.createElement(flags), hoistableRoot.head.insertBefore(
                          currentResource,
                          hoistableRoot.querySelector("head > title")
                        )), setInitialProperties(currentResource, flags, current), currentResource[internalInstanceKey] = finishedWork, markNodeAsHoistable(currentResource), flags = currentResource;
                        break a;
                      case "link":
                        var maybeNodes = getHydratableHoistableCache(
                          "link",
                          "href",
                          hoistableRoot
                        ).get(flags + (current.href || ""));
                        if (maybeNodes) {
                          for (var i = 0; i < maybeNodes.length; i++)
                            if (currentResource = maybeNodes[i], currentResource.getAttribute("href") === (current.href == null || current.href === "" ? null : current.href) && currentResource.getAttribute("rel") === (current.rel == null ? null : current.rel) && currentResource.getAttribute("title") === (current.title == null ? null : current.title) && currentResource.getAttribute("crossorigin") === (current.crossOrigin == null ? null : current.crossOrigin)) {
                              maybeNodes.splice(i, 1);
                              break b;
                            }
                        }
                        currentResource = hoistableRoot.createElement(flags), setInitialProperties(currentResource, flags, current), hoistableRoot.head.appendChild(currentResource);
                        break;
                      case "meta":
                        if (maybeNodes = getHydratableHoistableCache(
                          "meta",
                          "content",
                          hoistableRoot
                        ).get(flags + (current.content || ""))) {
                          for (i = 0; i < maybeNodes.length; i++)
                            if (currentResource = maybeNodes[i], currentResource.getAttribute("content") === (current.content == null ? null : "" + current.content) && currentResource.getAttribute("name") === (current.name == null ? null : current.name) && currentResource.getAttribute("property") === (current.property == null ? null : current.property) && currentResource.getAttribute("http-equiv") === (current.httpEquiv == null ? null : current.httpEquiv) && currentResource.getAttribute("charset") === (current.charSet == null ? null : current.charSet)) {
                              maybeNodes.splice(i, 1);
                              break b;
                            }
                        }
                        currentResource = hoistableRoot.createElement(flags), setInitialProperties(currentResource, flags, current), hoistableRoot.head.appendChild(currentResource);
                        break;
                      default:
                        throw Error(formatProdErrorMessage(468, flags));
                    }
                    currentResource[internalInstanceKey] = finishedWork, markNodeAsHoistable(currentResource), flags = currentResource;
                  }
                  finishedWork.stateNode = flags;
                } else
                  mountHoistable(
                    hoistableRoot,
                    finishedWork.type,
                    finishedWork.stateNode
                  );
              else
                finishedWork.stateNode = acquireResource(
                  hoistableRoot,
                  flags,
                  finishedWork.memoizedProps
                );
            else
              currentResource !== flags ? (currentResource === null ? current.stateNode !== null && (current = current.stateNode, current.parentNode.removeChild(current)) : currentResource.count--, flags === null ? mountHoistable(
                hoistableRoot,
                finishedWork.type,
                finishedWork.stateNode
              ) : acquireResource(
                hoistableRoot,
                flags,
                finishedWork.memoizedProps
              )) : flags === null && finishedWork.stateNode !== null && commitHostUpdate(
                finishedWork,
                finishedWork.memoizedProps,
                current.memoizedProps
              );
          }
          break;
        case 27:
          recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork), flags & 512 && (offscreenSubtreeWasHidden || current === null || safelyDetachRef(current, current.return)), current !== null && flags & 4 && commitHostUpdate(
            finishedWork,
            finishedWork.memoizedProps,
            current.memoizedProps
          );
          break;
        case 5:
          if (recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork), flags & 512 && (offscreenSubtreeWasHidden || current === null || safelyDetachRef(current, current.return)), finishedWork.flags & 32) {
            hoistableRoot = finishedWork.stateNode;
            try {
              setTextContent(hoistableRoot, "");
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          }
          flags & 4 && finishedWork.stateNode != null && (hoistableRoot = finishedWork.memoizedProps, commitHostUpdate(
            finishedWork,
            hoistableRoot,
            current !== null ? current.memoizedProps : hoistableRoot
          )), flags & 1024 && (needsFormReset = !0);
          break;
        case 6:
          if (recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork), flags & 4) {
            if (finishedWork.stateNode === null)
              throw Error(formatProdErrorMessage(162));
            flags = finishedWork.memoizedProps, current = finishedWork.stateNode;
            try {
              current.nodeValue = flags;
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          }
          break;
        case 3:
          if (tagCaches = null, hoistableRoot = currentHoistableRoot, currentHoistableRoot = getHoistableRoot(root2.containerInfo), recursivelyTraverseMutationEffects(root2, finishedWork), currentHoistableRoot = hoistableRoot, commitReconciliationEffects(finishedWork), flags & 4 && current !== null && current.memoizedState.isDehydrated)
            try {
              retryIfBlockedOn(root2.containerInfo);
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          needsFormReset && (needsFormReset = !1, recursivelyResetForms(finishedWork));
          break;
        case 4:
          flags = currentHoistableRoot, currentHoistableRoot = getHoistableRoot(
            finishedWork.stateNode.containerInfo
          ), recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork), currentHoistableRoot = flags;
          break;
        case 12:
          recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork);
          break;
        case 31:
          recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork), flags & 4 && (flags = finishedWork.updateQueue, flags !== null && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, flags)));
          break;
        case 13:
          recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork), finishedWork.child.flags & 8192 && finishedWork.memoizedState !== null != (current !== null && current.memoizedState !== null) && (globalMostRecentFallbackTime = now()), flags & 4 && (flags = finishedWork.updateQueue, flags !== null && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, flags)));
          break;
        case 22:
          hoistableRoot = finishedWork.memoizedState !== null;
          var wasHidden = current !== null && current.memoizedState !== null, prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden;
          if (offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || hoistableRoot, offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || wasHidden, recursivelyTraverseMutationEffects(root2, finishedWork), offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden, offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden, commitReconciliationEffects(finishedWork), flags & 8192)
            a: for (root2 = finishedWork.stateNode, root2._visibility = hoistableRoot ? root2._visibility & -2 : root2._visibility | 1, hoistableRoot && (current === null || wasHidden || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || recursivelyTraverseDisappearLayoutEffects(finishedWork)), current = null, root2 = finishedWork; ; ) {
              if (root2.tag === 5 || root2.tag === 26) {
                if (current === null) {
                  wasHidden = current = root2;
                  try {
                    if (currentResource = wasHidden.stateNode, hoistableRoot)
                      maybeNodes = currentResource.style, typeof maybeNodes.setProperty == "function" ? maybeNodes.setProperty("display", "none", "important") : maybeNodes.display = "none";
                    else {
                      i = wasHidden.stateNode;
                      var styleProp = wasHidden.memoizedProps.style, display = styleProp != null && styleProp.hasOwnProperty("display") ? styleProp.display : null;
                      i.style.display = display == null || typeof display == "boolean" ? "" : ("" + display).trim();
                    }
                  } catch (error) {
                    captureCommitPhaseError(wasHidden, wasHidden.return, error);
                  }
                }
              } else if (root2.tag === 6) {
                if (current === null) {
                  wasHidden = root2;
                  try {
                    wasHidden.stateNode.nodeValue = hoistableRoot ? "" : wasHidden.memoizedProps;
                  } catch (error) {
                    captureCommitPhaseError(wasHidden, wasHidden.return, error);
                  }
                }
              } else if (root2.tag === 18) {
                if (current === null) {
                  wasHidden = root2;
                  try {
                    var instance = wasHidden.stateNode;
                    hoistableRoot ? hideOrUnhideDehydratedBoundary(instance, !0) : hideOrUnhideDehydratedBoundary(wasHidden.stateNode, !1);
                  } catch (error) {
                    captureCommitPhaseError(wasHidden, wasHidden.return, error);
                  }
                }
              } else if ((root2.tag !== 22 && root2.tag !== 23 || root2.memoizedState === null || root2 === finishedWork) && root2.child !== null) {
                root2.child.return = root2, root2 = root2.child;
                continue;
              }
              if (root2 === finishedWork) break a;
              for (; root2.sibling === null; ) {
                if (root2.return === null || root2.return === finishedWork) break a;
                current === root2 && (current = null), root2 = root2.return;
              }
              current === root2 && (current = null), root2.sibling.return = root2.return, root2 = root2.sibling;
            }
          flags & 4 && (flags = finishedWork.updateQueue, flags !== null && (current = flags.retryQueue, current !== null && (flags.retryQueue = null, attachSuspenseRetryListeners(finishedWork, current))));
          break;
        case 19:
          recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork), flags & 4 && (flags = finishedWork.updateQueue, flags !== null && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, flags)));
          break;
        case 30:
          break;
        case 21:
          break;
        default:
          recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork);
      }
    }
    function commitReconciliationEffects(finishedWork) {
      var flags = finishedWork.flags;
      if (flags & 2) {
        try {
          for (var hostParentFiber, parentFiber = finishedWork.return; parentFiber !== null; ) {
            if (isHostParent(parentFiber)) {
              hostParentFiber = parentFiber;
              break;
            }
            parentFiber = parentFiber.return;
          }
          if (hostParentFiber == null) throw Error(formatProdErrorMessage(160));
          switch (hostParentFiber.tag) {
            case 27:
              var parent = hostParentFiber.stateNode, before = getHostSibling(finishedWork);
              insertOrAppendPlacementNode(finishedWork, before, parent);
              break;
            case 5:
              var parent$141 = hostParentFiber.stateNode;
              hostParentFiber.flags & 32 && (setTextContent(parent$141, ""), hostParentFiber.flags &= -33);
              var before$142 = getHostSibling(finishedWork);
              insertOrAppendPlacementNode(finishedWork, before$142, parent$141);
              break;
            case 3:
            case 4:
              var parent$143 = hostParentFiber.stateNode.containerInfo, before$144 = getHostSibling(finishedWork);
              insertOrAppendPlacementNodeIntoContainer(
                finishedWork,
                before$144,
                parent$143
              );
              break;
            default:
              throw Error(formatProdErrorMessage(161));
          }
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
        finishedWork.flags &= -3;
      }
      flags & 4096 && (finishedWork.flags &= -4097);
    }
    function recursivelyResetForms(parentFiber) {
      if (parentFiber.subtreeFlags & 1024)
        for (parentFiber = parentFiber.child; parentFiber !== null; ) {
          var fiber = parentFiber;
          recursivelyResetForms(fiber), fiber.tag === 5 && fiber.flags & 1024 && fiber.stateNode.reset(), parentFiber = parentFiber.sibling;
        }
    }
    function recursivelyTraverseLayoutEffects(root2, parentFiber) {
      if (parentFiber.subtreeFlags & 8772)
        for (parentFiber = parentFiber.child; parentFiber !== null; )
          commitLayoutEffectOnFiber(root2, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
    }
    function recursivelyTraverseDisappearLayoutEffects(parentFiber) {
      for (parentFiber = parentFiber.child; parentFiber !== null; ) {
        var finishedWork = parentFiber;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 14:
          case 15:
            commitHookEffectListUnmount(4, finishedWork, finishedWork.return), recursivelyTraverseDisappearLayoutEffects(finishedWork);
            break;
          case 1:
            safelyDetachRef(finishedWork, finishedWork.return);
            var instance = finishedWork.stateNode;
            typeof instance.componentWillUnmount == "function" && safelyCallComponentWillUnmount(
              finishedWork,
              finishedWork.return,
              instance
            ), recursivelyTraverseDisappearLayoutEffects(finishedWork);
            break;
          case 27:
            releaseSingletonInstance(finishedWork.stateNode);
          case 26:
          case 5:
            safelyDetachRef(finishedWork, finishedWork.return), recursivelyTraverseDisappearLayoutEffects(finishedWork);
            break;
          case 22:
            finishedWork.memoizedState === null && recursivelyTraverseDisappearLayoutEffects(finishedWork);
            break;
          case 30:
            recursivelyTraverseDisappearLayoutEffects(finishedWork);
            break;
          default:
            recursivelyTraverseDisappearLayoutEffects(finishedWork);
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, includeWorkInProgressEffects) {
      for (includeWorkInProgressEffects = includeWorkInProgressEffects && (parentFiber.subtreeFlags & 8772) !== 0, parentFiber = parentFiber.child; parentFiber !== null; ) {
        var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              includeWorkInProgressEffects
            ), commitHookEffectListMount(4, finishedWork);
            break;
          case 1:
            if (recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              includeWorkInProgressEffects
            ), current = finishedWork, finishedRoot = current.stateNode, typeof finishedRoot.componentDidMount == "function")
              try {
                finishedRoot.componentDidMount();
              } catch (error) {
                captureCommitPhaseError(current, current.return, error);
              }
            if (current = finishedWork, finishedRoot = current.updateQueue, finishedRoot !== null) {
              var instance = current.stateNode;
              try {
                var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
                if (hiddenCallbacks !== null)
                  for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++)
                    callCallback(hiddenCallbacks[finishedRoot], instance);
              } catch (error) {
                captureCommitPhaseError(current, current.return, error);
              }
            }
            includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork), safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 27:
            commitHostSingletonAcquisition(finishedWork);
          case 26:
          case 5:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              includeWorkInProgressEffects
            ), includeWorkInProgressEffects && current === null && flags & 4 && commitHostMount(finishedWork), safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 12:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              includeWorkInProgressEffects
            );
            break;
          case 31:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              includeWorkInProgressEffects
            ), includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
            break;
          case 13:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              includeWorkInProgressEffects
            ), includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
            break;
          case 22:
            finishedWork.memoizedState === null && recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              includeWorkInProgressEffects
            ), safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 30:
            break;
          default:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              includeWorkInProgressEffects
            );
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function commitOffscreenPassiveMountEffects(current, finishedWork) {
      var previousCache = null;
      current !== null && current.memoizedState !== null && current.memoizedState.cachePool !== null && (previousCache = current.memoizedState.cachePool.pool), current = null, finishedWork.memoizedState !== null && finishedWork.memoizedState.cachePool !== null && (current = finishedWork.memoizedState.cachePool.pool), current !== previousCache && (current != null && current.refCount++, previousCache != null && releaseCache(previousCache));
    }
    function commitCachePassiveMountEffect(current, finishedWork) {
      current = null, finishedWork.alternate !== null && (current = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== current && (finishedWork.refCount++, current != null && releaseCache(current));
    }
    function recursivelyTraversePassiveMountEffects(root2, parentFiber, committedLanes, committedTransitions) {
      if (parentFiber.subtreeFlags & 10256)
        for (parentFiber = parentFiber.child; parentFiber !== null; )
          commitPassiveMountOnFiber(
            root2,
            parentFiber,
            committedLanes,
            committedTransitions
          ), parentFiber = parentFiber.sibling;
    }
    function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
      var flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          ), flags & 2048 && commitHookEffectListMount(9, finishedWork);
          break;
        case 1:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          break;
        case 3:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          ), flags & 2048 && (finishedRoot = null, finishedWork.alternate !== null && (finishedRoot = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== finishedRoot && (finishedWork.refCount++, finishedRoot != null && releaseCache(finishedRoot)));
          break;
        case 12:
          if (flags & 2048) {
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            ), finishedRoot = finishedWork.stateNode;
            try {
              var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
              typeof onPostCommit == "function" && onPostCommit(
                id,
                finishedWork.alternate === null ? "mount" : "update",
                finishedRoot.passiveEffectDuration,
                -0
              );
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          } else
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
          break;
        case 31:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          break;
        case 13:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          break;
        case 23:
          break;
        case 22:
          _finishedWork$memoize2 = finishedWork.stateNode, id = finishedWork.alternate, finishedWork.memoizedState !== null ? _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          ) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork) : _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          ) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions,
            (finishedWork.subtreeFlags & 10256) !== 0 || !1
          )), flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
          break;
        case 24:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          ), flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
          break;
        default:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
      }
    }
    function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
      for (includeWorkInProgressEffects = includeWorkInProgressEffects && ((parentFiber.subtreeFlags & 10256) !== 0 || !1), parentFiber = parentFiber.child; parentFiber !== null; ) {
        var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            ), commitHookEffectListMount(8, finishedWork);
            break;
          case 23:
            break;
          case 22:
            var instance = finishedWork.stateNode;
            finishedWork.memoizedState !== null ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            ) : recursivelyTraverseAtomicPassiveEffects(
              finishedRoot,
              finishedWork
            ) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            )), includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(
              finishedWork.alternate,
              finishedWork
            );
            break;
          case 24:
            recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            ), includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
            break;
          default:
            recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            );
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
      if (parentFiber.subtreeFlags & 10256)
        for (parentFiber = parentFiber.child; parentFiber !== null; ) {
          var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
          switch (finishedWork.tag) {
            case 22:
              recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork), flags & 2048 && commitOffscreenPassiveMountEffects(
                finishedWork.alternate,
                finishedWork
              );
              break;
            case 24:
              recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork), flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
              break;
            default:
              recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
          }
          parentFiber = parentFiber.sibling;
        }
    }
    var suspenseyCommitFlag = 8192;
    function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
      if (parentFiber.subtreeFlags & suspenseyCommitFlag)
        for (parentFiber = parentFiber.child; parentFiber !== null; )
          accumulateSuspenseyCommitOnFiber(
            parentFiber,
            committedLanes,
            suspendedState
          ), parentFiber = parentFiber.sibling;
    }
    function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
      switch (fiber.tag) {
        case 26:
          recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          ), fiber.flags & suspenseyCommitFlag && fiber.memoizedState !== null && suspendResource(
            suspendedState,
            currentHoistableRoot,
            fiber.memoizedState,
            fiber.memoizedProps
          );
          break;
        case 5:
          recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          );
          break;
        case 3:
        case 4:
          var previousHoistableRoot = currentHoistableRoot;
          currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo), recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          ), currentHoistableRoot = previousHoistableRoot;
          break;
        case 22:
          fiber.memoizedState === null && (previousHoistableRoot = fiber.alternate, previousHoistableRoot !== null && previousHoistableRoot.memoizedState !== null ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          ), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          ));
          break;
        default:
          recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          );
      }
    }
    function detachAlternateSiblings(parentFiber) {
      var previousFiber = parentFiber.alternate;
      if (previousFiber !== null && (parentFiber = previousFiber.child, parentFiber !== null)) {
        previousFiber.child = null;
        do
          previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
        while (parentFiber !== null);
      }
    }
    function recursivelyTraversePassiveUnmountEffects(parentFiber) {
      var deletions = parentFiber.deletions;
      if ((parentFiber.flags & 16) !== 0) {
        if (deletions !== null)
          for (var i = 0; i < deletions.length; i++) {
            var childToDelete = deletions[i];
            nextEffect = childToDelete, commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
              childToDelete,
              parentFiber
            );
          }
        detachAlternateSiblings(parentFiber);
      }
      if (parentFiber.subtreeFlags & 10256)
        for (parentFiber = parentFiber.child; parentFiber !== null; )
          commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
    }
    function commitPassiveUnmountOnFiber(finishedWork) {
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraversePassiveUnmountEffects(finishedWork), finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
          break;
        case 3:
          recursivelyTraversePassiveUnmountEffects(finishedWork);
          break;
        case 12:
          recursivelyTraversePassiveUnmountEffects(finishedWork);
          break;
        case 22:
          var instance = finishedWork.stateNode;
          finishedWork.memoizedState !== null && instance._visibility & 2 && (finishedWork.return === null || finishedWork.return.tag !== 13) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
          break;
        default:
          recursivelyTraversePassiveUnmountEffects(finishedWork);
      }
    }
    function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
      var deletions = parentFiber.deletions;
      if ((parentFiber.flags & 16) !== 0) {
        if (deletions !== null)
          for (var i = 0; i < deletions.length; i++) {
            var childToDelete = deletions[i];
            nextEffect = childToDelete, commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
              childToDelete,
              parentFiber
            );
          }
        detachAlternateSiblings(parentFiber);
      }
      for (parentFiber = parentFiber.child; parentFiber !== null; ) {
        switch (deletions = parentFiber, deletions.tag) {
          case 0:
          case 11:
          case 15:
            commitHookEffectListUnmount(8, deletions, deletions.return), recursivelyTraverseDisconnectPassiveEffects(deletions);
            break;
          case 22:
            i = deletions.stateNode, i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
            break;
          default:
            recursivelyTraverseDisconnectPassiveEffects(deletions);
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
      for (; nextEffect !== null; ) {
        var fiber = nextEffect;
        switch (fiber.tag) {
          case 0:
          case 11:
          case 15:
            commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
            break;
          case 23:
          case 22:
            if (fiber.memoizedState !== null && fiber.memoizedState.cachePool !== null) {
              var cache = fiber.memoizedState.cachePool.pool;
              cache != null && cache.refCount++;
            }
            break;
          case 24:
            releaseCache(fiber.memoizedState.cache);
        }
        if (cache = fiber.child, cache !== null) cache.return = fiber, nextEffect = cache;
        else
          a: for (fiber = deletedSubtreeRoot; nextEffect !== null; ) {
            cache = nextEffect;
            var sibling = cache.sibling, returnFiber = cache.return;
            if (detachFiberAfterEffects(cache), cache === fiber) {
              nextEffect = null;
              break a;
            }
            if (sibling !== null) {
              sibling.return = returnFiber, nextEffect = sibling;
              break a;
            }
            nextEffect = returnFiber;
          }
      }
    }
    var DefaultAsyncDispatcher = {
      getCacheForType: function(resourceType) {
        var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
        return cacheForType === void 0 && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType)), cacheForType;
      },
      cacheSignal: function() {
        return readContext(CacheContext).controller.signal;
      }
    }, PossiblyWeakMap = typeof WeakMap == "function" ? WeakMap : Map, executionContext = 0, workInProgressRoot = null, workInProgress = null, workInProgressRootRenderLanes = 0, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, workInProgressRootDidSkipSuspendedSiblings = !1, workInProgressRootIsPrerendering = !1, workInProgressRootDidAttachPingListener = !1, entangledRenderLanes = 0, workInProgressRootExitStatus = 0, workInProgressRootSkippedLanes = 0, workInProgressRootInterleavedUpdatedLanes = 0, workInProgressRootPingedLanes = 0, workInProgressDeferredLane = 0, workInProgressSuspendedRetryLanes = 0, workInProgressRootConcurrentErrors = null, workInProgressRootRecoverableErrors = null, workInProgressRootDidIncludeRecursiveRenderUpdate = !1, globalMostRecentFallbackTime = 0, globalMostRecentTransitionTime = 0, workInProgressRootRenderTargetTime = 1 / 0, workInProgressTransitions = null, legacyErrorBoundariesThatAlreadyFailed = null, pendingEffectsStatus = 0, pendingEffectsRoot = null, pendingFinishedWork = null, pendingEffectsLanes = 0, pendingEffectsRemainingLanes = 0, pendingPassiveTransitions = null, pendingRecoverableErrors = null, nestedUpdateCount = 0, rootWithNestedUpdates = null;
    function requestUpdateLane() {
      return (executionContext & 2) !== 0 && workInProgressRootRenderLanes !== 0 ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : ReactSharedInternals.T !== null ? requestTransitionLane() : resolveUpdatePriority();
    }
    function requestDeferredLane() {
      if (workInProgressDeferredLane === 0)
        if ((workInProgressRootRenderLanes & 536870912) === 0 || isHydrating) {
          var lane = nextTransitionDeferredLane;
          nextTransitionDeferredLane <<= 1, (nextTransitionDeferredLane & 3932160) === 0 && (nextTransitionDeferredLane = 262144), workInProgressDeferredLane = lane;
        } else workInProgressDeferredLane = 536870912;
      return lane = suspenseHandlerStackCursor.current, lane !== null && (lane.flags |= 32), workInProgressDeferredLane;
    }
    function scheduleUpdateOnFiber(root2, fiber, lane) {
      (root2 === workInProgressRoot && (workInProgressSuspendedReason === 2 || workInProgressSuspendedReason === 9) || root2.cancelPendingCommit !== null) && (prepareFreshStack(root2, 0), markRootSuspended(
        root2,
        workInProgressRootRenderLanes,
        workInProgressDeferredLane,
        !1
      )), markRootUpdated$1(root2, lane), ((executionContext & 2) === 0 || root2 !== workInProgressRoot) && (root2 === workInProgressRoot && ((executionContext & 2) === 0 && (workInProgressRootInterleavedUpdatedLanes |= lane), workInProgressRootExitStatus === 4 && markRootSuspended(
        root2,
        workInProgressRootRenderLanes,
        workInProgressDeferredLane,
        !1
      )), ensureRootIsScheduled(root2));
    }
    function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
      if ((executionContext & 6) !== 0) throw Error(formatProdErrorMessage(327));
      var shouldTimeSlice = !forceSync && (lanes & 127) === 0 && (lanes & root$jscomp$0.expiredLanes) === 0 || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, !0), renderWasConcurrent = shouldTimeSlice;
      do {
        if (exitStatus === 0) {
          workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, !1);
          break;
        } else {
          if (forceSync = root$jscomp$0.current.alternate, renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
            exitStatus = renderRootSync(root$jscomp$0, lanes, !1), renderWasConcurrent = !1;
            continue;
          }
          if (exitStatus === 2) {
            if (renderWasConcurrent = lanes, root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent)
              var JSCompiler_inline_result = 0;
            else
              JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = JSCompiler_inline_result !== 0 ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
            if (JSCompiler_inline_result !== 0) {
              lanes = JSCompiler_inline_result;
              a: {
                var root2 = root$jscomp$0;
                exitStatus = workInProgressRootConcurrentErrors;
                var wasRootDehydrated = root2.current.memoizedState.isDehydrated;
                if (wasRootDehydrated && (prepareFreshStack(root2, JSCompiler_inline_result).flags |= 256), JSCompiler_inline_result = renderRootSync(
                  root2,
                  JSCompiler_inline_result,
                  !1
                ), JSCompiler_inline_result !== 2) {
                  if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
                    root2.errorRecoveryDisabledLanes |= renderWasConcurrent, workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent, exitStatus = 4;
                    break a;
                  }
                  renderWasConcurrent = workInProgressRootRecoverableErrors, workInProgressRootRecoverableErrors = exitStatus, renderWasConcurrent !== null && (workInProgressRootRecoverableErrors === null ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(
                    workInProgressRootRecoverableErrors,
                    renderWasConcurrent
                  ));
                }
                exitStatus = JSCompiler_inline_result;
              }
              if (renderWasConcurrent = !1, exitStatus !== 2) continue;
            }
          }
          if (exitStatus === 1) {
            prepareFreshStack(root$jscomp$0, 0), markRootSuspended(root$jscomp$0, lanes, 0, !0);
            break;
          }
          a: {
            switch (shouldTimeSlice = root$jscomp$0, renderWasConcurrent = exitStatus, renderWasConcurrent) {
              case 0:
              case 1:
                throw Error(formatProdErrorMessage(345));
              case 4:
                if ((lanes & 4194048) !== lanes) break;
              case 6:
                markRootSuspended(
                  shouldTimeSlice,
                  lanes,
                  workInProgressDeferredLane,
                  !workInProgressRootDidSkipSuspendedSiblings
                );
                break a;
              case 2:
                workInProgressRootRecoverableErrors = null;
                break;
              case 3:
              case 5:
                break;
              default:
                throw Error(formatProdErrorMessage(329));
            }
            if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
              if (markRootSuspended(
                shouldTimeSlice,
                lanes,
                workInProgressDeferredLane,
                !workInProgressRootDidSkipSuspendedSiblings
              ), getNextLanes(shouldTimeSlice, 0, !0) !== 0) break a;
              pendingEffectsLanes = lanes, shouldTimeSlice.timeoutHandle = scheduleTimeout(
                commitRootWhenReady.bind(
                  null,
                  shouldTimeSlice,
                  forceSync,
                  workInProgressRootRecoverableErrors,
                  workInProgressTransitions,
                  workInProgressRootDidIncludeRecursiveRenderUpdate,
                  lanes,
                  workInProgressDeferredLane,
                  workInProgressRootInterleavedUpdatedLanes,
                  workInProgressSuspendedRetryLanes,
                  workInProgressRootDidSkipSuspendedSiblings,
                  renderWasConcurrent,
                  "Throttled",
                  -0,
                  0
                ),
                exitStatus
              );
              break a;
            }
            commitRootWhenReady(
              shouldTimeSlice,
              forceSync,
              workInProgressRootRecoverableErrors,
              workInProgressTransitions,
              workInProgressRootDidIncludeRecursiveRenderUpdate,
              lanes,
              workInProgressDeferredLane,
              workInProgressRootInterleavedUpdatedLanes,
              workInProgressSuspendedRetryLanes,
              workInProgressRootDidSkipSuspendedSiblings,
              renderWasConcurrent,
              null,
              -0,
              0
            );
          }
        }
        break;
      } while (!0);
      ensureRootIsScheduled(root$jscomp$0);
    }
    function commitRootWhenReady(root2, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
      if (root2.timeoutHandle = -1, suspendedCommitReason = finishedWork.subtreeFlags, suspendedCommitReason & 8192 || (suspendedCommitReason & 16785408) === 16785408) {
        suspendedCommitReason = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: !0,
          waitingForViewTransition: !1,
          unsuspend: noop$1
        }, accumulateSuspenseyCommitOnFiber(
          finishedWork,
          lanes,
          suspendedCommitReason
        );
        var timeoutOffset = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0;
        if (timeoutOffset = waitForCommitToBeReady(
          suspendedCommitReason,
          timeoutOffset
        ), timeoutOffset !== null) {
          pendingEffectsLanes = lanes, root2.cancelPendingCommit = timeoutOffset(
            commitRoot.bind(
              null,
              root2,
              finishedWork,
              lanes,
              recoverableErrors,
              transitions,
              didIncludeRenderPhaseUpdate,
              spawnedLane,
              updatedLanes,
              suspendedRetryLanes,
              exitStatus,
              suspendedCommitReason,
              null,
              completedRenderStartTime,
              completedRenderEndTime
            )
          ), markRootSuspended(root2, lanes, spawnedLane, !didSkipSuspendedSiblings);
          return;
        }
      }
      commitRoot(
        root2,
        finishedWork,
        lanes,
        recoverableErrors,
        transitions,
        didIncludeRenderPhaseUpdate,
        spawnedLane,
        updatedLanes,
        suspendedRetryLanes
      );
    }
    function isRenderConsistentWithExternalStores(finishedWork) {
      for (var node = finishedWork; ; ) {
        var tag = node.tag;
        if ((tag === 0 || tag === 11 || tag === 15) && node.flags & 16384 && (tag = node.updateQueue, tag !== null && (tag = tag.stores, tag !== null)))
          for (var i = 0; i < tag.length; i++) {
            var check = tag[i], getSnapshot = check.getSnapshot;
            check = check.value;
            try {
              if (!objectIs(getSnapshot(), check)) return !1;
            } catch {
              return !1;
            }
          }
        if (tag = node.child, node.subtreeFlags & 16384 && tag !== null)
          tag.return = node, node = tag;
        else {
          if (node === finishedWork) break;
          for (; node.sibling === null; ) {
            if (node.return === null || node.return === finishedWork) return !0;
            node = node.return;
          }
          node.sibling.return = node.return, node = node.sibling;
        }
      }
      return !0;
    }
    function markRootSuspended(root2, suspendedLanes, spawnedLane, didAttemptEntireTree) {
      suspendedLanes &= ~workInProgressRootPingedLanes, suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes, root2.suspendedLanes |= suspendedLanes, root2.pingedLanes &= ~suspendedLanes, didAttemptEntireTree && (root2.warmLanes |= suspendedLanes), didAttemptEntireTree = root2.expirationTimes;
      for (var lanes = suspendedLanes; 0 < lanes; ) {
        var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
        didAttemptEntireTree[index$6] = -1, lanes &= ~lane;
      }
      spawnedLane !== 0 && markSpawnedDeferredLane(root2, spawnedLane, suspendedLanes);
    }
    function flushSyncWork$1() {
      return (executionContext & 6) === 0 ? (flushSyncWorkAcrossRoots_impl(0, !1), !1) : !0;
    }
    function resetWorkInProgressStack() {
      if (workInProgress !== null) {
        if (workInProgressSuspendedReason === 0)
          var interruptedWork = workInProgress.return;
        else
          interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
        for (; interruptedWork !== null; )
          unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
        workInProgress = null;
      }
    }
    function prepareFreshStack(root2, lanes) {
      var timeoutHandle = root2.timeoutHandle;
      timeoutHandle !== -1 && (root2.timeoutHandle = -1, cancelTimeout(timeoutHandle)), timeoutHandle = root2.cancelPendingCommit, timeoutHandle !== null && (root2.cancelPendingCommit = null, timeoutHandle()), pendingEffectsLanes = 0, resetWorkInProgressStack(), workInProgressRoot = root2, workInProgress = timeoutHandle = createWorkInProgress(root2.current, null), workInProgressRootRenderLanes = lanes, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, workInProgressRootDidSkipSuspendedSiblings = !1, workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root2, lanes), workInProgressRootDidAttachPingListener = !1, workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0, workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null, workInProgressRootDidIncludeRecursiveRenderUpdate = !1, (lanes & 8) !== 0 && (lanes |= lanes & 32);
      var allEntangledLanes = root2.entangledLanes;
      if (allEntangledLanes !== 0)
        for (root2 = root2.entanglements, allEntangledLanes &= lanes; 0 < allEntangledLanes; ) {
          var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
          lanes |= root2[index$4], allEntangledLanes &= ~lane;
        }
      return entangledRenderLanes = lanes, finishQueueingConcurrentUpdates(), timeoutHandle;
    }
    function handleThrow(root2, thrownValue) {
      currentlyRenderingFiber = null, ReactSharedInternals.H = ContextOnlyDispatcher, thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : thrownValue !== null && typeof thrownValue == "object" && typeof thrownValue.then == "function" ? 6 : 1, workInProgressThrownValue = thrownValue, workInProgress === null && (workInProgressRootExitStatus = 1, logUncaughtError(
        root2,
        createCapturedValueAtFiber(thrownValue, root2.current)
      ));
    }
    function shouldRemainOnPreviousScreen() {
      var handler = suspenseHandlerStackCursor.current;
      return handler === null ? !0 : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? shellBoundary === null : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || (workInProgressRootRenderLanes & 536870912) !== 0 ? handler === shellBoundary : !1;
    }
    function pushDispatcher() {
      var prevDispatcher = ReactSharedInternals.H;
      return ReactSharedInternals.H = ContextOnlyDispatcher, prevDispatcher === null ? ContextOnlyDispatcher : prevDispatcher;
    }
    function pushAsyncDispatcher() {
      var prevAsyncDispatcher = ReactSharedInternals.A;
      return ReactSharedInternals.A = DefaultAsyncDispatcher, prevAsyncDispatcher;
    }
    function renderDidSuspendDelayIfPossible() {
      workInProgressRootExitStatus = 4, workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && suspenseHandlerStackCursor.current !== null || (workInProgressRootIsPrerendering = !0), (workInProgressRootSkippedLanes & 134217727) === 0 && (workInProgressRootInterleavedUpdatedLanes & 134217727) === 0 || workInProgressRoot === null || markRootSuspended(
        workInProgressRoot,
        workInProgressRootRenderLanes,
        workInProgressDeferredLane,
        !1
      );
    }
    function renderRootSync(root2, lanes, shouldYieldForPrerendering) {
      var prevExecutionContext = executionContext;
      executionContext |= 2;
      var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
      (workInProgressRoot !== root2 || workInProgressRootRenderLanes !== lanes) && (workInProgressTransitions = null, prepareFreshStack(root2, lanes)), lanes = !1;
      var exitStatus = workInProgressRootExitStatus;
      a: do
        try {
          if (workInProgressSuspendedReason !== 0 && workInProgress !== null) {
            var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
            switch (workInProgressSuspendedReason) {
              case 8:
                resetWorkInProgressStack(), exitStatus = 6;
                break a;
              case 3:
              case 2:
              case 9:
              case 6:
                suspenseHandlerStackCursor.current === null && (lanes = !0);
                var reason = workInProgressSuspendedReason;
                if (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, reason), shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
                  exitStatus = 0;
                  break a;
                }
                break;
              default:
                reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, reason);
            }
          }
          workLoopSync(), exitStatus = workInProgressRootExitStatus;
          break;
        } catch (thrownValue$165) {
          handleThrow(root2, thrownValue$165);
        }
      while (!0);
      return lanes && root2.shellSuspendCounter++, lastContextDependency = currentlyRenderingFiber$1 = null, executionContext = prevExecutionContext, ReactSharedInternals.H = prevDispatcher, ReactSharedInternals.A = prevAsyncDispatcher, workInProgress === null && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates()), exitStatus;
    }
    function workLoopSync() {
      for (; workInProgress !== null; ) performUnitOfWork(workInProgress);
    }
    function renderRootConcurrent(root2, lanes) {
      var prevExecutionContext = executionContext;
      executionContext |= 2;
      var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
      workInProgressRoot !== root2 || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root2, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(
        root2,
        lanes
      );
      a: do
        try {
          if (workInProgressSuspendedReason !== 0 && workInProgress !== null) {
            lanes = workInProgress;
            var thrownValue = workInProgressThrownValue;
            b: switch (workInProgressSuspendedReason) {
              case 1:
                workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, lanes, thrownValue, 1);
                break;
              case 2:
              case 9:
                if (isThenableResolved(thrownValue)) {
                  workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes);
                  break;
                }
                lanes = function() {
                  workInProgressSuspendedReason !== 2 && workInProgressSuspendedReason !== 9 || workInProgressRoot !== root2 || (workInProgressSuspendedReason = 7), ensureRootIsScheduled(root2);
                }, thrownValue.then(lanes, lanes);
                break a;
              case 3:
                workInProgressSuspendedReason = 7;
                break a;
              case 4:
                workInProgressSuspendedReason = 5;
                break a;
              case 7:
                isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, lanes, thrownValue, 7));
                break;
              case 5:
                var resource = null;
                switch (workInProgress.tag) {
                  case 26:
                    resource = workInProgress.memoizedState;
                  case 5:
                  case 27:
                    var hostFiber = workInProgress;
                    if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
                      workInProgressSuspendedReason = 0, workInProgressThrownValue = null;
                      var sibling = hostFiber.sibling;
                      if (sibling !== null) workInProgress = sibling;
                      else {
                        var returnFiber = hostFiber.return;
                        returnFiber !== null ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
                      }
                      break b;
                    }
                }
                workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, lanes, thrownValue, 5);
                break;
              case 6:
                workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, lanes, thrownValue, 6);
                break;
              case 8:
                resetWorkInProgressStack(), workInProgressRootExitStatus = 6;
                break a;
              default:
                throw Error(formatProdErrorMessage(462));
            }
          }
          workLoopConcurrentByScheduler();
          break;
        } catch (thrownValue$167) {
          handleThrow(root2, thrownValue$167);
        }
      while (!0);
      return lastContextDependency = currentlyRenderingFiber$1 = null, ReactSharedInternals.H = prevDispatcher, ReactSharedInternals.A = prevAsyncDispatcher, executionContext = prevExecutionContext, workInProgress !== null ? 0 : (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates(), workInProgressRootExitStatus);
    }
    function workLoopConcurrentByScheduler() {
      for (; workInProgress !== null && !shouldYield(); )
        performUnitOfWork(workInProgress);
    }
    function performUnitOfWork(unitOfWork) {
      var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
      unitOfWork.memoizedProps = unitOfWork.pendingProps, next === null ? completeUnitOfWork(unitOfWork) : workInProgress = next;
    }
    function replaySuspendedUnitOfWork(unitOfWork) {
      var next = unitOfWork, current = next.alternate;
      switch (next.tag) {
        case 15:
        case 0:
          next = replayFunctionComponent(
            current,
            next,
            next.pendingProps,
            next.type,
            void 0,
            workInProgressRootRenderLanes
          );
          break;
        case 11:
          next = replayFunctionComponent(
            current,
            next,
            next.pendingProps,
            next.type.render,
            next.ref,
            workInProgressRootRenderLanes
          );
          break;
        case 5:
          resetHooksOnUnwind(next);
        default:
          unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
      }
      unitOfWork.memoizedProps = unitOfWork.pendingProps, next === null ? completeUnitOfWork(unitOfWork) : workInProgress = next;
    }
    function throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, suspendedReason) {
      lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(unitOfWork), thenableState$1 = null, thenableIndexCounter$1 = 0;
      var returnFiber = unitOfWork.return;
      try {
        if (throwException(
          root2,
          returnFiber,
          unitOfWork,
          thrownValue,
          workInProgressRootRenderLanes
        )) {
          workInProgressRootExitStatus = 1, logUncaughtError(
            root2,
            createCapturedValueAtFiber(thrownValue, root2.current)
          ), workInProgress = null;
          return;
        }
      } catch (error) {
        if (returnFiber !== null) throw workInProgress = returnFiber, error;
        workInProgressRootExitStatus = 1, logUncaughtError(
          root2,
          createCapturedValueAtFiber(thrownValue, root2.current)
        ), workInProgress = null;
        return;
      }
      unitOfWork.flags & 32768 ? (isHydrating || suspendedReason === 1 ? root2 = !0 : workInProgressRootIsPrerendering || (workInProgressRootRenderLanes & 536870912) !== 0 ? root2 = !1 : (workInProgressRootDidSkipSuspendedSiblings = root2 = !0, (suspendedReason === 2 || suspendedReason === 9 || suspendedReason === 3 || suspendedReason === 6) && (suspendedReason = suspenseHandlerStackCursor.current, suspendedReason !== null && suspendedReason.tag === 13 && (suspendedReason.flags |= 16384))), unwindUnitOfWork(unitOfWork, root2)) : completeUnitOfWork(unitOfWork);
    }
    function completeUnitOfWork(unitOfWork) {
      var completedWork = unitOfWork;
      do {
        if ((completedWork.flags & 32768) !== 0) {
          unwindUnitOfWork(
            completedWork,
            workInProgressRootDidSkipSuspendedSiblings
          );
          return;
        }
        unitOfWork = completedWork.return;
        var next = completeWork(
          completedWork.alternate,
          completedWork,
          entangledRenderLanes
        );
        if (next !== null) {
          workInProgress = next;
          return;
        }
        if (completedWork = completedWork.sibling, completedWork !== null) {
          workInProgress = completedWork;
          return;
        }
        workInProgress = completedWork = unitOfWork;
      } while (completedWork !== null);
      workInProgressRootExitStatus === 0 && (workInProgressRootExitStatus = 5);
    }
    function unwindUnitOfWork(unitOfWork, skipSiblings) {
      do {
        var next = unwindWork(unitOfWork.alternate, unitOfWork);
        if (next !== null) {
          next.flags &= 32767, workInProgress = next;
          return;
        }
        if (next = unitOfWork.return, next !== null && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null), !skipSiblings && (unitOfWork = unitOfWork.sibling, unitOfWork !== null)) {
          workInProgress = unitOfWork;
          return;
        }
        workInProgress = unitOfWork = next;
      } while (unitOfWork !== null);
      workInProgressRootExitStatus = 6, workInProgress = null;
    }
    function commitRoot(root2, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes) {
      root2.cancelPendingCommit = null;
      do
        flushPendingEffects();
      while (pendingEffectsStatus !== 0);
      if ((executionContext & 6) !== 0) throw Error(formatProdErrorMessage(327));
      if (finishedWork !== null) {
        if (finishedWork === root2.current) throw Error(formatProdErrorMessage(177));
        if (didIncludeRenderPhaseUpdate = finishedWork.lanes | finishedWork.childLanes, didIncludeRenderPhaseUpdate |= concurrentlyUpdatedLanes, markRootFinished(
          root2,
          lanes,
          didIncludeRenderPhaseUpdate,
          spawnedLane,
          updatedLanes,
          suspendedRetryLanes
        ), root2 === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0), pendingFinishedWork = finishedWork, pendingEffectsRoot = root2, pendingEffectsLanes = lanes, pendingEffectsRemainingLanes = didIncludeRenderPhaseUpdate, pendingPassiveTransitions = transitions, pendingRecoverableErrors = recoverableErrors, (finishedWork.subtreeFlags & 10256) !== 0 || (finishedWork.flags & 10256) !== 0 ? (root2.callbackNode = null, root2.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
          return flushPassiveEffects(), null;
        })) : (root2.callbackNode = null, root2.callbackPriority = 0), recoverableErrors = (finishedWork.flags & 13878) !== 0, (finishedWork.subtreeFlags & 13878) !== 0 || recoverableErrors) {
          recoverableErrors = ReactSharedInternals.T, ReactSharedInternals.T = null, transitions = ReactDOMSharedInternals.p, ReactDOMSharedInternals.p = 2, spawnedLane = executionContext, executionContext |= 4;
          try {
            commitBeforeMutationEffects(root2, finishedWork, lanes);
          } finally {
            executionContext = spawnedLane, ReactDOMSharedInternals.p = transitions, ReactSharedInternals.T = recoverableErrors;
          }
        }
        pendingEffectsStatus = 1, flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork();
      }
    }
    function flushMutationEffects() {
      if (pendingEffectsStatus === 1) {
        pendingEffectsStatus = 0;
        var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootMutationHasEffect = (finishedWork.flags & 13878) !== 0;
        if ((finishedWork.subtreeFlags & 13878) !== 0 || rootMutationHasEffect) {
          rootMutationHasEffect = ReactSharedInternals.T, ReactSharedInternals.T = null;
          var previousPriority = ReactDOMSharedInternals.p;
          ReactDOMSharedInternals.p = 2;
          var prevExecutionContext = executionContext;
          executionContext |= 4;
          try {
            commitMutationEffectsOnFiber(finishedWork, root2);
            var priorSelectionInformation = selectionInformation, curFocusedElem = getActiveElementDeep(root2.containerInfo), priorFocusedElem = priorSelectionInformation.focusedElem, priorSelectionRange = priorSelectionInformation.selectionRange;
            if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(
              priorFocusedElem.ownerDocument.documentElement,
              priorFocusedElem
            )) {
              if (priorSelectionRange !== null && hasSelectionCapabilities(priorFocusedElem)) {
                var start = priorSelectionRange.start, end = priorSelectionRange.end;
                if (end === void 0 && (end = start), "selectionStart" in priorFocusedElem)
                  priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(
                    end,
                    priorFocusedElem.value.length
                  );
                else {
                  var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
                  if (win.getSelection) {
                    var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = priorSelectionRange.end === void 0 ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
                    !selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
                    var startMarker = getNodeForCharacterOffset(
                      priorFocusedElem,
                      start$jscomp$0
                    ), endMarker = getNodeForCharacterOffset(
                      priorFocusedElem,
                      end$jscomp$0
                    );
                    if (startMarker && endMarker && (selection.rangeCount !== 1 || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
                      var range = doc.createRange();
                      range.setStart(startMarker.node, startMarker.offset), selection.removeAllRanges(), start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
                    }
                  }
                }
              }
              for (doc = [], selection = priorFocusedElem; selection = selection.parentNode; )
                selection.nodeType === 1 && doc.push({
                  element: selection,
                  left: selection.scrollLeft,
                  top: selection.scrollTop
                });
              for (typeof priorFocusedElem.focus == "function" && priorFocusedElem.focus(), priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
                var info = doc[priorFocusedElem];
                info.element.scrollLeft = info.left, info.element.scrollTop = info.top;
              }
            }
            _enabled = !!eventsEnabled, selectionInformation = eventsEnabled = null;
          } finally {
            executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
          }
        }
        root2.current = finishedWork, pendingEffectsStatus = 2;
      }
    }
    function flushLayoutEffects() {
      if (pendingEffectsStatus === 2) {
        pendingEffectsStatus = 0;
        var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = (finishedWork.flags & 8772) !== 0;
        if ((finishedWork.subtreeFlags & 8772) !== 0 || rootHasLayoutEffect) {
          rootHasLayoutEffect = ReactSharedInternals.T, ReactSharedInternals.T = null;
          var previousPriority = ReactDOMSharedInternals.p;
          ReactDOMSharedInternals.p = 2;
          var prevExecutionContext = executionContext;
          executionContext |= 4;
          try {
            commitLayoutEffectOnFiber(root2, finishedWork.alternate, finishedWork);
          } finally {
            executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
          }
        }
        pendingEffectsStatus = 3;
      }
    }
    function flushSpawnedWork() {
      if (pendingEffectsStatus === 4 || pendingEffectsStatus === 3) {
        pendingEffectsStatus = 0, requestPaint();
        var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors;
        (finishedWork.subtreeFlags & 10256) !== 0 || (finishedWork.flags & 10256) !== 0 ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root2, root2.pendingLanes));
        var remainingLanes = root2.pendingLanes;
        if (remainingLanes === 0 && (legacyErrorBoundariesThatAlreadyFailed = null), lanesToEventPriority(lanes), finishedWork = finishedWork.stateNode, injectedHook && typeof injectedHook.onCommitFiberRoot == "function")
          try {
            injectedHook.onCommitFiberRoot(
              rendererID,
              finishedWork,
              void 0,
              (finishedWork.current.flags & 128) === 128
            );
          } catch {
          }
        if (recoverableErrors !== null) {
          finishedWork = ReactSharedInternals.T, remainingLanes = ReactDOMSharedInternals.p, ReactDOMSharedInternals.p = 2, ReactSharedInternals.T = null;
          try {
            for (var onRecoverableError = root2.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
              var recoverableError = recoverableErrors[i];
              onRecoverableError(recoverableError.value, {
                componentStack: recoverableError.stack
              });
            }
          } finally {
            ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = remainingLanes;
          }
        }
        (pendingEffectsLanes & 3) !== 0 && flushPendingEffects(), ensureRootIsScheduled(root2), remainingLanes = root2.pendingLanes, (lanes & 261930) !== 0 && (remainingLanes & 42) !== 0 ? root2 === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root2) : nestedUpdateCount = 0, flushSyncWorkAcrossRoots_impl(0, !1);
      }
    }
    function releaseRootPooledCache(root2, remainingLanes) {
      (root2.pooledCacheLanes &= remainingLanes) === 0 && (remainingLanes = root2.pooledCache, remainingLanes != null && (root2.pooledCache = null, releaseCache(remainingLanes)));
    }
    function flushPendingEffects() {
      return flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork(), flushPassiveEffects();
    }
    function flushPassiveEffects() {
      if (pendingEffectsStatus !== 5) return !1;
      var root2 = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
      pendingEffectsRemainingLanes = 0;
      var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
      try {
        ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority, ReactSharedInternals.T = null, renderPriority = pendingPassiveTransitions, pendingPassiveTransitions = null;
        var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
        if (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, pendingEffectsLanes = 0, (executionContext & 6) !== 0) throw Error(formatProdErrorMessage(331));
        var prevExecutionContext = executionContext;
        if (executionContext |= 4, commitPassiveUnmountOnFiber(root$jscomp$0.current), commitPassiveMountOnFiber(
          root$jscomp$0,
          root$jscomp$0.current,
          lanes,
          renderPriority
        ), executionContext = prevExecutionContext, flushSyncWorkAcrossRoots_impl(0, !1), injectedHook && typeof injectedHook.onPostCommitFiberRoot == "function")
          try {
            injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
          } catch {
          }
        return !0;
      } finally {
        ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root2, remainingLanes);
      }
    }
    function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
      sourceFiber = createCapturedValueAtFiber(error, sourceFiber), sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2), rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2), rootFiber !== null && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
    }
    function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
      if (sourceFiber.tag === 3)
        captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
      else
        for (; nearestMountedAncestor !== null; ) {
          if (nearestMountedAncestor.tag === 3) {
            captureCommitPhaseErrorOnRoot(
              nearestMountedAncestor,
              sourceFiber,
              error
            );
            break;
          } else if (nearestMountedAncestor.tag === 1) {
            var instance = nearestMountedAncestor.stateNode;
            if (typeof nearestMountedAncestor.type.getDerivedStateFromError == "function" || typeof instance.componentDidCatch == "function" && (legacyErrorBoundariesThatAlreadyFailed === null || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
              sourceFiber = createCapturedValueAtFiber(error, sourceFiber), error = createClassErrorUpdate(2), instance = enqueueUpdate(nearestMountedAncestor, error, 2), instance !== null && (initializeClassErrorUpdate(
                error,
                instance,
                nearestMountedAncestor,
                sourceFiber
              ), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
              break;
            }
          }
          nearestMountedAncestor = nearestMountedAncestor.return;
        }
    }
    function attachPingListener(root2, wakeable, lanes) {
      var pingCache = root2.pingCache;
      if (pingCache === null) {
        pingCache = root2.pingCache = new PossiblyWeakMap();
        var threadIDs = /* @__PURE__ */ new Set();
        pingCache.set(wakeable, threadIDs);
      } else
        threadIDs = pingCache.get(wakeable), threadIDs === void 0 && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
      threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = !0, threadIDs.add(lanes), root2 = pingSuspendedRoot.bind(null, root2, wakeable, lanes), wakeable.then(root2, root2));
    }
    function pingSuspendedRoot(root2, wakeable, pingedLanes) {
      var pingCache = root2.pingCache;
      pingCache !== null && pingCache.delete(wakeable), root2.pingedLanes |= root2.suspendedLanes & pingedLanes, root2.warmLanes &= ~pingedLanes, workInProgressRoot === root2 && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (workInProgressRootExitStatus === 4 || workInProgressRootExitStatus === 3 && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? (executionContext & 2) === 0 && prepareFreshStack(root2, 0) : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0)), ensureRootIsScheduled(root2);
    }
    function retryTimedOutBoundary(boundaryFiber, retryLane) {
      retryLane === 0 && (retryLane = claimNextRetryLane()), boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane), boundaryFiber !== null && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
    }
    function retryDehydratedSuspenseBoundary(boundaryFiber) {
      var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
      suspenseState !== null && (retryLane = suspenseState.retryLane), retryTimedOutBoundary(boundaryFiber, retryLane);
    }
    function resolveRetryWakeable(boundaryFiber, wakeable) {
      var retryLane = 0;
      switch (boundaryFiber.tag) {
        case 31:
        case 13:
          var retryCache = boundaryFiber.stateNode, suspenseState = boundaryFiber.memoizedState;
          suspenseState !== null && (retryLane = suspenseState.retryLane);
          break;
        case 19:
          retryCache = boundaryFiber.stateNode;
          break;
        case 22:
          retryCache = boundaryFiber.stateNode._retryCache;
          break;
        default:
          throw Error(formatProdErrorMessage(314));
      }
      retryCache !== null && retryCache.delete(wakeable), retryTimedOutBoundary(boundaryFiber, retryLane);
    }
    function scheduleCallback$1(priorityLevel, callback) {
      return scheduleCallback$3(priorityLevel, callback);
    }
    var firstScheduledRoot = null, lastScheduledRoot = null, didScheduleMicrotask = !1, mightHavePendingSyncWork = !1, isFlushingWork = !1, currentEventTransitionLane = 0;
    function ensureRootIsScheduled(root2) {
      root2 !== lastScheduledRoot && root2.next === null && (lastScheduledRoot === null ? firstScheduledRoot = lastScheduledRoot = root2 : lastScheduledRoot = lastScheduledRoot.next = root2), mightHavePendingSyncWork = !0, didScheduleMicrotask || (didScheduleMicrotask = !0, scheduleImmediateRootScheduleTask());
    }
    function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
      if (!isFlushingWork && mightHavePendingSyncWork) {
        isFlushingWork = !0;
        do
          for (var didPerformSomeWork = !1, root$170 = firstScheduledRoot; root$170 !== null; ) {
            if (!onlyLegacy)
              if (syncTransitionLanes !== 0) {
                var pendingLanes = root$170.pendingLanes;
                if (pendingLanes === 0) var JSCompiler_inline_result = 0;
                else {
                  var suspendedLanes = root$170.suspendedLanes, pingedLanes = root$170.pingedLanes;
                  JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1, JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes), JSCompiler_inline_result = JSCompiler_inline_result & 201326741 ? JSCompiler_inline_result & 201326741 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
                }
                JSCompiler_inline_result !== 0 && (didPerformSomeWork = !0, performSyncWorkOnRoot(root$170, JSCompiler_inline_result));
              } else
                JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(
                  root$170,
                  root$170 === workInProgressRoot ? JSCompiler_inline_result : 0,
                  root$170.cancelPendingCommit !== null || root$170.timeoutHandle !== -1
                ), (JSCompiler_inline_result & 3) === 0 || checkIfRootIsPrerendering(root$170, JSCompiler_inline_result) || (didPerformSomeWork = !0, performSyncWorkOnRoot(root$170, JSCompiler_inline_result));
            root$170 = root$170.next;
          }
        while (didPerformSomeWork);
        isFlushingWork = !1;
      }
    }
    function processRootScheduleInImmediateTask() {
      processRootScheduleInMicrotask();
    }
    function processRootScheduleInMicrotask() {
      mightHavePendingSyncWork = didScheduleMicrotask = !1;
      var syncTransitionLanes = 0;
      currentEventTransitionLane !== 0 && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
      for (var currentTime = now(), prev = null, root2 = firstScheduledRoot; root2 !== null; ) {
        var next = root2.next, nextLanes = scheduleTaskForRootDuringMicrotask(root2, currentTime);
        nextLanes === 0 ? (root2.next = null, prev === null ? firstScheduledRoot = next : prev.next = next, next === null && (lastScheduledRoot = prev)) : (prev = root2, (syncTransitionLanes !== 0 || (nextLanes & 3) !== 0) && (mightHavePendingSyncWork = !0)), root2 = next;
      }
      pendingEffectsStatus !== 0 && pendingEffectsStatus !== 5 || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, !1), currentEventTransitionLane !== 0 && (currentEventTransitionLane = 0);
    }
    function scheduleTaskForRootDuringMicrotask(root2, currentTime) {
      for (var suspendedLanes = root2.suspendedLanes, pingedLanes = root2.pingedLanes, expirationTimes = root2.expirationTimes, lanes = root2.pendingLanes & -62914561; 0 < lanes; ) {
        var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
        expirationTime === -1 ? ((lane & suspendedLanes) === 0 || (lane & pingedLanes) !== 0) && (expirationTimes[index$5] = computeExpirationTime(lane, currentTime)) : expirationTime <= currentTime && (root2.expiredLanes |= lane), lanes &= ~lane;
      }
      if (currentTime = workInProgressRoot, suspendedLanes = workInProgressRootRenderLanes, suspendedLanes = getNextLanes(
        root2,
        root2 === currentTime ? suspendedLanes : 0,
        root2.cancelPendingCommit !== null || root2.timeoutHandle !== -1
      ), pingedLanes = root2.callbackNode, suspendedLanes === 0 || root2 === currentTime && (workInProgressSuspendedReason === 2 || workInProgressSuspendedReason === 9) || root2.cancelPendingCommit !== null)
        return pingedLanes !== null && pingedLanes !== null && cancelCallback$1(pingedLanes), root2.callbackNode = null, root2.callbackPriority = 0;
      if ((suspendedLanes & 3) === 0 || checkIfRootIsPrerendering(root2, suspendedLanes)) {
        if (currentTime = suspendedLanes & -suspendedLanes, currentTime === root2.callbackPriority) return currentTime;
        switch (pingedLanes !== null && cancelCallback$1(pingedLanes), lanesToEventPriority(suspendedLanes)) {
          case 2:
          case 8:
            suspendedLanes = UserBlockingPriority;
            break;
          case 32:
            suspendedLanes = NormalPriority$1;
            break;
          case 268435456:
            suspendedLanes = IdlePriority;
            break;
          default:
            suspendedLanes = NormalPriority$1;
        }
        return pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root2), suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes), root2.callbackPriority = currentTime, root2.callbackNode = suspendedLanes, currentTime;
      }
      return pingedLanes !== null && pingedLanes !== null && cancelCallback$1(pingedLanes), root2.callbackPriority = 2, root2.callbackNode = null, 2;
    }
    function performWorkOnRootViaSchedulerTask(root2, didTimeout) {
      if (pendingEffectsStatus !== 0 && pendingEffectsStatus !== 5)
        return root2.callbackNode = null, root2.callbackPriority = 0, null;
      var originalCallbackNode = root2.callbackNode;
      if (flushPendingEffects() && root2.callbackNode !== originalCallbackNode)
        return null;
      var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
      return workInProgressRootRenderLanes$jscomp$0 = getNextLanes(
        root2,
        root2 === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0,
        root2.cancelPendingCommit !== null || root2.timeoutHandle !== -1
      ), workInProgressRootRenderLanes$jscomp$0 === 0 ? null : (performWorkOnRoot(root2, workInProgressRootRenderLanes$jscomp$0, didTimeout), scheduleTaskForRootDuringMicrotask(root2, now()), root2.callbackNode != null && root2.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root2) : null);
    }
    function performSyncWorkOnRoot(root2, lanes) {
      if (flushPendingEffects()) return null;
      performWorkOnRoot(root2, lanes, !0);
    }
    function scheduleImmediateRootScheduleTask() {
      scheduleMicrotask(function() {
        (executionContext & 6) !== 0 ? scheduleCallback$3(
          ImmediatePriority,
          processRootScheduleInImmediateTask
        ) : processRootScheduleInMicrotask();
      });
    }
    function requestTransitionLane() {
      if (currentEventTransitionLane === 0) {
        var actionScopeLane = currentEntangledLane;
        actionScopeLane === 0 && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, (nextTransitionUpdateLane & 261888) === 0 && (nextTransitionUpdateLane = 256)), currentEventTransitionLane = actionScopeLane;
      }
      return currentEventTransitionLane;
    }
    function coerceFormActionProp(actionProp) {
      return actionProp == null || typeof actionProp == "symbol" || typeof actionProp == "boolean" ? null : typeof actionProp == "function" ? actionProp : sanitizeURL("" + actionProp);
    }
    function createFormDataWithSubmitter(form, submitter) {
      var temp = submitter.ownerDocument.createElement("input");
      return temp.name = submitter.name, temp.value = submitter.value, form.id && temp.setAttribute("form", form.id), submitter.parentNode.insertBefore(temp, submitter), form = new FormData(form), temp.parentNode.removeChild(temp), form;
    }
    function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
      if (domEventName === "submit" && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
        var action = coerceFormActionProp(
          (nativeEventTarget[internalPropsKey] || null).action
        ), submitter = nativeEvent.submitter;
        submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), domEventName !== null && (action = domEventName, submitter = null));
        var event = new SyntheticEvent(
          "action",
          "action",
          null,
          nativeEvent,
          nativeEventTarget
        );
        dispatchQueue.push({
          event,
          listeners: [
            {
              instance: null,
              listener: function() {
                if (nativeEvent.defaultPrevented) {
                  if (currentEventTransitionLane !== 0) {
                    var formData = submitter ? createFormDataWithSubmitter(nativeEventTarget, submitter) : new FormData(nativeEventTarget);
                    startHostTransition(
                      maybeTargetInst,
                      {
                        pending: !0,
                        data: formData,
                        method: nativeEventTarget.method,
                        action
                      },
                      null,
                      formData
                    );
                  }
                } else
                  typeof action == "function" && (event.preventDefault(), formData = submitter ? createFormDataWithSubmitter(nativeEventTarget, submitter) : new FormData(nativeEventTarget), startHostTransition(
                    maybeTargetInst,
                    {
                      pending: !0,
                      data: formData,
                      method: nativeEventTarget.method,
                      action
                    },
                    action,
                    formData
                  ));
              },
              currentTarget: nativeEventTarget
            }
          ]
        });
      }
    }
    for (i$jscomp$inline_1577 = 0; i$jscomp$inline_1577 < simpleEventPluginEvents.length; i$jscomp$inline_1577++)
      eventName$jscomp$inline_1578 = simpleEventPluginEvents[i$jscomp$inline_1577], domEventName$jscomp$inline_1579 = eventName$jscomp$inline_1578.toLowerCase(), capitalizedEvent$jscomp$inline_1580 = eventName$jscomp$inline_1578[0].toUpperCase() + eventName$jscomp$inline_1578.slice(1), registerSimpleEvent(
        domEventName$jscomp$inline_1579,
        "on" + capitalizedEvent$jscomp$inline_1580
      );
    var eventName$jscomp$inline_1578, domEventName$jscomp$inline_1579, capitalizedEvent$jscomp$inline_1580, i$jscomp$inline_1577;
    registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
    registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
    registerSimpleEvent(ANIMATION_START, "onAnimationStart");
    registerSimpleEvent("dblclick", "onDoubleClick");
    registerSimpleEvent("focusin", "onFocus");
    registerSimpleEvent("focusout", "onBlur");
    registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
    registerSimpleEvent(TRANSITION_START, "onTransitionStart");
    registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
    registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
    registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
    registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
    registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
    registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
    registerTwoPhaseEvent(
      "onChange",
      "change click focusin focusout input keydown keyup selectionchange".split(" ")
    );
    registerTwoPhaseEvent(
      "onSelect",
      "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
        " "
      )
    );
    registerTwoPhaseEvent("onBeforeInput", [
      "compositionend",
      "keypress",
      "textInput",
      "paste"
    ]);
    registerTwoPhaseEvent(
      "onCompositionEnd",
      "compositionend focusout keydown keypress keyup mousedown".split(" ")
    );
    registerTwoPhaseEvent(
      "onCompositionStart",
      "compositionstart focusout keydown keypress keyup mousedown".split(" ")
    );
    registerTwoPhaseEvent(
      "onCompositionUpdate",
      "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
    );
    var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
      " "
    ), nonDelegatedEvents = new Set(
      "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes)
    );
    function processDispatchQueue(dispatchQueue, eventSystemFlags) {
      eventSystemFlags = (eventSystemFlags & 4) !== 0;
      for (var i = 0; i < dispatchQueue.length; i++) {
        var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
        _dispatchQueue$i = _dispatchQueue$i.listeners;
        a: {
          var previousInstance = void 0;
          if (eventSystemFlags)
            for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
              var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
              if (_dispatchListeners$i = _dispatchListeners$i.listener, instance !== previousInstance && event.isPropagationStopped())
                break a;
              previousInstance = _dispatchListeners$i, event.currentTarget = currentTarget;
              try {
                previousInstance(event);
              } catch (error) {
                reportGlobalError(error);
              }
              event.currentTarget = null, previousInstance = instance;
            }
          else
            for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
              if (_dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget, _dispatchListeners$i = _dispatchListeners$i.listener, instance !== previousInstance && event.isPropagationStopped())
                break a;
              previousInstance = _dispatchListeners$i, event.currentTarget = currentTarget;
              try {
                previousInstance(event);
              } catch (error) {
                reportGlobalError(error);
              }
              event.currentTarget = null, previousInstance = instance;
            }
        }
      }
    }
    function listenToNonDelegatedEvent(domEventName, targetElement) {
      var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
      JSCompiler_inline_result === void 0 && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
      var listenerSetKey = domEventName + "__bubble";
      JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, !1), JSCompiler_inline_result.add(listenerSetKey));
    }
    function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
      var eventSystemFlags = 0;
      isCapturePhaseListener && (eventSystemFlags |= 4), addTrappedEventListener(
        target,
        domEventName,
        eventSystemFlags,
        isCapturePhaseListener
      );
    }
    var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
    function listenToAllSupportedEvents(rootContainerElement) {
      if (!rootContainerElement[listeningMarker]) {
        rootContainerElement[listeningMarker] = !0, allNativeEvents.forEach(function(domEventName) {
          domEventName !== "selectionchange" && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, !1, rootContainerElement), listenToNativeEvent(domEventName, !0, rootContainerElement));
        });
        var ownerDocument = rootContainerElement.nodeType === 9 ? rootContainerElement : rootContainerElement.ownerDocument;
        ownerDocument === null || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = !0, listenToNativeEvent("selectionchange", !1, ownerDocument));
      }
    }
    function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
      switch (getEventPriority(domEventName)) {
        case 2:
          var listenerWrapper = dispatchDiscreteEvent;
          break;
        case 8:
          listenerWrapper = dispatchContinuousEvent;
          break;
        default:
          listenerWrapper = dispatchEvent;
      }
      eventSystemFlags = listenerWrapper.bind(
        null,
        domEventName,
        eventSystemFlags,
        targetContainer
      ), listenerWrapper = void 0, !passiveBrowserEventsSupported || domEventName !== "touchstart" && domEventName !== "touchmove" && domEventName !== "wheel" || (listenerWrapper = !0), isCapturePhaseListener ? listenerWrapper !== void 0 ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
        capture: !0,
        passive: listenerWrapper
      }) : targetContainer.addEventListener(domEventName, eventSystemFlags, !0) : listenerWrapper !== void 0 ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
        passive: listenerWrapper
      }) : targetContainer.addEventListener(domEventName, eventSystemFlags, !1);
    }
    function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
      var ancestorInst = targetInst$jscomp$0;
      if ((eventSystemFlags & 1) === 0 && (eventSystemFlags & 2) === 0 && targetInst$jscomp$0 !== null)
        a: for (; ; ) {
          if (targetInst$jscomp$0 === null) return;
          var nodeTag = targetInst$jscomp$0.tag;
          if (nodeTag === 3 || nodeTag === 4) {
            var container = targetInst$jscomp$0.stateNode.containerInfo;
            if (container === targetContainer) break;
            if (nodeTag === 4)
              for (nodeTag = targetInst$jscomp$0.return; nodeTag !== null; ) {
                var grandTag = nodeTag.tag;
                if ((grandTag === 3 || grandTag === 4) && nodeTag.stateNode.containerInfo === targetContainer)
                  return;
                nodeTag = nodeTag.return;
              }
            for (; container !== null; ) {
              if (nodeTag = getClosestInstanceFromNode(container), nodeTag === null) return;
              if (grandTag = nodeTag.tag, grandTag === 5 || grandTag === 6 || grandTag === 26 || grandTag === 27) {
                targetInst$jscomp$0 = ancestorInst = nodeTag;
                continue a;
              }
              container = container.parentNode;
            }
          }
          targetInst$jscomp$0 = targetInst$jscomp$0.return;
        }
      batchedUpdates$1(function() {
        var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
        a: {
          var reactName = topLevelEventsToReactNames.get(domEventName);
          if (reactName !== void 0) {
            var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
            switch (domEventName) {
              case "keypress":
                if (getEventCharCode(nativeEvent) === 0) break a;
              case "keydown":
              case "keyup":
                SyntheticEventCtor = SyntheticKeyboardEvent;
                break;
              case "focusin":
                reactEventType = "focus", SyntheticEventCtor = SyntheticFocusEvent;
                break;
              case "focusout":
                reactEventType = "blur", SyntheticEventCtor = SyntheticFocusEvent;
                break;
              case "beforeblur":
              case "afterblur":
                SyntheticEventCtor = SyntheticFocusEvent;
                break;
              case "click":
                if (nativeEvent.button === 2) break a;
              case "auxclick":
              case "dblclick":
              case "mousedown":
              case "mousemove":
              case "mouseup":
              case "mouseout":
              case "mouseover":
              case "contextmenu":
                SyntheticEventCtor = SyntheticMouseEvent;
                break;
              case "drag":
              case "dragend":
              case "dragenter":
              case "dragexit":
              case "dragleave":
              case "dragover":
              case "dragstart":
              case "drop":
                SyntheticEventCtor = SyntheticDragEvent;
                break;
              case "touchcancel":
              case "touchend":
              case "touchmove":
              case "touchstart":
                SyntheticEventCtor = SyntheticTouchEvent;
                break;
              case ANIMATION_END:
              case ANIMATION_ITERATION:
              case ANIMATION_START:
                SyntheticEventCtor = SyntheticAnimationEvent;
                break;
              case TRANSITION_END:
                SyntheticEventCtor = SyntheticTransitionEvent;
                break;
              case "scroll":
              case "scrollend":
                SyntheticEventCtor = SyntheticUIEvent;
                break;
              case "wheel":
                SyntheticEventCtor = SyntheticWheelEvent;
                break;
              case "copy":
              case "cut":
              case "paste":
                SyntheticEventCtor = SyntheticClipboardEvent;
                break;
              case "gotpointercapture":
              case "lostpointercapture":
              case "pointercancel":
              case "pointerdown":
              case "pointermove":
              case "pointerout":
              case "pointerover":
              case "pointerup":
                SyntheticEventCtor = SyntheticPointerEvent;
                break;
              case "toggle":
              case "beforetoggle":
                SyntheticEventCtor = SyntheticToggleEvent;
            }
            var inCapturePhase = (eventSystemFlags & 4) !== 0, accumulateTargetOnly = !inCapturePhase && (domEventName === "scroll" || domEventName === "scrollend"), reactEventName = inCapturePhase ? reactName !== null ? reactName + "Capture" : null : reactName;
            inCapturePhase = [];
            for (var instance = targetInst, lastHostComponent; instance !== null; ) {
              var _instance = instance;
              if (lastHostComponent = _instance.stateNode, _instance = _instance.tag, _instance !== 5 && _instance !== 26 && _instance !== 27 || lastHostComponent === null || reactEventName === null || (_instance = getListener(instance, reactEventName), _instance != null && inCapturePhase.push(
                createDispatchListener(instance, _instance, lastHostComponent)
              )), accumulateTargetOnly) break;
              instance = instance.return;
            }
            0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(
              reactName,
              reactEventType,
              null,
              nativeEvent,
              nativeEventTarget
            ), dispatchQueue.push({ event: reactName, listeners: inCapturePhase }));
          }
        }
        if ((eventSystemFlags & 7) === 0) {
          a: {
            if (reactName = domEventName === "mouseover" || domEventName === "pointerover", SyntheticEventCtor = domEventName === "mouseout" || domEventName === "pointerout", reactName && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey]))
              break a;
            if ((SyntheticEventCtor || reactName) && (reactName = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (reactName = nativeEventTarget.ownerDocument) ? reactName.defaultView || reactName.parentWindow : window, SyntheticEventCtor ? (reactEventType = nativeEvent.relatedTarget || nativeEvent.toElement, SyntheticEventCtor = targetInst, reactEventType = reactEventType ? getClosestInstanceFromNode(reactEventType) : null, reactEventType !== null && (accumulateTargetOnly = getNearestMountedFiber(reactEventType), inCapturePhase = reactEventType.tag, reactEventType !== accumulateTargetOnly || inCapturePhase !== 5 && inCapturePhase !== 27 && inCapturePhase !== 6) && (reactEventType = null)) : (SyntheticEventCtor = null, reactEventType = targetInst), SyntheticEventCtor !== reactEventType)) {
              if (inCapturePhase = SyntheticMouseEvent, _instance = "onMouseLeave", reactEventName = "onMouseEnter", instance = "mouse", (domEventName === "pointerout" || domEventName === "pointerover") && (inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer"), accumulateTargetOnly = SyntheticEventCtor == null ? reactName : getNodeFromInstance(SyntheticEventCtor), lastHostComponent = reactEventType == null ? reactName : getNodeFromInstance(reactEventType), reactName = new inCapturePhase(
                _instance,
                instance + "leave",
                SyntheticEventCtor,
                nativeEvent,
                nativeEventTarget
              ), reactName.target = accumulateTargetOnly, reactName.relatedTarget = lastHostComponent, _instance = null, getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(
                reactEventName,
                instance + "enter",
                reactEventType,
                nativeEvent,
                nativeEventTarget
              ), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase), accumulateTargetOnly = _instance, SyntheticEventCtor && reactEventType)
                b: {
                  for (inCapturePhase = getParent, reactEventName = SyntheticEventCtor, instance = reactEventType, lastHostComponent = 0, _instance = reactEventName; _instance; _instance = inCapturePhase(_instance))
                    lastHostComponent++;
                  _instance = 0;
                  for (var tempB = instance; tempB; tempB = inCapturePhase(tempB))
                    _instance++;
                  for (; 0 < lastHostComponent - _instance; )
                    reactEventName = inCapturePhase(reactEventName), lastHostComponent--;
                  for (; 0 < _instance - lastHostComponent; )
                    instance = inCapturePhase(instance), _instance--;
                  for (; lastHostComponent--; ) {
                    if (reactEventName === instance || instance !== null && reactEventName === instance.alternate) {
                      inCapturePhase = reactEventName;
                      break b;
                    }
                    reactEventName = inCapturePhase(reactEventName), instance = inCapturePhase(instance);
                  }
                  inCapturePhase = null;
                }
              else inCapturePhase = null;
              SyntheticEventCtor !== null && accumulateEnterLeaveListenersForEvent(
                dispatchQueue,
                reactName,
                SyntheticEventCtor,
                inCapturePhase,
                !1
              ), reactEventType !== null && accumulateTargetOnly !== null && accumulateEnterLeaveListenersForEvent(
                dispatchQueue,
                accumulateTargetOnly,
                reactEventType,
                inCapturePhase,
                !0
              );
            }
          }
          a: {
            if (reactName = targetInst ? getNodeFromInstance(targetInst) : window, SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase(), SyntheticEventCtor === "select" || SyntheticEventCtor === "input" && reactName.type === "file")
              var getTargetInstFunc = getTargetInstForChangeEvent;
            else if (isTextInputElement(reactName))
              if (isInputEventSupported)
                getTargetInstFunc = getTargetInstForInputOrChangeEvent;
              else {
                getTargetInstFunc = getTargetInstForInputEventPolyfill;
                var handleEventFunc = handleEventsForInputEventPolyfill;
              }
            else
              SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || SyntheticEventCtor.toLowerCase() !== "input" || reactName.type !== "checkbox" && reactName.type !== "radio" ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
            if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
              createAndAccumulateChangeEvent(
                dispatchQueue,
                getTargetInstFunc,
                nativeEvent,
                nativeEventTarget
              );
              break a;
            }
            handleEventFunc && handleEventFunc(domEventName, reactName, targetInst), domEventName === "focusout" && targetInst && reactName.type === "number" && targetInst.memoizedProps.value != null && setDefaultValue(reactName, "number", reactName.value);
          }
          switch (handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window, domEventName) {
            case "focusin":
              (isTextInputElement(handleEventFunc) || handleEventFunc.contentEditable === "true") && (activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null);
              break;
            case "focusout":
              lastSelection = activeElementInst = activeElement = null;
              break;
            case "mousedown":
              mouseDown = !0;
              break;
            case "contextmenu":
            case "mouseup":
            case "dragend":
              mouseDown = !1, constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
              break;
            case "selectionchange":
              if (skipSelectionChangeEvent) break;
            case "keydown":
            case "keyup":
              constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
          }
          var fallbackData;
          if (canUseCompositionEvent)
            b: {
              switch (domEventName) {
                case "compositionstart":
                  var eventType = "onCompositionStart";
                  break b;
                case "compositionend":
                  eventType = "onCompositionEnd";
                  break b;
                case "compositionupdate":
                  eventType = "onCompositionUpdate";
                  break b;
              }
              eventType = void 0;
            }
          else
            isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : domEventName === "keydown" && nativeEvent.keyCode === 229 && (eventType = "onCompositionStart");
          eventType && (useFallbackCompositionData && nativeEvent.locale !== "ko" && (isComposing || eventType !== "onCompositionStart" ? eventType === "onCompositionEnd" && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = !0)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(
            eventType,
            domEventName,
            null,
            nativeEvent,
            nativeEventTarget
          ), dispatchQueue.push({ event: eventType, listeners: handleEventFunc }), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), fallbackData !== null && (eventType.data = fallbackData)))), (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent)) && (eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent(
            "onBeforeInput",
            "beforeinput",
            null,
            nativeEvent,
            nativeEventTarget
          ), dispatchQueue.push({
            event: handleEventFunc,
            listeners: eventType
          }), handleEventFunc.data = fallbackData)), extractEvents$1(
            dispatchQueue,
            domEventName,
            targetInst,
            nativeEvent,
            nativeEventTarget
          );
        }
        processDispatchQueue(dispatchQueue, eventSystemFlags);
      });
    }
    function createDispatchListener(instance, listener, currentTarget) {
      return {
        instance,
        listener,
        currentTarget
      };
    }
    function accumulateTwoPhaseListeners(targetFiber, reactName) {
      for (var captureName = reactName + "Capture", listeners = []; targetFiber !== null; ) {
        var _instance2 = targetFiber, stateNode = _instance2.stateNode;
        if (_instance2 = _instance2.tag, _instance2 !== 5 && _instance2 !== 26 && _instance2 !== 27 || stateNode === null || (_instance2 = getListener(targetFiber, captureName), _instance2 != null && listeners.unshift(
          createDispatchListener(targetFiber, _instance2, stateNode)
        ), _instance2 = getListener(targetFiber, reactName), _instance2 != null && listeners.push(
          createDispatchListener(targetFiber, _instance2, stateNode)
        )), targetFiber.tag === 3) return listeners;
        targetFiber = targetFiber.return;
      }
      return [];
    }
    function getParent(inst) {
      if (inst === null) return null;
      do
        inst = inst.return;
      while (inst && inst.tag !== 5 && inst.tag !== 27);
      return inst || null;
    }
    function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
      for (var registrationName = event._reactName, listeners = []; target !== null && target !== common; ) {
        var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
        if (_instance3 = _instance3.tag, alternate !== null && alternate === common) break;
        _instance3 !== 5 && _instance3 !== 26 && _instance3 !== 27 || stateNode === null || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), stateNode != null && listeners.unshift(
          createDispatchListener(target, stateNode, alternate)
        )) : inCapturePhase || (stateNode = getListener(target, registrationName), stateNode != null && listeners.push(
          createDispatchListener(target, stateNode, alternate)
        ))), target = target.return;
      }
      listeners.length !== 0 && dispatchQueue.push({ event, listeners });
    }
    var NORMALIZE_NEWLINES_REGEX = /\r\n?/g, NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
    function normalizeMarkupForTextOrAttribute(markup) {
      return (typeof markup == "string" ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, `
`).replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
    }
    function checkForUnmatchedText(serverText, clientText) {
      return clientText = normalizeMarkupForTextOrAttribute(clientText), normalizeMarkupForTextOrAttribute(serverText) === clientText;
    }
    function setProp(domElement, tag, key, value, props, prevValue) {
      switch (key) {
        case "children":
          typeof value == "string" ? tag === "body" || tag === "textarea" && value === "" || setTextContent(domElement, value) : (typeof value == "number" || typeof value == "bigint") && tag !== "body" && setTextContent(domElement, "" + value);
          break;
        case "className":
          setValueForKnownAttribute(domElement, "class", value);
          break;
        case "tabIndex":
          setValueForKnownAttribute(domElement, "tabindex", value);
          break;
        case "dir":
        case "role":
        case "viewBox":
        case "width":
        case "height":
          setValueForKnownAttribute(domElement, key, value);
          break;
        case "style":
          setValueForStyles(domElement, value, prevValue);
          break;
        case "data":
          if (tag !== "object") {
            setValueForKnownAttribute(domElement, "data", value);
            break;
          }
        case "src":
        case "href":
          if (value === "" && (tag !== "a" || key !== "href")) {
            domElement.removeAttribute(key);
            break;
          }
          if (value == null || typeof value == "function" || typeof value == "symbol" || typeof value == "boolean") {
            domElement.removeAttribute(key);
            break;
          }
          value = sanitizeURL("" + value), domElement.setAttribute(key, value);
          break;
        case "action":
        case "formAction":
          if (typeof value == "function") {
            domElement.setAttribute(
              key,
              "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
            );
            break;
          } else
            typeof prevValue == "function" && (key === "formAction" ? (tag !== "input" && setProp(domElement, tag, "name", props.name, props, null), setProp(
              domElement,
              tag,
              "formEncType",
              props.formEncType,
              props,
              null
            ), setProp(
              domElement,
              tag,
              "formMethod",
              props.formMethod,
              props,
              null
            ), setProp(
              domElement,
              tag,
              "formTarget",
              props.formTarget,
              props,
              null
            )) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
          if (value == null || typeof value == "symbol" || typeof value == "boolean") {
            domElement.removeAttribute(key);
            break;
          }
          value = sanitizeURL("" + value), domElement.setAttribute(key, value);
          break;
        case "onClick":
          value != null && (domElement.onclick = noop$1);
          break;
        case "onScroll":
          value != null && listenToNonDelegatedEvent("scroll", domElement);
          break;
        case "onScrollEnd":
          value != null && listenToNonDelegatedEvent("scrollend", domElement);
          break;
        case "dangerouslySetInnerHTML":
          if (value != null) {
            if (typeof value != "object" || !("__html" in value))
              throw Error(formatProdErrorMessage(61));
            if (key = value.__html, key != null) {
              if (props.children != null) throw Error(formatProdErrorMessage(60));
              domElement.innerHTML = key;
            }
          }
          break;
        case "multiple":
          domElement.multiple = value && typeof value != "function" && typeof value != "symbol";
          break;
        case "muted":
          domElement.muted = value && typeof value != "function" && typeof value != "symbol";
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "defaultValue":
        case "defaultChecked":
        case "innerHTML":
        case "ref":
          break;
        case "autoFocus":
          break;
        case "xlinkHref":
          if (value == null || typeof value == "function" || typeof value == "boolean" || typeof value == "symbol") {
            domElement.removeAttribute("xlink:href");
            break;
          }
          key = sanitizeURL("" + value), domElement.setAttributeNS(
            "http://www.w3.org/1999/xlink",
            "xlink:href",
            key
          );
          break;
        case "contentEditable":
        case "spellCheck":
        case "draggable":
        case "value":
        case "autoReverse":
        case "externalResourcesRequired":
        case "focusable":
        case "preserveAlpha":
          value != null && typeof value != "function" && typeof value != "symbol" ? domElement.setAttribute(key, "" + value) : domElement.removeAttribute(key);
          break;
        case "inert":
        case "allowFullScreen":
        case "async":
        case "autoPlay":
        case "controls":
        case "default":
        case "defer":
        case "disabled":
        case "disablePictureInPicture":
        case "disableRemotePlayback":
        case "formNoValidate":
        case "hidden":
        case "loop":
        case "noModule":
        case "noValidate":
        case "open":
        case "playsInline":
        case "readOnly":
        case "required":
        case "reversed":
        case "scoped":
        case "seamless":
        case "itemScope":
          value && typeof value != "function" && typeof value != "symbol" ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
          break;
        case "capture":
        case "download":
          value === !0 ? domElement.setAttribute(key, "") : value !== !1 && value != null && typeof value != "function" && typeof value != "symbol" ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
          break;
        case "cols":
        case "rows":
        case "size":
        case "span":
          value != null && typeof value != "function" && typeof value != "symbol" && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
          break;
        case "rowSpan":
        case "start":
          value == null || typeof value == "function" || typeof value == "symbol" || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
          break;
        case "popover":
          listenToNonDelegatedEvent("beforetoggle", domElement), listenToNonDelegatedEvent("toggle", domElement), setValueForAttribute(domElement, "popover", value);
          break;
        case "xlinkActuate":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:actuate",
            value
          );
          break;
        case "xlinkArcrole":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:arcrole",
            value
          );
          break;
        case "xlinkRole":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:role",
            value
          );
          break;
        case "xlinkShow":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:show",
            value
          );
          break;
        case "xlinkTitle":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:title",
            value
          );
          break;
        case "xlinkType":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:type",
            value
          );
          break;
        case "xmlBase":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/XML/1998/namespace",
            "xml:base",
            value
          );
          break;
        case "xmlLang":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/XML/1998/namespace",
            "xml:lang",
            value
          );
          break;
        case "xmlSpace":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/XML/1998/namespace",
            "xml:space",
            value
          );
          break;
        case "is":
          setValueForAttribute(domElement, "is", value);
          break;
        case "innerText":
        case "textContent":
          break;
        default:
          (!(2 < key.length) || key[0] !== "o" && key[0] !== "O" || key[1] !== "n" && key[1] !== "N") && (key = aliases.get(key) || key, setValueForAttribute(domElement, key, value));
      }
    }
    function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
      switch (key) {
        case "style":
          setValueForStyles(domElement, value, prevValue);
          break;
        case "dangerouslySetInnerHTML":
          if (value != null) {
            if (typeof value != "object" || !("__html" in value))
              throw Error(formatProdErrorMessage(61));
            if (key = value.__html, key != null) {
              if (props.children != null) throw Error(formatProdErrorMessage(60));
              domElement.innerHTML = key;
            }
          }
          break;
        case "children":
          typeof value == "string" ? setTextContent(domElement, value) : (typeof value == "number" || typeof value == "bigint") && setTextContent(domElement, "" + value);
          break;
        case "onScroll":
          value != null && listenToNonDelegatedEvent("scroll", domElement);
          break;
        case "onScrollEnd":
          value != null && listenToNonDelegatedEvent("scrollend", domElement);
          break;
        case "onClick":
          value != null && (domElement.onclick = noop$1);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "innerHTML":
        case "ref":
          break;
        case "innerText":
        case "textContent":
          break;
        default:
          if (!registrationNameDependencies.hasOwnProperty(key))
            a: {
              if (key[0] === "o" && key[1] === "n" && (props = key.endsWith("Capture"), tag = key.slice(2, props ? key.length - 7 : void 0), prevValue = domElement[internalPropsKey] || null, prevValue = prevValue != null ? prevValue[key] : null, typeof prevValue == "function" && domElement.removeEventListener(tag, prevValue, props), typeof value == "function")) {
                typeof prevValue != "function" && prevValue !== null && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key)), domElement.addEventListener(tag, value, props);
                break a;
              }
              key in domElement ? domElement[key] = value : value === !0 ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
            }
      }
    }
    function setInitialProperties(domElement, tag, props) {
      switch (tag) {
        case "div":
        case "span":
        case "svg":
        case "path":
        case "a":
        case "g":
        case "p":
        case "li":
          break;
        case "img":
          listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
          var hasSrc = !1, hasSrcSet = !1, propKey;
          for (propKey in props)
            if (props.hasOwnProperty(propKey)) {
              var propValue = props[propKey];
              if (propValue != null)
                switch (propKey) {
                  case "src":
                    hasSrc = !0;
                    break;
                  case "srcSet":
                    hasSrcSet = !0;
                    break;
                  case "children":
                  case "dangerouslySetInnerHTML":
                    throw Error(formatProdErrorMessage(137, tag));
                  default:
                    setProp(domElement, tag, propKey, propValue, props, null);
                }
            }
          hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null), hasSrc && setProp(domElement, tag, "src", props.src, props, null);
          return;
        case "input":
          listenToNonDelegatedEvent("invalid", domElement);
          var defaultValue = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
          for (hasSrc in props)
            if (props.hasOwnProperty(hasSrc)) {
              var propValue$184 = props[hasSrc];
              if (propValue$184 != null)
                switch (hasSrc) {
                  case "name":
                    hasSrcSet = propValue$184;
                    break;
                  case "type":
                    propValue = propValue$184;
                    break;
                  case "checked":
                    checked = propValue$184;
                    break;
                  case "defaultChecked":
                    defaultChecked = propValue$184;
                    break;
                  case "value":
                    propKey = propValue$184;
                    break;
                  case "defaultValue":
                    defaultValue = propValue$184;
                    break;
                  case "children":
                  case "dangerouslySetInnerHTML":
                    if (propValue$184 != null)
                      throw Error(formatProdErrorMessage(137, tag));
                    break;
                  default:
                    setProp(domElement, tag, hasSrc, propValue$184, props, null);
                }
            }
          initInput(
            domElement,
            propKey,
            defaultValue,
            checked,
            defaultChecked,
            propValue,
            hasSrcSet,
            !1
          );
          return;
        case "select":
          listenToNonDelegatedEvent("invalid", domElement), hasSrc = propValue = propKey = null;
          for (hasSrcSet in props)
            if (props.hasOwnProperty(hasSrcSet) && (defaultValue = props[hasSrcSet], defaultValue != null))
              switch (hasSrcSet) {
                case "value":
                  propKey = defaultValue;
                  break;
                case "defaultValue":
                  propValue = defaultValue;
                  break;
                case "multiple":
                  hasSrc = defaultValue;
                default:
                  setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
              }
          tag = propKey, props = propValue, domElement.multiple = !!hasSrc, tag != null ? updateOptions(domElement, !!hasSrc, tag, !1) : props != null && updateOptions(domElement, !!hasSrc, props, !0);
          return;
        case "textarea":
          listenToNonDelegatedEvent("invalid", domElement), propKey = hasSrcSet = hasSrc = null;
          for (propValue in props)
            if (props.hasOwnProperty(propValue) && (defaultValue = props[propValue], defaultValue != null))
              switch (propValue) {
                case "value":
                  hasSrc = defaultValue;
                  break;
                case "defaultValue":
                  hasSrcSet = defaultValue;
                  break;
                case "children":
                  propKey = defaultValue;
                  break;
                case "dangerouslySetInnerHTML":
                  if (defaultValue != null) throw Error(formatProdErrorMessage(91));
                  break;
                default:
                  setProp(domElement, tag, propValue, defaultValue, props, null);
              }
          initTextarea(domElement, hasSrc, hasSrcSet, propKey);
          return;
        case "option":
          for (checked in props)
            props.hasOwnProperty(checked) && (hasSrc = props[checked], hasSrc != null) && (checked === "selected" ? domElement.selected = hasSrc && typeof hasSrc != "function" && typeof hasSrc != "symbol" : setProp(domElement, tag, checked, hasSrc, props, null));
          return;
        case "dialog":
          listenToNonDelegatedEvent("beforetoggle", domElement), listenToNonDelegatedEvent("toggle", domElement), listenToNonDelegatedEvent("cancel", domElement), listenToNonDelegatedEvent("close", domElement);
          break;
        case "iframe":
        case "object":
          listenToNonDelegatedEvent("load", domElement);
          break;
        case "video":
        case "audio":
          for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++)
            listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
          break;
        case "image":
          listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
          break;
        case "details":
          listenToNonDelegatedEvent("toggle", domElement);
          break;
        case "embed":
        case "source":
        case "link":
          listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
        case "area":
        case "base":
        case "br":
        case "col":
        case "hr":
        case "keygen":
        case "meta":
        case "param":
        case "track":
        case "wbr":
        case "menuitem":
          for (defaultChecked in props)
            if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], hasSrc != null))
              switch (defaultChecked) {
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(formatProdErrorMessage(137, tag));
                default:
                  setProp(domElement, tag, defaultChecked, hasSrc, props, null);
              }
          return;
        default:
          if (isCustomElement(tag)) {
            for (propValue$184 in props)
              props.hasOwnProperty(propValue$184) && (hasSrc = props[propValue$184], hasSrc !== void 0 && setPropOnCustomElement(
                domElement,
                tag,
                propValue$184,
                hasSrc,
                props,
                void 0
              ));
            return;
          }
      }
      for (defaultValue in props)
        props.hasOwnProperty(defaultValue) && (hasSrc = props[defaultValue], hasSrc != null && setProp(domElement, tag, defaultValue, hasSrc, props, null));
    }
    function updateProperties(domElement, tag, lastProps, nextProps) {
      switch (tag) {
        case "div":
        case "span":
        case "svg":
        case "path":
        case "a":
        case "g":
        case "p":
        case "li":
          break;
        case "input":
          var name = null, type = null, value = null, defaultValue = null, lastDefaultValue = null, checked = null, defaultChecked = null;
          for (propKey in lastProps) {
            var lastProp = lastProps[propKey];
            if (lastProps.hasOwnProperty(propKey) && lastProp != null)
              switch (propKey) {
                case "checked":
                  break;
                case "value":
                  break;
                case "defaultValue":
                  lastDefaultValue = lastProp;
                default:
                  nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
              }
          }
          for (var propKey$201 in nextProps) {
            var propKey = nextProps[propKey$201];
            if (lastProp = lastProps[propKey$201], nextProps.hasOwnProperty(propKey$201) && (propKey != null || lastProp != null))
              switch (propKey$201) {
                case "type":
                  type = propKey;
                  break;
                case "name":
                  name = propKey;
                  break;
                case "checked":
                  checked = propKey;
                  break;
                case "defaultChecked":
                  defaultChecked = propKey;
                  break;
                case "value":
                  value = propKey;
                  break;
                case "defaultValue":
                  defaultValue = propKey;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (propKey != null)
                    throw Error(formatProdErrorMessage(137, tag));
                  break;
                default:
                  propKey !== lastProp && setProp(
                    domElement,
                    tag,
                    propKey$201,
                    propKey,
                    nextProps,
                    lastProp
                  );
              }
          }
          updateInput(
            domElement,
            value,
            defaultValue,
            lastDefaultValue,
            checked,
            defaultChecked,
            type,
            name
          );
          return;
        case "select":
          propKey = value = defaultValue = propKey$201 = null;
          for (type in lastProps)
            if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && lastDefaultValue != null)
              switch (type) {
                case "value":
                  break;
                case "multiple":
                  propKey = lastDefaultValue;
                default:
                  nextProps.hasOwnProperty(type) || setProp(
                    domElement,
                    tag,
                    type,
                    null,
                    nextProps,
                    lastDefaultValue
                  );
              }
          for (name in nextProps)
            if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (type != null || lastDefaultValue != null))
              switch (name) {
                case "value":
                  propKey$201 = type;
                  break;
                case "defaultValue":
                  defaultValue = type;
                  break;
                case "multiple":
                  value = type;
                default:
                  type !== lastDefaultValue && setProp(
                    domElement,
                    tag,
                    name,
                    type,
                    nextProps,
                    lastDefaultValue
                  );
              }
          tag = defaultValue, lastProps = value, nextProps = propKey, propKey$201 != null ? updateOptions(domElement, !!lastProps, propKey$201, !1) : !!nextProps != !!lastProps && (tag != null ? updateOptions(domElement, !!lastProps, tag, !0) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", !1));
          return;
        case "textarea":
          propKey = propKey$201 = null;
          for (defaultValue in lastProps)
            if (name = lastProps[defaultValue], lastProps.hasOwnProperty(defaultValue) && name != null && !nextProps.hasOwnProperty(defaultValue))
              switch (defaultValue) {
                case "value":
                  break;
                case "children":
                  break;
                default:
                  setProp(domElement, tag, defaultValue, null, nextProps, name);
              }
          for (value in nextProps)
            if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (name != null || type != null))
              switch (value) {
                case "value":
                  propKey$201 = name;
                  break;
                case "defaultValue":
                  propKey = name;
                  break;
                case "children":
                  break;
                case "dangerouslySetInnerHTML":
                  if (name != null) throw Error(formatProdErrorMessage(91));
                  break;
                default:
                  name !== type && setProp(domElement, tag, value, name, nextProps, type);
              }
          updateTextarea(domElement, propKey$201, propKey);
          return;
        case "option":
          for (var propKey$217 in lastProps)
            propKey$201 = lastProps[propKey$217], lastProps.hasOwnProperty(propKey$217) && propKey$201 != null && !nextProps.hasOwnProperty(propKey$217) && (propKey$217 === "selected" ? domElement.selected = !1 : setProp(
              domElement,
              tag,
              propKey$217,
              null,
              nextProps,
              propKey$201
            ));
          for (lastDefaultValue in nextProps)
            propKey$201 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$201 !== propKey && (propKey$201 != null || propKey != null) && (lastDefaultValue === "selected" ? domElement.selected = propKey$201 && typeof propKey$201 != "function" && typeof propKey$201 != "symbol" : setProp(
              domElement,
              tag,
              lastDefaultValue,
              propKey$201,
              nextProps,
              propKey
            ));
          return;
        case "img":
        case "link":
        case "area":
        case "base":
        case "br":
        case "col":
        case "embed":
        case "hr":
        case "keygen":
        case "meta":
        case "param":
        case "source":
        case "track":
        case "wbr":
        case "menuitem":
          for (var propKey$222 in lastProps)
            propKey$201 = lastProps[propKey$222], lastProps.hasOwnProperty(propKey$222) && propKey$201 != null && !nextProps.hasOwnProperty(propKey$222) && setProp(domElement, tag, propKey$222, null, nextProps, propKey$201);
          for (checked in nextProps)
            if (propKey$201 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$201 !== propKey && (propKey$201 != null || propKey != null))
              switch (checked) {
                case "children":
                case "dangerouslySetInnerHTML":
                  if (propKey$201 != null)
                    throw Error(formatProdErrorMessage(137, tag));
                  break;
                default:
                  setProp(
                    domElement,
                    tag,
                    checked,
                    propKey$201,
                    nextProps,
                    propKey
                  );
              }
          return;
        default:
          if (isCustomElement(tag)) {
            for (var propKey$227 in lastProps)
              propKey$201 = lastProps[propKey$227], lastProps.hasOwnProperty(propKey$227) && propKey$201 !== void 0 && !nextProps.hasOwnProperty(propKey$227) && setPropOnCustomElement(
                domElement,
                tag,
                propKey$227,
                void 0,
                nextProps,
                propKey$201
              );
            for (defaultChecked in nextProps)
              propKey$201 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$201 === propKey || propKey$201 === void 0 && propKey === void 0 || setPropOnCustomElement(
                domElement,
                tag,
                defaultChecked,
                propKey$201,
                nextProps,
                propKey
              );
            return;
          }
      }
      for (var propKey$232 in lastProps)
        propKey$201 = lastProps[propKey$232], lastProps.hasOwnProperty(propKey$232) && propKey$201 != null && !nextProps.hasOwnProperty(propKey$232) && setProp(domElement, tag, propKey$232, null, nextProps, propKey$201);
      for (lastProp in nextProps)
        propKey$201 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$201 === propKey || propKey$201 == null && propKey == null || setProp(domElement, tag, lastProp, propKey$201, nextProps, propKey);
    }
    function isLikelyStaticResource(initiatorType) {
      switch (initiatorType) {
        case "css":
        case "script":
        case "font":
        case "img":
        case "image":
        case "input":
        case "link":
          return !0;
        default:
          return !1;
      }
    }
    function estimateBandwidth() {
      if (typeof performance.getEntriesByType == "function") {
        for (var count = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
          var entry = resourceEntries[i], transferSize = entry.transferSize, initiatorType = entry.initiatorType, duration = entry.duration;
          if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
            for (initiatorType = 0, duration = entry.responseEnd, i += 1; i < resourceEntries.length; i++) {
              var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
              if (overlapStartTime > duration) break;
              var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
              overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
            }
            if (--i, bits += 8 * (transferSize + initiatorType) / (entry.duration / 1e3), count++, 10 < count) break;
          }
        }
        if (0 < count) return bits / count / 1e6;
      }
      return navigator.connection && (count = navigator.connection.downlink, typeof count == "number") ? count : 5;
    }
    var eventsEnabled = null, selectionInformation = null;
    function getOwnerDocumentFromRootContainer(rootContainerElement) {
      return rootContainerElement.nodeType === 9 ? rootContainerElement : rootContainerElement.ownerDocument;
    }
    function getOwnHostContext(namespaceURI) {
      switch (namespaceURI) {
        case "http://www.w3.org/2000/svg":
          return 1;
        case "http://www.w3.org/1998/Math/MathML":
          return 2;
        default:
          return 0;
      }
    }
    function getChildHostContextProd(parentNamespace, type) {
      if (parentNamespace === 0)
        switch (type) {
          case "svg":
            return 1;
          case "math":
            return 2;
          default:
            return 0;
        }
      return parentNamespace === 1 && type === "foreignObject" ? 0 : parentNamespace;
    }
    function shouldSetTextContent(type, props) {
      return type === "textarea" || type === "noscript" || typeof props.children == "string" || typeof props.children == "number" || typeof props.children == "bigint" || typeof props.dangerouslySetInnerHTML == "object" && props.dangerouslySetInnerHTML !== null && props.dangerouslySetInnerHTML.__html != null;
    }
    var currentPopstateTransitionEvent = null;
    function shouldAttemptEagerTransition() {
      var event = window.event;
      return event && event.type === "popstate" ? event === currentPopstateTransitionEvent ? !1 : (currentPopstateTransitionEvent = event, !0) : (currentPopstateTransitionEvent = null, !1);
    }
    var scheduleTimeout = typeof setTimeout == "function" ? setTimeout : void 0, cancelTimeout = typeof clearTimeout == "function" ? clearTimeout : void 0, localPromise = typeof Promise == "function" ? Promise : void 0, scheduleMicrotask = typeof queueMicrotask == "function" ? queueMicrotask : typeof localPromise < "u" ? function(callback) {
      return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
    } : scheduleTimeout;
    function handleErrorInNextTick(error) {
      setTimeout(function() {
        throw error;
      });
    }
    function isSingletonScope(type) {
      return type === "head";
    }
    function clearHydrationBoundary(parentInstance, hydrationInstance) {
      var node = hydrationInstance, depth = 0;
      do {
        var nextNode = node.nextSibling;
        if (parentInstance.removeChild(node), nextNode && nextNode.nodeType === 8)
          if (node = nextNode.data, node === "/$" || node === "/&") {
            if (depth === 0) {
              parentInstance.removeChild(nextNode), retryIfBlockedOn(hydrationInstance);
              return;
            }
            depth--;
          } else if (node === "$" || node === "$?" || node === "$~" || node === "$!" || node === "&")
            depth++;
          else if (node === "html")
            releaseSingletonInstance(parentInstance.ownerDocument.documentElement);
          else if (node === "head") {
            node = parentInstance.ownerDocument.head, releaseSingletonInstance(node);
            for (var node$jscomp$0 = node.firstChild; node$jscomp$0; ) {
              var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
              node$jscomp$0[internalHoistableMarker] || nodeName === "SCRIPT" || nodeName === "STYLE" || nodeName === "LINK" && node$jscomp$0.rel.toLowerCase() === "stylesheet" || node.removeChild(node$jscomp$0), node$jscomp$0 = nextNode$jscomp$0;
            }
          } else
            node === "body" && releaseSingletonInstance(parentInstance.ownerDocument.body);
        node = nextNode;
      } while (node);
      retryIfBlockedOn(hydrationInstance);
    }
    function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
      var node = suspenseInstance;
      suspenseInstance = 0;
      do {
        var nextNode = node.nextSibling;
        if (node.nodeType === 1 ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", node.getAttribute("style") === "" && node.removeAttribute("style")) : node.nodeType === 3 && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || ""), nextNode && nextNode.nodeType === 8)
          if (node = nextNode.data, node === "/$") {
            if (suspenseInstance === 0) break;
            suspenseInstance--;
          } else
            node !== "$" && node !== "$?" && node !== "$~" && node !== "$!" || suspenseInstance++;
        node = nextNode;
      } while (node);
    }
    function clearContainerSparingly(container) {
      var nextNode = container.firstChild;
      for (nextNode && nextNode.nodeType === 10 && (nextNode = nextNode.nextSibling); nextNode; ) {
        var node = nextNode;
        switch (nextNode = nextNode.nextSibling, node.nodeName) {
          case "HTML":
          case "HEAD":
          case "BODY":
            clearContainerSparingly(node), detachDeletedInstance(node);
            continue;
          case "SCRIPT":
          case "STYLE":
            continue;
          case "LINK":
            if (node.rel.toLowerCase() === "stylesheet") continue;
        }
        container.removeChild(node);
      }
    }
    function canHydrateInstance(instance, type, props, inRootOrSingleton) {
      for (; instance.nodeType === 1; ) {
        var anyProps = props;
        if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
          if (!inRootOrSingleton && (instance.nodeName !== "INPUT" || instance.type !== "hidden"))
            break;
        } else if (inRootOrSingleton) {
          if (!instance[internalHoistableMarker])
            switch (type) {
              case "meta":
                if (!instance.hasAttribute("itemprop")) break;
                return instance;
              case "link":
                if (name = instance.getAttribute("rel"), name === "stylesheet" && instance.hasAttribute("data-precedence"))
                  break;
                if (name !== anyProps.rel || instance.getAttribute("href") !== (anyProps.href == null || anyProps.href === "" ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (anyProps.crossOrigin == null ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (anyProps.title == null ? null : anyProps.title))
                  break;
                return instance;
              case "style":
                if (instance.hasAttribute("data-precedence")) break;
                return instance;
              case "script":
                if (name = instance.getAttribute("src"), (name !== (anyProps.src == null ? null : anyProps.src) || instance.getAttribute("type") !== (anyProps.type == null ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (anyProps.crossOrigin == null ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop"))
                  break;
                return instance;
              default:
                return instance;
            }
        } else if (type === "input" && instance.type === "hidden") {
          var name = anyProps.name == null ? null : "" + anyProps.name;
          if (anyProps.type === "hidden" && instance.getAttribute("name") === name)
            return instance;
        } else return instance;
        if (instance = getNextHydratable(instance.nextSibling), instance === null) break;
      }
      return null;
    }
    function canHydrateTextInstance(instance, text, inRootOrSingleton) {
      if (text === "") return null;
      for (; instance.nodeType !== 3; )
        if ((instance.nodeType !== 1 || instance.nodeName !== "INPUT" || instance.type !== "hidden") && !inRootOrSingleton || (instance = getNextHydratable(instance.nextSibling), instance === null)) return null;
      return instance;
    }
    function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
      for (; instance.nodeType !== 8; )
        if ((instance.nodeType !== 1 || instance.nodeName !== "INPUT" || instance.type !== "hidden") && !inRootOrSingleton || (instance = getNextHydratable(instance.nextSibling), instance === null)) return null;
      return instance;
    }
    function isSuspenseInstancePending(instance) {
      return instance.data === "$?" || instance.data === "$~";
    }
    function isSuspenseInstanceFallback(instance) {
      return instance.data === "$!" || instance.data === "$?" && instance.ownerDocument.readyState !== "loading";
    }
    function registerSuspenseInstanceRetry(instance, callback) {
      var ownerDocument = instance.ownerDocument;
      if (instance.data === "$~") instance._reactRetry = callback;
      else if (instance.data !== "$?" || ownerDocument.readyState !== "loading")
        callback();
      else {
        var listener = function() {
          callback(), ownerDocument.removeEventListener("DOMContentLoaded", listener);
        };
        ownerDocument.addEventListener("DOMContentLoaded", listener), instance._reactRetry = listener;
      }
    }
    function getNextHydratable(node) {
      for (; node != null; node = node.nextSibling) {
        var nodeType = node.nodeType;
        if (nodeType === 1 || nodeType === 3) break;
        if (nodeType === 8) {
          if (nodeType = node.data, nodeType === "$" || nodeType === "$!" || nodeType === "$?" || nodeType === "$~" || nodeType === "&" || nodeType === "F!" || nodeType === "F")
            break;
          if (nodeType === "/$" || nodeType === "/&") return null;
        }
      }
      return node;
    }
    var previousHydratableOnEnteringScopedSingleton = null;
    function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
      hydrationInstance = hydrationInstance.nextSibling;
      for (var depth = 0; hydrationInstance; ) {
        if (hydrationInstance.nodeType === 8) {
          var data = hydrationInstance.data;
          if (data === "/$" || data === "/&") {
            if (depth === 0)
              return getNextHydratable(hydrationInstance.nextSibling);
            depth--;
          } else
            data !== "$" && data !== "$!" && data !== "$?" && data !== "$~" && data !== "&" || depth++;
        }
        hydrationInstance = hydrationInstance.nextSibling;
      }
      return null;
    }
    function getParentHydrationBoundary(targetInstance) {
      targetInstance = targetInstance.previousSibling;
      for (var depth = 0; targetInstance; ) {
        if (targetInstance.nodeType === 8) {
          var data = targetInstance.data;
          if (data === "$" || data === "$!" || data === "$?" || data === "$~" || data === "&") {
            if (depth === 0) return targetInstance;
            depth--;
          } else data !== "/$" && data !== "/&" || depth++;
        }
        targetInstance = targetInstance.previousSibling;
      }
      return null;
    }
    function resolveSingletonInstance(type, props, rootContainerInstance) {
      switch (props = getOwnerDocumentFromRootContainer(rootContainerInstance), type) {
        case "html":
          if (type = props.documentElement, !type) throw Error(formatProdErrorMessage(452));
          return type;
        case "head":
          if (type = props.head, !type) throw Error(formatProdErrorMessage(453));
          return type;
        case "body":
          if (type = props.body, !type) throw Error(formatProdErrorMessage(454));
          return type;
        default:
          throw Error(formatProdErrorMessage(451));
      }
    }
    function releaseSingletonInstance(instance) {
      for (var attributes = instance.attributes; attributes.length; )
        instance.removeAttributeNode(attributes[0]);
      detachDeletedInstance(instance);
    }
    var preloadPropsMap = /* @__PURE__ */ new Map(), preconnectsSet = /* @__PURE__ */ new Set();
    function getHoistableRoot(container) {
      return typeof container.getRootNode == "function" ? container.getRootNode() : container.nodeType === 9 ? container : container.ownerDocument;
    }
    var previousDispatcher = ReactDOMSharedInternals.d;
    ReactDOMSharedInternals.d = {
      f: flushSyncWork,
      r: requestFormReset,
      D: prefetchDNS,
      C: preconnect,
      L: preload,
      m: preloadModule,
      X: preinitScript,
      S: preinitStyle,
      M: preinitModuleScript
    };
    function flushSyncWork() {
      var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
      return previousWasRendering || wasRendering;
    }
    function requestFormReset(form) {
      var formInst = getInstanceFromNode(form);
      formInst !== null && formInst.tag === 5 && formInst.type === "form" ? requestFormReset$1(formInst) : previousDispatcher.r(form);
    }
    var globalDocument = typeof document > "u" ? null : document;
    function preconnectAs(rel, href, crossOrigin) {
      var ownerDocument = globalDocument;
      if (ownerDocument && typeof href == "string" && href) {
        var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
        limitedEscapedHref = 'link[rel="' + rel + '"][href="' + limitedEscapedHref + '"]', typeof crossOrigin == "string" && (limitedEscapedHref += '[crossorigin="' + crossOrigin + '"]'), preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = { rel, crossOrigin, href }, ownerDocument.querySelector(limitedEscapedHref) === null && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
      }
    }
    function prefetchDNS(href) {
      previousDispatcher.D(href), preconnectAs("dns-prefetch", href, null);
    }
    function preconnect(href, crossOrigin) {
      previousDispatcher.C(href, crossOrigin), preconnectAs("preconnect", href, crossOrigin);
    }
    function preload(href, as, options2) {
      previousDispatcher.L(href, as, options2);
      var ownerDocument = globalDocument;
      if (ownerDocument && href && as) {
        var preloadSelector = 'link[rel="preload"][as="' + escapeSelectorAttributeValueInsideDoubleQuotes(as) + '"]';
        as === "image" && options2 && options2.imageSrcSet ? (preloadSelector += '[imagesrcset="' + escapeSelectorAttributeValueInsideDoubleQuotes(
          options2.imageSrcSet
        ) + '"]', typeof options2.imageSizes == "string" && (preloadSelector += '[imagesizes="' + escapeSelectorAttributeValueInsideDoubleQuotes(
          options2.imageSizes
        ) + '"]')) : preloadSelector += '[href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]';
        var key = preloadSelector;
        switch (as) {
          case "style":
            key = getStyleKey(href);
            break;
          case "script":
            key = getScriptKey(href);
        }
        preloadPropsMap.has(key) || (href = assign(
          {
            rel: "preload",
            href: as === "image" && options2 && options2.imageSrcSet ? void 0 : href,
            as
          },
          options2
        ), preloadPropsMap.set(key, href), ownerDocument.querySelector(preloadSelector) !== null || as === "style" && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || as === "script" && ownerDocument.querySelector(getScriptSelectorFromKey(key)) || (as = ownerDocument.createElement("link"), setInitialProperties(as, "link", href), markNodeAsHoistable(as), ownerDocument.head.appendChild(as)));
      }
    }
    function preloadModule(href, options2) {
      previousDispatcher.m(href, options2);
      var ownerDocument = globalDocument;
      if (ownerDocument && href) {
        var as = options2 && typeof options2.as == "string" ? options2.as : "script", preloadSelector = 'link[rel="modulepreload"][as="' + escapeSelectorAttributeValueInsideDoubleQuotes(as) + '"][href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]', key = preloadSelector;
        switch (as) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            key = getScriptKey(href);
        }
        if (!preloadPropsMap.has(key) && (href = assign({ rel: "modulepreload", href }, options2), preloadPropsMap.set(key, href), ownerDocument.querySelector(preloadSelector) === null)) {
          switch (as) {
            case "audioworklet":
            case "paintworklet":
            case "serviceworker":
            case "sharedworker":
            case "worker":
            case "script":
              if (ownerDocument.querySelector(getScriptSelectorFromKey(key)))
                return;
          }
          as = ownerDocument.createElement("link"), setInitialProperties(as, "link", href), markNodeAsHoistable(as), ownerDocument.head.appendChild(as);
        }
      }
    }
    function preinitStyle(href, precedence, options2) {
      previousDispatcher.S(href, precedence, options2);
      var ownerDocument = globalDocument;
      if (ownerDocument && href) {
        var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
        precedence = precedence || "default";
        var resource = styles.get(key);
        if (!resource) {
          var state = { loading: 0, preload: null };
          if (resource = ownerDocument.querySelector(
            getStylesheetSelectorFromKey(key)
          ))
            state.loading = 5;
          else {
            href = assign(
              { rel: "stylesheet", href, "data-precedence": precedence },
              options2
            ), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options2);
            var link = resource = ownerDocument.createElement("link");
            markNodeAsHoistable(link), setInitialProperties(link, "link", href), link._p = new Promise(function(resolve, reject) {
              link.onload = resolve, link.onerror = reject;
            }), link.addEventListener("load", function() {
              state.loading |= 1;
            }), link.addEventListener("error", function() {
              state.loading |= 2;
            }), state.loading |= 4, insertStylesheet(resource, precedence, ownerDocument);
          }
          resource = {
            type: "stylesheet",
            instance: resource,
            count: 1,
            state
          }, styles.set(key, resource);
        }
      }
    }
    function preinitScript(src, options2) {
      previousDispatcher.X(src, options2);
      var ownerDocument = globalDocument;
      if (ownerDocument && src) {
        var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
        resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({ src, async: !0 }, options2), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options2), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
          type: "script",
          instance: resource,
          count: 1,
          state: null
        }, scripts.set(key, resource));
      }
    }
    function preinitModuleScript(src, options2) {
      previousDispatcher.M(src, options2);
      var ownerDocument = globalDocument;
      if (ownerDocument && src) {
        var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
        resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({ src, async: !0, type: "module" }, options2), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options2), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
          type: "script",
          instance: resource,
          count: 1,
          state: null
        }, scripts.set(key, resource));
      }
    }
    function getResource(type, currentProps, pendingProps, currentResource) {
      var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
      if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
      switch (type) {
        case "meta":
        case "title":
          return null;
        case "style":
          return typeof pendingProps.precedence == "string" && typeof pendingProps.href == "string" ? (currentProps = getStyleKey(pendingProps.href), pendingProps = getResourcesFromRoot(
            JSCompiler_inline_result
          ).hoistableStyles, currentResource = pendingProps.get(currentProps), currentResource || (currentResource = {
            type: "style",
            instance: null,
            count: 0,
            state: null
          }, pendingProps.set(currentProps, currentResource)), currentResource) : { type: "void", instance: null, count: 0, state: null };
        case "link":
          if (pendingProps.rel === "stylesheet" && typeof pendingProps.href == "string" && typeof pendingProps.precedence == "string") {
            type = getStyleKey(pendingProps.href);
            var styles$243 = getResourcesFromRoot(
              JSCompiler_inline_result
            ).hoistableStyles, resource$244 = styles$243.get(type);
            if (resource$244 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$244 = {
              type: "stylesheet",
              instance: null,
              count: 0,
              state: { loading: 0, preload: null }
            }, styles$243.set(type, resource$244), (styles$243 = JSCompiler_inline_result.querySelector(
              getStylesheetSelectorFromKey(type)
            )) && !styles$243._p && (resource$244.instance = styles$243, resource$244.state.loading = 5), preloadPropsMap.has(type) || (pendingProps = {
              rel: "preload",
              as: "style",
              href: pendingProps.href,
              crossOrigin: pendingProps.crossOrigin,
              integrity: pendingProps.integrity,
              media: pendingProps.media,
              hrefLang: pendingProps.hrefLang,
              referrerPolicy: pendingProps.referrerPolicy
            }, preloadPropsMap.set(type, pendingProps), styles$243 || preloadStylesheet(
              JSCompiler_inline_result,
              type,
              pendingProps,
              resource$244.state
            ))), currentProps && currentResource === null)
              throw Error(formatProdErrorMessage(528, ""));
            return resource$244;
          }
          if (currentProps && currentResource !== null)
            throw Error(formatProdErrorMessage(529, ""));
          return null;
        case "script":
          return currentProps = pendingProps.async, pendingProps = pendingProps.src, typeof pendingProps == "string" && currentProps && typeof currentProps != "function" && typeof currentProps != "symbol" ? (currentProps = getScriptKey(pendingProps), pendingProps = getResourcesFromRoot(
            JSCompiler_inline_result
          ).hoistableScripts, currentResource = pendingProps.get(currentProps), currentResource || (currentResource = {
            type: "script",
            instance: null,
            count: 0,
            state: null
          }, pendingProps.set(currentProps, currentResource)), currentResource) : { type: "void", instance: null, count: 0, state: null };
        default:
          throw Error(formatProdErrorMessage(444, type));
      }
    }
    function getStyleKey(href) {
      return 'href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"';
    }
    function getStylesheetSelectorFromKey(key) {
      return 'link[rel="stylesheet"][' + key + "]";
    }
    function stylesheetPropsFromRawProps(rawProps) {
      return assign({}, rawProps, {
        "data-precedence": rawProps.precedence,
        precedence: null
      });
    }
    function preloadStylesheet(ownerDocument, key, preloadProps, state) {
      ownerDocument.querySelector('link[rel="preload"][as="style"][' + key + "]") ? state.loading = 1 : (key = ownerDocument.createElement("link"), state.preload = key, key.addEventListener("load", function() {
        return state.loading |= 1;
      }), key.addEventListener("error", function() {
        return state.loading |= 2;
      }), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key));
    }
    function getScriptKey(src) {
      return '[src="' + escapeSelectorAttributeValueInsideDoubleQuotes(src) + '"]';
    }
    function getScriptSelectorFromKey(key) {
      return "script[async]" + key;
    }
    function acquireResource(hoistableRoot, resource, props) {
      if (resource.count++, resource.instance === null)
        switch (resource.type) {
          case "style":
            var instance = hoistableRoot.querySelector(
              'style[data-href~="' + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + '"]'
            );
            if (instance)
              return resource.instance = instance, markNodeAsHoistable(instance), instance;
            var styleProps = assign({}, props, {
              "data-href": props.href,
              "data-precedence": props.precedence,
              href: null,
              precedence: null
            });
            return instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement(
              "style"
            ), markNodeAsHoistable(instance), setInitialProperties(instance, "style", styleProps), insertStylesheet(instance, props.precedence, hoistableRoot), resource.instance = instance;
          case "stylesheet":
            styleProps = getStyleKey(props.href);
            var instance$249 = hoistableRoot.querySelector(
              getStylesheetSelectorFromKey(styleProps)
            );
            if (instance$249)
              return resource.state.loading |= 4, resource.instance = instance$249, markNodeAsHoistable(instance$249), instance$249;
            instance = stylesheetPropsFromRawProps(props), (styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps), instance$249 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link"), markNodeAsHoistable(instance$249);
            var linkInstance = instance$249;
            return linkInstance._p = new Promise(function(resolve, reject) {
              linkInstance.onload = resolve, linkInstance.onerror = reject;
            }), setInitialProperties(instance$249, "link", instance), resource.state.loading |= 4, insertStylesheet(instance$249, props.precedence, hoistableRoot), resource.instance = instance$249;
          case "script":
            return instance$249 = getScriptKey(props.src), (styleProps = hoistableRoot.querySelector(
              getScriptSelectorFromKey(instance$249)
            )) ? (resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps) : (instance = props, (styleProps = preloadPropsMap.get(instance$249)) && (instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps)), hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot, styleProps = hoistableRoot.createElement("script"), markNodeAsHoistable(styleProps), setInitialProperties(styleProps, "link", instance), hoistableRoot.head.appendChild(styleProps), resource.instance = styleProps);
          case "void":
            return null;
          default:
            throw Error(formatProdErrorMessage(443, resource.type));
        }
      else
        resource.type === "stylesheet" && (resource.state.loading & 4) === 0 && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
      return resource.instance;
    }
    function insertStylesheet(instance, precedence, root2) {
      for (var nodes = root2.querySelectorAll(
        'link[rel="stylesheet"][data-precedence],style[data-precedence]'
      ), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        if (node.dataset.precedence === precedence) prior = node;
        else if (prior !== last) break;
      }
      prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = root2.nodeType === 9 ? root2.head : root2, precedence.insertBefore(instance, precedence.firstChild));
    }
    function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
      stylesheetProps.crossOrigin == null && (stylesheetProps.crossOrigin = preloadProps.crossOrigin), stylesheetProps.referrerPolicy == null && (stylesheetProps.referrerPolicy = preloadProps.referrerPolicy), stylesheetProps.title == null && (stylesheetProps.title = preloadProps.title);
    }
    function adoptPreloadPropsForScript(scriptProps, preloadProps) {
      scriptProps.crossOrigin == null && (scriptProps.crossOrigin = preloadProps.crossOrigin), scriptProps.referrerPolicy == null && (scriptProps.referrerPolicy = preloadProps.referrerPolicy), scriptProps.integrity == null && (scriptProps.integrity = preloadProps.integrity);
    }
    var tagCaches = null;
    function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
      if (tagCaches === null) {
        var cache = /* @__PURE__ */ new Map(), caches = tagCaches = /* @__PURE__ */ new Map();
        caches.set(ownerDocument, cache);
      } else
        caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
      if (cache.has(type)) return cache;
      for (cache.set(type, null), ownerDocument = ownerDocument.getElementsByTagName(type), caches = 0; caches < ownerDocument.length; caches++) {
        var node = ownerDocument[caches];
        if (!(node[internalHoistableMarker] || node[internalInstanceKey] || type === "link" && node.getAttribute("rel") === "stylesheet") && node.namespaceURI !== "http://www.w3.org/2000/svg") {
          var nodeKey = node.getAttribute(keyAttribute) || "";
          nodeKey = type + nodeKey;
          var existing = cache.get(nodeKey);
          existing ? existing.push(node) : cache.set(nodeKey, [node]);
        }
      }
      return cache;
    }
    function mountHoistable(hoistableRoot, type, instance) {
      hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot, hoistableRoot.head.insertBefore(
        instance,
        type === "title" ? hoistableRoot.querySelector("head > title") : null
      );
    }
    function isHostHoistableType(type, props, hostContext) {
      if (hostContext === 1 || props.itemProp != null) return !1;
      switch (type) {
        case "meta":
        case "title":
          return !0;
        case "style":
          if (typeof props.precedence != "string" || typeof props.href != "string" || props.href === "")
            break;
          return !0;
        case "link":
          if (typeof props.rel != "string" || typeof props.href != "string" || props.href === "" || props.onLoad || props.onError)
            break;
          return props.rel === "stylesheet" ? (type = props.disabled, typeof props.precedence == "string" && type == null) : !0;
        case "script":
          if (props.async && typeof props.async != "function" && typeof props.async != "symbol" && !props.onLoad && !props.onError && props.src && typeof props.src == "string")
            return !0;
      }
      return !1;
    }
    function preloadResource(resource) {
      return !(resource.type === "stylesheet" && (resource.state.loading & 3) === 0);
    }
    function suspendResource(state, hoistableRoot, resource, props) {
      if (resource.type === "stylesheet" && (typeof props.media != "string" || matchMedia(props.media).matches !== !1) && (resource.state.loading & 4) === 0) {
        if (resource.instance === null) {
          var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(
            getStylesheetSelectorFromKey(key)
          );
          if (instance) {
            hoistableRoot = instance._p, hoistableRoot !== null && typeof hoistableRoot == "object" && typeof hoistableRoot.then == "function" && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state)), resource.state.loading |= 4, resource.instance = instance, markNodeAsHoistable(instance);
            return;
          }
          instance = hoistableRoot.ownerDocument || hoistableRoot, props = stylesheetPropsFromRawProps(props), (key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key), instance = instance.createElement("link"), markNodeAsHoistable(instance);
          var linkInstance = instance;
          linkInstance._p = new Promise(function(resolve, reject) {
            linkInstance.onload = resolve, linkInstance.onerror = reject;
          }), setInitialProperties(instance, "link", props), resource.instance = instance;
        }
        state.stylesheets === null && (state.stylesheets = /* @__PURE__ */ new Map()), state.stylesheets.set(resource, hoistableRoot), (hoistableRoot = resource.state.preload) && (resource.state.loading & 3) === 0 && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
      }
    }
    var estimatedBytesWithinLimit = 0;
    function waitForCommitToBeReady(state, timeoutOffset) {
      return state.stylesheets && state.count === 0 && insertSuspendedStylesheets(state, state.stylesheets), 0 < state.count || 0 < state.imgCount ? function(commit) {
        var stylesheetTimer = setTimeout(function() {
          if (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend) {
            var unsuspend = state.unsuspend;
            state.unsuspend = null, unsuspend();
          }
        }, 6e4 + timeoutOffset);
        0 < state.imgBytes && estimatedBytesWithinLimit === 0 && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
        var imgTimer = setTimeout(
          function() {
            if (state.waitingForImages = !1, state.count === 0 && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
              var unsuspend = state.unsuspend;
              state.unsuspend = null, unsuspend();
            }
          },
          (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset
        );
        return state.unsuspend = commit, function() {
          state.unsuspend = null, clearTimeout(stylesheetTimer), clearTimeout(imgTimer);
        };
      } : null;
    }
    function onUnsuspend() {
      if (this.count--, this.count === 0 && (this.imgCount === 0 || !this.waitingForImages)) {
        if (this.stylesheets) insertSuspendedStylesheets(this, this.stylesheets);
        else if (this.unsuspend) {
          var unsuspend = this.unsuspend;
          this.unsuspend = null, unsuspend();
        }
      }
    }
    var precedencesByRoot = null;
    function insertSuspendedStylesheets(state, resources) {
      state.stylesheets = null, state.unsuspend !== null && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
    }
    function insertStylesheetIntoRoot(root2, resource) {
      if (!(resource.state.loading & 4)) {
        var precedences = precedencesByRoot.get(root2);
        if (precedences) var last = precedences.get(null);
        else {
          precedences = /* @__PURE__ */ new Map(), precedencesByRoot.set(root2, precedences);
          for (var nodes = root2.querySelectorAll(
            "link[data-precedence],style[data-precedence]"
          ), i = 0; i < nodes.length; i++) {
            var node = nodes[i];
            (node.nodeName === "LINK" || node.getAttribute("media") !== "not all") && (precedences.set(node.dataset.precedence, node), last = node);
          }
          last && precedences.set(null, last);
        }
        nodes = resource.instance, node = nodes.getAttribute("data-precedence"), i = precedences.get(node) || last, i === last && precedences.set(null, nodes), precedences.set(node, nodes), this.count++, last = onUnsuspend.bind(this), nodes.addEventListener("load", last), nodes.addEventListener("error", last), i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root2 = root2.nodeType === 9 ? root2.head : root2, root2.insertBefore(nodes, root2.firstChild)), resource.state.loading |= 4;
      }
    }
    var HostTransitionContext = {
      $$typeof: REACT_CONTEXT_TYPE,
      Provider: null,
      Consumer: null,
      _currentValue: sharedNotPendingObject,
      _currentValue2: sharedNotPendingObject,
      _threadCount: 0
    };
    function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
      this.tag = 1, this.containerInfo = containerInfo, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = createLaneMap(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = createLaneMap(0), this.hiddenUpdates = createLaneMap(null), this.identifierPrefix = identifierPrefix, this.onUncaughtError = onUncaughtError, this.onCaughtError = onCaughtError, this.onRecoverableError = onRecoverableError, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = formState, this.incompleteTransitions = /* @__PURE__ */ new Map();
    }
    function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
      return containerInfo = new FiberRootNode(
        containerInfo,
        tag,
        hydrate,
        identifierPrefix,
        onUncaughtError,
        onCaughtError,
        onRecoverableError,
        onDefaultTransitionIndicator,
        formState
      ), tag = 1, isStrictMode === !0 && (tag |= 24), isStrictMode = createFiberImplClass(3, null, null, tag), containerInfo.current = isStrictMode, isStrictMode.stateNode = containerInfo, tag = createCache(), tag.refCount++, containerInfo.pooledCache = tag, tag.refCount++, isStrictMode.memoizedState = {
        element: initialChildren,
        isDehydrated: hydrate,
        cache: tag
      }, initializeUpdateQueue(isStrictMode), containerInfo;
    }
    function getContextForSubtree(parentComponent) {
      return parentComponent ? (parentComponent = emptyContextObject, parentComponent) : emptyContextObject;
    }
    function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
      parentComponent = getContextForSubtree(parentComponent), container.context === null ? container.context = parentComponent : container.pendingContext = parentComponent, container = createUpdate(lane), container.payload = { element }, callback = callback === void 0 ? null : callback, callback !== null && (container.callback = callback), element = enqueueUpdate(rootFiber, container, lane), element !== null && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
    }
    function markRetryLaneImpl(fiber, retryLane) {
      if (fiber = fiber.memoizedState, fiber !== null && fiber.dehydrated !== null) {
        var a = fiber.retryLane;
        fiber.retryLane = a !== 0 && a < retryLane ? a : retryLane;
      }
    }
    function markRetryLaneIfNotHydrated(fiber, retryLane) {
      markRetryLaneImpl(fiber, retryLane), (fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
    }
    function attemptContinuousHydration(fiber) {
      if (fiber.tag === 13 || fiber.tag === 31) {
        var root2 = enqueueConcurrentRenderForLane(fiber, 67108864);
        root2 !== null && scheduleUpdateOnFiber(root2, fiber, 67108864), markRetryLaneIfNotHydrated(fiber, 67108864);
      }
    }
    function attemptHydrationAtCurrentPriority(fiber) {
      if (fiber.tag === 13 || fiber.tag === 31) {
        var lane = requestUpdateLane();
        lane = getBumpedLaneForHydrationByLane(lane);
        var root2 = enqueueConcurrentRenderForLane(fiber, lane);
        root2 !== null && scheduleUpdateOnFiber(root2, fiber, lane), markRetryLaneIfNotHydrated(fiber, lane);
      }
    }
    var _enabled = !0;
    function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
      var prevTransition = ReactSharedInternals.T;
      ReactSharedInternals.T = null;
      var previousPriority = ReactDOMSharedInternals.p;
      try {
        ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
      } finally {
        ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
      }
    }
    function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
      var prevTransition = ReactSharedInternals.T;
      ReactSharedInternals.T = null;
      var previousPriority = ReactDOMSharedInternals.p;
      try {
        ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
      } finally {
        ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
      }
    }
    function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
      if (_enabled) {
        var blockedOn = findInstanceBlockingEvent(nativeEvent);
        if (blockedOn === null)
          dispatchEventForPluginEventSystem(
            domEventName,
            eventSystemFlags,
            nativeEvent,
            return_targetInst,
            targetContainer
          ), clearIfContinuousEvent(domEventName, nativeEvent);
        else if (queueIfContinuousEvent(
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        ))
          nativeEvent.stopPropagation();
        else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
          for (; blockedOn !== null; ) {
            var fiber = getInstanceFromNode(blockedOn);
            if (fiber !== null)
              switch (fiber.tag) {
                case 3:
                  if (fiber = fiber.stateNode, fiber.current.memoizedState.isDehydrated) {
                    var lanes = getHighestPriorityLanes(fiber.pendingLanes);
                    if (lanes !== 0) {
                      var root2 = fiber;
                      for (root2.pendingLanes |= 2, root2.entangledLanes |= 2; lanes; ) {
                        var lane = 1 << 31 - clz32(lanes);
                        root2.entanglements[1] |= lane, lanes &= ~lane;
                      }
                      ensureRootIsScheduled(fiber), (executionContext & 6) === 0 && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, !1));
                    }
                  }
                  break;
                case 31:
                case 13:
                  root2 = enqueueConcurrentRenderForLane(fiber, 2), root2 !== null && scheduleUpdateOnFiber(root2, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
              }
            if (fiber = findInstanceBlockingEvent(nativeEvent), fiber === null && dispatchEventForPluginEventSystem(
              domEventName,
              eventSystemFlags,
              nativeEvent,
              return_targetInst,
              targetContainer
            ), fiber === blockedOn) break;
            blockedOn = fiber;
          }
          blockedOn !== null && nativeEvent.stopPropagation();
        } else
          dispatchEventForPluginEventSystem(
            domEventName,
            eventSystemFlags,
            nativeEvent,
            null,
            targetContainer
          );
      }
    }
    function findInstanceBlockingEvent(nativeEvent) {
      return nativeEvent = getEventTarget(nativeEvent), findInstanceBlockingTarget(nativeEvent);
    }
    var return_targetInst = null;
    function findInstanceBlockingTarget(targetNode) {
      if (return_targetInst = null, targetNode = getClosestInstanceFromNode(targetNode), targetNode !== null) {
        var nearestMounted = getNearestMountedFiber(targetNode);
        if (nearestMounted === null) targetNode = null;
        else {
          var tag = nearestMounted.tag;
          if (tag === 13) {
            if (targetNode = getSuspenseInstanceFromFiber(nearestMounted), targetNode !== null) return targetNode;
            targetNode = null;
          } else if (tag === 31) {
            if (targetNode = getActivityInstanceFromFiber(nearestMounted), targetNode !== null) return targetNode;
            targetNode = null;
          } else if (tag === 3) {
            if (nearestMounted.stateNode.current.memoizedState.isDehydrated)
              return nearestMounted.tag === 3 ? nearestMounted.stateNode.containerInfo : null;
            targetNode = null;
          } else nearestMounted !== targetNode && (targetNode = null);
        }
      }
      return return_targetInst = targetNode, null;
    }
    function getEventPriority(domEventName) {
      switch (domEventName) {
        case "beforetoggle":
        case "cancel":
        case "click":
        case "close":
        case "contextmenu":
        case "copy":
        case "cut":
        case "auxclick":
        case "dblclick":
        case "dragend":
        case "dragstart":
        case "drop":
        case "focusin":
        case "focusout":
        case "input":
        case "invalid":
        case "keydown":
        case "keypress":
        case "keyup":
        case "mousedown":
        case "mouseup":
        case "paste":
        case "pause":
        case "play":
        case "pointercancel":
        case "pointerdown":
        case "pointerup":
        case "ratechange":
        case "reset":
        case "resize":
        case "seeked":
        case "submit":
        case "toggle":
        case "touchcancel":
        case "touchend":
        case "touchstart":
        case "volumechange":
        case "change":
        case "selectionchange":
        case "textInput":
        case "compositionstart":
        case "compositionend":
        case "compositionupdate":
        case "beforeblur":
        case "afterblur":
        case "beforeinput":
        case "blur":
        case "fullscreenchange":
        case "focus":
        case "hashchange":
        case "popstate":
        case "select":
        case "selectstart":
          return 2;
        case "drag":
        case "dragenter":
        case "dragexit":
        case "dragleave":
        case "dragover":
        case "mousemove":
        case "mouseout":
        case "mouseover":
        case "pointermove":
        case "pointerout":
        case "pointerover":
        case "scroll":
        case "touchmove":
        case "wheel":
        case "mouseenter":
        case "mouseleave":
        case "pointerenter":
        case "pointerleave":
          return 8;
        case "message":
          switch (getCurrentPriorityLevel()) {
            case ImmediatePriority:
              return 2;
            case UserBlockingPriority:
              return 8;
            case NormalPriority$1:
            case LowPriority:
              return 32;
            case IdlePriority:
              return 268435456;
            default:
              return 32;
          }
        default:
          return 32;
      }
    }
    var hasScheduledReplayAttempt = !1, queuedFocus = null, queuedDrag = null, queuedMouse = null, queuedPointers = /* @__PURE__ */ new Map(), queuedPointerCaptures = /* @__PURE__ */ new Map(), queuedExplicitHydrationTargets = [], discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
      " "
    );
    function clearIfContinuousEvent(domEventName, nativeEvent) {
      switch (domEventName) {
        case "focusin":
        case "focusout":
          queuedFocus = null;
          break;
        case "dragenter":
        case "dragleave":
          queuedDrag = null;
          break;
        case "mouseover":
        case "mouseout":
          queuedMouse = null;
          break;
        case "pointerover":
        case "pointerout":
          queuedPointers.delete(nativeEvent.pointerId);
          break;
        case "gotpointercapture":
        case "lostpointercapture":
          queuedPointerCaptures.delete(nativeEvent.pointerId);
      }
    }
    function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
      return existingQueuedEvent === null || existingQueuedEvent.nativeEvent !== nativeEvent ? (existingQueuedEvent = {
        blockedOn,
        domEventName,
        eventSystemFlags,
        nativeEvent,
        targetContainers: [targetContainer]
      }, blockedOn !== null && (blockedOn = getInstanceFromNode(blockedOn), blockedOn !== null && attemptContinuousHydration(blockedOn)), existingQueuedEvent) : (existingQueuedEvent.eventSystemFlags |= eventSystemFlags, blockedOn = existingQueuedEvent.targetContainers, targetContainer !== null && blockedOn.indexOf(targetContainer) === -1 && blockedOn.push(targetContainer), existingQueuedEvent);
    }
    function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
      switch (domEventName) {
        case "focusin":
          return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(
            queuedFocus,
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          ), !0;
        case "dragenter":
          return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(
            queuedDrag,
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          ), !0;
        case "mouseover":
          return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(
            queuedMouse,
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          ), !0;
        case "pointerover":
          var pointerId = nativeEvent.pointerId;
          return queuedPointers.set(
            pointerId,
            accumulateOrCreateContinuousQueuedReplayableEvent(
              queuedPointers.get(pointerId) || null,
              blockedOn,
              domEventName,
              eventSystemFlags,
              targetContainer,
              nativeEvent
            )
          ), !0;
        case "gotpointercapture":
          return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(
            pointerId,
            accumulateOrCreateContinuousQueuedReplayableEvent(
              queuedPointerCaptures.get(pointerId) || null,
              blockedOn,
              domEventName,
              eventSystemFlags,
              targetContainer,
              nativeEvent
            )
          ), !0;
      }
      return !1;
    }
    function attemptExplicitHydrationTarget(queuedTarget) {
      var targetInst = getClosestInstanceFromNode(queuedTarget.target);
      if (targetInst !== null) {
        var nearestMounted = getNearestMountedFiber(targetInst);
        if (nearestMounted !== null) {
          if (targetInst = nearestMounted.tag, targetInst === 13) {
            if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), targetInst !== null) {
              queuedTarget.blockedOn = targetInst, runWithPriority(queuedTarget.priority, function() {
                attemptHydrationAtCurrentPriority(nearestMounted);
              });
              return;
            }
          } else if (targetInst === 31) {
            if (targetInst = getActivityInstanceFromFiber(nearestMounted), targetInst !== null) {
              queuedTarget.blockedOn = targetInst, runWithPriority(queuedTarget.priority, function() {
                attemptHydrationAtCurrentPriority(nearestMounted);
              });
              return;
            }
          } else if (targetInst === 3 && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
            queuedTarget.blockedOn = nearestMounted.tag === 3 ? nearestMounted.stateNode.containerInfo : null;
            return;
          }
        }
      }
      queuedTarget.blockedOn = null;
    }
    function attemptReplayContinuousQueuedEvent(queuedEvent) {
      if (queuedEvent.blockedOn !== null) return !1;
      for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length; ) {
        var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
        if (nextBlockedOn === null) {
          nextBlockedOn = queuedEvent.nativeEvent;
          var nativeEventClone = new nextBlockedOn.constructor(
            nextBlockedOn.type,
            nextBlockedOn
          );
          currentReplayingEvent = nativeEventClone, nextBlockedOn.target.dispatchEvent(nativeEventClone), currentReplayingEvent = null;
        } else
          return targetContainers = getInstanceFromNode(nextBlockedOn), targetContainers !== null && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, !1;
        targetContainers.shift();
      }
      return !0;
    }
    function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
      attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
    }
    function replayUnblockedEvents() {
      hasScheduledReplayAttempt = !1, queuedFocus !== null && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null), queuedDrag !== null && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null), queuedMouse !== null && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null), queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap), queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
    }
    function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
      queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = !0, Scheduler.unstable_scheduleCallback(
        Scheduler.unstable_NormalPriority,
        replayUnblockedEvents
      )));
    }
    var lastScheduledReplayQueue = null;
    function scheduleReplayQueueIfNeeded(formReplayingQueue) {
      lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(
        Scheduler.unstable_NormalPriority,
        function() {
          lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
          for (var i = 0; i < formReplayingQueue.length; i += 3) {
            var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
            if (typeof submitterOrAction != "function") {
              if (findInstanceBlockingTarget(submitterOrAction || form) === null)
                continue;
              break;
            }
            var formInst = getInstanceFromNode(form);
            formInst !== null && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(
              formInst,
              {
                pending: !0,
                data: formData,
                method: form.method,
                action: submitterOrAction
              },
              submitterOrAction,
              formData
            ));
          }
        }
      ));
    }
    function retryIfBlockedOn(unblocked) {
      function unblock(queuedEvent) {
        return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
      }
      queuedFocus !== null && scheduleCallbackIfUnblocked(queuedFocus, unblocked), queuedDrag !== null && scheduleCallbackIfUnblocked(queuedDrag, unblocked), queuedMouse !== null && scheduleCallbackIfUnblocked(queuedMouse, unblocked), queuedPointers.forEach(unblock), queuedPointerCaptures.forEach(unblock);
      for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
        var queuedTarget = queuedExplicitHydrationTargets[i];
        queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
      }
      for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], i.blockedOn === null); )
        attemptExplicitHydrationTarget(i), i.blockedOn === null && queuedExplicitHydrationTargets.shift();
      if (i = (unblocked.ownerDocument || unblocked).$$reactFormReplay, i != null)
        for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
          var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
          if (typeof submitterOrAction == "function")
            formProps || scheduleReplayQueueIfNeeded(i);
          else if (formProps) {
            var action = null;
            if (submitterOrAction && submitterOrAction.hasAttribute("formAction")) {
              if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null)
                action = formProps.formAction;
              else if (findInstanceBlockingTarget(form) !== null) continue;
            } else action = formProps.action;
            typeof action == "function" ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3), scheduleReplayQueueIfNeeded(i);
          }
        }
    }
    function defaultOnDefaultTransitionIndicator() {
      function handleNavigate(event) {
        event.canIntercept && event.info === "react-transition" && event.intercept({
          handler: function() {
            return new Promise(function(resolve) {
              return pendingResolve = resolve;
            });
          },
          focusReset: "manual",
          scroll: "manual"
        });
      }
      function handleNavigateComplete() {
        pendingResolve !== null && (pendingResolve(), pendingResolve = null), isCancelled || setTimeout(startFakeNavigation, 20);
      }
      function startFakeNavigation() {
        if (!isCancelled && !navigation.transition) {
          var currentEntry = navigation.currentEntry;
          currentEntry && currentEntry.url != null && navigation.navigate(currentEntry.url, {
            state: currentEntry.getState(),
            info: "react-transition",
            history: "replace"
          });
        }
      }
      if (typeof navigation == "object") {
        var isCancelled = !1, pendingResolve = null;
        return navigation.addEventListener("navigate", handleNavigate), navigation.addEventListener("navigatesuccess", handleNavigateComplete), navigation.addEventListener("navigateerror", handleNavigateComplete), setTimeout(startFakeNavigation, 100), function() {
          isCancelled = !0, navigation.removeEventListener("navigate", handleNavigate), navigation.removeEventListener("navigatesuccess", handleNavigateComplete), navigation.removeEventListener("navigateerror", handleNavigateComplete), pendingResolve !== null && (pendingResolve(), pendingResolve = null);
        };
      }
    }
    function ReactDOMRoot(internalRoot) {
      this._internalRoot = internalRoot;
    }
    ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
      var root2 = this._internalRoot;
      if (root2 === null) throw Error(formatProdErrorMessage(409));
      var current = root2.current, lane = requestUpdateLane();
      updateContainerImpl(current, lane, children, root2, null, null);
    };
    ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
      var root2 = this._internalRoot;
      if (root2 !== null) {
        this._internalRoot = null;
        var container = root2.containerInfo;
        updateContainerImpl(root2.current, 2, null, root2, null, null), flushSyncWork$1(), container[internalContainerInstanceKey] = null;
      }
    };
    function ReactDOMHydrationRoot(internalRoot) {
      this._internalRoot = internalRoot;
    }
    ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
      if (target) {
        var updatePriority = resolveUpdatePriority();
        target = { blockedOn: null, target, priority: updatePriority };
        for (var i = 0; i < queuedExplicitHydrationTargets.length && updatePriority !== 0 && updatePriority < queuedExplicitHydrationTargets[i].priority; i++) ;
        queuedExplicitHydrationTargets.splice(i, 0, target), i === 0 && attemptExplicitHydrationTarget(target);
      }
    };
    var isomorphicReactPackageVersion$jscomp$inline_1840 = React.version;
    if (isomorphicReactPackageVersion$jscomp$inline_1840 !== "19.2.8")
      throw Error(
        formatProdErrorMessage(
          527,
          isomorphicReactPackageVersion$jscomp$inline_1840,
          "19.2.8"
        )
      );
    ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
      var fiber = componentOrElement._reactInternals;
      if (fiber === void 0)
        throw typeof componentOrElement.render == "function" ? Error(formatProdErrorMessage(188)) : (componentOrElement = Object.keys(componentOrElement).join(","), Error(formatProdErrorMessage(268, componentOrElement)));
      return componentOrElement = findCurrentFiberUsingSlowPath(fiber), componentOrElement = componentOrElement !== null ? findCurrentHostFiberImpl(componentOrElement) : null, componentOrElement = componentOrElement === null ? null : componentOrElement.stateNode, componentOrElement;
    };
    var internals$jscomp$inline_2347 = {
      bundleType: 0,
      version: "19.2.8",
      rendererPackageName: "react-dom",
      currentDispatcherRef: ReactSharedInternals,
      reconcilerVersion: "19.2.8"
    };
    if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && (hook$jscomp$inline_2348 = __REACT_DEVTOOLS_GLOBAL_HOOK__, !hook$jscomp$inline_2348.isDisabled && hook$jscomp$inline_2348.supportsFiber))
      try {
        rendererID = hook$jscomp$inline_2348.inject(
          internals$jscomp$inline_2347
        ), injectedHook = hook$jscomp$inline_2348;
      } catch {
      }
    var hook$jscomp$inline_2348;
    exports.createRoot = function(container, options2) {
      if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
      var isStrictMode = !1, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
      return options2 != null && (options2.unstable_strictMode === !0 && (isStrictMode = !0), options2.identifierPrefix !== void 0 && (identifierPrefix = options2.identifierPrefix), options2.onUncaughtError !== void 0 && (onUncaughtError = options2.onUncaughtError), options2.onCaughtError !== void 0 && (onCaughtError = options2.onCaughtError), options2.onRecoverableError !== void 0 && (onRecoverableError = options2.onRecoverableError)), options2 = createFiberRoot(
        container,
        1,
        !1,
        null,
        null,
        isStrictMode,
        identifierPrefix,
        null,
        onUncaughtError,
        onCaughtError,
        onRecoverableError,
        defaultOnDefaultTransitionIndicator
      ), container[internalContainerInstanceKey] = options2.current, listenToAllSupportedEvents(container), new ReactDOMRoot(options2);
    };
    exports.hydrateRoot = function(container, initialChildren, options2) {
      if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
      var isStrictMode = !1, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError, formState = null;
      return options2 != null && (options2.unstable_strictMode === !0 && (isStrictMode = !0), options2.identifierPrefix !== void 0 && (identifierPrefix = options2.identifierPrefix), options2.onUncaughtError !== void 0 && (onUncaughtError = options2.onUncaughtError), options2.onCaughtError !== void 0 && (onCaughtError = options2.onCaughtError), options2.onRecoverableError !== void 0 && (onRecoverableError = options2.onRecoverableError), options2.formState !== void 0 && (formState = options2.formState)), initialChildren = createFiberRoot(
        container,
        1,
        !0,
        initialChildren,
        options2 ?? null,
        isStrictMode,
        identifierPrefix,
        formState,
        onUncaughtError,
        onCaughtError,
        onRecoverableError,
        defaultOnDefaultTransitionIndicator
      ), initialChildren.context = getContextForSubtree(null), options2 = initialChildren.current, isStrictMode = requestUpdateLane(), isStrictMode = getBumpedLaneForHydrationByLane(isStrictMode), identifierPrefix = createUpdate(isStrictMode), identifierPrefix.callback = null, enqueueUpdate(options2, identifierPrefix, isStrictMode), options2 = isStrictMode, initialChildren.current.lanes = options2, markRootUpdated$1(initialChildren, options2), ensureRootIsScheduled(initialChildren), container[internalContainerInstanceKey] = initialChildren.current, listenToAllSupportedEvents(container), new ReactDOMHydrationRoot(initialChildren);
    };
    exports.version = "19.2.8";
  }
});

// ../../../../../opt/npm-tools/node_modules/react-dom/client.js
var require_client = __commonJS({
  "../../../../../opt/npm-tools/node_modules/react-dom/client.js"(exports, module) {
    "use strict";
    function checkDCE() {
      if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
        } catch (err) {
          console.error(err);
        }
    }
    checkDCE(), module.exports = require_react_dom_client_production();
  }
});

// ../../../../../opt/npm-tools/node_modules/react/cjs/react-jsx-runtime.production.js
var require_react_jsx_runtime_production = __commonJS({
  "../../../../../opt/npm-tools/node_modules/react/cjs/react-jsx-runtime.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element"), REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
    function jsxProd(type, config, maybeKey) {
      var key = null;
      if (maybeKey !== void 0 && (key = "" + maybeKey), config.key !== void 0 && (key = "" + config.key), "key" in config) {
        maybeKey = {};
        for (var propName in config)
          propName !== "key" && (maybeKey[propName] = config[propName]);
      } else maybeKey = config;
      return config = maybeKey.ref, {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: config !== void 0 ? config : null,
        props: maybeKey
      };
    }
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.jsx = jsxProd;
    exports.jsxs = jsxProd;
  }
});

// ../../../../../opt/npm-tools/node_modules/react/jsx-runtime.js
var require_jsx_runtime = __commonJS({
  "../../../../../opt/npm-tools/node_modules/react/jsx-runtime.js"(exports, module) {
    "use strict";
    module.exports = require_react_jsx_runtime_production();
  }
});

// <stdin>
var import_client = __toESM(require_client());

// src/pages/UIKit.tsx
var import_react5 = __toESM(require_react());

// src/components/CourseChatComposer.tsx
var import_jsx_runtime = __toESM(require_jsx_runtime()), SEND_MARK = ["M543.609 639.667L490.537 546.456L468.444 585.304L543.609 717.477V639.667Z", "M489.786 545.199L438.209 453.966H393.861L467.788 584.09L489.786 545.199Z", "M384.525 360.512L436.994 452.791L393.091 452.811L319.18 322.035L384.525 360.512Z", "M319.922 320.841L385.231 358.858H489.638L468.408 320.815L319.922 320.841Z", "M469.854 320.81L491.695 358.618L596.337 358.912L618.433 320.801L469.854 320.81Z", "M703.129 359.011L598.207 358.965L619.983 321.06L767.697 321.125L703.129 359.011Z", "M702.54 360.827L650.501 452.677L695.338 452.697L769.614 321.531L702.54 360.827Z", "M598.155 544.433L620.701 584.062L694.724 453.922L649.575 453.972L598.155 544.433Z", "M544.819 639.162L597.407 545.611L619.959 585.522L544.819 717.812V639.162Z", "M543.946 567.149L511.486 510.031L491.755 544.962L543.946 636.825V567.149Z", "M510.857 508.805L479.79 454.184H440.322L490.965 543.644L510.857 508.805Z", "M479.052 452.892L447.096 396.758L387.857 362.23L439.599 453.267L479.052 452.892Z", "M389.427 361.072L447.673 395.597L511.235 395.595L491.23 360.678L389.427 361.072Z", "M512.836 395.557L576.043 395.537L595.834 360.751H492.923L512.836 395.557Z", "M577.573 395.548L641.433 395.482L700.284 360.835H597.379L577.573 395.548Z", "M641.979 396.644L609.958 452.951L649.135 452.858L700.736 362.59L641.979 396.644Z", "M578.24 508.803L597.734 543.266L648.408 454.174L609.263 454.131L578.24 508.803Z", "M545.483 567.025L577.45 510.047L597.043 544.548L545.483 635.215V567.025Z", "M543.157 496.408L530.886 474.893L511.632 508.976L543.157 564.23V496.408Z", "M510.799 507.831L530.268 473.478L519.428 454.358L480.586 454.341L510.799 507.831Z", "M506.749 432.127L518.606 453.09L479.871 453.107L448.64 398.108L506.749 432.127Z", "M507.208 431.026L530.649 431.016L511.365 397.077L449.27 397.105L507.208 431.026Z", "M512.645 397.101L531.982 430.989H555.007L574.428 397.101H512.645Z", "M580.435 431.079L556.539 431.069L575.922 397.106L638.353 397.134L580.435 431.079Z", "M580.705 432.287L568.987 453.102L607.741 453.119L638.937 398.141L580.705 432.287Z", "M576.766 507.787L557.383 473.503L568.216 454.334L607.09 454.317L576.766 507.787Z", "M544.716 496.337L556.648 474.865L575.81 509.007L544.716 564.007V496.337Z"];
function SendMark() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { className: "cc-mark", viewBox: "281.493 192.704 526.108 526.108", preserveAspectRatio: "xMidYMid meet", width: 22, height: 22, "aria-hidden": "true", fill: "#f8f8f8", stroke: "#f8f8f8", children: SEND_MARK.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d, fill: "#f8f8f8", stroke: "#f8f8f8" }, d)) });
}
function CourseChatComposer(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { className: "cc-form", onSubmit: (e) => {
    e.preventDefault(), p.onSubmit();
  }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { ref: p.box, className: "cc-in", value: p.text, maxLength: p.maxLength, placeholder: p.placeholder, "aria-label": p.label, rows: 1, onChange: (e) => p.onText(e.target.value), onKeyDown: (e) => {
      e.key === "Enter" && !e.shiftKey && (e.preventDefault(), p.onSubmit());
    } }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "cc-go", disabled: p.text.trim().length < 1, "aria-label": p.sendLabel, title: p.sendLabel, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SendMark, {}) })
  ] });
}

// src/components/UniversalSpecViewer.tsx
var import_react = __toESM(require_react());

// src/lib/kitMetal.ts
var KIT_METAL = {
  token: "#f8f8f8",
  tokenDim: "#c8d0da",
  tokenDark: "#a8b0ba",
  bg: "#000000",
  sendPx: 36,
  tabHPx: 36,
  beamDurationS: 3.2,
  lawShell: "apps/website/specs/theme/lesson_shell.t27",
  lawChat: "apps/website/specs/chat/course-chat.t27",
  lawBridge: "apps/website/specs/theme/lesson_t27f_bridge.t27",
  hostCss: "apps/website/public/widgets/lesson-shell.css"
}, KIT_METAL_MARK_STOPS = [
  { offset: "0%", color: "#2a2a2a" },
  { offset: "18%", color: "#a8b0ba" },
  { offset: "32%", color: "#f8f8f8" },
  { offset: "48%", color: "#c8d0da" },
  { offset: "62%", color: "#e8eef6" },
  { offset: "78%", color: "#2a2a2a" },
  { offset: "88%", color: "#d5deea" },
  { offset: "100%", color: "#f8f8f8" }
], MFX_CONIC = "conic-gradient(from var(--ba),#2a2a2a 0deg,#a8b0ba 48deg,#f8f8f8 78deg,#c8d0da 112deg,#e8eef6 146deg,#2a2a2a 210deg,#d5deea 300deg,#2a2a2a 360deg)", MFX_BEAM_CSS = `@property --ba{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes mfxBeam{to{--ba:360deg}}
@keyframes kitMetalSheen{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
.kit-metal-mark{display:block;overflow:visible}
.kit-metal-mark .kit-metal-sheen{transform-origin:544.547px 455.758px;animation:kitMetalSheen ${KIT_METAL.beamDurationS}s linear infinite}
@media (prefers-reduced-motion:reduce){.uikit-mfx,.kit-mfx{animation:none!important}.kit-metal-mark .kit-metal-sheen{animation:none!important}}`;
function ensureLessonMetalCss() {
  if (typeof document > "u" || document.getElementById("kit-lesson-mfx")) return;
  let s = document.createElement("style");
  s.id = "kit-lesson-mfx", s.textContent = MFX_BEAM_CSS, document.head.appendChild(s);
}

// src/components/UniversalSpecViewer.tsx
var import_jsx_runtime2 = __toESM(require_jsx_runtime()), CORPUS_SPEC = /^specs\/[A-Za-z0-9_\-/.]+\.t27$/, KIT_LAW_SPEC = "specs/t27f/ui_kit.t27";
async function playEmbedSrc(specPath) {
  let path2 = CORPUS_SPEC.test(specPath) ? specPath : KIT_LAW_SPEC, aliased = path2 !== specPath;
  if (CORPUS_SPEC.test(specPath))
    try {
      let r = await fetch("t27/files/" + specPath, { method: "HEAD" });
      r.ok || (r = await fetch("t27/files/" + specPath, { method: "GET", headers: { Range: "bytes=0-0" } })), r.ok || r.status === 206 || (path2 = KIT_LAW_SPEC, aliased = !0);
    } catch {
      path2 = KIT_LAW_SPEC, aliased = !0;
    }
  return { src: "play/embed.html?" + new URLSearchParams({ spec: path2, tab: "compile", autoplay: "1" }).toString(), note: aliased ? `${specPath} \u2192 ${path2}` : path2 };
}
function UniversalSpecViewer({ specPath = KIT_LAW_SPEC, height = 520, fill, width = "min(920px, 100%)", style, testId = "spec-viewer" }) {
  let [src, setSrc] = (0, import_react.useState)(""), [note, setNote] = (0, import_react.useState)("");
  return (0, import_react.useEffect)(() => {
    ensureLessonMetalCss();
  }, []), (0, import_react.useEffect)(() => {
    let cancel = !1;
    return (async () => {
      let { src: s, note: n } = await playEmbedSrc(specPath);
      cancel || (setSrc(s), setNote(n));
    })(), () => {
      cancel = !0;
    };
  }, [specPath]), /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      "data-testid": testId,
      className: "uikit-mfx kit-mfx",
      style: {
        position: "relative",
        isolation: "isolate",
        background: `linear-gradient(#000,#000) padding-box, ${MFX_CONIC} border-box`,
        color: KIT_METAL.token,
        border: "2px solid transparent",
        borderRadius: 16,
        animation: `mfxBeam ${KIT_METAL.beamDurationS}s linear infinite`,
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.55)",
        fontFamily: "Outfit, system-ui, sans-serif",
        cursor: "default",
        width,
        ...fill ? { flex: 1, minHeight: 0, minWidth: 0 } : { height },
        padding: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        ...style
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { flex: "none", padding: "6px 12px", font: "500 11px/16px ui-monospace, monospace", color: "rgba(251,251,251,0.55)" }, children: note || "\u2026" }),
        src && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("iframe", { title: "Universal Spec viewer", src, style: { flex: 1, width: "100%", border: 0, background: "transparent" } })
      ]
    }
  );
}

// src/lib/courseChat.gen.ts
var CHAT_TITLE = "Course helper", CHAT_HINT = "Ask about this lesson. Nothing you type is stored.", CHAT_PLACEHOLDER = "Ask a question", CHAT_SEND = "Send";
var CHAT_AVATAR = "ghashtag-avatar.jpg";
var CHAT_SEND_BG = "#000", CHAT_SEND_MARK = "#f8f8f8", CHAT_CSS = ".course-main:has(.cc){padding-right:360px}.cc{position:fixed;top:0;right:0;width:320px;height:100dvh;max-height:100dvh;display:flex;flex-direction:column;background:#000;color:#f2f2f2;border:1px solid #fff;z-index:30;font-family:var(--font)}.cc-head{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #fff;min-width:0}.cc-av-btn{display:flex;flex:none;align-items:center;justify-content:center;padding:0;margin:0;background:none;border:0;border-radius:50%;cursor:pointer}.cc-av-btn:focus-visible{outline:2px solid #fff;outline-offset:2px}.cc-av{display:block;flex:none;width:52px;height:52px;border-radius:50%;object-fit:cover;border:1px solid #fff;pointer-events:none}.cc-title{flex:1;margin:0;color:#fbfbfb;font:600 13px/1 ui-sans-serif,system-ui,sans-serif;letter-spacing:-0.5px;text-transform:none}.cc-x{display:none;background:none;border:0;color:#f2f2f2;font:inherit;cursor:pointer}.cc-hint{font:inherit;font-size:12px;color:#8a8a8a;margin:0;padding:8px 12px 0}.cc-log{flex:1;min-height:0;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.45}.cc-m{margin:0;padding:8px 10px;border:1px solid #333;white-space:pre-wrap;overflow-wrap:anywhere}.cc-you{border-color:#fff;align-self:flex-end}.cc-off{color:#8a8a8a;border-style:dashed}.cc-form{display:flex;align-items:center;gap:4px;margin:10px 12px 12px;padding:4px 4px 4px 16px;box-sizing:border-box;border:1px solid #fff;border-radius:999px;background:#000}.cc-in{flex:1;min-width:0;height:36px;min-height:36px;max-height:36px;resize:none;overflow:hidden;background:transparent;color:#f2f2f2;border:0;border-radius:0;padding:0;box-sizing:border-box;font:inherit;font-size:15px;line-height:36px;outline:0}.cc-in::placeholder{line-height:36px;opacity:.55;color:#a6a6a6}.cc-in:hover,.cc-in:focus,.cc-in:focus-visible{outline:none;box-shadow:none;border:0;-webkit-appearance:none;appearance:none}.cc-form:focus-within{border-color:#ffffff73}.cc-go{flex:none;position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;min-width:36px;min-height:36px;padding:0;border:0;border-radius:50%;background:#000;color:#f8f8f8;cursor:pointer;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}.cc-go::before{content:'';position:absolute;inset:0;border-radius:50%;background:#000;background-image:linear-gradient(180deg,#000 0%,#000 100%);z-index:0;pointer-events:none}.cc-go::after{content:'';position:absolute;inset:1px;border-radius:50%;background:#000;box-shadow:inset 0 1px 0 rgba(255,255,255,.28);z-index:1;pointer-events:none}.cc-go:hover:not(:disabled){box-shadow:inset 0 0 0 1px rgba(255,255,255,.4)}.cc-go:focus-visible{outline:1px solid rgba(255,255,255,.5);outline-offset:2px}.cc-go svg{position:relative;z-index:2;fill:#f8f8f8;stroke:#f8f8f8;color:#f8f8f8}.cc-go svg,.cc-go img{display:block;width:22px;height:22px;object-fit:contain;fill:#f8f8f8;stroke:#f8f8f8;color:#f8f8f8}.cc-go svg path{fill:#f8f8f8;stroke:#f8f8f8}.cc-go:disabled{background:#000;color:#f8f8f8;opacity:1;cursor:default}.cc-go:disabled svg,.cc-go:disabled svg path{fill:#f8f8f8;stroke:#f8f8f8;color:#f8f8f8;opacity:1}.cc-open{display:none}.cc-ctx{flex:none;min-width:0;font:500 10px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#a3a3a3;border:1px solid #ffffff33;border-radius:5px;padding:3px 6px;letter-spacing:.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}";
var CHAT_CSS_GLASS = ":root{--chat-glass-bg:#000000d1;--chat-glass-blur:blur(18px);--chat-glass-in-bg:#00000066;--chat-glass-border:#ffffff59;--chat-glass-muted:#a3a3a3}.cc{background:var(--chat-glass-bg);-webkit-backdrop-filter:var(--chat-glass-blur);backdrop-filter:var(--chat-glass-blur);border-color:var(--chat-glass-border)}.cc-m{border-color:#ffffff33}.cc-you{border-color:#fff}.cc-form{background:var(--chat-glass-in-bg);border-color:transparent}.cc-in{background:transparent}.cc-hint,.cc-off{color:var(--chat-glass-muted)}@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.cc,.cc-form{background:#000}}@media (prefers-reduced-transparency:reduce){.cc,.cc-form{background:#000;-webkit-backdrop-filter:none;backdrop-filter:none}}.cc{border-color:rgba(44,47,54,.52);color:#d8d8d8;box-shadow:inset 0 0 50px rgba(255,255,255,.02)}.cc-head{border-bottom-color:rgba(44,47,54,.65)}.cc-m{border-radius:14px;background:rgba(29,29,29,.72);border-color:rgba(44,47,54,.72);box-shadow:inset 0 0 28px rgba(255,255,255,.03);color:#d8d8d8}.cc-you{background:rgba(0,0,0,.55);border-color:rgba(255,255,255,.28);color:#f2f2f2}.cc-form{position:relative;isolation:isolate;background:rgba(29,29,29,.55);border-color:transparent;box-shadow:inset 0 0 40px rgba(255,255,255,.03),inset 0 0 0 1px rgba(44,47,54,.52)}.cc-in{position:relative;z-index:3}.cc-form::before{content:'';position:absolute;inset:0;border-radius:999px;padding:1px;pointer-events:none;z-index:2;background:conic-gradient(from var(--ba),transparent 0% 58%,#288cff 66%,#fff 72%,#f032b4 78%,#32c850 84%,transparent 92% 100%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:ccBeam 4.8s linear infinite}.cc-embed-frame .cc-m{background:rgba(29,29,29,.72);border-radius:14px;border-color:rgba(44,47,54,.72);box-shadow:inset 0 0 28px rgba(255,255,255,.03);color:#d8d8d8}.cc-embed-frame .cc-you{background:rgba(0,0,0,.55);border-color:rgba(255,255,255,.28);color:#f2f2f2}.cc-embed-frame .cc-form{background:rgba(29,29,29,.55);border-color:transparent}.cc-embed-frame .cc-form:focus-within{border-color:transparent}.cc-embed-frame .cc-log{background:rgba(0,0,0,0.28)}@property --ba{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes ccBeam{to{--ba:360deg}}@media (prefers-reduced-motion:reduce){.cc-form::before,.cc-go::before{animation:none!important}}";
var __NOT_EMITTED__ = Object.freeze([]);

// src/lib/kitChat.ts
var KIT_CHAT = {
  insetPx: 16,
  radiusPx: 16,
  sendBg: CHAT_SEND_BG,
  sendMark: CHAT_SEND_MARK,
  avatar: CHAT_AVATAR,
  title: CHAT_TITLE,
  hint: CHAT_HINT,
  placeholder: CHAT_PLACEHOLDER,
  send: CHAT_SEND,
  msgMax: 600,
  law: "apps/website/specs/chat/course-chat.t27",
  composer: "apps/website/src/components/CourseChatComposer.tsx"
}, KIT_CHAT_HOST_CSS = `
.kit-chat-host{position:relative;width:100%;max-width:340px;min-height:420px;border-radius:${16}px;overflow:hidden}
.kit-chat-host .cc{position:relative!important;inset:auto!important;top:auto!important;right:auto!important;bottom:auto!important;left:auto!important;width:100%!important;height:100%!important;min-height:420px;z-index:1;border-radius:${16}px}
.kit-chat-host .cc-x,.kit-chat-host .cc-open{display:none!important}
.kit-chat-story{width:100%;max-width:360px}
`;
function ensureCourseChatCss() {
  if (typeof document > "u" || document.getElementById("kit-course-chat-css")) return;
  let s = document.createElement("style");
  s.id = "kit-course-chat-css", s.textContent = `${CHAT_CSS}
${CHAT_CSS_GLASS}
${KIT_CHAT_HOST_CSS}`, document.head.appendChild(s);
}

// src/lib/kitAgent.tsx
var import_react2 = __toESM(require_react());

// src/lib/kitTokens.ts
var KIT = {
  bg: "#000000",
  ink: "#FFFFFF",
  muted: "#888888",
  metal: "#F8F8F8",
  metalDark: "#C8C8C8",
  dust: "#B0B0B0",
  border: "rgba(255,255,255,0.08)",
  cardBorder: "#333333",
  surface: "#0A0A0A",
  surfaceInput: "#1A1A1A",
  glassBg: "#000000d1",
  glassBlurPx: 18,
  sendPx: 36,
  hostInsetPx: 16,
  hostRadiusPx: 16,
  tabHPx: 36,
  beamDurationS: 3.2,
  forbidGreen: "#00FF88",
  forbidGold: "#FFD700",
  font: "Outfit, system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
}, KIT_CSS_VARS = {
  "--bg": KIT.bg,
  "--accent": KIT.metal,
  "--accent-dark": KIT.metalDark,
  "--text": KIT.ink,
  "--muted": KIT.muted,
  "--border": KIT.border,
  "--golden": KIT.dust,
  "--kit-metal": KIT.metal,
  "--kit-dust": KIT.dust
}, PT = {
  text: "Heading 1",
  fontSize: 64,
  particleSize: 1.6,
  density: 1,
  drift: 0,
  scatter: 48,
  loadDuration: 1,
  morphDuration: 1.4,
  magnetic: 0.35,
  magneticRadius: 100,
  color: KIT.metal,
  as: "h1"
};

// src/lib/kitAgent.gen.ts
var AGENT_KIT_LAWS = ["SSOT", "MINIMAL", "SHIMMER", "BEAM_PHASE", "REDUCED_MOTION", "ATTRIBUTION", "CHECKPOINT", "CONTEXT_HONEST", "LEDGER", "PERMISSION_SCOPE", "FROZEN"], AGENT_KIT_COMPONENTS = [
  {
    id: "agent_state_dot",
    wave: 0,
    kind: "atom",
    states: [
      "done",
      "warning",
      "ongoing",
      "error",
      "idle"
    ],
    actions: [],
    from: "dsh"
  },
  {
    id: "agent_pill",
    wave: 0,
    kind: "atom",
    states: [
      "active"
    ],
    actions: [],
    from: "dsh"
  },
  {
    id: "agent_tag",
    wave: 0,
    kind: "atom",
    states: [
      "neutral",
      "metal",
      "warn",
      "error"
    ],
    actions: [],
    from: "dsh"
  },
  {
    id: "agent_glyph",
    wave: 0,
    kind: "atom",
    states: [
      "preparing",
      "start",
      "result"
    ],
    actions: [],
    from: "dsh"
  },
  {
    id: "agent_shimmer",
    wave: 0,
    kind: "atom",
    states: [
      "running",
      "settled"
    ],
    actions: [],
    from: "wensity-law"
  },
  {
    id: "agent_status",
    wave: 0,
    kind: "molecule",
    states: [
      "running",
      "settled"
    ],
    actions: [],
    from: "hermes"
  },
  {
    id: "agent_tool_call",
    wave: 0,
    kind: "molecule",
    states: [
      "preparing",
      "start",
      "result"
    ],
    actions: [
      "expand",
      "collapse"
    ],
    from: "dsh"
  },
  {
    id: "agent_tool_tree",
    wave: 0,
    kind: "molecule",
    states: [
      "preparing",
      "start",
      "result"
    ],
    actions: [],
    from: "dsh"
  },
  {
    id: "agent_terminal",
    wave: 0,
    kind: "molecule",
    states: [
      "exit0",
      "exitN"
    ],
    actions: [
      "expand",
      "collapse"
    ],
    from: "assistant-ui"
  },
  {
    id: "agent_perm_mode",
    wave: 0,
    kind: "molecule",
    states: [
      "manual",
      "acceptEdits",
      "plan",
      "auto"
    ],
    actions: [],
    from: "claude-code"
  },
  {
    id: "agent_plan",
    wave: 0,
    kind: "molecule",
    states: [
      "done",
      "ongoing",
      "idle"
    ],
    actions: [],
    from: "dsh"
  },
  {
    id: "agent_subagent",
    wave: 0,
    kind: "molecule",
    states: [
      "ongoing",
      "done",
      "error"
    ],
    actions: [],
    from: "dsh"
  },
  {
    id: "agent_session",
    wave: 0,
    kind: "molecule",
    states: [
      "unread",
      "read",
      "failed"
    ],
    actions: [],
    from: "dsh"
  },
  {
    id: "agent_scene",
    wave: 0,
    kind: "composition",
    states: [
      "running"
    ],
    actions: [],
    from: "trinity"
  },
  {
    id: "agent_checkpoint",
    wave: 1,
    kind: "molecule",
    states: [
      "current",
      "past",
      "abandoned"
    ],
    actions: [
      "restore",
      "fork",
      "replay"
    ],
    from: "smithers-pattern"
  },
  {
    id: "agent_rewind_graph",
    wave: 1,
    kind: "molecule",
    states: [
      "live",
      "abandoned"
    ],
    actions: [
      "rewind"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_context_meter",
    wave: 1,
    kind: "molecule",
    states: [
      "open",
      "compact"
    ],
    actions: [
      "compact"
    ],
    from: "ai-patterns"
  },
  {
    id: "agent_diff_hunk",
    wave: 1,
    kind: "molecule",
    states: [
      "open",
      "kept",
      "undone",
      "applied"
    ],
    actions: [
      "keep",
      "undo",
      "apply"
    ],
    from: "ai-patterns"
  },
  {
    id: "agent_review_queue",
    wave: 1,
    kind: "molecule",
    states: [
      "pending",
      "resolved"
    ],
    actions: [
      "approve",
      "edit",
      "reject",
      "skip"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_queue",
    wave: 1,
    kind: "molecule",
    states: [
      "queued",
      "sending"
    ],
    actions: [],
    from: "smithers-pattern"
  },
  {
    id: "agent_citation",
    wave: 1,
    kind: "molecule",
    states: [
      "closed",
      "open"
    ],
    actions: [
      "open",
      "quote"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_ledger",
    wave: 1,
    kind: "molecule",
    states: [
      "held",
      "undone"
    ],
    actions: [
      "undo"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_permission_request",
    wave: 1,
    kind: "molecule",
    states: [
      "pending",
      "granted_once",
      "granted_hour",
      "granted_always",
      "revoked"
    ],
    actions: [
      "grant",
      "revoke"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_approval_card",
    wave: 1,
    kind: "molecule",
    states: [
      "pending",
      "allowed",
      "rejected"
    ],
    actions: [
      "allow",
      "reject",
      "always"
    ],
    from: "dsh+review"
  },
  {
    id: "agent_run_controls",
    wave: 1,
    kind: "molecule",
    states: [
      "running",
      "stopped"
    ],
    actions: [
      "stop",
      "resume",
      "retry",
      "steer",
      "queue"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_decision_card",
    wave: 1,
    kind: "molecule",
    states: [
      "open",
      "answered"
    ],
    actions: [
      "answer"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_thinking_loader",
    wave: 1,
    kind: "molecule",
    states: [
      "thinking"
    ],
    actions: [],
    from: "affectui-pattern"
  },
  {
    id: "agent_activity_log",
    wave: 1,
    kind: "molecule",
    states: [
      "live",
      "settled"
    ],
    actions: [],
    from: "affectui-pattern"
  },
  {
    id: "agent_usage",
    wave: 2,
    kind: "molecule",
    states: [],
    actions: [
      "compact"
    ],
    from: "smithers-pattern"
  },
  {
    id: "agent_context_compaction",
    wave: 2,
    kind: "molecule",
    states: [
      "open",
      "compacted"
    ],
    actions: [
      "compact",
      "unfold"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_trace_waterfall",
    wave: 2,
    kind: "molecule",
    states: [],
    actions: [],
    from: "affectui-pattern"
  },
  {
    id: "agent_test_results",
    wave: 2,
    kind: "molecule",
    states: [
      "pass",
      "fail"
    ],
    actions: [
      "stack"
    ],
    from: "smithers-pattern"
  },
  {
    id: "agent_commit",
    wave: 2,
    kind: "molecule",
    states: [
      "signed",
      "unsigned"
    ],
    actions: [],
    from: "smithers-pattern"
  },
  {
    id: "agent_inbox",
    wave: 2,
    kind: "molecule",
    states: [
      "ongoing",
      "done",
      "warning",
      "error"
    ],
    actions: [],
    from: "affectui-pattern"
  },
  {
    id: "agent_running_now",
    wave: 2,
    kind: "molecule",
    states: [
      "running"
    ],
    actions: [],
    from: "affectui-pattern"
  },
  {
    id: "agent_recap",
    wave: 2,
    kind: "molecule",
    states: [
      "needs_you",
      "failed",
      "done"
    ],
    actions: [
      "review"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_memory_panel",
    wave: 2,
    kind: "molecule",
    states: [
      "held",
      "forgotten",
      "paused"
    ],
    actions: [
      "edit",
      "pause",
      "forget"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_autonomy_dial",
    wave: 2,
    kind: "molecule",
    states: [
      "self",
      "ask"
    ],
    actions: [
      "act",
      "ask"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_steering",
    wave: 2,
    kind: "molecule",
    states: [],
    actions: [
      "apply",
      "interrupt"
    ],
    from: "affectui-pattern"
  },
  {
    id: "agent_sources",
    wave: 2,
    kind: "molecule",
    states: [],
    actions: [],
    from: "smithers-pattern"
  },
  {
    id: "agent_activity_timeline",
    wave: 2,
    kind: "molecule",
    states: [],
    actions: [],
    from: "smithers-pattern"
  }
], AGENT_KIT_IDS = AGENT_KIT_COMPONENTS.map((x) => x.id), AGENT_KIT_BY_WAVE = {
  0: AGENT_KIT_COMPONENTS.filter((x) => x.wave === 0),
  1: AGENT_KIT_COMPONENTS.filter((x) => x.wave === 1),
  2: AGENT_KIT_COMPONENTS.filter((x) => x.wave === 2)
};

// src/lib/kitAgent.tsx
var import_jsx_runtime3 = __toESM(require_jsx_runtime()), KIT_AGENT_REGISTRY = AGENT_KIT_COMPONENTS, KIT_AGENT_LAWS = AGENT_KIT_LAWS;
var HAIR = `1px solid ${KIT.border}`, ROW = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  padding: "8px 0",
  borderBottom: HAIR,
  minHeight: 32
}, ROW_COMPACT = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  padding: "2px 0",
  borderBottom: HAIR,
  minHeight: 0
}, MONO = KIT.mono, AGENT_STATE = {
  done: { color: KIT.dust, label: "done" },
  warning: { color: "#C8A85A", label: "attention" },
  ongoing: { color: KIT.metal, label: "ongoing" },
  error: { color: "#C85A5A", label: "error" },
  idle: { color: "#555555", label: "idle" }
}, beamRing = (edge) => ({
  background: `linear-gradient(${KIT.bg},${KIT.bg}) padding-box, ${MFX_CONIC} border-box`,
  border: "2px solid transparent",
  borderRadius: "50%",
  animation: `mfxBeam ${KIT_METAL.beamDurationS}s linear infinite`,
  width: edge,
  height: edge
});
function AgStateDot({ state, edge = 8 }) {
  let s = AGENT_STATE[state];
  return state === "ongoing" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { "aria-hidden": "true", style: { display: "inline-block", flex: "none", ...beamRing(edge) } }) : state === "idle" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    "span",
    {
      "data-state": state,
      "aria-hidden": "true",
      style: { display: "inline-block", flex: "none", width: edge, height: edge, borderRadius: "50%", border: `1.5px solid ${KIT.muted}`, background: "transparent" }
    }
  ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    "span",
    {
      "data-state": state,
      "aria-hidden": "true",
      className: state === "warning" || state === "error" ? "agent-dot-breathe" : void 0,
      style: {
        display: "inline-block",
        flex: "none",
        width: edge,
        height: edge,
        borderRadius: "50%",
        background: s.color,
        boxShadow: state === "done" ? `0 0 ${edge * 0.9}px ${KIT.dust}66, 0 0 ${edge * 0.35}px ${KIT.dust}99` : `0 0 ${edge * 0.8}px ${s.color}55`
      }
    }
  );
}
function AgPill({ active, onClick, children }) {
  let base = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 24,
    padding: "0 10px",
    borderRadius: 999,
    fontSize: 12,
    lineHeight: 1,
    color: active ? KIT.metal : KIT.dust,
    cursor: onClick ? "pointer" : "default",
    ...active ? { background: `linear-gradient(${KIT.bg},${KIT.bg}) padding-box, ${MFX_CONIC} border-box`, border: "1px solid transparent", animation: `mfxBeam ${KIT_METAL.beamDurationS}s linear infinite` } : { border: `1px solid ${KIT.cardBorder}`, background: "transparent" },
    fontFamily: "inherit",
    whiteSpace: "nowrap"
  };
  return onClick ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", "aria-pressed": active, onClick, style: { ...base, font: "inherit" }, children }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: base, children });
}
function AgTag({ tone = "neutral", children, dot }) {
  let hue = tone === "metal" ? KIT.metal : tone === "warn" ? AGENT_STATE.warning.color : tone === "error" ? AGENT_STATE.error.color : KIT.dust;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "2px 8px",
    borderRadius: 6,
    background: `color-mix(in srgb, ${hue} 12%, transparent)`,
    border: `1px solid color-mix(in srgb, ${hue} 32%, transparent)`,
    fontFamily: MONO,
    fontSize: 11,
    lineHeight: "16px",
    color: tone === "neutral" ? KIT.dust : hue,
    whiteSpace: "nowrap"
  }, children: [
    dot && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { "aria-hidden": "true", style: { width: 6, height: 6, borderRadius: "50%", background: hue, flex: "none" } }),
    children
  ] });
}
var GLYPHS = {
  bash: "\u25B8",
  read: "\u2315",
  search: "\u2315",
  web: "\u25C9",
  write: "\u270E",
  edit: "\u270E",
  ask: "?",
  todo: "\u2611",
  plan: "\u2610"
};
function AgGlyph({ tool }) {
  let g = GLYPHS[tool.toLowerCase()] ?? "\xB7";
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { "aria-hidden": "true", style: { fontFamily: MONO, color: KIT.dust, width: 14, textAlign: "center", display: "inline-block" }, children: g });
}
function ensureAgentKitCss() {
  if (ensureLessonMetalCss(), typeof document > "u" || document.getElementById("kit-agent-css")) return;
  let s = document.createElement("style");
  s.id = "kit-agent-css", s.textContent = `
  .agent-shimmer{
    background:linear-gradient(90deg,var(--base) 30%,var(--shine) 50%,var(--base) 70%) 200% 0/250% 100% no-repeat;
    -webkit-background-clip:text;background-clip:text;color:transparent;
    animation:agent-shimmer var(--dur,2.8s) linear infinite;
  }
  @keyframes agent-shimmer{to{background-position:-50% 0}}
  .agent-zen{animation:agent-zen .32s ease both}
  @keyframes agent-zen{from{opacity:0;transform:translateY(2px)}to{opacity:1;transform:none}}
  .agent-dot-breathe{animation:agent-breathe 2.6s ease-in-out infinite}
  @keyframes agent-breathe{0%,100%{opacity:1}50%{opacity:.55}}
  @media (prefers-reduced-motion:reduce){
    .agent-shimmer{animation:none;background-position:50% 0;color:var(--base)}
    .agent-zen{animation:none}
    .agent-dot-breathe{animation:none}
  }
  `, document.head.appendChild(s);
}
function useShimmerLive(ref) {
  let [live, setLive] = (0, import_react2.useState)(!1);
  return (0, import_react2.useEffect)(() => {
    let el = ref.current;
    if (!el || typeof IntersectionObserver > "u") {
      setLive(!0);
      return;
    }
    let onScreen = !1, update = () => setLive(onScreen && !document.hidden), io = new IntersectionObserver((entries) => {
      onScreen = entries[0]?.isIntersecting ?? !1, update();
    });
    return io.observe(el), document.addEventListener("visibilitychange", update), update(), () => {
      io.disconnect(), document.removeEventListener("visibilitychange", update);
    };
  }, [ref]), live;
}
function AgShimmer({ text, duration = 2 }) {
  let ref = (0, import_react2.useRef)(null), live = useShimmerLive(ref);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    "span",
    {
      ref,
      className: "agent-shimmer",
      style: {
        "--base": KIT.dust,
        "--shine": KIT.metal,
        "--dur": `${duration}s`,
        animationPlayState: live ? "running" : "paused"
      },
      children: text
    }
  );
}
function AgToolCallRow({ phase, tool, summary, meta, children, defaultOpen }) {
  let [open, setOpen] = (0, import_react2.useState)(!!defaultOpen), active = phase !== "result";
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...ROW, alignItems: "stretch", flexDirection: "column", gap: 0 }, "data-phase": phase, "data-testid": "agent-tool-call", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, minHeight: 32 }, children: [
      !active && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: "done" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 12, color: active ? void 0 : KIT.metal }, children: active ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgShimmer, { text: tool }) : tool }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { color: KIT.dust, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 12.5 }, children: summary }),
      meta && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 11, color: KIT.muted }, children: meta }),
      children && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "button",
        {
          type: "button",
          onClick: () => setOpen((v) => !v),
          "aria-expanded": open,
          style: { background: "none", border: 0, color: KIT.muted, fontSize: 10, cursor: "pointer", padding: "0 2px", fontFamily: "inherit" },
          "aria-label": open ? "Collapse" : "Expand",
          children: open ? "\u25BE" : "\u25B8"
        }
      )
    ] }),
    children && open && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { padding: "6px 0 4px 22px", color: KIT.muted, fontSize: 12, lineHeight: 1.55, fontFamily: MONO, whiteSpace: "pre-wrap" }, children })
  ] });
}
function AgStatusLine({ action, elapsed, compact }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: compact ? { ...ROW_COMPACT, minWidth: 0 } : ROW, "data-testid": "agent-status", children: [
    compact ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgShimmer, { text: action, style: { flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgShimmer, { text: action }),
    elapsed && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { marginLeft: "auto", flex: "none", fontFamily: MONO, fontSize: 11, color: KIT.muted }, children: elapsed })
  ] });
}
function AgTerminalRow({ command, exit, output, duration }) {
  let [open, setOpen] = (0, import_react2.useState)(!1);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...ROW, alignItems: "stretch", flexDirection: "column", gap: 0 }, "data-testid": "agent-terminal", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, minHeight: 32 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { "aria-hidden": "true", style: { fontFamily: MONO, color: KIT.muted }, children: "\u25B8" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 12, color: KIT.ink, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: command }),
      duration && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 11, color: KIT.muted }, children: duration }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { fontFamily: MONO, fontSize: 11, color: exit === 0 ? KIT.muted : AGENT_STATE.error.color }, children: [
        "exit ",
        exit
      ] }),
      output && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", onClick: () => setOpen((v) => !v), "aria-expanded": open, style: { background: "none", border: 0, color: KIT.muted, fontSize: 10, cursor: "pointer", padding: "0 2px", fontFamily: "inherit" }, "aria-label": open ? "Collapse output" : "Expand output", children: open ? "\u25BE" : "\u25B8" })
    ] }),
    output && open && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { padding: "6px 0 4px 22px", color: KIT.muted, fontSize: 12, lineHeight: 1.55, fontFamily: MONO, whiteSpace: "pre-wrap" }, children: output })
  ] });
}
var PERM_MODES = ["manual", "acceptEdits", "plan", "auto"];
function AgPermMode({ mode, onChange, compact }) {
  let permRowStyle = compact ? { ...ROW_COMPACT, maxWidth: 234, flexShrink: 0 } : { ...ROW, maxWidth: 338, flexShrink: 0 };
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: permRowStyle, "data-testid": "agent-perm-mode", role: "radiogroup", "aria-label": "Permission mode", children: PERM_MODES.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: compact ? 4 : 8, flexShrink: 0 }, children: [
    i > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { "aria-hidden": "true", style: { color: KIT.muted, opacity: 0.4 }, children: "\xB7" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": mode === m,
        onClick: onChange ? () => onChange(m) : void 0,
        style: {
          background: "none",
          border: 0,
          padding: 0,
          cursor: onChange ? "pointer" : "default",
          fontFamily: MONO,
          fontSize: compact ? 11 : 12,
          color: mode === m ? KIT.metal : KIT.muted,
          borderBottom: mode === m ? `1px solid ${KIT.metal}` : "1px solid transparent",
          whiteSpace: "nowrap"
        },
        children: m
      }
    )
  ] }, m)) });
}
function AgApprovalCard({ title, description, subject, warning, requester }) {
  let [verdict, setVerdict] = (0, import_react2.useState)("pending"), txt = { background: "none", border: 0, padding: 0, cursor: "pointer", fontSize: 12.5, fontFamily: "inherit", color: KIT.dust };
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { borderLeft: `2px solid ${KIT.dust}`, padding: "8px 0 8px 12px", margin: "8px 0", display: "flex", flexDirection: "column", gap: 6 }, "data-testid": "agent-approval", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "baseline", gap: 8, fontSize: 13, fontWeight: 600, color: KIT.ink }, children: [
      verdict === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgShimmer, { text: title }) : title,
      verdict !== "pending" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 11, color: verdict === "allowed" ? KIT.dust : AGENT_STATE.error.color, fontWeight: 400 }, children: verdict })
    ] }),
    description && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12.5, color: KIT.dust, lineHeight: 1.5 }, children: description }),
    subject && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { style: { fontFamily: MONO, fontSize: 11.5, color: KIT.metal }, children: subject }),
    requester && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { fontFamily: MONO, fontSize: 11, color: KIT.muted }, children: [
      "requested by ",
      requester
    ] }),
    warning && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 11.5, color: AGENT_STATE.warning.color }, children: warning }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 14, alignItems: "center" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", style: { ...txt, color: KIT.bg, background: KIT.metal, borderRadius: 999, padding: "3px 12px", opacity: verdict === "pending" ? 1 : 0.55 }, onClick: () => setVerdict("allowed"), children: "Allow" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", style: txt, onClick: () => setVerdict("rejected"), children: "Reject" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", style: txt, onClick: () => setVerdict("allowed"), children: "Always allow" })
    ] })
  ] });
}
function AgPlanCard({ title, steps }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-plan", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgGlyph, { tool: "plan" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, fontWeight: 600, color: KIT.ink, flex: 1 }, children: title }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
        steps.filter((s) => s.state === "done").length,
        "/",
        steps.length
      ] })
    ] }),
    steps.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "5px 0 5px 22px", fontSize: 12.5, color: s.state === "done" ? KIT.muted : KIT.dust, borderBottom: HAIR, ...s.state === "done" ? { textDecoration: "line-through" } : null }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: s.state, edge: 7 }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: s.text })
    ] }, i))
  ] });
}
function AgSubagentCard({ name, lineage, state, progress }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, "data-testid": "agent-subagent", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.ink, fontWeight: 600 }, children: name }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 11, color: KIT.muted, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: lineage }),
    progress && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { children: progress })
  ] });
}
function AgSessionRow({ title, state, unread }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, "data-testid": "agent-session", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: unread ? KIT.metal : KIT.dust, fontWeight: unread ? 600 : 400, flex: 1 }, children: title }),
    unread && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { tone: "metal", children: "unread" })
  ] });
}
function AgBehaviorScene() {
  let [mode, setMode] = (0, import_react2.useState)("manual");
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, "data-testid": "agent-scene", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStatusLine, { action: "Running t27c compile specs/uikit/stories.t27", elapsed: "12s" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgToolCallRow, { phase: "result", tool: "read", summary: "src/lib/kitTokens.ts", meta: "74 lines", children: [
      "export const KIT = ",
      "{",
      " bg: '#000000', metal: '#F8F8F8', dust: '#B0B0B0' ",
      "}"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgToolCallRow, { phase: "start", tool: "bash", summary: "t27c compile specs/t27f/ui_kit_agent.t27", meta: "running" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgToolCallRow, { phase: "preparing", tool: "write", summary: "specs/t27f/ui_kit_agent.t27", meta: "awaiting args" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTerminalRow, { command: "t27c gen ts specs/t27f/ui_kit.t27", exit: 0, duration: "3.1s", output: "wrote src/lib/courseChat.gen.ts (412 lines)" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgSubagentCard, { name: "kit-curator", lineage: "owner \u2192 kit-curator \xB7 2 hops", state: "ongoing", progress: "3/7" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgPermMode, { mode, onChange: setMode }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgPlanCard, { title: "Plan \xB7 systematize agent kit", steps: [
      { text: "inventory dsh ui-* packages", state: "done" },
      { text: "atoms: dot / pill / tag / glyph", state: "done" },
      { text: "molecules: call / approval / plan", state: "ongoing" },
      { text: "thinking trace + timeline", state: "idle" }
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      AgApprovalCard,
      {
        title: "Approval \xB7 write outside Kit",
        description: "The agent asks to write beyond apps/website/src/lib/kitAgent.tsx.",
        subject: "write apps/website/specs/theme/lesson_shell.t27",
        warning: "Host shell is FROZEN (owner law 2026-12-10).",
        requester: "subagent kit-curator"
      }
    )
  ] });
}
function AgAction({ children, onClick, primary }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    "button",
    {
      type: "button",
      onClick,
      style: {
        background: primary ? KIT.metal : "none",
        color: primary ? KIT.bg : KIT.dust,
        border: 0,
        borderRadius: primary ? 999 : 0,
        padding: primary ? "2px 10px" : 0,
        fontSize: 12,
        fontFamily: "inherit",
        cursor: onClick ? "pointer" : "default"
      },
      children
    }
  );
}
function AgCheckpoint({ label, time, current }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: ROW, "data-testid": "agent-checkpoint", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: current ? "ongoing" : "done" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 12, color: current ? KIT.metal : KIT.dust, flex: 1 }, children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { children: time }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "inline-flex", gap: 10 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { children: "restore" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { children: "fork" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { children: "replay" })
    ] })
  ] });
}
function AgRewindGraph({ points, liveIndex }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { ...ROW, flexDirection: "column", alignItems: "stretch", gap: 4 }, "data-testid": "agent-rewind-graph", children: points.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, paddingLeft: i === 0 ? 0 : 18, opacity: i <= liveIndex ? 1 : 0.45 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: i === liveIndex ? "ongoing" : "done", edge: 7 }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 11.5, color: i === liveIndex ? KIT.metal : i < liveIndex ? KIT.dust : KIT.muted }, children: p }),
    i < points.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { "aria-hidden": "true", style: { color: KIT.border }, children: "\u2502" })
  ] }, p)) });
}
function AgContextMeter({ used, limit, compact }) {
  let pct = limit ? Math.min(100, Math.round(used / limit * 100)) : null, frac = pct !== null ? pct / 100 : 0.42;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: ROW, "data-testid": "agent-context-meter", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12, color: KIT.dust, width: 74 }, children: "context" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { flex: 1, height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2, overflow: "hidden", display: "block" }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { display: "block", height: "100%", width: `${Math.max(3, frac * 100)}%`, background: KIT.dust } }) }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { tone: pct !== null && pct > 80 ? "warn" : "neutral", children: pct !== null ? `${pct}%` : `${used} tok` }),
    limit && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
      "of ",
      limit
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: compact, children: "Compact" })
  ] });
}
function AgDiffHunk({ file, lines }) {
  let [verdict, setVerdict] = (0, import_react2.useState)("open");
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: { ...ROW, flexDirection: "column", alignItems: "stretch", gap: 4 }, "data-testid": "agent-diff-hunk", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgGlyph, { tool: "edit" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 12, color: KIT.dust, flex: 1 }, children: file }),
      verdict === "open" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "inline-flex", gap: 12 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setVerdict("kept"), children: "Keep" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setVerdict("undone"), children: "Undo" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { primary: !0, onClick: () => setVerdict("applied"), children: "Apply" })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { tone: verdict === "applied" ? "metal" : "neutral", children: verdict })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontFamily: MONO, fontSize: 11.5, lineHeight: 1.6, padding: "2px 0 4px 22px" }, children: lines.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { color: l.kind === "add" ? KIT.metal : l.kind === "del" ? KIT.muted : KIT.dust, textDecoration: l.kind === "del" ? "line-through" : "none", whiteSpace: "pre-wrap" }, children: [
      l.kind === "add" ? "+" : l.kind === "del" ? "\u2212" : " ",
      l.text
    ] }, i)) })
  ] });
}
function AgReviewQueue({ items }) {
  let order = { high: 0, med: 1, low: 2 }, sorted = [...items].sort((a, b) => order[a.risk] - order[b.risk]);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-review-queue", children: sorted.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...ROW }, children: [
    i === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgShimmer, { text: it.title }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: it.title }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { tone: it.risk === "high" ? "error" : it.risk === "med" ? "warn" : "neutral", children: [
      it.risk,
      " risk"
    ] }),
    i === 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "inline-flex", gap: 10 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { primary: !0, children: "Approve" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { children: "Edit" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { children: "Reject" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { children: "Skip" })
    ] })
  ] }, it.title)) });
}
function AgQueue({ items }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-queue", children: items.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, children: [
    it.state === "sending" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgShimmer, { text: it.text }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: it.text }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { children: it.state })
  ] }, i)) });
}
function AgCitation({ text, source, quote }) {
  let [open, setOpen] = (0, import_react2.useState)(!1);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: { ...ROW, flexDirection: "column", alignItems: "stretch", gap: 2 }, "data-testid": "agent-citation", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", gap: 6, alignItems: "baseline", minHeight: 32 }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { fontSize: 12.5, color: KIT.dust, lineHeight: 1.6, flex: 1 }, children: [
      text,
      " ",
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
        "button",
        {
          type: "button",
          onClick: () => setOpen((v) => !v),
          "aria-expanded": open,
          style: { background: "none", border: 0, padding: 0, cursor: "pointer", fontFamily: MONO, fontSize: 11, color: KIT.metal },
          children: [
            "[",
            open ? "\u2212" : "+",
            "]"
          ]
        }
      )
    ] }) }),
    open && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { borderLeft: `2px solid ${KIT.dust}`, padding: "2px 0 2px 10px", fontFamily: MONO, fontSize: 11.5, color: KIT.muted }, children: [
      quote,
      " \u2014 ",
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { color: KIT.metal }, children: source })
    ] })
  ] });
}
function AgLedger({ entries }) {
  let [undone, setUndone] = (0, import_react2.useState)(/* @__PURE__ */ new Set());
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-ledger", children: entries.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: undone.has(i) ? "idle" : "done", edge: 7 }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: undone.has(i) ? KIT.muted : KIT.dust, flex: 1, ...undone.has(i) ? { textDecoration: "line-through" } : null }, children: e.what }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { children: e.time }),
    e.irreversible ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { tone: "warn", children: "irreversible" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setUndone((s) => new Set(s).add(i)), children: "Undo" })
  ] }, i)) });
}
function AgPermissionRequest({ who, why, what }) {
  let [scope, setScope] = (0, import_react2.useState)(null);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: { borderLeft: `2px solid ${KIT.dust}`, padding: "8px 0 8px 12px", margin: "8px 0", display: "flex", flexDirection: "column", gap: 6 }, "data-testid": "agent-permission-request", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "baseline", fontSize: 13, fontWeight: 600, color: KIT.ink }, children: [
      scope === null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgShimmer, { text: "Permission \xB7 write outside Kit" }) : "Permission \xB7 write outside Kit",
      scope && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { tone: "metal", children: [
        "granted ",
        scope
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { fontSize: 12.5, color: KIT.dust }, children: [
      who,
      " asks to ",
      what,
      " \u2014 ",
      why,
      "."
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { style: { fontFamily: MONO, fontSize: 11.5, color: KIT.metal }, children: what }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", gap: 14, alignItems: "center" }, children: scope === null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "inline-flex", gap: 12 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { primary: !0, onClick: () => setScope("once"), children: "Once" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setScope("hour"), children: "For an hour" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setScope("always"), children: "Always" })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setScope(null), children: "Revoke" }) })
  ] });
}
function AgRunControls({ mode: modeInit }) {
  let [mode, setMode] = (0, import_react2.useState)(modeInit ?? "chat"), [state, setState] = (0, import_react2.useState)("running");
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: ROW, "data-testid": "agent-run-controls", children: [
    state === "running" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setState("stopped"), children: "Stop" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { primary: !0, onClick: () => setState("running"), children: "Resume" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { children: "Retry" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { children: "Steer" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { children: "Queue" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { marginLeft: "auto", display: "inline-flex", gap: 10 }, children: ["chat", "act"].map((m) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "button",
      {
        type: "button",
        onClick: () => setMode(m),
        "aria-pressed": mode === m,
        style: { background: "none", border: 0, padding: 0, cursor: "pointer", fontFamily: MONO, fontSize: 12, color: mode === m ? KIT.metal : KIT.muted, borderBottom: mode === m ? `1px solid ${KIT.metal}` : "1px solid transparent" },
        children: m
      },
      m
    )) })
  ] });
}
function AgDecisionCard({ question, options }) {
  let [answer, setAnswer] = (0, import_react2.useState)(null), [custom, setCustom] = (0, import_react2.useState)("");
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: { ...ROW, flexDirection: "column", alignItems: "stretch", gap: 6 }, "data-testid": "agent-decision", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 13, color: KIT.ink, fontWeight: 600 }, children: question }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", gap: 14, flexWrap: "wrap" }, children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { primary: answer === o, onClick: () => setAnswer(o), children: o }, o)) }),
    answer ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { tone: "metal", children: [
      "answered: ",
      answer
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "input",
      {
        value: custom,
        onChange: (e) => setCustom(e.target.value),
        placeholder: "or write your own\u2026",
        "aria-label": "Own answer",
        style: { background: "transparent", border: 0, borderBottom: HAIR, color: KIT.ink, fontSize: 12.5, padding: "4px 0", outline: "none", fontFamily: "inherit" }
      }
    )
  ] });
}
var THINKING_PHRASES = ["Thinking\u2026", "Reading the spec\u2026", "Planning the next step\u2026", "Checking the law\u2026"];
function AgThinkingLoader({ ms }) {
  let [i, setI] = (0, import_react2.useState)(0);
  return (0, import_react2.useEffect)(() => {
    if (typeof window > "u") return;
    let id = window.setInterval(() => setI((v) => (v + 1) % THINKING_PHRASES.length), ms ?? 2600);
    return () => window.clearInterval(id);
  }, [ms]), /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: ROW, "data-testid": "agent-thinking-loader", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: "ongoing", edge: 7 }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgShimmer, { text: THINKING_PHRASES[i] }, i)
  ] });
}
function AgActivityLog({ events }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-activity-log", children: events.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 11, color: KIT.muted, width: 52 }, children: e.time }),
    e.live ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgShimmer, { text: e.text }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: e.text })
  ] }, i)) });
}
function AgUsage({ input, output, reasoning, cache, limit }) {
  let total = input + output + (reasoning ?? 0);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { ...ROW, flexDirection: "column", alignItems: "stretch", gap: 4 }, "data-testid": "agent-usage", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 16, flexWrap: "wrap" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
      "input ",
      input.toLocaleString("en-US")
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
      "output ",
      output.toLocaleString("en-US")
    ] }),
    reasoning !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
      "reasoning ",
      reasoning.toLocaleString("en-US")
    ] }),
    cache !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
      "cache ",
      cache.toLocaleString("en-US")
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { tone: "metal", children: [
      "total ",
      total.toLocaleString("en-US")
    ] }),
    limit && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
      Math.round(total / limit * 100),
      "% of ",
      limit.toLocaleString("en-US")
    ] })
  ] }) });
}
function AgContextCompaction({ slices }) {
  let [folded, setFolded] = (0, import_react2.useState)(!1), total = slices.reduce((a, s) => a + s.tokens, 0);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { ...ROW, flexDirection: "column", alignItems: "stretch", gap: 4 }, "data-testid": "agent-context-compaction", children: folded ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: "idle", edge: 7 }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { fontSize: 12.5, color: KIT.muted, flex: 1 }, children: [
      slices.length,
      " compacted turns"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
      total.toLocaleString("en-US"),
      " tok"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setFolded(!1), children: "Unfold" })
  ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", height: 4, gap: 1 }, children: slices.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { title: `${s.label} \xB7 ${s.tokens}`, style: { flex: s.tokens, background: i % 2 ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.07)" } }, i)) }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setFolded(!0), children: "Compact" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { marginLeft: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
        slices.length,
        " turns \xB7 ",
        total.toLocaleString("en-US"),
        " tok"
      ] }) })
    ] })
  ] }) });
}
function AgTraceWaterfall({ steps }) {
  let max = Math.max(...steps.map((s) => s.ms)), slowest = steps.reduce((a, b) => b.ms > a.ms ? b : a, steps[0]);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-trace-waterfall", children: steps.map((s) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, width: 190, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: s.name }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { flex: 1, display: "block", height: 3, background: "rgba(255,255,255,0.06)" }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { display: "block", height: "100%", width: `${Math.max(2, s.ms / max * 100)}%`, background: s === slowest ? KIT.metal : "rgba(255,255,255,0.28)" } }) }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
      s.ms,
      " ms"
    ] }),
    s.cost !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
      "$",
      s.cost.toFixed(2)
    ] }),
    s === slowest && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { tone: "warn", children: "slowest" })
  ] }, s.name)) });
}
function AgTestResults({ suites }) {
  let [open, setOpen] = (0, import_react2.useState)(null);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-test-results", children: suites.map((s) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...ROW, flexDirection: "column", alignItems: "stretch", gap: 0 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, minHeight: 32 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: s.fail ? "error" : "done" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: s.name }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
        s.pass,
        " pass"
      ] }),
      s.fail > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { tone: "error", children: [
        s.fail,
        " fail"
      ] }),
      s.stack && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setOpen((o) => o === s.name ? null : s.name), children: open === s.name ? "hide" : "stack" })
    ] }),
    s.stack && open === s.name && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { padding: "4px 0 4px 22px", fontFamily: MONO, fontSize: 11.5, color: AGENT_STATE.error.color, whiteSpace: "pre-wrap" }, children: s.stack })
  ] }, s.name)) });
}
function AgCommit({ hash, message, files, verified }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: ROW, "data-testid": "agent-commit", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: "done" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontFamily: MONO, fontSize: 12, color: KIT.metal }, children: hash.slice(0, 9) }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: message }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(AgTag, { children: [
      files,
      " files"
    ] }),
    verified !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { tone: verified ? "metal" : "warn", children: verified ? "signed" : "unsigned" })
  ] });
}
function AgInbox({ items }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-inbox", children: items.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: it.state }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: it.title }),
    it.note && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { children: it.note })
  ] }, i)) });
}
function AgRunningNow({ count, label, style }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", alignItems: "center", gap: 8, minHeight: 32, ...style }, "data-testid": "agent-running-now", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgShimmer, { text: label ?? `${count} agent${count === 1 ? "" : "s"} running` }) });
}
function AgRecap({ needsYou, failed, done }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-recap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: ROW, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, fontWeight: 600, color: KIT.ink, flex: 1 }, children: "While you were away" }) }),
    needsYou.map((t) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...ROW, paddingLeft: 16 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: "warning", edge: 7 }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: t }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { tone: "warn", children: "needs you" })
    ] }, t)),
    failed.map((t) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...ROW, paddingLeft: 16 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: "error", edge: 7 }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: t }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { tone: "error", children: "failed" })
    ] }, t)),
    done.map((t) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...ROW, paddingLeft: 16 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: "done", edge: 7 }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.muted, flex: 1 }, children: t }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { children: "done" })
    ] }, t))
  ] });
}
function AgMemoryPanel({ items }) {
  let [forgotten, setForgotten] = (0, import_react2.useState)(/* @__PURE__ */ new Set()), [paused, setPaused] = (0, import_react2.useState)(/* @__PURE__ */ new Set());
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-memory-panel", children: items.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: forgotten.has(i) || paused.has(i) || m.paused ? "idle" : "done", edge: 7 }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: forgotten.has(i) ? KIT.muted : KIT.dust, flex: 1, ...forgotten.has(i) ? { textDecoration: "line-through" } : null }, children: m.text }),
    forgotten.has(i) ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setForgotten((s) => {
      let n = new Set(s);
      return n.delete(i), n;
    }), children: "Undo" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "inline-flex", gap: 12 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setPaused((s) => {
        let n = new Set(s);
        return n.has(i) ? n.delete(i) : n.add(i), n;
      }), children: paused.has(i) || m.paused ? "resume" : "pause" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { onClick: () => setForgotten((s) => new Set(s).add(i)), children: "forget" })
    ] })
  ] }, i)) });
}
function AgAutonomyDial({ alwaysAsk }) {
  let [auto, setAuto] = (0, import_react2.useState)(!1);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-autonomy-dial", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: "Autonomy" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "inline-flex", gap: 12 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { primary: auto, onClick: () => setAuto(!0), children: "acts on its own" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { primary: !auto, onClick: () => setAuto(!1), children: "asks first" })
      ] })
    ] }),
    alwaysAsk.map((t) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...ROW, paddingLeft: 16 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgStateDot, { state: "warning", edge: 7 }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: t }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { tone: "warn", children: "always asks" })
    ] }, t))
  ] });
}
function AgSteering({ hint }) {
  let [text, setText] = (0, import_react2.useState)("");
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "agent-zen", style: { ...ROW, flexDirection: "column", alignItems: "stretch", gap: 6 }, "data-testid": "agent-steering", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "input",
      {
        value: text,
        onChange: (e) => setText(e.target.value),
        placeholder: hint ?? "steer: a note for the next step\u2026",
        "aria-label": "Steering note",
        style: { background: "transparent", border: 0, borderBottom: HAIR, color: KIT.ink, fontSize: 12.5, padding: "4px 0", outline: "none", fontFamily: "inherit" }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 14 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { primary: text.length > 0, children: "Apply on next step" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgAction, { children: "Interrupt now" })
    ] })
  ] });
}
function AgSources({ items }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-sources", children: items.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: ROW, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { fontFamily: MONO, fontSize: 11, color: KIT.metal, width: 20 }, children: [
      "[",
      i + 1,
      "]"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: s.title }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { children: s.ref })
  ] }, i)) });
}
function AgActivityTimeline({ groups }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "agent-zen", style: { display: "flex", flexDirection: "column" }, "data-testid": "agent-activity-timeline", children: groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { ...ROW }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AgTag, { tone: "metal", children: g.time }) }),
    g.events.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { ...ROW, paddingLeft: 18 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { "aria-hidden": "true", style: { color: KIT.border }, children: "\xB7" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12.5, color: KIT.dust, flex: 1 }, children: e })
    ] }, i))
  ] }, g.time)) });
}

// src/components/KitGuide.tsx
var import_react3 = __toESM(require_react());

// src/lib/uikitGuide.gen.ts
var GUIDE_STEPS = [
  {
    id: "look",
    text: "Open the Kit page and find the story closest to what you need. Search the specs for the same words."
  },
  {
    id: "reuse",
    text: "If a component fits, use it. If it almost fits, extend its spec. Write a new one only for a gap you can name."
  },
  {
    id: "spec",
    text: "Write the change in .t27 first: names, states, numbers, words. Copy the template to begin."
  },
  {
    id: "test",
    text: "Add test blocks for what must not break: counts, limits, the row a reader relies on."
  },
  {
    id: "generate",
    text: "Run the generator. It compiles the spec, runs the tests and writes the .gen.ts file."
  },
  {
    id: "host",
    text: "Make the host thin: it reads generated constants and draws them. It decides nothing."
  },
  {
    id: "check",
    text: "Look at the story at 360, 768 and 1440 px, in both themes, by keyboard, and with reduced motion."
  },
  {
    id: "report",
    text: "Say what changed, what you ran and its output, and what you did not check. Attach a screenshot."
  }
], GUIDE_RULES = [
  {
    id: "ONLY_T27",
    text: "Contracts, tokens, states, limits and words live in .t27. The host only draws them.",
    why: "One change reaches the site, the lessons and the desktop at once."
  },
  {
    id: "NO_HAND_EDIT_GEN",
    text: "Never edit a .gen.ts file or a generated page. Change the spec and generate again.",
    why: "The next generation silently erases a hand edit."
  },
  {
    id: "ONE_KIT",
    text: "Take buttons, inputs, tabs and cards from the Kit. Do not draw your own beside them.",
    why: "Two kits drift apart, and the reader sees two products."
  },
  {
    id: "ONE_PALETTE",
    text: "Page and controls are black, white, grey and silver from TOKEN_. A drawing of data, like the syntax tree, keeps its colours.",
    why: "An extra accent breaks the look. A grey drawing hides the parts it is there to show."
  },
  {
    id: "NOT_BY_COLOUR_ALONE",
    text: "A state carries a word or a shape as well as a shade.",
    why: "Grey on black is not readable as a signal by itself."
  },
  {
    id: "TWO_FONTS",
    text: "Outfit for reading, JetBrains Mono for data, code and any Cyrillic that Outfit lacks.",
    why: "A third family makes the page foreign and slower."
  },
  {
    id: "ONE_DUST_ENGINE",
    text: "Particles come from the particle factory. Do not add a second engine or three.js.",
    why: "One field, one set of laws, one thing to measure."
  },
  {
    id: "MOTION_HAS_A_REASON",
    text: "Move only what is happening now. With reduced motion the screen is still and complete.",
    why: "Motion that means nothing hides motion that does."
  },
  {
    id: "PHONE_FIRST",
    text: "Nothing leaves the screen at 360 px. Touch targets are 44 px high.",
    why: "Most readers come from Telegram on a phone."
  },
  {
    id: "NO_DEAD_CONTROLS",
    text: "A control that cannot act now is disabled and says why.",
    why: "A silent button reads as a broken page."
  },
  {
    id: "HONEST_REPORT",
    text: "Never write that something is checked, tested or live unless you saw it.",
    why: "A false green costs more than an open question."
  },
  {
    id: "OWNER_DECIDES",
    text: "Publishing, merging, deleting, prices and access wait for the owner. Never force a push.",
    why: "These cannot be taken back."
  }
], GUIDE_PICKS = [
  {
    need: "The one main action of a screen",
    story: "button-metal"
  },
  {
    need: "A second action beside it",
    story: "button-secondary-default"
  },
  {
    need: "A quiet action",
    story: "button-ghost-default"
  },
  {
    need: "Views of one thing",
    story: "button-tab-pill"
  },
  {
    need: "Text from a person",
    story: "input-focus"
  },
  {
    need: "A state of a thing",
    story: "badge-secondary"
  },
  {
    need: "Rows to compare",
    story: "table-2-rows"
  },
  {
    need: "A talk with an agent",
    story: "chat-composer"
  },
  {
    need: "What an agent is doing now",
    story: "agent-status-line"
  },
  {
    need: "An agent asks permission",
    story: "agent-approval-card"
  },
  {
    need: "A plan and its progress",
    story: "agent-plan-card"
  },
  {
    need: "A word or logo of dust",
    story: "particle-factory"
  }
], GUIDE_TOKENS = [
  {
    name: "bg",
    hex: "#000000",
    use: "the page"
  },
  {
    name: "surface",
    hex: "#0A0A0A",
    use: "a card"
  },
  {
    name: "surfaceInput",
    hex: "#1A1A1A",
    use: "a field to type in"
  },
  {
    name: "cardBorder",
    hex: "#333333",
    use: "the edge of a card"
  },
  {
    name: "muted",
    hex: "#888888",
    use: "secondary words"
  },
  {
    name: "dust",
    hex: "#B0B0B0",
    use: "particles and fine lines"
  },
  {
    name: "metal",
    hex: "#F8F8F8",
    use: "the main action"
  },
  {
    name: "ink",
    hex: "#FFFFFF",
    use: "words"
  }
], GUIDE_HOMES = [
  {
    what: "Kit specs",
    path: "specs/t27f/"
  },
  {
    what: "Site specs",
    path: "apps/website/specs/"
  },
  {
    what: "Generators",
    path: "apps/website/scripts/"
  },
  {
    what: "The catalogue of stories",
    path: "apps/website/src/pages/UIKit.tsx"
  },
  {
    what: "Host tokens",
    path: "apps/website/src/lib/kitTokens.ts"
  },
  {
    what: "The factory",
    path: "apps/website/public/uikit/studio/"
  }
], GUIDE_DUST = [
  {
    text: "Type a word, pick a drawing or drop an SVG. A plain shape on an empty ground reads best."
  },
  {
    text: "Choose a motion style: Galaxy, Nebula, Whirl, Pulsar or Silk."
  },
  {
    text: "Tune the cloud, the flight, the hand and the grain."
  },
  {
    text: "Press Copy settings and put those numbers into your .t27 spec, not into the host."
  },
  {
    text: "Press Test this device on a real phone and attach the report."
  }
];
var GUIDE_TEMPLATE = `// SPDX-License-Identifier: Apache-2.0
; specs/t27f/ui_kit_story_template.t27 -- copy this file to start a component.
; 1. Rename the file and the module.  2. Say in one line what the component is for.
; 3. Change the rows and the tests.   4. Generate, then draw it in a thin host.
; The rules are in specs/t27f/ui_kit_agents_guide.t27. ASCII only (L3). English only (LANG-EN).
;
; Example: a button that saves a passport.

module t27f_ui_kit_story_template;

pub const STORY_ID : str = "button-save";
pub const STORY_GROUP : str = "button";
pub const PURPOSE : str = "Saves the passport. The one main action of the screen.";

; States are rows: id, the word the reader sees, and whether it can be pressed (1 or 0).
pub const STATE_COUNT : u32 = 4;
pub const STATE_IDS : [4]str = ["ready", "saving", "saved", "blocked"];
pub const STATE_LABEL : [4]str = ["Save", "Saving", "Saved", "Add a photo first"];
pub const STATE_PRESS : [4]u32 = [1, 0, 0, 0];

; Numbers and colours. Colours are names from TOKEN_NAMES of the guide, never a hex here.
pub const HEIGHT_PX : u32 = 44;
pub const FILL_TOKEN : str = "bg";
pub const INK_TOKEN : str = "metal";
pub const SAVED_MS : u32 = 2000;

pub fn can_press(state: u32) -> bool {
    if (state >= STATE_COUNT) { return false; }
    return STATE_PRESS[state] == 1;
}

test only_ready_can_be_pressed {
    assert can_press(0) == true;
    assert can_press(1) == false;
    assert can_press(3) == false;
}
test unknown_state_is_closed {
    assert can_press(9) == false;
}
test blocked_says_why {
    assert STATE_LABEL[3] == "Add a photo first";
}
test finger_fits {
    assert HEIGHT_PX >= 44;
}
`;

// src/components/KitGuide.tsx
var import_jsx_runtime4 = __toESM(require_jsx_runtime()), BASE = "", WIDE = { width: "min(820px, calc(100vw - 112px))", maxWidth: "100%", textAlign: "left", fontFamily: KIT.font, color: KIT.ink }, small = { fontSize: 13, lineHeight: 1.5, color: "#A6A6A6" }, mono = { fontFamily: KIT.mono, fontSize: 12, color: KIT.metal, overflowWrap: "anywhere" }, row = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: "4px 20px", padding: "12px 0", borderTop: `1px solid ${KIT.border}` }, button = { minHeight: 44, padding: "0 18px", borderRadius: 999, border: `1px solid ${KIT.metal}`, background: KIT.bg, color: KIT.metal, font: `600 14px ${KIT.font}`, cursor: "pointer", display: "inline-flex", alignItems: "center", textDecoration: "none" };
function Part({ title, children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { marginTop: 32 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h2", { style: { fontSize: 20, fontWeight: 600, margin: "0 0 12px", textAlign: "left" }, children: title }),
    children
  ] });
}
function CopyButton({ text, label }) {
  let [said, setSaid] = (0, import_react3.useState)("");
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", style: button, onClick: () => navigator.clipboard.writeText(text).then(() => setSaid("Copied"), () => setSaid("Copy was refused, select the text below")).then(() => setTimeout(() => setSaid(""), 2e3)), "aria-live": "polite", children: said || label });
}
function UiAgentsGuide() {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { "data-testid": "agents-guide", style: WIDE, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { style: { fontSize: 16, lineHeight: 1.5, margin: "0 0 16px" }, children: "Write the interface in .t27 first, then draw it. Start by copying the template." }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 12, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(CopyButton, { text: GUIDE_TEMPLATE, label: "Copy the .t27 template" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { style: button, href: `${BASE}agents.t27`, download: "agents.t27", children: "Guide as .t27" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Part, { title: "Order of work", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ol", { style: { margin: 0, padding: 0, listStyle: "none" }, children: GUIDE_STEPS.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { style: { display: "grid", gridTemplateColumns: "92px minmax(0, 1fr)", gap: 12, padding: "10px 0", borderTop: `1px solid ${KIT.border}` }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { style: mono, children: [
        i + 1,
        " ",
        s.id
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 14, lineHeight: 1.5 }, children: s.text })
    ] }, s.id)) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Part, { title: "Rules", children: GUIDE_RULES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: row, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: mono, children: r.id }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 14, lineHeight: 1.5 }, children: r.text })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: small, children: r.why })
    ] }, r.id)) }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Part, { title: "What to take", children: GUIDE_PICKS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { ...row, alignItems: "center" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 14 }, children: p.need }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: `#/uikit?story=${p.story}`, style: { ...mono, padding: "10px 0" }, children: p.story })
    ] }, p.story)) }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Part, { title: "Colours", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(180px, 100%), 1fr))", gap: 16 }, children: GUIDE_TOKENS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 12, alignItems: "center" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { "aria-hidden": "true", style: { flex: "none", width: 36, height: 36, borderRadius: 8, background: t.hex, border: "1px solid #666666" } }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { style: mono, children: [
          t.name,
          " ",
          t.hex
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("br", {}),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: small, children: t.use })
      ] })
    ] }, t.name)) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(Part, { title: "Particle factory", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ol", { style: { margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.6 }, children: GUIDE_DUST.map((d) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: d.text }, d.text)) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "#/uikit?story=particle-factory", style: { ...button, marginTop: 16 }, children: "Open the factory" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Part, { title: "Where things live", children: GUIDE_HOMES.map((h) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: row, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { fontSize: 14 }, children: h.what }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: mono, children: h.path })
    ] }, h.path)) }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Part, { title: "The template", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("pre", { tabIndex: 0, style: { ...mono, color: "#C8C8C8", lineHeight: 1.6, margin: 0, padding: 16, border: `1px solid ${KIT.cardBorder}`, borderRadius: 12, overflow: "auto", maxHeight: 420, whiteSpace: "pre" }, children: GUIDE_TEMPLATE }) })
  ] });
}
function UiParticleFactory() {
  let framed = window.self !== window.top;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { "data-testid": "particle-factory", style: WIDE, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("iframe", { title: "Particle factory", src: `${BASE}studio/index.html`, loading: "lazy", allow: "clipboard-write", style: { display: "block", width: "100%", height: "min(860px, 82vh)", minHeight: 560, border: `1px solid ${KIT.cardBorder}`, borderRadius: 12, background: KIT.bg } }),
    !framed && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { style: { ...button, marginTop: 12 }, href: `${BASE}studio/index.html`, target: "_blank", rel: "noreferrer", children: "Open full screen" })
  ] });
}
function UiHomeChat() {
  let own = new URLSearchParams(window.location.search).get("lang") === "ru" ? "ru" : "en";
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { "data-testid": "home-chat", style: WIDE, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("iframe", { title: "Chat with the T27 agent", src: `/widgets/t27-chat/index.html?lang=${own}`, loading: "lazy", allow: "clipboard-write; fullscreen", style: { display: "block", width: "100%", height: "min(860px, 82vh)", minHeight: 560, border: `1px solid ${KIT.cardBorder}`, borderRadius: 12, background: KIT.bg } }) });
}

// src/components/KitPassport.tsx
var import_react4 = __toESM(require_react());

// src/components/kitGuilloche.ts
function draws(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++)
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353), h = h << 13 | h >>> 19;
  return () => {
    h = h + 1831565813 | 0;
    let t = Math.imul(h ^ h >>> 15, 1 | h);
    return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var path = (points, close) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}${close ? "Z" : ""}`;
function rosette(number) {
  let next = draws(number), petals = 9 + 3 * Math.floor(next() * 4), weave = 3 + 3 * Math.floor(next() * 2), depth = 0.045 + next() * 0.03, turn = next() * Math.PI, count = 13;
  return Array.from({ length: count }, (_, k) => {
    let t = k / (count - 1), base = 63 + 27 * t;
    return path(
      Array.from({ length: 360 }, (_2, i) => {
        let a = i / 360 * Math.PI * 2, r = base * (1 + depth * Math.cos(petals * a + turn + t * Math.PI * 2) + 0.018 * Math.cos(weave * a - turn * 2 + t * Math.PI));
        return [r * Math.cos(a), r * Math.sin(a)];
      }),
      !0
    );
  });
}
function braid(number, width, height) {
  let next = draws(`${number}~`), waves = 9 + 3 * Math.floor(next() * 4), lean = next() * Math.PI;
  return Array.from(
    { length: 5 },
    (_, k) => path(
      Array.from({ length: 241 }, (_2, i) => {
        let x = i / 240, swell = 0.55 + 0.45 * Math.cos(x * Math.PI * 6 + lean), y = Math.sin(x * waves * Math.PI * 2 + k * Math.PI * 2 / 5);
        return [x * width, height / 2 + y * swell * height / 2];
      }),
      !1
    )
  );
}

// src/components/KitPassport.tsx
var import_jsx_runtime5 = __toESM(require_jsx_runtime()), CSS = `
@property --kp-turn{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes kp-turn{to{--kp-turn:360deg}}
.kp{position:relative;box-sizing:border-box;width:100%;max-width:640px;color:#f8f8f8;font-family:Outfit,system-ui,sans-serif;text-align:left}
.kp *{box-sizing:border-box}
.kp h3{margin:0 0 8px;font-size:26px;line-height:1.15;letter-spacing:-.02em;font-weight:700;color:#fff}
.kp p{margin:0 0 16px;font-size:15px;line-height:1.5;color:#a6a6a6}
.kp-beam{border:1px solid transparent;border-radius:16px;background:linear-gradient(#0a0a0a,#0a0a0a) padding-box,conic-gradient(from var(--kp-turn),#2a2a2a 0deg,#a8b0ba 48deg,#f8f8f8 78deg,#c8d0da 112deg,#2a2a2a 210deg,#d5deea 300deg,#2a2a2a 360deg) border-box;animation:kp-turn 9s linear infinite}
.kp-box{padding:24px;border:1px solid #333;border-radius:16px;background:#000}
.kp-box::before,.kp-box::after{content:'';position:absolute;width:24px;height:24px;border:0 solid #f8f8f8;pointer-events:none}
.kp-box::before{top:0;left:0;border-width:2px 0 0 2px;border-top-left-radius:16px}
.kp-box::after{right:0;bottom:0;border-width:0 2px 2px 0;border-bottom-right-radius:16px}
.kp-card{container-type:inline-size;width:min(640px,calc(100vw - 100px));overflow:hidden;border-radius:20px}
.kp .kp-head{position:relative;z-index:1;display:flex;justify-content:space-between;margin:0;padding:22px 26px 0;letter-spacing:.08em}
.kp-top{display:flex;flex-wrap:wrap;align-items:center;gap:52px;padding:52px 26px 48px}
.kp-top h3{flex:1;min-width:180px;margin:0;font-size:clamp(28px,7cqw,46px);line-height:1.08;letter-spacing:-.03em}
.kp-portrait{position:relative;flex:none;width:136px;height:136px}
.kp-rose{position:absolute;inset:-38.7%;width:177.4%;height:177.4%;fill:none;stroke:#9a9a9a;stroke-width:.28;-webkit-mask-image:radial-gradient(closest-side,#000 60%,#0003 92%);mask-image:radial-gradient(closest-side,#000 60%,#0003 92%)}
.kp-seam{display:block;width:100%;height:14px;fill:none;stroke:#6a6a6a;stroke-width:.7}.kp-seam path{vector-effect:non-scaling-stroke}
.kp-face{position:relative;display:grid;place-items:center;width:100%;height:100%;border:1px solid #f8f8f8;border-radius:50%;background:#000;box-shadow:0 0 0 5px #0a0a0a;font-size:46px;font-weight:600}
.kp-kind,.kp-zone{font-family:'JetBrains Mono',ui-monospace,monospace}
.kp .kp-kind{margin:0 0 6px;font-size:12px}
.kp dl{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 24px;margin:0;padding:0 26px 26px}.kp dt{font-size:12px;color:#a6a6a6}.kp dd{margin:2px 0 0;font-size:15px}
.kp-zone{overflow:hidden;padding:16px 26px 22px;font-size:calc((100cqw - 54px)/19.3);line-height:1.6;white-space:pre;color:#a6a6a6}
.kp-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:44px;margin:0 0 8px;padding:10px 20px;border:1px solid #4a4a4a;border-radius:999px;background:transparent;color:#f8f8f8;font:600 15px/1.2 Outfit,system-ui,sans-serif;cursor:pointer}
.kp-btn[data-main]{border-color:#f8f8f8;background:#f8f8f8;color:#000}
.kp button:focus-visible{outline:2px solid #f8f8f8;outline-offset:2px}
.kp-steps{display:flex;gap:4px;margin:0 0 14px;padding:0;list-style:none}.kp-steps li{flex:1;height:2px;background:#333}.kp-steps li[data-on='true']{background:#f8f8f8}
.kp-list{margin:0 0 18px;padding:0;list-style:none}.kp-list li{padding:12px 0;border-top:1px solid #222;font-size:15px;line-height:1.4}.kp-list li:last-child{border-bottom:1px solid #222}
.kp-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid #222}
.kp-row span{display:block;margin-top:2px;color:#a6a6a6;font-size:13px}
.kp-switch{position:relative;flex:none;width:48px;height:44px;padding:0;border:0;background:none;cursor:pointer}
.kp-switch::before{content:'';position:absolute;inset:8px 0;border:1px solid #6a6a6a;border-radius:999px;background:#000}
.kp-switch::after{content:'';position:absolute;top:12px;left:4px;width:20px;height:20px;border-radius:50%;background:#a6a6a6;transition:transform .16s ease-out}
.kp-switch[aria-checked='true']::before{border-color:#f8f8f8;background:#f8f8f8}
.kp-switch[aria-checked='true']::after{transform:translateX(20px);background:#000}
.kp-voice{display:flex;align-items:center;gap:14px;padding:14px 16px;border:1px solid #333;border-radius:12px;background:#0a0a0a}
.kp-play{display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:#f8f8f8;color:#000;cursor:pointer}
.kp-bars{display:flex;flex:1;align-items:center;gap:3px;height:32px;min-width:0;overflow:hidden}.kp-bars i{flex:1;min-width:2px;background:#4a4a4a}.kp-bars i[data-on='true']{background:#f8f8f8}
@media (prefers-reduced-motion:reduce){.kp-beam{animation:none}.kp-switch::after{transition:none}}
`, Sheet = () => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("style", { children: CSS }), NUMBER = "T27-B2Q3-1HC8";
function UiPassportCard({ number = NUMBER, name = "Ada Example" }) {
  let initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2), line = (s) => s.padEnd(32, "<").slice(0, 32);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("article", { className: "kp kp-beam kp-card", "aria-label": `Digital passport: ${name}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sheet, {}),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "kp-kind kp-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Digital passport" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "T27" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kp-top", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kp-portrait", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("svg", { className: "kp-rose", viewBox: "-110 -110 220 220", "aria-hidden": "true", children: rosette(number).map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d }, i)) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "kp-face", "aria-hidden": "true", children: initials })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: name })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dl", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "Number" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: number })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "Issued" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: "26 December 2026" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "Status" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: "Active" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("svg", { className: "kp-seam", viewBox: "0 0 800 14", preserveAspectRatio: "none", "aria-hidden": "true", children: braid(number, 800, 14).map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d }, i)) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kp-zone", "aria-hidden": "true", children: [
      line(`P<T27<<${name.toUpperCase().replace(/ /g, "<")}`),
      `
`,
      line(`${number.replace(/-/g, "")}<<20261226`)
    ] })
  ] });
}
function UiSignInCard() {
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kp kp-box", style: { maxWidth: 420 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sheet, {}),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: "Sign in with Telegram" }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "One sign-in for the studio, your clients and the board." }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "kp-btn", "data-main": "", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("svg", { viewBox: "0 0 24 24", width: "20", height: "20", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M21 4 3 11l6 2.5L11.5 20 15 15.5l4.5 3z M9 13.5 21 4" }) }),
      "Sign in with Telegram"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "kp-btn", children: "Not now" })
  ] });
}
function UiRoadStep() {
  let [at, setAt] = (0, import_react4.useState)(1);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kp", style: { maxWidth: 480 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sheet, {}),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ol", { className: "kp-steps", "aria-label": `Step ${at} of 4`, children: Array.from({ length: 4 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { "data-on": i < at }, i)) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kp kp-box", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "kp-kind", children: [
        "STEP ",
        at,
        " OF ",
        4
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: "A digital twin that runs your Telegram" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("ul", { className: "kp-list", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: "Answers in your voice and remembers the conversation" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: "Keeps the content plan and publishes on time" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "kp-btn", "data-main": "", onClick: () => setAt(at === 4 ? 1 : at + 1), children: at === 4 ? "Start again" : "Next" })
    ] })
  ] });
}
function UiVoicePlayer() {
  let bars = Array.from({ length: 44 }, (_, i) => 22 + Math.round(38 * Math.abs(Math.sin(i * 0.7) + 0.6 * Math.sin(i * 1.9)))), [at, setAt] = (0, import_react4.useState)(16);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kp", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sheet, {}),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kp-voice", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "kp-play", "aria-label": "Move the example forward", onClick: () => setAt((at + 7) % bars.length), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("svg", { viewBox: "0 0 24 24", width: "20", height: "20", fill: "currentColor", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M8 5.5v13l10.5-6.5z" }) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "kp-bars", "aria-hidden": "true", children: bars.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { "data-on": i < at, style: { height: `${h}%` } }, i)) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "kp-kind", style: { fontSize: 13 }, children: [
        "0:",
        String(Math.round(at / 3)).padStart(2, "0")
      ] })
    ] })
  ] });
}
function UiSwitchRow() {
  let [on, setOn] = (0, import_react4.useState)({ page: !0, photo: !1 }), row2 = (key, title, note) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kp-row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
      title,
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: note })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", role: "switch", "aria-checked": on[key], "aria-label": title, className: "kp-switch", onClick: () => setOn({ ...on, [key]: !on[key] }) })
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kp", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sheet, {}),
    row2("page", "Public passport page", "Anyone with the link sees the name, the number and the status."),
    row2("photo", "Show the photo", "Off: the page shows initials.")
  ] });
}

// src/pages/UIKit.tsx
var import_jsx_runtime6 = __toESM(require_jsx_runtime()), TOKENS = {
  t27: {
    bg: "#000000",
    text: "#FFFFFF",
    muted: "#888888",
    accent: "#F8F8F8",
    accentDark: "#C8C8C8",
    gold: "#B0B0B0",
    border: "rgba(255,255,255,0.08)",
    cardBorder: "#333333",
    cardBorderHover: "#FFFFFF",
    cardDesc: "#A6A6A6",
    cardFoot: "#8A8A8A",
    surfaceInput: "#1A1A1A",
    surfaceCard: "#0A0A0A"
  },
  paper: {
    bg: "#FFFFFF",
    text: "#000000",
    muted: "#666666",
    accent: "#1A1A1A",
    accentDark: "#333333",
    gold: "#555555",
    border: "rgba(0,0,0,0.08)",
    cardBorder: "#CCCCCC",
    cardBorderHover: "#000000",
    cardDesc: "#4D4D4D",
    cardFoot: "#666666",
    surfaceInput: "#F5F5F5",
    surfaceCard: "#FAFAFA"
  }
}, tok = (theme) => TOKENS[theme], TEXT_FONT_PX = {
  0: 16,
  // P / body — step 3
  1: 68,
  // H1 — step 8
  2: 42,
  // H2 — step 7
  3: 33,
  // H3 — step 6
  4: 26,
  // H4 — step 5
  5: 20,
  // H5 — step 4
  6: 16
  // H6 — step 3
}, TEXT_WEIGHT = {
  0: 400,
  1: 800,
  2: 700,
  3: 700,
  4: 600,
  5: 600,
  6: 500
}, TEXT_LABEL = {
  0: "Body",
  1: "Heading 1",
  2: "Heading 2",
  3: "Heading 3",
  4: "Heading 4",
  5: "Heading 5",
  6: "Heading 6"
};
function buttonStyle(theme, variant, state) {
  let t = tok(theme), primaryBg = t.text, primaryText = t.bg, fills = {
    primary: primaryBg,
    secondary: "transparent",
    ghost: "transparent",
    success: t.accent,
    warn: t.gold
  }, borders = {
    primary: t.text,
    secondary: t.text,
    ghost: "transparent",
    success: t.accent,
    warn: t.gold
  }, textColors = {
    primary: primaryText,
    secondary: t.text,
    ghost: t.muted,
    success: primaryText,
    warn: primaryText
  }, fill = state === "hover" ? variant === "secondary" ? t.text + "18" : fills[variant] + "CC" : state === "active" ? variant === "secondary" ? t.text + "30" : fills[variant] + "DD" : fills[variant];
  return theme === "t27" && state !== "disabled" && variant !== "ghost" && variant !== "warn" ? {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "12px 20px",
    borderRadius: "999px",
    border: "2px solid transparent",
    background: `linear-gradient(${variant === "secondary" ? "rgba(0,0,0,0.6),rgba(0,0,0,0.6)" : "#000,#000"}) padding-box, ${MFX_CONIC} border-box`,
    color: KIT_METAL.token,
    fontFamily: "Outfit, system-ui, sans-serif",
    fontSize: "15px",
    fontWeight: 400,
    cursor: "pointer",
    minHeight: "44px",
    letterSpacing: "normal",
    transition: "none",
    animation: `mfxBeam ${KIT_METAL.beamDurationS}s linear infinite`,
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.55)"
  } : {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "12px 20px",
    borderRadius: "999px",
    border: `1px solid ${borders[variant]}`,
    background: fill,
    color: textColors[variant],
    fontFamily: "Outfit, system-ui, sans-serif",
    fontSize: "15px",
    fontWeight: 400,
    cursor: state === "disabled" ? "not-allowed" : "pointer",
    opacity: state === "disabled" ? 0.4 : 1,
    minHeight: "44px",
    letterSpacing: "normal",
    transition: "none"
  };
}
function UiButton({ theme, variant, state, label }) {
  let names = { primary: "Primary", secondary: "Secondary", ghost: "Ghost", success: "Success", warn: "Warn" };
  return (0, import_react5.useEffect)(() => {
    ensureLessonMetalCss();
  }, []), /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: theme === "t27" && state !== "disabled" && variant !== "ghost" && variant !== "warn" ? "uikit-mfx kit-mfx" : void 0, style: buttonStyle(theme, variant, state), disabled: state === "disabled", children: label ?? names[variant] });
}
function UiCard({ theme, state }) {
  let t = tok(theme), border = state === "hover" ? t.cardBorderHover : t.cardBorder;
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { background: t.surfaceCard, border: `1px solid ${border}`, borderRadius: "12px", padding: "20px", maxWidth: "560px", width: "100%" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.text, fontSize: "15.2px", fontWeight: 600, marginBottom: "8px" }, children: "Card title" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.cardDesc, fontSize: "15.2px", fontWeight: 400, lineHeight: 1.5, marginBottom: "16px" }, children: "Card description \u2014 a short paragraph of body text that spans two lines for context." }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.cardFoot, fontSize: "11px", fontWeight: 600, letterSpacing: "3.52px", textTransform: "uppercase" }, children: "Author \xB7 2026-11-14" })
  ] });
}
function UiInput({ theme, state, "data-testid": testId, onFocus, onBlur }) {
  let t = tok(theme), borderColor = state === "error" ? t.gold : state === "focus" ? t.accent : t.cardBorder, shadow = state === "focus" ? `0 0 0 2px ${t.accent}44` : "none";
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: "6px", maxWidth: "375px", width: "100%" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("label", { style: { color: state === "focus" ? t.text : t.muted, fontSize: "12px", fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase" }, children: state === "error" ? "Email (error)" : "Email" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      "input",
      {
        readOnly: !0,
        disabled: state === "disabled",
        "data-testid": testId,
        "data-state": state,
        onFocus,
        onBlur,
        value: state === "error" ? "invalid@" : state === "disabled" ? "disabled@t27.ai" : "hello@t27.ai",
        style: {
          background: t.surfaceInput,
          border: `1.5px solid ${borderColor}`,
          borderRadius: "8px",
          padding: "10px 14px",
          color: state === "disabled" ? t.muted : t.text,
          fontSize: "14px",
          fontFamily: "Outfit, system-ui, sans-serif",
          outline: "none",
          boxShadow: shadow,
          cursor: state === "disabled" ? "not-allowed" : "text"
        }
      }
    ),
    state === "error" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { color: t.gold, fontSize: "12px" }, children: "Invalid email address" })
  ] });
}
function InteractiveInput({ theme }) {
  let [s, setS] = (0, import_react5.useState)("default");
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    UiInput,
    {
      theme,
      state: s,
      "data-testid": "input-default",
      onFocus: () => setS("focus"),
      onBlur: () => setS("default")
    }
  );
}
function UiBadge({ theme, variant, state = "default", label, ...rest }) {
  let t = tok(theme), baseFills = {
    primary: t.accent,
    secondary: "transparent",
    ghost: "transparent",
    success: t.accentDark,
    warn: t.gold
  }, borders = {
    primary: t.accent,
    secondary: t.cardBorder,
    ghost: "transparent",
    success: t.accentDark,
    warn: t.gold
  }, textColors = {
    primary: "#000000",
    secondary: t.text,
    ghost: t.muted,
    success: "#000000",
    warn: "#000000"
  }, names = { primary: "Primary", secondary: "Secondary", ghost: "Ghost", success: "Success", warn: "Warn" }, base = baseFills[variant], fill = state === "hover" ? base + "CC" : state === "active" ? base + "DD" : base;
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: {
    display: "inline-flex",
    alignItems: "center",
    padding: "3px 10px",
    borderRadius: "99px",
    border: `1px solid ${borders[variant]}`,
    background: fill,
    color: textColors[variant],
    fontSize: "12px",
    fontWeight: 600,
    letterSpacing: "0.04em",
    opacity: state === "disabled" ? 0.4 : 1,
    cursor: state === "disabled" ? "not-allowed" : "default"
  }, "data-testid": `badge-${variant}`, "data-state": state, ...rest, children: label ?? names[variant] });
}
function InteractiveBadge({ theme, variant }) {
  let [s, setS] = (0, import_react5.useState)("default");
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    UiBadge,
    {
      theme,
      variant,
      state: s,
      tabIndex: 0,
      onMouseEnter: () => setS("hover"),
      onMouseLeave: () => setS("default"),
      onMouseDown: () => setS("active"),
      onMouseUp: () => setS("hover"),
      onFocus: () => setS("hover"),
      onBlur: () => setS("default")
    }
  );
}
function UiNav({ theme, activeIdx }) {
  let t = tok(theme), items = ["Home", "Specs", "Course", "Tools"];
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("nav", { style: { display: "flex", gap: "0", borderBottom: `1px solid ${t.cardBorder}`, width: "100%", maxWidth: "480px" }, children: items.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: {
    padding: "10px 20px",
    fontSize: "14px",
    fontWeight: i === activeIdx ? 600 : 400,
    color: i === activeIdx ? t.accent : t.muted,
    borderBottom: i === activeIdx ? `2px solid ${t.accent}` : "2px solid transparent",
    cursor: "pointer",
    letterSpacing: "0.02em"
  }, children: item }, item)) });
}
function UiTable({ theme, rows }) {
  let t = tok(theme), data = [
    { name: "Button", spec: "vf_card.t27", status: "live" },
    { name: "Badge", spec: "vf_card.t27", status: "live" }
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("table", { style: { width: "100%", maxWidth: "480px", borderCollapse: "collapse", fontSize: "14px" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("tr", { style: { borderBottom: `1px solid ${t.cardBorder}` }, children: ["Component", "Spec", "Status"].map((h) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("th", { style: { textAlign: "left", padding: "8px 12px", color: t.muted, fontWeight: 500, fontSize: "12px", letterSpacing: "0.08em", textTransform: "uppercase" }, children: h }, h)) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("tbody", { children: data.slice(0, rows).map((row2, i) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("tr", { style: { borderBottom: `1px solid ${t.border}` }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { style: { padding: "10px 12px", color: t.text }, children: row2.name }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { style: { padding: "10px 12px", color: t.muted, fontFamily: "monospace", fontSize: "12px" }, children: row2.spec }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { style: { padding: "10px 12px" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme, variant: "success" }) })
    ] }, i)) })
  ] });
}
function UiTaskCard({ theme }) {
  let t = tok(theme);
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { background: t.surfaceCard, border: `1px solid ${t.cardBorder}`, borderRadius: "12px", padding: "20px", maxWidth: "375px", width: "100%" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme, variant: "primary" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { color: t.muted, fontSize: "12px" }, children: "2026-11-14" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.text, fontSize: "15px", fontWeight: 700, marginBottom: "8px" }, children: "Implement live UIKit viewer" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.cardDesc, fontSize: "13px", lineHeight: 1.5, marginBottom: "16px" }, children: "Storybook-like page at t27.ai/uikit with 35 stories, live render, theme switch." }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "8px", borderTop: `1px solid ${t.border}`, paddingTop: "12px" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "24px", height: "24px", borderRadius: "50%", background: t.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700, color: "#000" }, children: "D" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { color: t.cardFoot, fontSize: "12px" }, children: "Dmitrii Vasilev" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { marginLeft: "auto", color: t.muted, fontSize: "12px" }, children: "#13426" })
    ] })
  ] });
}
function UiText({ theme, level = 0, children, metal = !1 }) {
  let t = tok(theme), tag = level === 0 ? "p" : `h${level}`, style = {
    color: metal ? level === 0 ? KIT_METAL.tokenDim : KIT_METAL.token : level === 0 ? t.cardDesc : t.text,
    fontSize: `${TEXT_FONT_PX[level]}px`,
    fontWeight: TEXT_WEIGHT[level],
    fontFamily: "Outfit, system-ui, sans-serif",
    lineHeight: level <= 2 ? 1.15 : 1.4,
    letterSpacing: level === 1 ? "-0.03em" : "normal",
    margin: 0,
    maxWidth: level === 0 ? "520px" : void 0
  }, content = children ?? TEXT_LABEL[level];
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { "data-testid": `text-md-${level}`, "data-level": level, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(tag, { style, children: content }) });
}
function UiTextMdDoc({ theme }) {
  (0, import_react5.useEffect)(() => {
    ensureLessonMetalCss();
  }, []);
  let levels = [1, 2, 3, 4, 5, 6, 0];
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
    "div",
    {
      "data-testid": "text-md-doc",
      className: "uikit-mfx kit-mfx",
      style: {
        ...METAL_FX,
        cursor: "default",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        alignItems: "flex-start",
        maxWidth: "560px",
        width: "100%",
        padding: "22px 24px",
        borderRadius: 16
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: KIT_METAL.tokenDim, fontSize: "11px", fontWeight: 500, letterSpacing: "1.76px", textTransform: "uppercase" }, children: "kit_text_md_doc \xB7 #14158 \xB7 mfxBeam" }),
        levels.map((lv) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiText, { theme, level: lv, metal: !0, children: lv === 0 ? "Body \u2014 \u03C6\xB2 = \u03C6 + 1. Every spec is a theorem; every test is a proof." : TEXT_LABEL[lv] }, lv))
      ]
    }
  );
}
function UiContainer({ theme }) {
  let t = tok(theme);
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", flexDirection: "row", gap: "12px", alignItems: "center", padding: "16px", border: `1px solid ${t.cardBorder}`, borderRadius: "8px", background: t.surfaceCard, flexWrap: "wrap" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme, variant: "primary", state: "default", label: "Action" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme, variant: "secondary", state: "default", label: "Cancel" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme, variant: "primary" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme, variant: "warn" })
  ] });
}
function PetalMark({ size = 22 }) {
  (0, import_react5.useEffect)(() => {
    ensureLessonMetalCss();
  }, []);
  let gid = `kit-metal-mark-${(0, import_react5.useId)().replace(/:/g, "")}`;
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
    "svg",
    {
      className: "kit-metal-mark",
      viewBox: "281.493 192.704 526.108 526.108",
      width: size,
      height: size,
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("defs", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("linearGradient", { id: gid, x1: "0%", y1: "0%", x2: "100%", y2: "100%", children: KIT_METAL_MARK_STOPS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("stop", { offset: s.offset, stopColor: s.color }, s.offset)) }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("radialGradient", { id: `${gid}-shine`, cx: "35%", cy: "30%", r: "70%", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("stop", { offset: "0%", stopColor: "#ffffff", stopOpacity: "0.95" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("stop", { offset: "45%", stopColor: KIT_METAL.token, stopOpacity: "0.85" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("stop", { offset: "100%", stopColor: KIT_METAL.tokenDim, stopOpacity: "0.55" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("g", { className: "kit-metal-sheen", children: SEND_MARK.map((d) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d, fill: `url(#${gid})` }, d)) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("g", { style: { mixBlendMode: "screen", opacity: 0.55 }, pointerEvents: "none", children: SEND_MARK.map((d) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d, fill: `url(#${gid}-shine)` }, `shine-${d.slice(0, 24)}`)) })
      ]
    }
  );
}
var METAL_FX = {
  position: "relative",
  isolation: "isolate",
  background: `linear-gradient(#000,#000) padding-box, ${MFX_CONIC} border-box`,
  color: KIT_METAL.token,
  border: "2px solid transparent",
  borderRadius: 999,
  animation: `mfxBeam ${KIT_METAL.beamDurationS}s linear infinite`,
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.55)",
  fontFamily: "Outfit, system-ui, sans-serif",
  cursor: "pointer"
};
function UiMetalPill({ label = "Metal" }) {
  return (0, import_react5.useEffect)(() => {
    ensureLessonMetalCss();
  }, []), /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", "data-testid": "btn-metal", className: "uikit-mfx kit-mfx", style: {
    ...METAL_FX,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "12px 20px",
    minHeight: 44,
    borderRadius: 999,
    fontSize: 15,
    fontWeight: 500
  }, children: label });
}
function UiGhostGlass({ label = "Ghost glass" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", "data-testid": "btn-ghost-glass", style: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "12px 20px",
    minHeight: 44,
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,0.35)",
    background: "rgba(0,0,0,0.4)",
    color: "#F8F8F8",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    fontFamily: "Outfit, system-ui, sans-serif",
    fontSize: 15,
    cursor: "pointer"
  }, children: label });
}
function UiTabPill({ selected, label, onClick }) {
  return (0, import_react5.useEffect)(() => {
    ensureLessonMetalCss();
  }, []), /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    "button",
    {
      type: "button",
      "data-testid": "btn-tab",
      "aria-selected": selected,
      onClick,
      className: selected ? "uikit-mfx kit-mfx" : void 0,
      style: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        height: KIT_METAL.tabHPx,
        padding: "0 12px",
        borderRadius: 8,
        border: selected ? "2px solid transparent" : "1px solid transparent",
        background: selected ? `linear-gradient(#000,#000) padding-box, ${MFX_CONIC} border-box` : "#000",
        color: selected ? "#fbfbfb" : "rgba(251,251,251,0.45)",
        animation: selected ? `mfxBeam ${KIT_METAL.beamDurationS}s linear infinite` : "none",
        font: "500 14px/16px Outfit, system-ui, sans-serif",
        letterSpacing: "-0.2px",
        cursor: "pointer"
      },
      children: label
    }
  );
}
function UiSendDisc({ disabled = !1 }) {
  return (0, import_react5.useEffect)(() => {
    ensureLessonMetalCss(), ensureCourseChatCss();
  }, []), /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    "button",
    {
      type: "button",
      "data-testid": "chat-send",
      "aria-label": KIT_CHAT.send,
      disabled,
      className: "cc-go uikit-mfx kit-mfx",
      style: {
        ...METAL_FX,
        flex: "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: KIT_METAL.sendPx,
        height: KIT_METAL.sendPx,
        minWidth: KIT_METAL.sendPx,
        minHeight: KIT_METAL.sendPx,
        padding: 0,
        borderRadius: "50%",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        background: KIT_CHAT.sendBg
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(PetalMark, { size: 18 })
    }
  );
}
function UiTextParticle({ theme }) {
  let t = tok(theme);
  return typeof window < "u" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiText, { theme, level: 1, children: "Heading 1" }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { "data-testid": "text-particle", style: { display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.muted, fontSize: 11, letterSpacing: "1.76px", textTransform: "uppercase" }, children: "kit particle Text \xB7 PT_* \xB7 particlesGL" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: {
      ...METAL_FX,
      padding: "28px 36px",
      borderRadius: 16,
      minWidth: 280,
      fontSize: 42,
      fontWeight: 800,
      letterSpacing: "-0.03em",
      lineHeight: 1.1,
      // denser readable stand-in until dust host mounts PT_ knobs (density=1)
      textShadow: "0 0 1px #f8f8f8, 0 0 12px rgba(248,248,248,0.25)"
    }, children: "Heading 1" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.cardFoot, fontSize: 12, fontFamily: "ui-monospace, monospace" }, children: "fontSize=64 \xB7 particleSize=1.6 \xB7 density=1 \xB7 scatter=48 \xB7 load=1s \xB7 morph=1.4s \xB7 magnetic=0.35" })
  ] });
}
function UiSpecViewer({ specPath = KIT_LAW_SPEC }) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UniversalSpecViewer, { specPath });
}
function UiLogoLoader() {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { "data-testid": "logo-loader", style: {
    width: 280,
    height: 180,
    display: "grid",
    placeItems: "center",
    background: "#000",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.08)"
  }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("img", { src: "favicon.svg", alt: "", width: 72, height: 72, style: { opacity: 0.72 } }) });
}
function UiChatComposer() {
  let box = (0, import_react5.useRef)(null), [text, setText] = (0, import_react5.useState)("What is \u03C6\xB2 + 1/\u03C6\xB2?");
  return (0, import_react5.useEffect)(() => {
    ensureCourseChatCss(), ensureLessonMetalCss();
  }, []), /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "kit-chat-story", "data-testid": "chat-composer", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    CourseChatComposer,
    {
      text,
      maxLength: KIT_CHAT.msgMax,
      placeholder: KIT_CHAT.placeholder,
      label: KIT_CHAT.placeholder,
      sendLabel: KIT_CHAT.send,
      box,
      onText: setText,
      onSubmit: () => {
      }
    }
  ) });
}
function UiChatInput() {
  return (0, import_react5.useEffect)(() => {
    ensureCourseChatCss();
  }, []), /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "kit-chat-story", "data-testid": "chat-input", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "cc-form", style: { margin: 0, maxWidth: 360 }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("textarea", { className: "cc-in", readOnly: !0, defaultValue: "", placeholder: KIT_CHAT.placeholder, "aria-label": KIT_CHAT.placeholder, rows: 1 }) }) });
}
function UiChatBubbles() {
  return (0, import_react5.useEffect)(() => {
    ensureCourseChatCss();
  }, []), /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "kit-chat-story cc-log", "data-testid": "chat-bubbles", role: "log", style: { position: "relative", minHeight: 120, padding: 12, maxWidth: 340, borderRadius: 12, background: "rgba(0,0,0,0.28)" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "cc-m", children: "Spec is a theorem. Ask anything about this lesson." }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "cc-m cc-you", children: "What is \u03C6\xB2 + 1/\u03C6\xB2?" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "cc-m", children: "\u03C6\xB2 + 1/\u03C6\xB2 = 3. That identity is the Trinity seal." })
  ] });
}
function UiChatCard() {
  let box = (0, import_react5.useRef)(null), [text, setText] = (0, import_react5.useState)("");
  (0, import_react5.useEffect)(() => {
    ensureCourseChatCss(), ensureLessonMetalCss();
  }, []);
  let av = `${KIT_CHAT.avatar}`;
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "kit-chat-host", "data-testid": "chat-card", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("aside", { className: "cc is-open", "aria-label": KIT_CHAT.title, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "cc-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "cc-av-btn", "aria-label": "Course helper face", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("img", { className: "cc-av", src: av, alt: "", width: 52, height: 52 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h2", { className: "cc-title", children: KIT_CHAT.title }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "cc-ctx", title: "Kit story", children: "Y12\xB7Z1" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "cc-hint", children: KIT_CHAT.hint }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "cc-log", role: "log", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "cc-m", children: "Spec is a theorem. Ask anything about this lesson." }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "cc-m cc-you", children: "What is \u03C6\xB2 + 1/\u03C6\xB2?" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "cc-m", children: "\u03C6\xB2 + 1/\u03C6\xB2 = 3. That identity is the Trinity seal." })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      CourseChatComposer,
      {
        text,
        maxLength: KIT_CHAT.msgMax,
        placeholder: KIT_CHAT.placeholder,
        label: KIT_CHAT.placeholder,
        sendLabel: KIT_CHAT.send,
        box,
        onText: setText,
        onSubmit: () => setText("")
      }
    )
  ] }) });
}
function UiHudButtonRow() {
  return (0, import_react5.useEffect)(() => {
    ensureLessonMetalCss();
  }, []), /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { "data-testid": "hud-buttons", style: { display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiMetalPill, {}),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiGhostGlass, {}),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTabPill, { selected: !1, label: "Lesson" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTabPill, { selected: !0, label: "Spec" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiSendDisc, {})
  ] });
}
function UiNetlistCard({ theme }) {
  let t = tok(theme), nodes = ["VDD", "GND", "IN+", "IN\u2212", "OUT", "FB"];
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { background: t.surfaceCard, border: `1px solid ${t.cardBorder}`, borderRadius: "12px", padding: "16px", maxWidth: "300px", width: "100%" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.muted, fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "10px" }, children: "Netlist Card" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.text, fontSize: "15px", fontWeight: 700, marginBottom: "12px" }, children: "OTA_2stage_v1" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px" }, children: nodes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { padding: "2px 8px", borderRadius: "4px", background: t.border, color: t.muted, fontSize: "11px", fontFamily: "monospace" }, children: n }, n)) }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { marginTop: "12px", paddingTop: "10px", borderTop: `1px solid ${t.border}`, color: t.cardFoot, fontSize: "11px" }, children: "6 ports \xB7 analog \xB7 specs/analog/netlist_card.t27" })
  ] });
}
var CHAT_PROPS = [
  { name: "CHAT_HOST_INSET_PX", type: "u32", def: "16", note: "Host card inset" },
  { name: "CHAT_HOST_RADIUS_PX", type: "u32", def: "16", note: "Glass card radius" },
  { name: "CHAT_SEND_PX", type: "u32", def: "36", note: "Metal send disc" },
  { name: "CHAT_SEND_MARK", type: "str", def: "#f8f8f8", note: "27-petal luminous" },
  { name: "CHAT_AVATAR", type: "str", def: "ghashtag-avatar.jpg", note: "Face lock \u2014 do not replace" }
];
function UiChatAgentModes() {
  let [mode, setMode] = (0, import_react5.useState)("act"), [perm, setPerm] = (0, import_react5.useState)("manual"), [phase, setPhase] = (0, import_react5.useState)("idle"), [log, setLog] = (0, import_react5.useState)([]), [needsApproval, setNeedsApproval] = (0, import_react5.useState)(!1), [text, setText] = (0, import_react5.useState)(""), box = (0, import_react5.useRef)(null), timers = (0, import_react5.useRef)([]);
  (0, import_react5.useEffect)(() => () => {
    timers.current.forEach((t) => window.clearTimeout(t));
  }, []);
  let later = (fn, ms) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, run = (input) => {
    if (timers.current.forEach((t) => window.clearTimeout(t)), timers.current = [], setLog([`you \xB7 ${input}`]), setNeedsApproval(!1), mode === "chat") {
      setPhase("thinking"), later(() => {
        setPhase("done"), setLog((l) => [...l, "kit-curator \xB7 answer (chat mode: no tools run)"]);
      }, 900);
      return;
    }
    setPhase("thinking"), later(() => {
      setPhase("running"), setLog((l) => [...l, "bash \xB7 t27c compile specs/t27f/ui_kit_agent.t27 \u2014 running"]);
    }, 700), later(() => {
      perm === "manual" ? (setPhase("awaiting"), setNeedsApproval(!0), setLog((l) => [...l, "bash \xB7 approval needed before the write lands"])) : (setPhase("done"), setLog((l) => [...l, `bash \xB7 exit 0 (${perm}: no approval gate)`]));
    }, 1900);
  }, approve = () => {
    setNeedsApproval(!1), setPhase("done"), setLog((l) => [...l, "write \xB7 allowed \u2014 exit 0"]);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10, width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, "data-testid": "chat-agent-modes", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgPill, { active: mode === "chat", onClick: () => setMode("chat"), children: "chat" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgPill, { active: mode === "act", onClick: () => setMode("act"), children: "act" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { color: "#555" }, children: "\xB7" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgPermMode, { mode: perm, onChange: setPerm })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { minHeight: 130, padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.08)", fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: "#B0B0B0", display: "flex", flexDirection: "column", gap: 5 }, children: [
      log.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { color: "#888" }, children: "send a line \u2014 the agent runs it through the current mode" }),
      log.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: l }, i)),
      phase === "thinking" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgShimmer, { text: "Thinking\u2026" }),
      phase === "running" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgShimmer, { text: "bash \u2014 running" }),
      phase === "awaiting" && needsApproval && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgShimmer, { text: "awaiting your approval" })
    ] }),
    needsApproval && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      AgApprovalCard,
      {
        title: "Approval \xB7 write outside Kit",
        subject: "write specs/t27f/ui_kit_agent.t27",
        requester: "subagent kit-curator"
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      CourseChatComposer,
      {
        text,
        maxLength: KIT_CHAT.msgMax,
        placeholder: "type for the agent\u2026",
        label: "type for the agent",
        sendLabel: "Send",
        box,
        onText: setText,
        onSubmit: () => {
          text.trim() && (run(text.trim()), setText(""));
        }
      }
    )
  ] });
}
var STORIES = [
  { id: "agents-guide", title: "Guide / For agents", component: "guide", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiAgentsGuide, {}), specPath: "specs/t27f/ui_kit_agents_guide.t27", description: "How an agent writes interface here: the order of work, the rules, what to take. Written in .t27." },
  { id: "particle-factory", title: "Particle factory / Studio", component: "factory", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiParticleFactory, {}), specPath: "specs/t27f/ui_kit_agents_guide.t27", description: "A word, a logo or a picture made of star particles. Five motion styles, live controls, PNG export and a device test." },
  { id: "home-chat", title: "Chat / Main page and presentations", component: "chat", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiHomeChat, {}), specPath: "specs/t27f/ui_kit_agents_guide.t27", description: "The input stands in the middle and moves down when you write. The agent answers with Kit parts and builds a presentation from star particles." },
  { id: "passport-card", title: "Passport / Card", component: "passport", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiPassportCard, {}), specPath: "specs/t27f/ui_kit_agents_guide.t27", description: "The digital passport. The engraving is drawn from the number: no two passports share it." },
  { id: "sign-in-card", title: "Passport / Sign in with Telegram", component: "passport", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiSignInCard, {}), specPath: "specs/t27f/ui_kit_agents_guide.t27", description: "The window behind every Sign in button. Black, a hairline, brackets on two corners." },
  { id: "road-step", title: "Passport / Welcome step", component: "passport", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiRoadStep, {}), specPath: "specs/t27f/ui_kit_agents_guide.t27", description: "Where the person is, what the step gives, one main button. Press Next." },
  { id: "voice-player", title: "Passport / Voice player", component: "passport", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiVoicePlayer, {}), specPath: "specs/t27f/ui_kit_agents_guide.t27", description: "The voice sample of a passport." },
  { id: "switch-row", title: "Passport / Switch row", component: "passport", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiSwitchRow, {}), specPath: "specs/t27f/ui_kit_agents_guide.t27", description: "A choice that takes effect at once, with its consequence under the title." },
  { id: "hud-buttons", title: "HUD / All buttons (lesson metal)", component: "hud", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiHudButtonRow, {}), specPath: "apps/website/specs/theme/lesson_shell.t27", description: "mfxBeam + Metal disc \u2014 same as .ls-tab / cc-go" },
  { id: "spec-viewer", title: "Spec / Universal viewer", component: "spec", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiSpecViewer, {}), specPath: "apps/website/public/play/embed.html", description: "One Spec viewer \u2014 /play/embed.html. Lesson Spec tab and this story load the same player." },
  { id: "button-metal", title: "HUD / Metal pill", component: "hud", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiMetalPill, {}), specPath: "apps/website/specs/theme/lesson_t27f_bridge.t27" },
  { id: "button-tab-pill", title: "HUD / Tab pill (mfxBeam)", component: "hud", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", gap: 8 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTabPill, { selected: !1, label: "Lesson" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTabPill, { selected: !0, label: "Spec" })
  ] }), specPath: "apps/website/specs/theme/lesson_shell.t27", description: "Selected Spec tab = CSS_LIBDEV mfxBeam" },
  { id: "chat-card", title: "Chat / Glass card", component: "chat", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiChatCard, {}), specPath: "apps/website/specs/chat/course-chat.t27", description: "Frozen course helper \u2014 face lock, oval composer, no close pill", props: CHAT_PROPS, code: "<CourseChatComposer \u2026 /> + CHAT_CSS_GLASS" },
  { id: "chat-composer", title: "Chat / Composer", component: "chat", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiChatComposer, {}), specPath: "apps/website/specs/chat/course-chat.t27", description: "Real CourseChatComposer oval + Metal send", props: CHAT_PROPS },
  { id: "agent-chat-modes", title: "Chat \xD7 Agent / All modes live", component: "chat", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiChatAgentModes, {}), specPath: "specs/t27f/ui_kit_agent.t27", description: "The REAL composer (frozen law) + the agent running it: chat/act \xD7 manual/acceptEdits/plan/auto. Send a line and watch the gate move." },
  { id: "chat-input", title: "Chat / Ask input", component: "chat", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiChatInput, {}), specPath: "apps/website/specs/chat/course-chat.t27", description: ".cc-in inside oval \u2014 no bright rectangle" },
  { id: "chat-bubbles", title: "Chat / Message bubbles", component: "chat", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiChatBubbles, {}), specPath: "apps/website/specs/chat/course-chat.t27", description: ".cc-m / .cc-you matte glass bubbles" },
  { id: "chat-send", title: "Chat / Send disc 36", component: "chat", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiSendDisc, {}), specPath: "apps/website/specs/chat/course-chat.t27", description: "CHAT_SEND metal + metallic 27-petal mark" },
  { id: "button-ghost-glass", title: "HUD / Ghost glass", component: "hud", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiGhostGlass, {}), specPath: "specs/t27f/ui_kit_catalog.t27" },
  { id: "button-icon-disc", title: "HUD / Send disc 36", component: "hud", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiSendDisc, {}), specPath: "apps/website/specs/chat/course-chat.t27", description: "Same send disc \u2014 metallic triangle/petal mark" },
  { id: "button-primary-default", title: "Button / Primary / Default", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "primary", state: "default" }), specPath: "specs/uikit/stories.t27" },
  { id: "button-primary-hover", title: "Button / Primary / Hover", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "primary", state: "hover" }), specPath: "specs/uikit/stories.t27" },
  { id: "button-primary-active", title: "Button / Primary / Active", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "primary", state: "active" }), specPath: "specs/uikit/stories.t27" },
  { id: "button-primary-disabled", title: "Button / Primary / Disabled", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "primary", state: "disabled" }), specPath: "specs/uikit/stories.t27" },
  { id: "button-secondary-default", title: "Button / Secondary / Default", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "secondary", state: "default" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-secondary-hover", title: "Button / Secondary / Hover", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "secondary", state: "hover" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-secondary-disabled", title: "Button / Secondary / Disabled", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "secondary", state: "disabled" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-ghost-default", title: "Button / Ghost / Default", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "ghost", state: "default" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-ghost-hover", title: "Button / Ghost / Hover", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "ghost", state: "hover" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-ghost-disabled", title: "Button / Ghost / Disabled", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "ghost", state: "disabled" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-success-default", title: "Button / Success / Default", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "success", state: "default" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-success-hover", title: "Button / Success / Hover", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "success", state: "hover" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-success-disabled", title: "Button / Success / Disabled", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "success", state: "disabled" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-warn-default", title: "Button / Warn / Default", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "warn", state: "default" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-warn-hover", title: "Button / Warn / Hover", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "warn", state: "hover" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "button-warn-disabled", title: "Button / Warn / Disabled", component: "button", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiButton, { theme: t, variant: "warn", state: "disabled" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "card-default", title: "Card / Default", component: "card", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiCard, { theme: t, state: "default" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "card-hover", title: "Card / Hover", component: "card", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiCard, { theme: t, state: "hover" }), specPath: "specs/t27f/vf_storybook.t27" },
  {
    id: "input-default",
    title: "Input / Default",
    component: "input",
    render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(InteractiveInput, { theme: t }),
    specPath: "specs/uikit/stories.t27",
    interactions: [{ action: "focus", expect: "focus" }]
  },
  { id: "input-error", title: "Input / Error", component: "input", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiInput, { theme: t, state: "error" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "input-focus", title: "Input / Focus", component: "input", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiInput, { theme: t, state: "focus" }), specPath: "specs/t27f/vf_storybook.t27" },
  {
    id: "badge-primary",
    title: "Badge / Primary / Default",
    component: "badge",
    render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(InteractiveBadge, { theme: t, variant: "primary" }),
    specPath: "specs/uikit/stories.t27",
    interactions: [
      { action: "hover", expect: "hover" },
      { action: "click", expect: "active" },
      { action: "focus", expect: "hover" }
    ]
  },
  { id: "badge-primary-hover", title: "Badge / Primary / Hover", component: "badge", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme: t, variant: "primary", state: "hover" }), specPath: "specs/uikit/stories.t27" },
  { id: "badge-primary-active", title: "Badge / Primary / Active", component: "badge", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme: t, variant: "primary", state: "active" }), specPath: "specs/uikit/stories.t27" },
  { id: "badge-primary-disabled", title: "Badge / Primary / Disabled", component: "badge", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme: t, variant: "primary", state: "disabled" }), specPath: "specs/uikit/stories.t27" },
  { id: "badge-secondary", title: "Badge / Secondary", component: "badge", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme: t, variant: "secondary" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "badge-ghost", title: "Badge / Ghost", component: "badge", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme: t, variant: "ghost" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "badge-success", title: "Badge / Success", component: "badge", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme: t, variant: "success" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "badge-warn", title: "Badge / Warn", component: "badge", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme: t, variant: "warn" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "nav-active-0", title: "Nav / Active 0", component: "nav", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiNav, { theme: t, activeIdx: 0 }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "nav-active-1", title: "Nav / Active 1", component: "nav", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiNav, { theme: t, activeIdx: 1 }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "nav-active-2", title: "Nav / Active 2", component: "nav", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiNav, { theme: t, activeIdx: 2 }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "table-1-row", title: "Table / 1 Row", component: "table", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTable, { theme: t, rows: 1 }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "table-2-rows", title: "Table / 2 Rows", component: "table", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTable, { theme: t, rows: 2 }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "task-card", title: "Task Card", component: "task-card", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTaskCard, { theme: t }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "input-disabled", title: "Input / Disabled", component: "input", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiInput, { theme: t, state: "disabled" }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "text-md-doc", title: "Text / H1\u2026H6 + Body", component: "text", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTextMdDoc, { theme: t }), specPath: "specs/t27f/ui_kit.t27", description: "kit_text_md_doc on lesson metal \u2014 mfxBeam plate, KIT_METAL silver type" },
  { id: "text-h1", title: "Text / H1", component: "text", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiText, { theme: t, level: 1 }), specPath: "specs/t27f/ui_kit.t27" },
  { id: "text-h2", title: "Text / H2", component: "text", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiText, { theme: t, level: 2 }), specPath: "specs/t27f/ui_kit.t27" },
  { id: "text-h3", title: "Text / H3", component: "text", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiText, { theme: t, level: 3 }), specPath: "specs/t27f/ui_kit.t27" },
  { id: "text-h4", title: "Text / H4", component: "text", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiText, { theme: t, level: 4 }), specPath: "specs/t27f/ui_kit.t27" },
  { id: "text-h5", title: "Text / H5", component: "text", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiText, { theme: t, level: 5 }), specPath: "specs/t27f/ui_kit.t27" },
  { id: "text-h6", title: "Text / H6", component: "text", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiText, { theme: t, level: 6 }), specPath: "specs/t27f/ui_kit.t27" },
  { id: "text-body", title: "Text / Body", component: "text", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiText, { theme: t, level: 0, children: "Body \u2014 \u03C6\xB2 = \u03C6 + 1. Every spec is a theorem; every test is a proof." }), specPath: "specs/t27f/ui_kit.t27" },
  { id: "container-row", title: "Container / Row", component: "container", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiContainer, { theme: t }), specPath: "specs/t27f/vf_storybook.t27" },
  { id: "text-particle", title: "Text / Particle", component: "dust", render: (t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTextParticle, { theme: t }), specPath: "specs/t27f/ui_kit_catalog.t27", description: "Wensity knobs \u2192 particlesGL; reduced-motion solid" },
  { id: "logo-loader", title: "Boot / Logo loader", component: "boot", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiLogoLoader, {}), specPath: "scripts/boot-shell.ts", description: "Minimal star-dust boot \u2014 petal only" },
  // ── AGENT / Behavior — atoms & molecules systematized from deepseek-harness (dsh) ──
  { id: "agent-state-dot", title: "Agent / State dot", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { display: "flex", gap: 18, alignItems: "center", fontFamily: "Outfit, system-ui, sans-serif" }, children: ["done", "warning", "ongoing", "error", "idle"].map((s) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { style: { display: "flex", alignItems: "center", gap: 8, color: "#B0B0B0", fontSize: 12 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgStateDot, { state: s, edge: 12 }),
    " ",
    s
  ] }, s)) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_state_dot \u2014 dsh StateDot semantic, Kit metal beam for ongoing" },
  { id: "agent-pill", title: "Agent / Pill", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgPill, { children: "static" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgPill, { active: !0, children: "selected" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgPill, { onClick: () => {
    }, children: "interactive" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgPill, { active: !0, onClick: () => {
    }, children: "active + click" })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_pill \u2014 interactive iff onClick (dsh Pill law), active = mfxBeam border" },
  { id: "agent-tag", title: "Agent / Tag", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgTag, { children: "neutral" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgTag, { tone: "metal", children: "metal" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgTag, { tone: "warn", children: "warn" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgTag, { tone: "error", children: "error" })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_tag \u2014 11px read-only badge; size separates it from Pill (dsh law)" },
  { id: "agent-glyph", title: "Agent / Tool glyph", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { display: "flex", gap: 14, fontFamily: "Outfit, system-ui, sans-serif", color: "#B0B0B0", fontSize: 12, alignItems: "center" }, children: ["bash", "read", "search", "web", "write", "ask", "todo", "plan"].map((tool) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { style: { display: "flex", alignItems: "center", gap: 4 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgGlyph, { tool }),
    " ",
    tool
  ] }, tool)) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_glyph \u2014 wire-name keyed dispatch (dsh keyed toolviews); unknown tool falls back to \xB7" },
  { id: "agent-shimmer", title: "Agent / Shimmer", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", gap: 24, fontFamily: "Outfit, system-ui, sans-serif", fontSize: 13, alignItems: "center" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgShimmer, { text: "Running t27c compile" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgShimmer, { text: "awaiting args", duration: 3 }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { color: "#B0B0B0" }, children: "settled \u2014 static" })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_shimmer \u2014 motion only on running-now states; KIT colors, pauses offscreen, reduced-motion static" },
  { id: "agent-tool-call", title: "Agent / Tool call (3 phases)", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", flexDirection: "column", width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgToolCallRow, { phase: "preparing", tool: "write", summary: "specs/t27f/ui_kit_agent.t27", meta: "awaiting args" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgToolCallRow, { phase: "start", tool: "bash", summary: "t27c compile specs/uikit/stories.t27", meta: "running" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(AgToolCallRow, { phase: "result", tool: "read", summary: "src/lib/kitTokens.ts", meta: "74 lines", children: [
      "export const KIT = ",
      "{",
      " bg: '#000000', metal: '#F8F8F8', dust: '#B0B0B0' ",
      "}"
    ] })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_tool_call \u2014 preparing|start|result wire phases; active rows shimmer their tool name, result rows keep the dot" },
  { id: "agent-status-line", title: "Agent / Status line", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgStatusLine, { action: "Running t27c compile specs/uikit/stories.t27", elapsed: "12s" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgStatusLine, { action: "Reading kitAgent review notes", elapsed: "3s" })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_status \u2014 the one line saying what the agent is doing now (Hermes law), shimmer + elapsed" },
  { id: "agent-terminal-row", title: "Agent / Terminal row", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgTerminalRow, { command: "t27c gen ts specs/t27f/ui_kit.t27", exit: 0, duration: "3.1s", output: "wrote src/lib/courseChat.gen.ts (412 lines)" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgTerminalRow, { command: "t27c compile specs/broken.t27", exit: 1, duration: "0.4s", output: "error: expected type u8, found i8" })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_terminal \u2014 command + exit code, output under the disclosure (assistant-ui law)" },
  { id: "agent-perm-mode", title: "Agent / Permission modes", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgPermMode, { mode: "manual", onChange: () => {
  } }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_perm_mode \u2014 manual \xB7 acceptEdits \xB7 plan \xB7 auto (Claude Code law); active reads metal with an underline" },
  { id: "agent-tool-tree", title: "Agent / Tool tree", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", flexDirection: "column", width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgToolCallRow, { phase: "result", tool: "search", summary: "grep kitMetal \u2014 5 matches", meta: "12ms" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgToolCallRow, { phase: "result", tool: "read", summary: "src/lib/kitMetal.ts", meta: "69 lines" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgToolCallRow, { phase: "result", tool: "web", summary: "deepseek-harness docs \xB7 slots.ts", meta: "200" })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_tool_tree \u2014 composed call rows on hairlines (dsh ToolCallTree)" },
  { id: "agent-approval-card", title: "Agent / Approval card", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    AgApprovalCard,
    {
      title: "Approval \xB7 write outside Kit",
      description: "The agent asks to write beyond apps/website/src/lib/kitAgent.tsx.",
      subject: "write apps/website/specs/theme/lesson_shell.t27",
      warning: "Host shell is FROZEN (owner law 2026-12-10).",
      requester: "subagent kit-curator"
    }
  ) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_approval \u2014 no box: dust vertical line, text actions, subagent attribution (Claude Code law)" },
  { id: "agent-plan-card", title: "Agent / Plan card", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgPlanCard, { title: "Plan \xB7 systematize agent kit", steps: [
    { text: "inventory dsh ui-* packages", state: "done" },
    { text: "atoms: dot / pill / tag / glyph", state: "done" },
    { text: "molecules: call / approval / plan", state: "ongoing" },
    { text: "thinking trace + timeline", state: "idle" }
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_plan \u2014 submitted plan checklist (dsh PlanCard)" },
  { id: "agent-subagent-card", title: "Agent / Subagent row", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 8, fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgSubagentCard, { name: "kit-curator", lineage: "owner \u2192 kit-curator \xB7 2 hops", state: "ongoing", progress: "3/7" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgSubagentCard, { name: "spec-auditor", lineage: "owner \u2192 kit-curator \u2192 spec-auditor", state: "done", progress: "7/7" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgSubagentCard, { name: "film-render", lineage: "owner \u2192 film-render", state: "error", progress: "4/9" })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_subagent \u2014 lineage + live progress (dsh SubagentsSection + HeaderLineage)" },
  { id: "agent-session-status", title: "Agent / Session status", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 8, fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgSessionRow, { title: "session \xB7 kit-agent-demo", state: "ongoing", unread: !0 }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgSessionRow, { title: "session \xB7 dust-lesson", state: "done" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgSessionRow, { title: "session \xB7 nn-relu-film", state: "warning", unread: !0 })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_session \u2014 read/unread/failed reading state (dsh ui-session-status)" },
  { id: "agent-behavior-scene", title: "Agent / Behavior scene", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgBehaviorScene, {}), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_scene \u2014 a whole turn composed from the atoms above, in Kit dust/metal" },
  // ── AGENT / Wave 1 — control, edits, dialogue (owner one-shot, .t27 → WASM → gen) ──
  { id: "agent-checkpoint", title: "Agent / Checkpoint", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgCheckpoint, { label: "checkpoint \xB7 before write spec", time: "14:02", current: !0 }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgCheckpoint, { label: "checkpoint \xB7 after dsh audit", time: "13:47" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgCheckpoint, { label: "checkpoint \xB7 kit wave 1", time: "13:31" })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_checkpoint \u2014 return point per turn: restore \xB7 fork \xB7 replay (LAW_AGENT_CHECKPOINT)" },
  { id: "agent-rewind-graph", title: "Agent / Rewind graph", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgRewindGraph, { points: ["cp:0 start", "cp:1 dsh audit", "cp:2 forked write", "cp:3 live"], liveIndex: 1 }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_rewind_graph \u2014 checkpoint chain; the abandoned branch reads gray" },
  { id: "agent-context-meter", title: "Agent / Context meter", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgContextMeter, { used: 61200, limit: 2e5 }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgContextMeter, { used: 9400 })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_context_meter \u2014 % only when computable (LAW_AGENT_CONTEXT_HONEST); second row has no limit" },
  { id: "agent-diff-hunk", title: "Agent / Diff hunk", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgDiffHunk, { file: "src/lib/kitAgent.tsx", lines: [
    { kind: "ctx", text: "export function AgPlanCard({ title, steps }) {" },
    { kind: "del", text: "  return <div style={GLASS}>" },
    { kind: "add", text: "  return <div style={{ display: flex, flexDirection: column }}>" },
    { kind: "ctx", text: "  // \u2026" }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_diff_hunk \u2014 Keep \xB7 Undo \xB7 Apply per block" },
  { id: "agent-review-queue", title: "Agent / Review queue", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgReviewQueue, { items: [
    { title: "push fix/course-hud-spec-chat", risk: "high" },
    { title: "edit specs/uikit/stories.t27", risk: "med" },
    { title: "read t27f contract", risk: "low" }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_review_queue \u2014 by risk, riskiest first with actions in reach" },
  { id: "agent-queue", title: "Agent / Queue", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgQueue, { items: [
    { text: "\u0438 \u043F\u0440\u043E\u0432\u0435\u0440\u044C \u0441\u043F\u0435\u043A\u0438 \u043F\u043E\u0441\u043B\u0435", state: "sending" },
    { text: "\u043F\u043E\u0442\u043E\u043C \u043A\u043E\u043C\u043C\u0438\u0442\u044C", state: "queued" }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_queue \u2014 messages typed while generating wait in line" },
  { id: "agent-citation", title: "Agent / Citation", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    AgCitation,
    {
      text: "The kit holds no colours of its own \u2014 the theme layer resolves them later.",
      source: "specs/t27f/ui_kit.t27",
      quote: "The kit holds no colours, no pixel sizes and no layout code."
    }
  ) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_citation \u2014 marker opens the verbatim quote and its source" },
  { id: "agent-ledger", title: "Agent / Ledger", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgLedger, { entries: [
    { what: "wrote src/lib/kitAgent.tsx", time: "14:05" },
    { what: "wrote specs/t27f/ui_kit_agent.t27", time: "14:01" },
    { what: "pushed fix/course-hud-spec-chat", time: "13:52", irreversible: !0 }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_ledger \u2014 every change Undo-able or marked irreversible (LAW_AGENT_LEDGER)" },
  { id: "agent-permission-request", title: "Agent / Permission request", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgPermissionRequest, { who: "kit-curator", why: "the law file lives outside the host mirror", what: "write specs/t27f/ui_kit_agent.t27" }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_permission_request \u2014 one right: once | hour | always, Revoke visible after grant (LAW_AGENT_PERMISSION_SCOPE)" },
  { id: "agent-run-controls", title: "Agent / Run controls", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgRunControls, {}) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_run_controls \u2014 Stop \xB7 Resume \xB7 Retry \xB7 Steer \xB7 Queue, Chat/Act axis" },
  { id: "agent-decision-card", title: "Agent / Decision card", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgDecisionCard, { question: "Which wave first: control or edits?", options: ["control", "edits", "both in parallel"] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_decision_card \u2014 options plus a line for your own answer" },
  { id: "agent-thinking-loader", title: "Agent / Thinking loader", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgThinkingLoader, {}) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_thinking_loader \u2014 one shimmer line, the phrase changes calmly" },
  { id: "agent-activity-log", title: "Agent / Activity log", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgActivityLog, { events: [
    { time: "14:02", text: "read the one-shot order: waves 1 and 2" },
    { time: "14:03", text: "compiled the spec through the WASM" },
    { time: "14:05", text: "writing kitAgent.gen.ts consumers", live: !0 }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_activity_log \u2014 the run as a story, one quiet sentence per row" },
  // ── AGENT / Wave 2 — context, observability, multi-agent, trust ──
  { id: "agent-usage", title: "Agent / Usage", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgUsage, { input: 48210, output: 6140, reasoning: 12900, cache: 24e3, limit: 2e5 }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_usage \u2014 input / output / reasoning / cache; % only against a declared limit" },
  { id: "agent-context-compaction", title: "Agent / Context compaction", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgContextCompaction, { slices: [
    { label: "turn 1-4 \xB7 dsh audit", tokens: 18400 },
    { label: "turn 5-9 \xB7 kit atoms", tokens: 22800 },
    { label: "turn 10-12 \xB7 review", tokens: 12200 }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_context_compaction \u2014 slice strip folds into one summary row" },
  { id: "agent-trace-waterfall", title: "Agent / Trace waterfall", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgTraceWaterfall, { steps: [
    { name: "analyze spec (WASM)", ms: 410, cost: 0 },
    { name: "thinking", ms: 8600, cost: 0.021 },
    { name: "write kitAgent.tsx", ms: 1900, cost: 4e-3 },
    { name: "tsc + vite build", ms: 41e3, cost: 0 }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_trace_waterfall \u2014 time per step, slowest marked, cost at the right" },
  { id: "agent-test-results", title: "Agent / Test results", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgTestResults, { suites: [
    { name: "kit spec compile", pass: 3, fail: 0 },
    { name: "uikit bilingual contract", pass: 12, fail: 1, stack: `expected en/ru parity on key agent_commit_note
  got: ru missing 1 key` },
    { name: "secrets scan", pass: 5, fail: 0 }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_test_results \u2014 suites on rows, failures open their stack" },
  { id: "agent-commit", title: "Agent / Commit", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgCommit, { hash: "97f88c037e", message: "feat(site): universal spec viewer everywhere", files: 234, verified: !0 }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgCommit, { hash: "acd844975f", message: "feat(site): save UI Kit host metal HUD Text boot stories", files: 18 })
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_commit \u2014 hash, message, files; signed / unsigned reads honestly" },
  { id: "agent-inbox", title: "Agent / Inbox", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgInbox, { items: [
    { title: "rebuild dust-lesson film after atlas change", state: "ongoing", note: "7/12" },
    { title: "RFQ mail wave-2 sweep", state: "done", note: "0 new" },
    { title: "sigmoid triptych rerender", state: "warning" }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_inbox \u2014 background tasks as quiet rows" },
  { id: "agent-running-now", title: "Agent / Running now", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgRunningNow, { count: 2 }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_running_now \u2014 the one shimmer pill for the header" },
  { id: "agent-recap", title: "Agent / Recap", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    AgRecap,
    {
      needsYou: ["approval: write lesson_shell.t27 (frozen host)"],
      failed: ["nn-sigmoid lipsync pass 2"],
      done: ["wave 1 catalog in .t27", "WASM integration green"]
    }
  ) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_recap \u2014 while you were away: needs you / failed / done" },
  { id: "agent-memory-panel", title: "Agent / Memory panel", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgMemoryPanel, { items: [
    { text: "owner law: Kit = SSOT, only-t27" },
    { text: "course-chat FROZEN 2026-12-09", paused: !0 },
    { text: "remote moved to Trinity-S-AI-DNA/trinity" }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_memory_panel \u2014 pause / forget with Undo on every row" },
  { id: "agent-autonomy-dial", title: "Agent / Autonomy dial", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgAutonomyDial, { alwaysAsk: ["push to origin", "write outside apps/website"] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_autonomy_dial \u2014 acts on its own vs asks first; locked items always ask" },
  { id: "agent-steering", title: "Agent / Steering", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgSteering, {}) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_steering \u2014 a note for the next step or interrupt now" },
  { id: "agent-sources", title: "Agent / Sources", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgSources, { items: [
    { title: "DeepSeek Harness \xB7 ui-tool contract slots.ts", ref: "local src" },
    { title: "dsh ui-primitives StateDot.tsx", ref: "local src" },
    { title: "owner review: Hermes / Claude Code / assistant-ui", ref: "chat" }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_sources \u2014 where the answer came from, quiet refs" },
  { id: "agent-activity-timeline", title: "Agent / Activity timeline", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AgActivityTimeline, { groups: [
    { time: "13:31", events: ["owner review landed", "minimalism law applied"] },
    { time: "13:49", events: ["one-shot order: waves 1+2", "spec rewritten as one t27 module"] },
    { time: "13:55", events: ["WASM compile green", "kitAgent.gen.ts written"] }
  ] }) }), specPath: "specs/t27f/ui_kit_agent.t27", description: "agent_activity_timeline \u2014 run events grouped by time" },
  { id: "agent-registry", title: "Agent / Registry (.t27)", component: "agent", render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { width: "min(560px, 100%)", fontFamily: "Outfit, system-ui, sans-serif" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { style: { fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#888" }, children: [
      "specs/t27f/ui_kit_agent.t27 \xB7 WASM \xB7 v",
      KIT_AGENT_REGISTRY.length > 0 ? "1" : "0",
      " \xB7 ",
      KIT_AGENT_REGISTRY.length,
      " components \xB7 laws: ",
      KIT_AGENT_LAWS.length
    ] }) }),
    KIT_AGENT_REGISTRY.map((x) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.08)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { style: { fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#F8F8F8", width: 26 }, children: [
        "w",
        x.wave
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { fontFamily: "JetBrains Mono, monospace", fontSize: 12, color: x.kind === "composition" ? "#F8F8F8" : "#B0B0B0", flex: 1 }, children: x.id }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#888" }, children: x.from })
    ] }, x.id))
  ] }), specPath: "specs/t27f/ui_kit_agent.t27", description: "The .t27 catalog as the WASM compiler read it \u2014 the host renders this registry, not its own list" }
];
function UiGroupAll({ group }) {
  let rows = STORIES.filter((s) => s.component === group);
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 0, width: "100%" }, "data-testid": `all-${group}`, children: rows.map((s) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { padding: "18px 0 22px", borderBottom: "1px solid rgba(255,255,255,0.08)" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "baseline", gap: 10, marginBottom: 12 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { fontSize: 14, fontWeight: 700, color: "#FFFFFF" }, children: s.title }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#888" }, children: s.id })
    ] }),
    s.description && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { style: { margin: "-8px 0 12px", fontSize: 12, color: "#888", maxWidth: 640 }, children: s.description }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { padding: 16, border: "1px solid rgba(255,255,255,0.10)", borderRadius: 12, background: "rgba(0,0,0,0.5)", display: "inline-block", minWidth: 200 }, children: s.render("t27") })
  ] }, s.id)) });
}
function UiGroupAllAll() {
  let groups = [...new Set(STORIES.map((s) => s.component))];
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { display: "flex", flexDirection: "column", width: "100%" }, "data-testid": "all-everything", children: groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { padding: "26px 0 4px", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "#888", fontFamily: "'JetBrains Mono', monospace" }, children: [
      g,
      " \xB7 ",
      STORIES.filter((s) => s.component === g).length
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiGroupAll, { group: g })
  ] }, g)) });
}
var ALL_STORIES = [
  {
    id: "all",
    title: "All / everything",
    component: "all",
    render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiGroupAllAll, {}),
    specPath: "specs/t27f/ui_kit.t27",
    description: `The whole kit on one page \u2014 ${STORIES.length} stories across ${new Set(STORIES.map((s) => s.component)).size} groups, live`
  },
  ...[...new Set(STORIES.map((s) => s.component))].map((group) => ({
    id: `all-${group}`,
    title: `All / ${group}`,
    component: group,
    render: () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiGroupAll, { group }),
    specPath: "specs/t27f/ui_kit.t27",
    description: `Every behavior of the ${group} group on one page \u2014 ${STORIES.filter((s) => s.component === group).length} stories, live`
  }))
], CATALOG = [...ALL_STORIES, ...STORIES], COMPONENTS = [...new Set(CATALOG.map((s) => s.component))], HEAD_PX = 60;
function storyIdFromHash() {
  let id = new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("story");
  return CATALOG.some((x) => x.id === id) ? id : "hud-buttons";
}
function UIKit() {
  let [theme, setTheme] = (0, import_react5.useState)("t27"), [activeId, setActiveId] = (0, import_react5.useState)(storyIdFromHash), [tab, setTab] = (0, import_react5.useState)("stories"), [detail, setDetail] = (0, import_react5.useState)("preview"), [openGroups, setOpenGroups] = (0, import_react5.useState)(/* @__PURE__ */ new Set(["hud", "chat", ...COMPONENTS])), [stepResults, setStepResults] = (0, import_react5.useState)([]), t = tok("t27"), story = CATALOG.find((s) => s.id === activeId);
  (0, import_react5.useEffect)(() => {
    ensureLessonMetalCss(), ensureCourseChatCss(), ensureAgentKitCss();
  }, []), (0, import_react5.useEffect)(() => {
    setStepResults([]), setDetail("preview");
  }, [activeId]);
  let [narrow, setNarrow] = (0, import_react5.useState)(() => window.matchMedia("(max-width: 640px)").matches), [drawerOpen, setDrawerOpen] = (0, import_react5.useState)(!1);
  (0, import_react5.useEffect)(() => {
    let mq = window.matchMedia("(max-width: 640px)"), onChange = () => {
      setNarrow(mq.matches), mq.matches || setDrawerOpen(!1);
    };
    return mq.addEventListener("change", onChange), () => mq.removeEventListener("change", onChange);
  }, []), (0, import_react5.useEffect)(() => {
    let apply = () => setActiveId(storyIdFromHash());
    return window.addEventListener("hashchange", apply), () => window.removeEventListener("hashchange", apply);
  }, []), (0, import_react5.useEffect)(() => {
    let next = (window.location.hash.split("?")[0] || "#/uikit") + "?story=" + activeId;
    window.location.hash !== next && history.replaceState(null, "", next);
  }, [activeId]);
  let runSteps = async () => {
    let el = document.getElementById("uikit-canvas")?.querySelector("[data-testid]"), run = async (s) => el ? (s.action === "hover" ? el.dispatchEvent(new MouseEvent("mouseenter")) : s.action === "click" ? el.dispatchEvent(new MouseEvent("mousedown", { bubbles: !0 })) : el.focus(), await new Promise((r) => setTimeout(r, 80)), { pass: el.dataset.state === s.expect, msg: `${s.action} \u2192 "${el.dataset.state}"` }) : { pass: !1, msg: "not found" };
    setStepResults(await Promise.all((story.interactions ?? []).map(run)));
  }, toggle = (comp) => {
    setOpenGroups((prev) => {
      let next = new Set(prev);
      return next.has(comp) ? next.delete(comp) : next.add(comp), next;
    });
  }, matte = !0, glassBg = matte ? "rgba(0,0,0,0.62)" : "#FFFFFF", asideStyle = narrow ? { position: "fixed", top: 0, bottom: 0, left: drawerOpen ? "0" : "-240px", width: "230px", zIndex: 40, transition: "left 0.2s ease", boxShadow: drawerOpen ? "0 0 24px rgba(0,0,0,0.5)" : "none", borderRight: `1px solid ${t.cardBorder}`, overflow: "auto", background: glassBg, backdropFilter: matte ? "blur(16px)" : void 0, WebkitBackdropFilter: matte ? "blur(16px)" : void 0 } : { width: "230px", borderRight: `1px solid ${t.cardBorder}`, overflow: "auto", flexShrink: 0, background: glassBg, backdropFilter: matte ? "blur(16px)" : void 0, WebkitBackdropFilter: matte ? "blur(16px)" : void 0 };
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", height: "100vh", fontFamily: "Outfit, system-ui, sans-serif", background: matte ? "#000" : t.bg, color: t.text, overflow: "hidden" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("aside", { style: asideStyle, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { boxSizing: "border-box", height: HEAD_PX, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 12px", borderBottom: `1px solid ${t.cardBorder}` }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.accent, fontWeight: 800, fontSize: "15px", lineHeight: "20px", letterSpacing: "0.04em" }, children: "t27 UI Kit" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { color: t.muted, fontSize: "11px", lineHeight: "16px" }, children: [
          "SSOT \xB7 ",
          CATALOG.length,
          " stories \xB7 inherit"
        ] })
      ] }),
      COMPONENTS.map((comp) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { onClick: () => toggle(comp), style: { display: "block", width: "100%", textAlign: "left", padding: "6px 12px", background: "none", border: "none", color: t.muted, fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit" }, children: comp }),
        openGroups.has(comp) && CATALOG.filter((s) => s.component === comp).map((s) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { onClick: () => {
          setActiveId(s.id), setTab("stories"), setDrawerOpen(!1);
        }, style: { display: "block", width: "100%", textAlign: "left", padding: "5px 20px", background: activeId === s.id ? theme === "t27" ? "#111" : "#EEE" : "none", border: "none", borderLeft: activeId === s.id ? `2px solid ${t.accent}` : "2px solid transparent", color: activeId === s.id ? t.accent : t.text, fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }, children: s.title.split(" / ").slice(-2).join(" / ") }, s.id))
      ] }, comp)),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { borderTop: `1px solid ${t.cardBorder}`, marginTop: "8px" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.muted, fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", padding: "6px 12px" }, children: "Tools" }),
        ["netlist", "badge-vr"].map((id) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { onClick: () => {
          setTab(id), setDrawerOpen(!1);
        }, style: { display: "block", width: "100%", textAlign: "left", padding: "5px 20px", background: tab === id ? theme === "t27" ? "#111" : "#EEE" : "none", border: "none", borderLeft: tab === id ? `2px solid ${t.accent}` : "2px solid transparent", color: tab === id ? t.accent : t.text, fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }, children: id === "badge-vr" ? "Badge VR" : "Netlist" }, id))
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "8px", boxSizing: "border-box", height: HEAD_PX, padding: "0 16px", borderBottom: `1px solid ${t.cardBorder}`, background: glassBg, backdropFilter: matte ? "blur(16px)" : void 0, flexShrink: 0 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { color: t.muted, fontSize: "12px", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: "monospace" }, children: narrow ? "" : tab === "netlist" ? "Tools / Netlist" : tab === "badge-vr" ? "Tools / Badge VR" : story.title }),
        narrow && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { "aria-label": drawerOpen ? "Close story tree" : "Open story tree", onClick: () => setDrawerOpen((v) => !v), className: matte ? "uikit-mfx kit-mfx" : void 0, style: matte ? { ...METAL_FX, height: 36, padding: "0 12px", borderRadius: 8, fontSize: 14 } : { padding: "5px 10px", fontSize: "14px", border: `1px solid ${t.cardBorder}`, background: "none", color: t.text, cursor: "pointer", borderRadius: "4px", fontFamily: "inherit", lineHeight: 1 }, children: "\u2630" }),
        ["stories", "gallery"].map((tabId) => matte ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTabPill, { selected: tab === tabId, label: tabId === "stories" ? "Catalog" : "Gallery", onClick: () => setTab(tabId) }, tabId) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { onClick: () => setTab(tabId), style: { padding: "5px 12px", fontSize: "12px", border: `1px solid ${tab === tabId ? t.accent : t.cardBorder}`, background: tab === tabId ? "#EEE" : "none", color: tab === tabId ? t.accent : t.muted, cursor: "pointer", borderRadius: "4px", fontFamily: "inherit" }, children: tabId === "stories" ? "Catalog" : "Gallery" }, tabId)),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { onClick: () => setTheme((th) => th === "t27" ? "paper" : "t27"), className: matte ? "uikit-mfx kit-mfx" : void 0, style: matte ? { ...METAL_FX, height: 36, padding: "0 14px", borderRadius: 8, fontSize: 12, fontWeight: 600 } : { padding: "5px 14px", fontSize: "12px", border: `1px solid ${t.accent}`, background: "none", color: t.accent, cursor: "pointer", borderRadius: "4px", fontFamily: "inherit", fontWeight: 600 }, title: "Theme swap via Kit tokens \u2014 no per-screen refactor", children: theme === "t27" ? "t27" : "paper" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { flex: 1, overflow: "auto", padding: "32px 28px", background: t.bg }, children: [
        tab === "stories" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { maxWidth: 920 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h1", { style: { color: t.text, fontSize: 22, fontWeight: 700, margin: "0 0 6px", letterSpacing: "-0.02em" }, children: story.title }),
          story.description && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { style: { color: t.muted, fontSize: 13, margin: "0 0 14px", maxWidth: 640 }, children: story.description }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { borderBottom: `1px solid ${t.border}`, marginBottom: 14, padding: "2px 0" } }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", gap: 14, fontSize: 11, color: t.muted, marginBottom: 10, flexWrap: "wrap", fontFamily: "monospace" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              "id: ",
              story.id
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              "component: ",
              story.component
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              "theme: TH_",
              theme.toUpperCase()
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { color: t.muted, fontSize: 11, marginBottom: 16, fontFamily: "monospace" }, children: [
            "law: ",
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("a", { href: `https://github.com/Trinity-S-AI-DNA/t27/blob/master/${story.specPath}`, style: { color: t.accent, textDecoration: "none" }, target: "_blank", rel: "noreferrer", children: [
              story.specPath,
              " \u2197"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { display: "flex", gap: 6, marginBottom: 16 }, children: [
            ["preview", "Preview"],
            ["spec", "Spec"],
            ["props", "Props"],
            ["code", "Code"]
          ].map(([id, label]) => matte ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiTabPill, { selected: detail === id, label, onClick: () => setDetail(id) }, id) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", onClick: () => setDetail(id), style: {
            padding: "6px 12px",
            fontSize: 12,
            borderRadius: 6,
            cursor: "pointer",
            fontFamily: "inherit",
            border: `1px solid ${detail === id ? t.accent : t.cardBorder}`,
            background: detail === id ? "#EEE" : "transparent",
            color: detail === id ? t.accent : t.muted
          }, children: label }, id)) }),
          detail === "preview" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { id: "uikit-canvas", style: { padding: 28, border: `1px solid ${matte ? "rgba(255,255,255,0.12)" : t.border}`, borderRadius: 16, display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 220, minHeight: 100, background: matte ? "rgba(0,0,0,0.55)" : "#FEFEFE", backdropFilter: matte ? "blur(14px)" : void 0, WebkitBackdropFilter: matte ? "blur(14px)" : void 0 }, children: story.render(theme) }),
          detail === "spec" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiSpecViewer, { specPath: story.specPath }),
          detail === "props" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("table", { style: { width: "100%", maxWidth: 640, borderCollapse: "collapse", fontSize: 13 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("tr", { style: { borderBottom: `1px solid ${t.cardBorder}` }, children: ["Prop", "Type", "Default", "Notes"].map((h) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("th", { style: { textAlign: "left", padding: "8px 10px", color: t.muted, fontWeight: 600, fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase" }, children: h }, h)) }) }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("tbody", { children: (story.props ?? [
              { name: "theme", type: "t27|paper", def: "t27", note: "Kit token swap \u2014 inherits vf_theme" },
              { name: "spec", type: "path", def: story.specPath, note: "Only-t27 law" }
            ]).map((row2) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("tr", { style: { borderBottom: `1px solid ${t.border}` }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { style: { padding: "8px 10px", color: t.accent, fontFamily: "monospace", fontSize: 12 }, children: row2.name }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { style: { padding: "8px 10px", color: t.muted, fontFamily: "monospace", fontSize: 12 }, children: row2.type }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { style: { padding: "8px 10px", color: t.text, fontFamily: "monospace", fontSize: 12 }, children: row2.def }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { style: { padding: "8px 10px", color: t.cardDesc, fontSize: 12 }, children: row2.note })
            ] }, row2.name)) })
          ] }),
          detail === "code" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("pre", { style: { margin: 0, padding: 16, borderRadius: 10, border: `1px solid ${t.border}`, background: theme === "t27" ? "#080808" : "#F5F5F5", color: t.cardDesc, fontSize: 12, lineHeight: 1.5, overflow: "auto", maxWidth: 720, whiteSpace: "pre-wrap" }, children: story.code ?? `// ${story.specPath}
// Host story id=${story.id}
// Theme inherits Kit tokens (vf_theme / design_system_law).
export default function Example() {
  return (${story.component === "chat" ? " <UiChat\u2026 />" : ` /* ${story.title} */`})
}` }),
          story.interactions && detail === "preview" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { marginTop: "20px" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", gap: "8px", marginBottom: "8px", alignItems: "center" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: t.muted }, children: "Steps" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { onClick: runSteps, style: { fontSize: "11px", padding: "2px 8px", borderRadius: "4px", border: `1px solid ${t.cardBorder}`, background: "none", color: t.text, cursor: "pointer", fontFamily: "inherit" }, children: "\u25B6 Run" })
            ] }),
            story.interactions.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", gap: "8px", fontSize: "12px", marginBottom: "4px", fontFamily: "monospace" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { color: stepResults[i]?.pass === !0 ? "#C8C8C8" : stepResults[i] ? "#888" : t.muted }, children: stepResults[i] ? stepResults[i].pass ? "\u2713" : "\u2717" : "\u25CB" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: s.action }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { color: t.muted }, children: stepResults[i]?.msg ?? s.expect })
            ] }, i))
          ] })
        ] }),
        tab === "gallery" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { maxWidth: "900px" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.text, fontWeight: 700, fontSize: "16px", marginBottom: "16px" }, children: "All stories \u2014 live catalog" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { style: { color: t.muted, fontSize: 13, margin: 0, maxWidth: 560 }, children: "Open Catalog. Each story renders live from Kit tokens." })
        ] }),
        tab === "netlist" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.text, fontWeight: 700, fontSize: "16px", marginBottom: "24px" }, children: "Netlist card \u2014 live render" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { display: "flex", gap: "24px", flexWrap: "wrap", marginBottom: "32px" }, children: [1, 2, 3].map((i) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiNetlistCard, { theme }, i)) }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.text, fontWeight: 700, fontSize: "14px", marginBottom: "12px", marginTop: "8px" }, children: "PNG evidence (nc11 run)" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("img", { src: "netlist/gallery-t0.png", alt: "Netlist cards light", style: { maxWidth: "100%", border: `1px solid ${t.cardBorder}`, marginBottom: "12px", display: "block" } }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("img", { src: "netlist/gallery-t1.png", alt: "Netlist cards dark", style: { maxWidth: "100%", border: `1px solid ${t.cardBorder}` } })
        ] }),
        tab === "badge-vr" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.text, fontWeight: 700, fontSize: "16px", marginBottom: "8px" }, children: "Badge fix \u2014 before / after (iteration 3)" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.muted, fontSize: "12px", fontFamily: "monospace", marginBottom: "20px" }, children: "Closes gHashTag/t27#13677 \u2014 badge fill sized to label; pen_min clamped at card inset" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { display: "flex", gap: "24px", marginBottom: "24px", flexWrap: "wrap" }, children: ["primary", "secondary", "ghost", "success", "warn"].map((v) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { textAlign: "center" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(UiBadge, { theme, variant: v }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { color: t.muted, fontSize: "11px", marginTop: "6px" }, children: v })
          ] }, v)) }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { style: { color: t.muted, fontSize: 13, margin: 0 }, children: "Badges above are the live Kit components." })
        ] })
      ] })
    ] })
  ] });
}

// <stdin>
var import_jsx_runtime7 = __toESM(require_jsx_runtime());
if (!/story=/.test(location.hash)) try {
  history.replaceState(null, "", "#/uikit?story=agents-guide");
} catch {
}
(0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime7.jsx)(UIKit, {}));
/*! Bundled license information:

scheduler/cjs/scheduler.production.js:
  (**
   * @license React
   * scheduler.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom.production.js:
  (**
   * @license React
   * react-dom.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom-client.production.js:
  (**
   * @license React
   * react-dom-client.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
