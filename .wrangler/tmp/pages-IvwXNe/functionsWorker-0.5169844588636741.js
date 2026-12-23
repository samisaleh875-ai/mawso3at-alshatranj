var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// ../../../tmp/node_modules/unenv/dist/runtime/_internal/utils.mjs
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// ../../../tmp/node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// ../../../tmp/node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
if (!("__unenv__" in performance)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance, key, desc);
      }
    }
  }
}
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// ../../../tmp/node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// ../../../tmp/node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// ../../../tmp/node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// ../../../tmp/node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// ../../../tmp/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// ../../../tmp/node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// ../../../tmp/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// ../../../tmp/node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};

// ../../../tmp/node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count4, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};

// ../../../tmp/node_modules/unenv/dist/runtime/node/internal/process/node-version.mjs
var NODE_VERSION = "22.14.0";

// ../../../tmp/node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};

// ../../../tmp/node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// ../../../tmp/node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// _lib/util.js
var enc = new TextEncoder();
function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }, headers || {})
  });
}
__name(json, "json");
function fail(error3, message, status) {
  return json({ ok: false, error: error3, message: message || "\u062D\u0635\u0644\u062A \u0645\u0634\u0643\u0644\u0629 \u0639\u0646\u062F\u0646\u0627. \u062C\u0631\u0651\u0628 \u062A\u0627\u0646\u064A \u0628\u0639\u062F \u0634\u0648\u064A\u0629." }, status || 400);
}
__name(fail, "fail");
async function readJson(req) {
  try {
    const t = await req.text();
    if (!t) return {};
    const v = JSON.parse(t);
    return v && typeof v === "object" ? v : {};
  } catch (e) {
    return {};
  }
}
__name(readJson, "readJson");
function hexOf(buf) {
  const b = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < b.length; i++) s += b[i].toString(16).padStart(2, "0");
  return s;
}
__name(hexOf, "hexOf");
function randHex(bytes) {
  const b = new Uint8Array(bytes || 16);
  crypto.getRandomValues(b);
  return hexOf(b);
}
__name(randHex, "randHex");
function randCode(len) {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  const b = new Uint8Array(len);
  crypto.getRandomValues(b);
  for (let i = 0; i < len; i++) s += A[b[i] % A.length];
  return s;
}
__name(randCode, "randCode");
async function sha256hex(str) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(String(str)));
  return hexOf(d);
}
__name(sha256hex, "sha256hex");
async function pbkdf2(password, saltHex, iterations) {
  const salt = new Uint8Array(String(saltHex).match(/.{2}/g).map(function(h) {
    return parseInt(h, 16);
  }));
  const key = await crypto.subtle.importKey("raw", enc.encode(String(password)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt,
    iterations: iterations || 1e4,
    hash: "SHA-256"
  }, key, 256);
  return hexOf(bits);
}
__name(pbkdf2, "pbkdf2");
function eqHex(a, b) {
  a = String(a || "");
  b = String(b || "");
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
__name(eqHex, "eqHex");
function cookie(req, name) {
  const h = req.headers.get("cookie") || "";
  const parts = h.split(";");
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i].trim();
    if (p.slice(0, name.length + 1) === name + "=") return decodeURIComponent(p.slice(name.length + 1));
  }
  return "";
}
__name(cookie, "cookie");
function setCookie(name, value, maxAge) {
  return name + "=" + encodeURIComponent(value) + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge;
}
__name(setCookie, "setCookie");
function clearCookie(name) {
  return name + "=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
}
__name(clearCookie, "clearCookie");
function cairoDay(ts) {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date(ts || Date.now()));
  } catch (e) {
    return new Date((ts || Date.now()) + 72e5).toISOString().slice(0, 10);
  }
}
__name(cairoDay, "cairoDay");
function dayShift(dayStr, deltaDays) {
  const t = Date.parse(dayStr + "T00:00:00Z") + deltaDays * 864e5;
  return new Date(t).toISOString().slice(0, 10);
}
__name(dayShift, "dayShift");
function int(v, lo, hi, def) {
  const n = parseInt(v, 10);
  if (!isFinite(n)) return def;
  return Math.min(hi, Math.max(lo, n));
}
__name(int, "int");
function clean(s, max) {
  return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max || 200);
}
__name(clean, "clean");
function ipHash(req) {
  return sha256hex((req.headers.get("cf-connecting-ip") || "") + "|shatranj");
}
__name(ipHash, "ipHash");
function eloDelta(playerRating, oppRating, score, k) {
  const exp = 1 / (1 + Math.pow(10, (oppRating - playerRating) / 400));
  return Math.round((k || 24) * (score - exp));
}
__name(eloDelta, "eloDelta");

// _lib/store.js
var ready = null;
function d1(env2) {
  return env2 && env2.DB && typeof env2.DB.prepare === "function" ? env2.DB : null;
}
__name(d1, "d1");
function ns(env2) {
  try {
    const b = env2 && env2.CF_PAGES_BRANCH;
    if (b && String(b) !== "main") return "pv:" + String(b).slice(0, 32) + ":";
  } catch (e) {
  }
  return "";
}
__name(ns, "ns");
async function ensure(db) {
  if (!ready) {
    ready = db.prepare("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)").run().catch(function(e) {
      ready = null;
      throw e;
    });
  }
  try {
    await ready;
  } catch (e) {
  }
}
__name(ensure, "ensure");
function kv(env2) {
  return env2 && env2.KV && typeof env2.KV.get === "function" ? env2.KV : null;
}
__name(kv, "kv");
async function getRaw(env2, key) {
  const db = d1(env2);
  if (db) {
    await ensure(db);
    const row = await db.prepare("SELECT v FROM kv WHERE k = ?1").bind(ns(env2) + key).first();
    return row ? row.v : null;
  }
  const k = kv(env2);
  if (k) return await k.get(ns(env2) + key);
  return null;
}
__name(getRaw, "getRaw");
async function setRaw(env2, key, val, ttlSeconds) {
  const exp = ttlSeconds ? Date.now() + Math.max(60, ttlSeconds) * 1e3 : null;
  const db = d1(env2);
  if (db) {
    await ensure(db);
    await db.prepare("INSERT INTO kv (k, v, exp) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET v = ?2, exp = ?3").bind(ns(env2) + key, String(val), exp).run();
    return;
  }
  const k = kv(env2);
  if (k) {
    const o = {};
    if (ttlSeconds) o.expirationTtl = Math.max(60, ttlSeconds);
    await k.put(ns(env2) + key, String(val), o);
  }
}
__name(setRaw, "setRaw");
async function delRaw(env2, key) {
  const db = d1(env2);
  if (db) {
    await ensure(db);
    await db.prepare("DELETE FROM kv WHERE k = ?1").bind(ns(env2) + key).run();
    return;
  }
  const k = kv(env2);
  if (k) {
    try {
      await k.delete(key);
    } catch (e) {
    }
  }
}
__name(delRaw, "delRaw");
async function getJson(env2, key, def) {
  try {
    const v = await getRaw(env2, key);
    if (v === null || v === void 0) return def;
    const parsed = JSON.parse(v);
    return parsed === null || parsed === void 0 ? def : parsed;
  } catch (e) {
    return def;
  }
}
__name(getJson, "getJson");
async function putJson(env2, key, val, opts) {
  await setRaw(env2, key, JSON.stringify(val), opts && opts.ttl ? opts.ttl : 0);
}
__name(putJson, "putJson");
async function getNum(env2, key) {
  const v = await getRaw(env2, key);
  const n = Number(v);
  return isFinite(n) ? n : 0;
}
__name(getNum, "getNum");
async function bump(env2, key, by, ttlSeconds) {
  const step = by || 1;
  const exp = ttlSeconds ? Date.now() + Math.max(60, ttlSeconds) * 1e3 : null;
  const db = d1(env2);
  if (db) {
    await ensure(db);
    try {
      const row = await db.prepare(
        "INSERT INTO kv (k, v, exp) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET v = CAST(CAST(kv.v AS INTEGER) + ?2 AS TEXT) RETURNING v"
      ).bind(key, String(step), exp).first();
      if (row && row.v !== void 0 && row.v !== null) return Number(row.v) || 0;
    } catch (e) {
    }
  }
  const n = await getNum(env2, key);
  const v = n + step;
  await setRaw(env2, key, String(v), ttlSeconds);
  return v;
}
__name(bump, "bump");
async function del(env2, key) {
  await delRaw(env2, key);
}
__name(del, "del");
async function getJsonMany(env2, keys) {
  const out = {};
  if (!keys || !keys.length) return out;
  const db = d1(env2);
  if (db) {
    await ensure(db);
    const ph = keys.map(function(_, i) {
      return "?" + (i + 1);
    }).join(",");
    try {
      const pre = ns(env2);
      const res = await db.prepare("SELECT k, v FROM kv WHERE k IN (" + ph + ")").bind.apply(null, keys.map(function(k) {
        return pre + k;
      })).all();
      (res.results || []).forEach(function(r) {
        out[r.k.slice(pre.length)] = r.v;
      });
      return out;
    } catch (e) {
    }
  }
  for (let i = 0; i < keys.length; i++) {
    const v = await getRaw(env2, keys[i]);
    if (v !== null) out[keys[i]] = v;
  }
  return out;
}
__name(getJsonMany, "getJsonMany");

// _lib/presence.js
var KEY = "presence:list";
var TTL = 90 * 1e3;
var CAP = 300;
function fresh(list, now) {
  return (Array.isArray(list) ? list : []).filter(function(r) {
    return r && r.cid && now - (r.at || 0) < TTL;
  });
}
__name(fresh, "fresh");
async function touch(env2, cid, name, opts) {
  if (!cid) return 0;
  const now = Date.now();
  const list = fresh(await getJson(env2, KEY, []), now);
  const i0 = list.findIndex(function(r) {
    return r.cid === String(cid);
  });
  const wasQueued = i0 >= 0 && !!list[i0].q;
  const queued = opts && typeof opts.queued === "boolean" ? opts.queued : wasQueued;
  const prevName = i0 >= 0 ? list[i0].n || "" : "";
  const item = { cid: String(cid), n: String(name || prevName || "").slice(0, 24), at: now, q: queued ? 1 : 0 };
  const i = i0;
  if (i >= 0) list[i] = item;
  else list.unshift(item);
  const out = list.slice(0, CAP);
  await putJson(env2, KEY, out, { ttl: 3600 });
  return out.length;
}
__name(touch, "touch");
async function count3(env2) {
  const now = Date.now();
  return fresh(await getJson(env2, KEY, []), now).length;
}
__name(count3, "count");
async function queuedCount(env2) {
  const now = Date.now();
  return fresh(await getJson(env2, KEY, []), now).filter(function(r) {
    return !!r.q;
  }).length;
}
__name(queuedCount, "queuedCount");

// api/live/quick/cancel.js
var onRequest = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const cid = clean(b.cid, 40);
  if (!cid) return json({ ok: true });
  const tries = ["q:1+0", "q:2+0", "q:3+0", "q:3+2", "q:5+0", "q:5+3", "q:10+0", "q:10+5", "q:15+10", "q:30+0"];
  for (let i = 0; i < tries.length; i++) {
    const list = await getJson(env2, tries[i], []);
    if (!Array.isArray(list) || !list.length) continue;
    const rest = list.filter(function(q) {
      return q.cid !== cid;
    });
    if (rest.length !== list.length) await putJson(env2, tries[i], rest, { ttl: 3600 });
  }
  await touch(env2, cid, "", { queued: false });
  await del(env2, "match:" + cid);
  return json({ ok: true });
}, "onRequest");

// _lib/admin.js
var ADMIN_COOKIE = "sc_admin";
var TTL2 = 12 * 60 * 60;
function adminCookie(token) {
  return setCookie(ADMIN_COOKIE, token, TTL2);
}
__name(adminCookie, "adminCookie");
function adminKillCookie() {
  return clearCookie(ADMIN_COOKIE);
}
__name(adminKillCookie, "adminKillCookie");
async function isAdmin(req, env2) {
  const hdr = String(req.headers.get("x-admin-key") || "");
  const secret = String(env2.VIP_ADMIN_PASSWORD || "");
  if (hdr && secret) {
    const a = await sha256hex(hdr);
    const b = await sha256hex(secret);
    if (eqHex(a, b)) return true;
  }
  const t = cookie(req, ADMIN_COOKIE);
  if (!t) return false;
  const s = await getJson(env2, "asess:" + t, null);
  return !!(s && s.exp && s.exp > Date.now());
}
__name(isAdmin, "isAdmin");
async function tryLogin(req, env2) {
  const ip = await ipHash(req);
  const rl = "arl:" + ip.slice(0, 24);
  const tries = await getNum(env2, rl);
  if (tries >= 12) return { error: "rate" };
  const b = await readJson(req);
  const pw = String(b.password || "");
  const want = String(env2.VIP_ADMIN_PASSWORD || "");
  if (!want) return { error: "unset" };
  const a = await sha256hex(pw);
  const c = await sha256hex(want);
  if (!pw || !eqHex(a, c)) {
    await bump(env2, rl, 1, 3600);
    return { error: "bad" };
  }
  await delRaw(env2, rl);
  const token = randHex(24);
  await putJson(env2, "asess:" + token, { exp: Date.now() + TTL2 * 1e3 }, { ttl: TTL2 });
  return { token };
}
__name(tryLogin, "tryLogin");
async function endAdmin(req, env2) {
  const t = cookie(req, ADMIN_COOKIE);
  if (t) await delRaw(env2, "asess:" + t);
}
__name(endAdmin, "endAdmin");
async function audit(env2, req, action, detail) {
  try {
    const ip = await ipHash(req || new Request("https://x/"));
    const list = await getJson(env2, "audit:list", []);
    const arr = Array.isArray(list) ? list : [];
    arr.unshift({
      at: Date.now(),
      who: "admin",
      ip: ip.slice(0, 8),
      action: String(action || ""),
      detail: String(detail || "").slice(0, 200)
    });
    await putJson(env2, "audit:list", arr.slice(0, 200));
  } catch (e) {
  }
}
__name(audit, "audit");
function guard(handler) {
  return async function(ctx) {
    if (!await isAdmin(ctx.request, ctx.env)) {
      return json({ ok: false, error: "auth", message: "\u0627\u0644\u0635\u0641\u062D\u0629 \u062F\u064A \u0645\u062D\u062A\u0627\u062C\u0629 \u0643\u0644\u0645\u0629 \u0633\u0631 \u0627\u0644\u0625\u062F\u0627\u0631\u0629." }, 401);
    }
    return handler(ctx);
  };
}
__name(guard, "guard");

// api/admin/activate.js
var onRequest2 = guard(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const env2 = ctx.env;
  const b = await readJson(ctx.request);
  const uname = clean(b.username, 20).toLowerCase();
  if (uname) {
    const u = await getJson(env2, "u:" + uname, null);
    if (!u) return json({ ok: false, error: "no_user", message: "\u0645\u0641\u064A\u0634 \u062D\u0633\u0627\u0628 \u0628\u0627\u0644\u0627\u0633\u0645 \u062F\u0647." }, 404);
    const plan2 = b.plan === "year" ? "year" : "month";
    const days2 = plan2 === "year" ? 365 : 30;
    const until2 = new Date(Date.now() + days2 * 864e5).toISOString();
    u.vipUntil = until2;
    await putJson(env2, "u:" + uname, u);
    await audit(env2, ctx.request, "activate_user", "\u062A\u0641\u0639\u064A\u0644 " + plan2 + " \u0644\u0644\u062D\u0633\u0627\u0628 " + uname + " \u0644\u062D\u062F " + until2.slice(0, 10));
    return json({ ok: true, username: uname, until: until2, plan: plan2 });
  }
  const id = clean(b.request_id, 20);
  const requests = await getJson(env2, "vipreq:list", []);
  const list = Array.isArray(requests) ? requests : [];
  const req = list.find(function(r) {
    return r.id === id;
  });
  if (!req) return json({ ok: false, error: "no_request", message: "\u0627\u0644\u0637\u0644\u0628 \u062F\u0647 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F." }, 404);
  const plan = req.plan === "year" ? "year" : "month";
  const days = plan === "year" ? 365 : 30;
  const until = new Date(Date.now() + days * 864e5).toISOString();
  await putJson(env2, "vip:" + req.phone, { until, plan, by: "admin", at: Date.now() });
  req.status = "active";
  req.active_at = Date.now();
  await putJson(env2, "vipreq:list", list);
  await audit(env2, ctx.request, "activate", "\u062A\u0641\u0639\u064A\u0644 " + plan + " \u0644\u0644\u0631\u0642\u0645 " + req.phone + " \u0644\u062D\u062F " + until.slice(0, 10));
  return json({ ok: true, until, phone: req.phone, plan });
});

// _lib/engine.js
(function(global) {
  "use strict";
  var FILES = "abcdefgh";
  var START2 = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  function sqIndex(name) {
    var f = FILES.indexOf(name[0]);
    var r = 8 - parseInt(name[1], 10);
    return r * 8 + f;
  }
  __name(sqIndex, "sqIndex");
  function sqName(i) {
    return FILES[i % 8] + (8 - Math.floor(i / 8));
  }
  __name(sqName, "sqName");
  function inside(f, r) {
    return f >= 0 && f < 8 && r >= 0 && r < 8;
  }
  __name(inside, "inside");
  function parseFEN(fen) {
    var parts = fen.trim().split(/\s+/);
    var rows = parts[0].split("/");
    var b = new Array(64).fill(null);
    for (var r = 0; r < 8; r++) {
      var f = 0, row = rows[r] || "";
      for (var i = 0; i < row.length; i++) {
        var ch = row[i];
        if (ch >= "1" && ch <= "8") {
          f += parseInt(ch, 10);
        } else {
          b[r * 8 + f] = { t: ch.toLowerCase(), c: ch === ch.toUpperCase() ? "w" : "b" };
          f++;
        }
      }
    }
    return {
      b,
      turn: parts[1] === "b" ? "b" : "w",
      castling: parts[2] || "-",
      ep: parts[3] && parts[3] !== "-" ? sqIndex(parts[3]) : null,
      half: parts[4] ? parseInt(parts[4], 10) : 0,
      full: parts[5] ? parseInt(parts[5], 10) : 1
    };
  }
  __name(parseFEN, "parseFEN");
  function clonePos(p) {
    return {
      b: p.b.slice(),
      turn: p.turn,
      castling: p.castling,
      ep: p.ep,
      half: p.half,
      full: p.full,
      rk: p.rk || null
    };
  }
  __name(clonePos, "clonePos");
  var KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  var BISHOP = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var KING = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  function attacked(b, target, by) {
    var tf = target % 8, tr = Math.floor(target / 8), i, f, r, p;
    var pdir = by === "w" ? 1 : -1;
    for (i = 0; i < 2; i++) {
      f = tf + (i === 0 ? -1 : 1);
      r = tr + pdir;
      if (inside(f, r)) {
        p = b[r * 8 + f];
        if (p && p.c === by && p.t === "p") return true;
      }
    }
    for (i = 0; i < KNIGHT.length; i++) {
      f = tf + KNIGHT[i][0];
      r = tr + KNIGHT[i][1];
      if (inside(f, r)) {
        p = b[r * 8 + f];
        if (p && p.c === by && p.t === "n") return true;
      }
    }
    for (i = 0; i < KING.length; i++) {
      f = tf + KING[i][0];
      r = tr + KING[i][1];
      if (inside(f, r)) {
        p = b[r * 8 + f];
        if (p && p.c === by && p.t === "k") return true;
      }
    }
    function slide(dirs, types) {
      for (var d = 0; d < dirs.length; d++) {
        var ff = tf + dirs[d][0], rr = tr + dirs[d][1];
        while (inside(ff, rr)) {
          var pp = b[rr * 8 + ff];
          if (pp) {
            if (pp.c === by && types.indexOf(pp.t) >= 0) return true;
            break;
          }
          ff += dirs[d][0];
          rr += dirs[d][1];
        }
      }
      return false;
    }
    __name(slide, "slide");
    if (slide(ROOK, ["r", "q"])) return true;
    if (slide(BISHOP, ["b", "q"])) return true;
    return false;
  }
  __name(attacked, "attacked");
  function kingSquare(b, c) {
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (p && p.c === c && p.t === "k") return i;
    }
    return -1;
  }
  __name(kingSquare, "kingSquare");
  function castleMove(p, kingSq, kingFile, homeRank, rookFile, kingTo) {
    var b = p.b, turn = p.turn;
    var rookSq = homeRank * 8 + rookFile;
    var rook = b[rookSq];
    if (!rook || rook.t !== "r" || rook.c !== turn) return null;
    var kingToSq = homeRank * 8 + kingTo;
    var rookToSq = homeRank * 8 + (kingTo === 6 ? 5 : 3);
    var i, f;
    var lo = Math.min(kingFile, rookFile), hi = Math.max(kingFile, rookFile);
    for (f = lo + 1; f < hi; f++) if (b[homeRank * 8 + f]) return null;
    var a = Math.min(kingFile, kingTo), z = Math.max(kingFile, kingTo);
    for (f = a; f <= z; f++) {
      var sq = homeRank * 8 + f;
      if (sq === kingSq || sq === rookSq) continue;
      if (b[sq]) return null;
    }
    var dests = [kingToSq, rookToSq];
    for (i = 0; i < 2; i++) {
      var d = dests[i];
      if (d === kingSq || d === rookSq) continue;
      if (b[d]) return null;
    }
    for (f = a; f <= z; f++) {
      if (attacked(b, homeRank * 8 + f, opp(turn))) return null;
    }
    return { from: kingSq, to: kingToSq, castle: kingTo === 6 ? "k" : "q", rookFrom: rookSq, rookTo: rookToSq };
  }
  __name(castleMove, "castleMove");
  function pseudoMoves(p, only) {
    var b = p.b, turn = p.turn, out = [];
    for (var i = 0; i < 64; i++) {
      var piece = b[i];
      if (!piece || piece.c !== turn) continue;
      if (only !== void 0 && i !== only) continue;
      var f = i % 8, r = Math.floor(i / 8);
      if (piece.t === "p") {
        var dir3 = turn === "w" ? -1 : 1;
        var startRank = turn === "w" ? 6 : 1;
        var lastRank = turn === "w" ? 0 : 7;
        var f1 = r + dir3;
        if (inside(f, f1) && !b[f1 * 8 + f]) {
          pushPawn(out, i, f1 * 8 + f, f1 === lastRank);
          var f2 = r + 2 * dir3;
          if (r === startRank && !b[f2 * 8 + f]) out.push({ from: i, to: f2 * 8 + f });
        }
        for (var df = -1; df <= 1; df += 2) {
          var tf = f + df, tr = r + dir3;
          if (!inside(tf, tr)) continue;
          var t = tr * 8 + tf, tp = b[t];
          if (tp && tp.c !== turn) pushPawn(out, i, t, tr === lastRank);
          else if (!tp && p.ep === t) out.push({ from: i, to: t, ep: true });
        }
      } else if (piece.t === "n" || piece.t === "k") {
        var dirs = piece.t === "n" ? KNIGHT : KING;
        for (var k = 0; k < dirs.length; k++) {
          var nf = f + dirs[k][0], nr = r + dirs[k][1];
          if (!inside(nf, nr)) continue;
          var nt = nr * 8 + nf, np = b[nt];
          if (!np || np.c !== turn) out.push({ from: i, to: nt });
        }
        if (piece.t === "k") {
          var homeRank = turn === "w" ? 7 : 0;
          if (r === homeRank) {
            var kSide = turn === "w" ? "K" : "k";
            var qSide = turn === "w" ? "Q" : "q";
            var rk = p.rk && p.rk[turn];
            if (p.castling.indexOf(kSide) >= 0) {
              var cm = castleMove(p, i, f, homeRank, rk ? rk.k : 7, 6);
              if (cm) out.push(cm);
            }
            if (p.castling.indexOf(qSide) >= 0) {
              var cm2 = castleMove(p, i, f, homeRank, rk ? rk.q : 0, 2);
              if (cm2) out.push(cm2);
            }
          }
        }
      } else {
        var sdirs = piece.t === "b" ? BISHOP : piece.t === "r" ? ROOK : KING;
        for (var s = 0; s < sdirs.length; s++) {
          var sf = f + sdirs[s][0], sr = r + sdirs[s][1];
          while (inside(sf, sr)) {
            var st = sr * 8 + sf, sp = b[st];
            if (sp) {
              if (sp.c !== turn) out.push({ from: i, to: st });
              break;
            }
            out.push({ from: i, to: st });
            sf += sdirs[s][0];
            sr += sdirs[s][1];
          }
        }
      }
    }
    return out;
  }
  __name(pseudoMoves, "pseudoMoves");
  function pushPawn(out, from, to, promote) {
    if (promote) {
      ["q", "r", "b", "n"].forEach(function(pr) {
        out.push({ from, to, promo: pr });
      });
    } else out.push({ from, to });
  }
  __name(pushPawn, "pushPawn");
  function opp(c) {
    return c === "w" ? "b" : "w";
  }
  __name(opp, "opp");
  function makeMove(p, mv) {
    var q = clonePos(p);
    var b = q.b;
    var piece = b[mv.from];
    var captured = b[mv.to];
    b[mv.to] = piece;
    b[mv.from] = null;
    if (mv.ep) {
      var capSq = mv.to + (piece.c === "w" ? 8 : -8);
      b[capSq] = null;
    }
    if (mv.castle) {
      var rFrom = mv.rookFrom != null ? mv.rookFrom : mv.castle === "k" ? mv.from + 3 : mv.from - 4;
      var rTo = mv.rookTo != null ? mv.rookTo : mv.castle === "k" ? mv.from + 1 : mv.from - 1;
      var rookP = p.b[rFrom];
      b[mv.from] = null;
      b[mv.to] = null;
      if (rFrom !== mv.to) b[rFrom] = null;
      b[mv.to] = piece;
      b[rTo] = rookP;
    }
    if (mv.promo) b[mv.to] = { t: mv.promo, c: piece.c };
    var cast = q.castling;
    function strip(ch) {
      cast = cast.replace(ch, "");
    }
    __name(strip, "strip");
    if (piece.t === "k") {
      if (piece.c === "w") {
        strip("K");
        strip("Q");
      } else {
        strip("k");
        strip("q");
      }
    }
    var rkW = p.rk && p.rk.w, rkB = p.rk && p.rk.b;
    var Ksq = rkW ? 56 + rkW.k : 63, Qsq = rkW ? 56 + rkW.q : 56;
    var ksq = rkB ? 0 + rkB.k : 7, qsq = rkB ? 0 + rkB.q : 0;
    if (piece.t === "r") {
      if (mv.from === Ksq) strip("K");
      if (mv.from === Qsq) strip("Q");
      if (mv.from === ksq) strip("k");
      if (mv.from === qsq) strip("q");
    }
    if (captured && captured.t === "r") {
      if (mv.to === Ksq) strip("K");
      if (mv.to === Qsq) strip("Q");
      if (mv.to === ksq) strip("k");
      if (mv.to === qsq) strip("q");
    }
    q.castling = cast === "" ? "-" : cast;
    q.ep = null;
    if (piece.t === "p" && Math.abs(mv.to - mv.from) === 16) {
      q.ep = (mv.from + mv.to) / 2;
    }
    q.half = piece.t === "p" || captured ? 0 : q.half + 1;
    if (q.turn === "b") q.full += 1;
    q.turn = opp(q.turn);
    return q;
  }
  __name(makeMove, "makeMove");
  function legalMoves(p) {
    var moves = pseudoMoves(p);
    var out = [];
    for (var i = 0; i < moves.length; i++) {
      var q = makeMove(p, moves[i]);
      var ks = kingSquare(q.b, p.turn);
      if (ks < 0 || !attacked(q.b, ks, opp(p.turn))) out.push(moves[i]);
    }
    return out;
  }
  __name(legalMoves, "legalMoves");
  function movesFrom(p, from) {
    return legalMoves(p).filter(function(m) {
      return m.from === from;
    });
  }
  __name(movesFrom, "movesFrom");
  function inCheck(p) {
    var ks = kingSquare(p.b, p.turn);
    return ks >= 0 && attacked(p.b, ks, opp(p.turn));
  }
  __name(inCheck, "inCheck");
  var GLYPH = { k: "\u265A", q: "\u265B", r: "\u265C", b: "\u265D", n: "\u265E", p: "\u265F" };
  function Board(el, opts) {
    this.el = el;
    this.opts = opts || {};
    this.squares = [];
    this.selected = null;
    this.targets = [];
    this.build();
    var self = this;
    this._resize = function() {
      self.fit();
    };
    global.addEventListener("resize", this._resize);
    this.fit();
  }
  __name(Board, "Board");
  Board.prototype.build = function() {
    this.el.innerHTML = "";
    this.squares = [];
    for (var i = 0; i < 64; i++) {
      var d = document.createElement("div");
      var f = i % 8, r = Math.floor(i / 8);
      d.className = "sq " + ((f + r) % 2 === 0 ? "light" : "dark");
      d.dataset.sq = String(i);
      if (r === 7) {
        var cf = document.createElement("span");
        cf.className = "coords f";
        cf.textContent = FILES[f];
        d.appendChild(cf);
      }
      if (f === 0) {
        var cr = document.createElement("span");
        cr.className = "coords r";
        cr.textContent = String(8 - r);
        d.appendChild(cr);
      }
      var pc = document.createElement("span");
      pc.className = "pc";
      d.appendChild(pc);
      this.el.appendChild(d);
      this.squares.push(d);
    }
  };
  Board.prototype.fit = function() {
    var w = this.el.clientWidth || 320;
    this.el.style.fontSize = w / 8 * 0.8 + "px";
  };
  Board.prototype.render = function(pos, marks) {
    marks = marks || {};
    if (global.Sound && global.Sound.onBoard && !this.opts.silent) {
      try {
        global.Sound.onBoard(this, pos, marks, global.Chess);
      } catch (e) {
      }
    }
    for (var i = 0; i < 64; i++) {
      var d = this.squares[i];
      var p = pos.b[i];
      var pc = d.querySelector(".pc");
      var txt = p ? GLYPH[p.t] : "";
      if (pc.textContent !== txt) pc.textContent = txt;
      pc.className = "pc" + (p ? " " + p.c : "");
      d.classList.toggle("sel", marks.sel === i);
      d.classList.toggle("last", marks.lastFrom === i || marks.lastTo === i);
      d.classList.toggle("check", marks.check === i);
      d.classList.toggle("hint", marks.hint === i);
      var dot = d.querySelector(".dot"), ring = d.querySelector(".ring");
      var isTarget = marks.targets && marks.targets.indexOf(i) >= 0;
      if (isTarget && !p) {
        if (!dot) {
          dot = document.createElement("span");
          dot.className = "dot";
          d.appendChild(dot);
        }
      } else if (dot) dot.remove();
      if (isTarget && p) {
        if (!ring) {
          ring = document.createElement("span");
          ring.className = "ring";
          d.appendChild(ring);
        }
      } else if (ring) ring.remove();
    }
  };
  function PuzzlePlayer(root, puzzles) {
    this.root = root;
    this.all = puzzles || [];
    this.tier = "all";
    this.streak = 0;
    this.board = new Board(root.querySelector("#board"));
    this.statusEl = root.querySelector("#status");
    this.metaEl = root.querySelector("#meta");
    this.solvedEl = root.querySelector("#solved");
    this.pos = null;
    this.puzzle = null;
    this.targets = [];
    this.selected = null;
    this.step = 0;
    this.locked = false;
    this.lastMove = null;
    var self = this;
    this.board.el.addEventListener("click", function(e) {
      var d = e.target.closest ? e.target.closest(".sq") : null;
      if (!d) return;
      self.onSquare(parseInt(d.dataset.sq, 10));
    });
  }
  __name(PuzzlePlayer, "PuzzlePlayer");
  var FB_AR = {
    tier_easy: "\u0633\u0647\u0644",
    tier_medium: "\u0645\u062A\u0648\u0633\u0637",
    tier_hard: "\u0635\u0639\u0628",
    tier_expert: "\u062E\u0628\u064A\u0631",
    movesToFind: "\u0627\u0644\u0646\u0642\u0644\u0627\u062A \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629: {n}",
    puzzleYourTurn: "\u062F\u0648\u0631\u0643: \u0627\u0628\u062D\u062B \u0639\u0646 \u0623\u0641\u0636\u0644 \u0646\u0642\u0644\u0629.",
    puzzleWrong: "\u0645\u0634 \u062F\u064A \u0627\u0644\u0646\u0642\u0644\u0629. \u062C\u0631\u0651\u0628 \u062A\u0627\u0646\u064A.",
    puzzleGood: "\u0635\u062D! \u0643\u0645\u0644.",
    puzzleSolved: "\u0623\u062D\u0633\u0646\u062A! \u0627\u0644\u0644\u063A\u0632 \u0627\u062A\u062D\u0644 \u0628\u0627\u0644\u0643\u0627\u0645\u0644.",
    puzzleHint: "\u062F\u064A \u0627\u0644\u0642\u0637\u0639\u0629 \u0627\u0644\u0644\u064A \u0645\u062D\u062A\u0627\u062C\u0629 \u062A\u062A\u062D\u0631\u0643.",
    puzzleSolution: "\u0627\u0644\u062D\u0644:"
  };
  var FB_EN = {
    tier_easy: "Easy",
    tier_medium: "Medium",
    tier_hard: "Hard",
    tier_expert: "Expert",
    movesToFind: "Moves to find: {n}",
    puzzleYourTurn: "Your turn: find the best move.",
    puzzleWrong: "Not that move. Try again.",
    puzzleGood: "Correct! Keep going.",
    puzzleSolved: "Well done! Puzzle solved.",
    puzzleHint: "This piece needs to move.",
    puzzleSolution: "Solution:"
  };
  PuzzlePlayer.prototype.t = function(k) {
    var v = global.T && global.T(k);
    if (v && v !== k) return v;
    var en = (document.documentElement.lang || "ar").slice(0, 2) === "en";
    var fb = en ? FB_EN : FB_AR;
    return fb[k] || k;
  };
  PuzzlePlayer.prototype.pool = function() {
    var t = this.tier;
    if (t === "all") return this.all;
    return this.all.filter(function(p) {
      return p.tier === t;
    });
  };
  PuzzlePlayer.prototype.next = function() {
    var pool = this.pool();
    if (!pool.length) return;
    var p = pool[Math.floor(Math.random() * pool.length)];
    if (this.puzzle && pool.length > 1) {
      var guard2 = 0;
      while (p.id === this.puzzle.id && guard2++ < 20) p = pool[Math.floor(Math.random() * pool.length)];
    }
    this.load(p);
  };
  PuzzlePlayer.prototype.load = function(p) {
    var mv = typeof p.moves === "string" ? p.moves.trim().split(/\s+/) : p.moves.slice();
    this.puzzle = { id: p.id, fen: p.fen, moves: mv, tier: p.tier, rating: p.rating };
    this.step = 0;
    this.locked = false;
    this.selected = null;
    this.targets = [];
    this.pos = parseFEN(p.fen);
    var first = uci2(mv[0]);
    var nm = this.findMove(this.pos, first);
    if (nm) {
      this.pos = makeMove(this.pos, nm);
      this.lastMove = { from: nm.from, to: nm.to };
    }
    this.step = 1;
    try {
      if (global.PZ && global.PZ.onLoad) global.PZ.onLoad(this.puzzle);
    } catch (err) {
    }
    this.paint();
    this.setStatus("puzzleYourTurn", "info");
    this.updateMeta();
  };
  PuzzlePlayer.prototype.findMove = function(pos, u) {
    var legal = legalMoves(pos);
    for (var i = 0; i < legal.length; i++) {
      if (legal[i].from === u.from && legal[i].to === u.to) {
        if (u.promo && legal[i].promo && legal[i].promo !== u.promo) continue;
        if (u.promo && !legal[i].promo) continue;
        return legal[i];
      }
    }
    return null;
  };
  PuzzlePlayer.prototype.paint = function() {
    var marks = {
      sel: this.selected,
      lastFrom: this.lastMove ? this.lastMove.from : null,
      lastTo: this.lastMove ? this.lastMove.to : null,
      targets: this.targets,
      check: inCheck(this.pos) ? kingSquare(this.pos.b, this.pos.turn) : null
    };
    this.board.render(this.pos, marks);
  };
  PuzzlePlayer.prototype.updateMeta = function() {
    if (!this.metaEl) return;
    var t = this.puzzle;
    var tierNames = { easy: this.t("tier_easy"), medium: this.t("tier_medium"), hard: this.t("tier_hard"), expert: this.t("tier_expert") };
    this.metaEl.innerHTML = '<span class="badge">' + (tierNames[t.tier] || "") + '</span><span class="badge">' + this.t("movesToFind").replace("{n}", String(Math.ceil((t.moves.length - 1) / 2))) + "</span>";
    if (this.solvedEl) this.solvedEl.textContent = String(this.solvedCount());
  };
  PuzzlePlayer.prototype.solvedList = function() {
    try {
      var a = JSON.parse(global.localStorage.getItem("pz_solved") || "[]");
      return Array.isArray(a) ? a : [];
    } catch (e) {
      return [];
    }
  };
  PuzzlePlayer.prototype.solvedCount = function() {
    return this.solvedList().length;
  };
  PuzzlePlayer.prototype.recordSolved = function() {
    if (!this.puzzle) return;
    var a = this.solvedList();
    if (a.indexOf(this.puzzle.id) < 0) {
      a.push(this.puzzle.id);
      try {
        global.localStorage.setItem("pz_solved", JSON.stringify(a));
      } catch (e) {
      }
    }
    try {
      if (global.PZ && global.PZ.onSolved) global.PZ.onSolved(this.puzzle);
      else if (global.SCAuth && global.SCAuth.puzzleSolved) global.SCAuth.puzzleSolved(this.puzzle.id);
    } catch (e) {
    }
  };
  PuzzlePlayer.prototype.celebrate = function() {
    try {
      var d = global.document, el = this.board && this.board.el;
      if (!el || global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var r = el.getBoundingClientRect(), layer = d.createElement("div");
      layer.className = "confetti";
      layer.setAttribute("aria-hidden", "true");
      layer.style.cssText = "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px";
      var colors = ["#e0b552", "#1b8a6b", "#e46a5a", "#7d9c7a", "#eddfc2"];
      for (var i = 0; i < 18; i++) {
        var p = d.createElement("i");
        p.style.cssText = "left:" + (5 + i * 5) + "%;background:" + colors[i % 5] + ";animation-delay:" + i % 6 * 60 + "ms;--dx:" + (i * 37 % 60 - 30) + "px";
        layer.appendChild(p);
      }
      d.body.appendChild(layer);
      setTimeout(function() {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, 1500);
    } catch (e) {
    }
  };
  PuzzlePlayer.prototype.setStatus = function(key, kind, suffix) {
    this.lastKey = key;
    this.lastKind = kind || "info";
    this.lastSuffix = suffix || "";
    if (!this.statusEl) return;
    this.statusEl.textContent = this.t(key) + (this.lastSuffix ? " " + this.lastSuffix : "");
    this.statusEl.className = "status " + this.lastKind;
  };
  PuzzlePlayer.prototype.reLang = function() {
    this.updateMeta();
    if (this.lastKey) this.setStatus(this.lastKey, this.lastKind, this.lastSuffix);
  };
  PuzzlePlayer.prototype.onSquare = function(i) {
    if (!this.pos || this.locked) return;
    var self = this;
    var target = this.targets.indexOf(i) >= 0;
    if (target) {
      this.tryMove(this.selected, i);
      return;
    }
    var p = this.pos.b[i];
    if (p && p.c === this.pos.turn) {
      this.selected = i;
      this.targets = movesFrom(this.pos, i).map(function(m) {
        return m.to;
      });
      this.paint();
    } else {
      this.selected = null;
      this.targets = [];
      this.paint();
    }
  };
  PuzzlePlayer.prototype.expected = function() {
    return uci2(this.puzzle.moves[this.step]);
  };
  PuzzlePlayer.prototype.tryMove = function(from, to) {
    if (from == null) return;
    var want = this.expected();
    var got = { from, to };
    if (want && got.from === want.from && got.to === want.to) {
      var mv = this.findMove(this.pos, want);
      if (!mv) return;
      this.pos = makeMove(this.pos, mv);
      this.lastMove = { from: mv.from, to: mv.to };
      this.step++;
      this.selected = null;
      this.targets = [];
      this.paint();
      this.advance();
    } else {
      this.board.el.classList.add("shake");
      var self = this;
      setTimeout(function() {
        self.board.el.classList.remove("shake");
      }, 320);
      this.selected = null;
      this.targets = [];
      this.paint();
      this.setStatus("puzzleWrong", "bad");
      try {
        if (global.PZ && global.PZ.onWrong) global.PZ.onWrong(this.puzzle);
      } catch (e) {
      }
    }
  };
  PuzzlePlayer.prototype.advance = function() {
    var self = this;
    if (this.step >= this.puzzle.moves.length) {
      this.locked = true;
      this.streak += 1;
      this.recordSolved();
      this.celebrate();
      this.updateMeta();
      this.setStatus("puzzleSolved", "ok");
      return;
    }
    var reply = uci2(this.puzzle.moves[this.step]);
    var mv = this.findMove(this.pos, reply);
    if (!mv) {
      this.setStatus("puzzleSolved", "ok");
      return;
    }
    this.locked = true;
    this.setStatus("puzzleGood", "ok");
    setTimeout(function() {
      self.pos = makeMove(self.pos, mv);
      self.lastMove = { from: mv.from, to: mv.to };
      self.step++;
      self.paint();
      self.locked = false;
      if (self.step >= self.puzzle.moves.length) {
        self.locked = true;
        self.streak += 1;
        self.recordSolved();
        self.celebrate();
        self.updateMeta();
        self.setStatus("puzzleSolved", "ok");
      } else {
        self.setStatus("puzzleYourTurn", "info");
      }
    }, 420);
  };
  PuzzlePlayer.prototype.hint = function() {
    if (!this.pos || this.locked) return;
    var want = this.expected();
    if (!want) return;
    this.paint();
    this.board.render(this.pos, {
      sel: want.from,
      lastFrom: this.lastMove ? this.lastMove.from : null,
      lastTo: this.lastMove ? this.lastMove.to : null,
      targets: [want.to],
      hint: want.from,
      check: inCheck(this.pos) ? kingSquare(this.pos.b, this.pos.turn) : null
    });
    this.selected = want.from;
    this.targets = [want.to];
    this.setStatus("puzzleHint", "info");
  };
  PuzzlePlayer.prototype.solution = function() {
    if (!this.puzzle) return;
    var pos = parseFEN(this.puzzle.fen);
    var parts = [];
    for (var i = 0; i < this.puzzle.moves.length; i++) {
      var u = uci2(this.puzzle.moves[i]);
      var mv = this.findMove(pos, u);
      if (!mv) break;
      var piece = pos.b[mv.from];
      parts.push((i % 2 === 0 ? "" : "") + (piece ? piece.t.toUpperCase() : "") + sqName(mv.from) + "\u2192" + sqName(mv.to));
      pos = makeMove(pos, mv);
    }
    this.locked = true;
    this.setStatus("puzzleSolution", "info", parts.join("  "));
  };
  function uci2(s) {
    if (!s) return null;
    return { from: sqIndex(s.slice(0, 2)), to: sqIndex(s.slice(2, 4)), promo: s.length > 4 ? s[4] : null };
  }
  __name(uci2, "uci");
  function rngFrom(seed) {
    var x = seed >>> 0 || 1;
    return function() {
      x ^= x << 13;
      x >>>= 0;
      x ^= x >> 17;
      x ^= x << 5;
      x >>>= 0;
      return x / 4294967296;
    };
  }
  __name(rngFrom, "rngFrom");
  function back960(seed) {
    var rnd = rngFrom(seed || Date.now() & 2147483647);
    var row = new Array(8).fill(null);
    function empties() {
      var e2 = [];
      for (var i = 0; i < 8; i++) if (!row[i]) e2.push(i);
      return e2;
    }
    __name(empties, "empties");
    function any() {
      var e2 = empties();
      return e2[Math.floor(rnd() * e2.length)];
    }
    __name(any, "any");
    row[[0, 2, 4, 6][Math.floor(rnd() * 4)]] = "b";
    row[[1, 3, 5, 7][Math.floor(rnd() * 4)]] = "b";
    row[any()] = "q";
    row[any()] = "n";
    row[any()] = "n";
    var e = empties();
    row[e[0]] = "r";
    row[e[1]] = "k";
    row[e[2]] = "r";
    return row;
  }
  __name(back960, "back960");
  function start960(seed) {
    var row = back960(seed);
    var b = new Array(64).fill(null);
    var kf = 0, rq = -1, rkf = -1;
    for (var f = 0; f < 8; f++) {
      var ch = row[f];
      b[56 + f] = { t: ch, c: "w" };
      b[f] = { t: ch, c: "b" };
      b[48 + f] = { t: "p", c: "w" };
      b[8 + f] = { t: "p", c: "b" };
      if (ch === "k") kf = f;
    }
    for (var f2 = 0; f2 < kf; f2++) if (row[f2] === "r") rq = f2;
    for (var f3 = 7; f3 > kf; f3--) if (row[f3] === "r") rkf = f3;
    return {
      b,
      turn: "w",
      castling: "KQkq",
      ep: null,
      half: 0,
      full: 1,
      rk: { w: { k: rkf, q: rq }, b: { k: rkf, q: rq } }
    };
  }
  __name(start960, "start960");
  global.Chess = {
    parseFEN,
    legalMoves,
    movesFrom,
    makeMove,
    inCheck,
    kingSquare,
    attacked,
    Board,
    PuzzlePlayer,
    sqName,
    sqIndex,
    START: START2,
    start960
  };
})(typeof window !== "undefined" ? window : globalThis);

// _lib/chessx.js
var C = globalThis.Chess;
var START = C.START;
function fenOf(p) {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    let s = "";
    let empty = 0;
    for (let f = 0; f < 8; f++) {
      const pc = p.b[r * 8 + f];
      if (!pc) {
        empty++;
        continue;
      }
      if (empty) {
        s += String(empty);
        empty = 0;
      }
      s += pc.c === "w" ? pc.t.toUpperCase() : pc.t;
    }
    if (empty) s += String(empty);
    rows.push(s);
  }
  const cast = p.castling && p.castling !== "" ? p.castling : "-";
  const ep = p.ep === null || p.ep === void 0 ? "-" : C.sqName(p.ep);
  return rows.join("/") + " " + p.turn + " " + cast + " " + ep + " " + (p.half || 0) + " " + (p.full || 1);
}
__name(fenOf, "fenOf");
function uci(mv) {
  return C.sqName(mv.from) + C.sqName(mv.to) + (mv.promo || "");
}
__name(uci, "uci");
function findMove(pos, fromName, toName, promo) {
  const from = C.sqIndex(fromName);
  const to = C.sqIndex(toName);
  const cand = C.movesFrom(pos, from).filter(function(m) {
    return m.to === to;
  });
  if (!cand.length) return null;
  const plain = cand.filter(function(m) {
    return !m.promo;
  });
  if (plain.length) return plain[0];
  const want = String(promo || "q").toLowerCase();
  return cand.filter(function(m) {
    return m.promo === want;
  })[0] || cand[0];
}
__name(findMove, "findMove");
function gameOver(pos) {
  const legal = C.legalMoves(pos);
  if (legal.length) return { over: false, moves: legal.length };
  if (C.inCheck(pos)) return { over: true, reason: "mate", winner: pos.turn === "w" ? "b" : "w" };
  return { over: true, reason: "stalemate", winner: null };
}
__name(gameOver, "gameOver");
function sanCore(pos, mv, moves) {
  const piece = pos.b[mv.from];
  const to = C.sqName(mv.to);
  if (mv.castle) return mv.castle === "k" ? "O-O" : "O-O-O";
  if (piece.t === "p") {
    let s2 = "";
    if (pos.b[mv.to] || mv.ep) s2 += C.sqName(mv.from)[0] + "x";
    s2 += to;
    if (mv.promo) s2 += "=" + mv.promo.toUpperCase();
    return s2;
  }
  let s = piece.t.toUpperCase();
  const rivals = moves.filter(function(m) {
    if (m.from === mv.from || m.to !== mv.to) return false;
    const q = pos.b[m.from];
    return q && q.t === piece.t;
  });
  if (rivals.length) {
    const sameFile = rivals.some(function(m) {
      return m.from % 8 === mv.from % 8;
    });
    const sameRank = rivals.some(function(m) {
      return Math.floor(m.from / 8) === Math.floor(mv.from / 8);
    });
    if (!sameFile) s += C.sqName(mv.from)[0];
    else if (!sameRank) s += C.sqName(mv.from)[1];
    else s += C.sqName(mv.from);
  }
  if (pos.b[mv.to]) s += "x";
  return s + to;
}
__name(sanCore, "sanCore");
function parseSan(pos, token) {
  const want = String(token).replace(/[+#!?]+/g, "");
  const moves = C.legalMoves(pos);
  for (let i = 0; i < moves.length; i++) {
    if (sanCore(pos, moves[i], moves) === want) return moves[i];
  }
  return null;
}
__name(parseSan, "parseSan");
function replay(movesText, startFen) {
  let pos = C.parseFEN(startFen || START);
  const out = [];
  const tokens = String(movesText || "").replace(/\{[^}]*\}/g, " ").replace(/\([^)]*\)/g, " ").replace(/\$\d+/g, " ").replace(/\d+\.(\.\.)?/g, " ").replace(/(1-0|0-1|1\/2-1\/2|\*)/g, " ").split(/\s+/).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const mv = parseSan(pos, tokens[i]);
    if (!mv) return { ok: false, fen: fenOf(pos), moves: out, failedAt: i };
    pos = C.makeMove(pos, mv);
    out.push(uci(mv));
  }
  return { ok: true, fen: fenOf(pos), moves: out };
}
__name(replay, "replay");

// _lib/live.js
var ROOM_TTL = 60 * 60 * 6;
var INDEX_KEY = "lobby:index";
var INDEX_TTL = 60 * 60 * 4;
var MAX_CHAT = 60;
function roomKey(code) {
  return "room:" + code;
}
__name(roomKey, "roomKey");
function newRoom(opts) {
  const minutes = opts.minutes;
  return {
    code: opts.code,
    status: "waiting",
    minutes,
    inc: opts.inc,
    white: opts.white || "",
    black: "",
    wu: opts.wu || "",
    bu: opts.bu || "",
    times: [],
    wt: opts.wt,
    bt: "",
    fen: START,
    turn: "w",
    moves: [],
    wl: minutes * 6e4,
    bl: minutes * 6e4,
    last: Date.now(),
    result: null,
    reason: null,
    rated: false,
    chat: [],
    created: Date.now()
  };
}
__name(newRoom, "newRoom");
async function loadRoom(env2, code) {
  if (!/^[A-Z0-9]{4,10}$/.test(String(code || ""))) return null;
  return await getJson(env2, roomKey(code), null);
}
__name(loadRoom, "loadRoom");
async function saveRoom(env2, room) {
  await putJson(env2, roomKey(room.code), room, { ttl: ROOM_TTL });
}
__name(saveRoom, "saveRoom");
function stateOf(room) {
  const now = Date.now();
  let wl = room.wl || 0;
  let bl = room.bl || 0;
  if (room.status === "playing" && room.last) {
    const el = Math.max(0, now - room.last);
    if (room.turn === "w") wl = Math.max(0, wl - el);
    else bl = Math.max(0, bl - el);
  }
  return {
    ok: true,
    code: room.code,
    fen: room.fen,
    moves: room.moves || [],
    status: room.status,
    white: room.white || "",
    black: room.black || "",
    wLeft: Math.round(wl),
    bLeft: Math.round(bl),
    result: room.result || null,
    reason: room.reason || null,
    minutes: room.minutes || 0,
    inc: room.inc || 0,
    plies: (room.moves || []).length,
    rated: !!room.rated,
    rating_note: room.rating_note || null,
    rating: room.rating || null,
    chat: (room.chat || []).slice(-20)
  };
}
__name(stateOf, "stateOf");
function sideOf(room, token) {
  if (!token) return null;
  if (room.wt && room.wt === token) return "w";
  if (room.bt && room.bt === token) return "b";
  return null;
}
__name(sideOf, "sideOf");
function finish(room, result, reason) {
  room.status = "over";
  room.result = result;
  room.reason = reason;
  room.last = Date.now();
  return room;
}
__name(finish, "finish");
function applyMove(room, side, fromName, toName, promo) {
  const now = Date.now();
  if (room.status !== "playing") return { error: "state" };
  const pos = C.parseFEN(room.fen);
  if (pos.turn !== side) return { error: "turn" };
  const elapsed = Math.max(0, now - (room.last || now));
  const left = (side === "w" ? room.wl : room.bl) - elapsed;
  if (left <= 0) {
    finish(room, side === "w" ? "b" : "w", "timeout");
    return { error: "timeout" };
  }
  const mv = findMove(pos, fromName, toName, promo);
  if (!mv) return { error: "illegal" };
  const after = C.makeMove(pos, mv);
  room.times = (room.times || []).concat([Math.round(elapsed)]);
  room.moves = (room.moves || []).concat([uci(mv)]);
  room.fen = fenOf(after);
  room.turn = after.turn;
  if (side === "w") room.wl = left + room.inc * 1e3;
  else room.bl = left + room.inc * 1e3;
  room.last = now;
  const end = gameOver(after);
  if (end.over) {
    if (end.reason === "mate") finish(room, side, "mate");
    else finish(room, null, "stalemate");
  }
  return { room };
}
__name(applyMove, "applyMove");
function checkTimeout(room) {
  if (room.status !== "playing" || !room.last) return false;
  const el = Math.max(0, Date.now() - room.last);
  if (room.turn === "w" && room.wl - el <= 0) {
    finish(room, "b", "timeout");
    return true;
  }
  if (room.turn === "b" && room.bl - el <= 0) {
    finish(room, "w", "timeout");
    return true;
  }
  return false;
}
__name(checkTimeout, "checkTimeout");
function addChat(room, side, text) {
  room.chat = (room.chat || []).concat([{ s: side, t: String(text).slice(0, 200), at: Date.now() }]).slice(-MAX_CHAT);
  return room;
}
__name(addChat, "addChat");
async function indexRead(env2) {
  const list = await getJson(env2, INDEX_KEY, []);
  const now = Date.now();
  return (Array.isArray(list) ? list : []).filter(function(r) {
    return r && r.code && now - (r.at || 0) < 3 * 60 * 60 * 1e3;
  });
}
__name(indexRead, "indexRead");
async function indexClean(env2, keepFn) {
  const list = await indexRead(env2);
  const keep = list.filter(keepFn);
  if (keep.length !== list.length) await putJson(env2, INDEX_KEY, keep, { ttl: INDEX_TTL });
  return keep;
}
__name(indexClean, "indexClean");
async function indexUpdate(env2, room) {
  const list = await indexRead(env2);
  const item = {
    code: room.code,
    name: room.white || "",
    minutes: room.minutes,
    inc: room.inc,
    status: room.status,
    at: room.created || Date.now(),
    last: room.last || Date.now()
  };
  const i = list.findIndex(function(r) {
    return r.code === room.code;
  });
  if (i >= 0) list[i] = item;
  else list.unshift(item);
  await putJson(env2, INDEX_KEY, list.slice(0, 120), { ttl: INDEX_TTL });
}
__name(indexUpdate, "indexUpdate");
function newCode() {
  return randCode(6);
}
__name(newCode, "newCode");
function newToken() {
  return randHex(16);
}
__name(newToken, "newToken");

// _lib/arena.js
var SLOT_HOURS = 2;
var DURATION_MS = 60 * 60 * 1e3;
var JOIN_LEAD_MS = 15 * 60 * 1e3;
var ROUND_GAP_MS = 3e3;
function cairoOffsetMs(ts) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).formatToParts(new Date(ts));
  const g = /* @__PURE__ */ __name(function(t) {
    return Number(parts.find(function(p) {
      return p.type === t;
    }).value);
  }, "g");
  const asUTC = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  return asUTC - ts;
}
__name(cairoOffsetMs, "cairoOffsetMs");
function slotStart(ts) {
  const off2 = cairoOffsetMs(ts);
  const local = ts + off2;
  const step = SLOT_HOURS * 36e5;
  const localStart = Math.floor(local / step) * step;
  const off22 = cairoOffsetMs(localStart - off2);
  return localStart - off22;
}
__name(slotStart, "slotStart");
function slotInfo(ts) {
  let start = slotStart(ts);
  const step = SLOT_HOURS * 36e5;
  while (ts >= start + DURATION_MS) start += step;
  const d = new Date(start + cairoOffsetMs(start));
  const pad = /* @__PURE__ */ __name(function(n) {
    return (n < 10 ? "0" : "") + n;
  }, "pad");
  const id = "A" + d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + pad(d.getUTCHours());
  return {
    id,
    start,
    end: start + DURATION_MS,
    joinOpens: start - JOIN_LEAD_MS,
    label: pad(d.getUTCHours()) + ":00",
    day: d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate())
  };
}
__name(slotInfo, "slotInfo");
function upcoming(ts, n) {
  const out = [];
  let cur = slotInfo(ts);
  out.push(cur);
  for (let i = 1; i < (n || 4); i++) {
    cur = slotInfo(cur.end + 1e3);
    out.push(cur);
  }
  return out;
}
__name(upcoming, "upcoming");
function arenaKey(id) {
  return "arena:" + id;
}
__name(arenaKey, "arenaKey");
function newArena(slot) {
  return {
    id: slot.id,
    start: slot.start,
    end: slot.end,
    label: slot.label,
    day: slot.day,
    minutes: 3,
    inc: 2,
    status: "open",
    players: {},
    created: Date.now()
  };
}
__name(newArena, "newArena");
async function loadArena(env2, id) {
  return await getJson(env2, arenaKey(id), null);
}
__name(loadArena, "loadArena");
async function saveArena(env2, a) {
  await putJson(env2, arenaKey(a.id), a, { ttl: 60 * 60 * 6 });
}
__name(saveArena, "saveArena");
function standings(a) {
  const list = Object.keys(a.players || {}).map(function(cid) {
    const p = a.players[cid];
    return { cid, name: p.name || "\u0644\u0627\u0639\u0628", score: p.score || 0, games: p.games || 0, wins: p.wins || 0, draws: p.draws || 0, losses: p.losses || 0 };
  });
  list.sort(function(x, y) {
    if (y.score !== x.score) return y.score - x.score;
    if (y.games !== x.games) return x.games - y.games;
    return String(x.name).localeCompare(String(y.name));
  });
  list.forEach(function(r, i) {
    r.rank = i + 1;
  });
  return list;
}
__name(standings, "standings");
async function settle(env2, a, cid) {
  const p = a.players[cid];
  if (!p || !p.room) return false;
  const room = await loadRoom(env2, p.room);
  if (!room || room.status !== "over") return false;
  const mine = p.color === "w" ? "w" : "b";
  if (room.result === "draw") {
    p.score = (p.score || 0) + 0.5;
    p.draws = (p.draws || 0) + 1;
  } else if (room.result === mine) {
    p.score = (p.score || 0) + 1;
    p.wins = (p.wins || 0) + 1;
  } else {
    p.losses = (p.losses || 0) + 1;
  }
  p.games = (p.games || 0) + 1;
  p.lastOpp = p.opp || "";
  p.room = "";
  p.token = "";
  p.color = "";
  p.opp = "";
  p.freeAt = Date.now();
  return true;
}
__name(settle, "settle");
async function pair(env2, a) {
  const now = Date.now();
  const free = Object.keys(a.players).filter(function(cid) {
    const p = a.players[cid];
    return !p.room && now - (p.freeAt || 0) > ROUND_GAP_MS;
  });
  if (free.length < 2) return 0;
  free.sort(function(x, y) {
    return (a.players[y].score || 0) - (a.players[x].score || 0);
  });
  let made = 0;
  const used = {};
  for (let i = 0; i < free.length; i++) {
    const cid = free[i];
    if (used[cid]) continue;
    let best = null;
    for (let j = i + 1; j < free.length; j++) {
      const other = free[j];
      if (used[other]) continue;
      if (a.players[cid].lastOpp && a.players[cid].lastOpp === other && free.length > 2) continue;
      best = other;
      break;
    }
    if (!best) continue;
    const A = a.players[cid], B = a.players[best];
    let code = newCode();
    for (let k = 0; k < 4; k++) {
      if (!await loadRoom(env2, code)) break;
      code = newCode();
    }
    const room = newRoom({ code, minutes: a.minutes, inc: a.inc, white: A.name || "\u0644\u0627\u0639\u0628", wt: newToken(), wu: "" });
    room.bt = newToken();
    room.black = B.name || "\u0644\u0627\u0639\u0628";
    room.status = "playing";
    room.last = Date.now();
    room.arena = a.id;
    await saveRoom(env2, room);
    await indexUpdate(env2, room);
    A.room = code;
    A.token = room.wt;
    A.color = "w";
    A.opp = best;
    B.room = code;
    B.token = room.bt;
    B.color = "b";
    B.opp = cid;
    used[cid] = 1;
    used[best] = 1;
    made++;
  }
  return made;
}
__name(pair, "pair");
async function tick(env2, id, cid) {
  const slot = slotInfo(Date.now());
  let a = await loadArena(env2, id);
  if (!a) return null;
  const now = Date.now();
  let dirty = false;
  if (a.status === "open" && now >= a.start) {
    a.status = "running";
    dirty = true;
  }
  if (a.status === "running" && now >= a.end) {
    a.status = "closed";
    dirty = true;
  }
  const ids = Object.keys(a.players || {});
  for (let i = 0; i < ids.length; i++) {
    if (await settle(env2, a, ids[i])) dirty = true;
  }
  if (a.status === "running") {
    const made = await pair(env2, a);
    if (made) dirty = true;
  }
  if (dirty) await saveArena(env2, a);
  return a;
}
__name(tick, "tick");

// api/admin/arena.js
var onRequest3 = guard(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const id = clean(b.id, 16).toUpperCase();
  if (!/^A[0-9]{10}$/.test(id)) return fail("id", "\u0645\u0637\u0644\u0648\u0628 \u0645\u0639\u0631\u0651\u0641 \u0628\u0637\u0648\u0644\u0629 \u0632\u064A A2026121904.");
  const action = clean(b.action, 16) || "remove";
  const a = await loadArena(env2, id);
  if (!a) return json({ ok: false, error: "no_arena", message: "\u0645\u0641\u064A\u0634 \u0628\u0637\u0648\u0644\u0629 \u0628\u0627\u0644\u0645\u0639\u0631\u0651\u0641 \u062F\u0647." }, 404);
  if (action === "wipe") {
    await delRaw(env2, arenaKey(id));
    await audit(env2, ctx.request, "arena_wipe", id);
    return json({ ok: true, id, action: "wipe" });
  }
  const cids = Array.isArray(b.cids) ? b.cids.map(function(c) {
    return clean(c, 40);
  }).filter(Boolean) : [];
  if (!cids.length) return fail("cids", "\u0645\u0637\u0644\u0648\u0628 \u0642\u0627\u064A\u0645\u0629 cids.");
  const removed = [];
  cids.forEach(function(c) {
    if (a.players && a.players[c]) {
      delete a.players[c];
      removed.push(c);
    }
  });
  await saveArena(env2, a);
  await audit(env2, ctx.request, "arena_remove", id + ":" + removed.join(","));
  return json({ ok: true, id, removed, left: Object.keys(a.players || {}).length });
});

// _lib/migrate.js
var SKIP = ["_cf_KV", "sqlite_sequence"];
var CAP2 = 5e3;
async function dumpAll(db) {
  const out = {};
  const names = [];
  const res = await db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
  const rows = res && res.results || [];
  for (let i = 0; i < rows.length; i++) {
    const name = rows[i].name;
    if (!/^[A-Za-z0-9_]+$/.test(name) || SKIP.indexOf(name) >= 0) continue;
    try {
      const r = await db.prepare('SELECT * FROM "' + name + '" LIMIT ' + CAP2).all();
      out[name] = r && r.results || [];
      names.push({ name, rows: out[name].length });
    } catch (e) {
      out[name] = [];
      names.push({ name, rows: -1 });
    }
  }
  return { data: out, tables: names };
}
__name(dumpAll, "dumpAll");
async function backup(db, env2) {
  const d = await dumpAll(db);
  const json2 = JSON.stringify(d.data);
  const sha = await sha256hex(json2);
  const key = "backup:" + (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
  const bytes = json2.length;
  if (bytes > 2e7) return { ok: false, error: "too_big", bytes, sha };
  await putJson(env2, key, { at: Date.now(), sha, bytes, data: d.data });
  const idx = await getJson(env2, "backup:list", []);
  const arr = Array.isArray(idx) ? idx : [];
  arr.unshift({ key, at: Date.now(), sha, bytes });
  await putJson(env2, "backup:list", arr.slice(0, 20));
  return { ok: true, key, bytes, sha, tables: d.tables };
}
__name(backup, "backup");
function num(v, def) {
  const n = Number(v);
  return isFinite(n) ? n : def || 0;
}
__name(num, "num");
function secs(v) {
  const n = Number(v);
  if (!isFinite(n) || n <= 0) return Math.floor(Date.now() / 1e3);
  return n > 1e12 ? Math.floor(n / 1e3) : n;
}
__name(secs, "secs");
async function migrate(db, env2) {
  const report2 = { users: 0, codes: 0, vip: 0, feedback: 0, games: 0, counts: 0, skipped: 0 };
  const users = (await db.prepare("SELECT * FROM users LIMIT 1000").all()).results || [];
  for (let i = 0; i < users.length; i++) {
    const r = users[i];
    const name = String(r.username || "").trim();
    if (!name) {
      report2.skipped++;
      continue;
    }
    const key = name.toLowerCase();
    const exists = await getJson(env2, "u:" + key, null);
    if (exists) {
      report2.skipped++;
      continue;
    }
    const u = {
      username: name,
      salt: String(r.pass_salt || ""),
      hash: String(r.pass_hash || ""),
      iter: num(r.pass_iter, 1e4),
      recovery: "",
      recovery_old: String(r.rec_hash || ""),
      recovery_old_salt: String(r.rec_salt || ""),
      rating: num(r.rating, 1200),
      games: num(r.games_played),
      wins: num(r.wins),
      losses: num(r.losses),
      draws: num(r.draws),
      puzzles: num(r.puzzles_solved),
      analyses: num(r.analyses),
      country: String(r.country || "").toUpperCase().slice(0, 2),
      email: String(r.email || ""),
      avatar: num(r.avatar, 0),
      created_at: secs(r.created_at),
      updated_at: Math.floor(Date.now() / 1e3),
      migrated_from: "old",
      pv: 0
    };
    await putJson(env2, "u:" + key, u);
    await putJson(env2, "pzstats:" + key, {
      rating: num(r.puzzle_rating, 1200),
      total: 0,
      correct: 0,
      streak: num(r.pz_streak),
      best: num(r.pz_best),
      last: String(r.pz_last_day || ""),
      days: {}
    });
    report2.users++;
  }
  let codes = [];
  try {
    codes = (await db.prepare("SELECT * FROM codes LIMIT 1000").all()).results || [];
  } catch (e) {
    codes = [];
  }
  const list = await getJson(env2, "vipcode:list", []);
  const arr = Array.isArray(list) ? list : [];
  for (let i = 0; i < codes.length; i++) {
    const c = codes[i];
    const code = String(c.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!code) {
      report2.skipped++;
      continue;
    }
    const exists = await getJson(env2, "vipcode:" + code, null);
    if (exists) {
      report2.skipped++;
      continue;
    }
    const used = !!c.used_at;
    const revoked = !!c.revoked;
    const plan = c.plan === "year" ? "year" : "month";
    await putJson(env2, "vipcode:" + code, {
      plan,
      at: secs(c.created_at),
      for: String(c.used_by || ""),
      used,
      revoked,
      migrated_from: "old"
    });
    if (!used && !revoked) arr.unshift({ code, plan, at: secs(c.created_at), for: "" });
    report2.codes++;
  }
  await putJson(env2, "vipcode:list", arr.slice(0, 300));
  let vips = [];
  try {
    vips = (await db.prepare("SELECT * FROM vip LIMIT 1000").all()).results || [];
  } catch (e) {
    vips = [];
  }
  for (let i = 0; i < vips.length; i++) {
    const v = vips[i];
    const phone = String(v.phone || "").replace(/[^\d]/g, "");
    if (!/^01[0125]\d{8}$/.test(phone)) {
      report2.skipped++;
      continue;
    }
    const exists = await getJson(env2, "vip:" + phone, null);
    if (exists) {
      report2.skipped++;
      continue;
    }
    let until = v.until;
    if (typeof until === "number") until = new Date(until > 1e12 ? until : until * 1e3).toISOString();
    await putJson(env2, "vip:" + phone, {
      until: String(until),
      plan: v.plan === "year" ? "year" : "month",
      migrated_from: "old",
      at: Date.now()
    });
    report2.vip++;
  }
  let fbs = [];
  try {
    fbs = (await db.prepare("SELECT * FROM feedback LIMIT 1000").all()).results || [];
  } catch (e) {
    fbs = [];
  }
  if (fbs.length) {
    const cur = await getJson(env2, "fb:list", []);
    const out = Array.isArray(cur) ? cur : [];
    for (let i = 0; i < fbs.length; i++) {
      const f = fbs[i];
      const id = String(f.id || "M" + i);
      if (out.some(function(x) {
        return x.id === id;
      })) {
        report2.skipped++;
        continue;
      }
      out.push({
        id,
        kind: String(f.kind || "other"),
        msg: String(f.msg || ""),
        name: String(f.name || ""),
        contact: String(f.contact || ""),
        page: String(f.page || ""),
        at: secs(f.ts) * 1e3,
        migrated_from: "old"
      });
      report2.feedback++;
    }
    out.sort(function(a, b) {
      return (b.at || 0) - (a.at || 0);
    });
    await putJson(env2, "fb:list", out.slice(0, 300));
  }
  let games2 = [];
  try {
    games2 = (await db.prepare("SELECT * FROM games LIMIT 1000").all()).results || [];
  } catch (e) {
    games2 = [];
  }
  if (games2.length) {
    const byUser = {};
    for (let i = 0; i < games2.length; i++) {
      const g = games2[i];
      const uid = String(g.user_id || "");
      if (!uid) {
        report2.skipped++;
        continue;
      }
      const u = await db.prepare("SELECT username_lc FROM users WHERE id = ?1").bind(uid).first();
      const key = u && u.username_lc ? String(u.username_lc).toLowerCase() : "";
      if (!key) {
        report2.skipped++;
        continue;
      }
      (byUser[key] = byUser[key] || []).push({
        outcome: String(g.outcome || "draw"),
        opp_label: String(g.opp_label || ""),
        plies: num(g.plies),
        time_control: String(g.time_control || ""),
        rating_before: num(g.rating_before, 1200),
        rating_after: num(g.rating_after, 1200),
        created_at: secs(g.created_at),
        migrated_from: "old"
      });
    }
    const keys = Object.keys(byUser);
    for (let i = 0; i < keys.length; i++) {
      const cur = await getJson(env2, "glist:" + keys[i], []);
      const out = (Array.isArray(cur) ? cur : []).concat(byUser[keys[i]]);
      await putJson(env2, "glist:" + keys[i], out.slice(0, 40));
      report2.games += byUser[keys[i]].length;
    }
  }
  try {
    const counts = (await db.prepare("SELECT type, SUM(n) AS total FROM counts GROUP BY type").all()).results || [];
    for (let i = 0; i < counts.length; i++) {
      const t = String(counts[i].type || "").toLowerCase();
      if (["view", "daily", "download", "play", "share"].indexOf(t) < 0) continue;
      const key = "c:" + t + ":total";
      const have = num(await getJson(env2, key, 0));
      const add = num(counts[i].total);
      if (add > have) {
        await putJson(env2, key, add);
        report2.counts++;
      }
    }
  } catch (e) {
  }
  return report2;
}
__name(migrate, "migrate");

// api/admin/backup.js
var onRequest4 = guard(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const db = ctx.env.DB;
  if (!db) return json({ ok: false, error: "no_db" }, 500);
  const res = await backup(db, ctx.env);
  if (!res.ok) return json({ ok: false, error: res.error, bytes: res.bytes, sha: res.sha }, 500);
  await audit(ctx.env, ctx.request, "backup", "\u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 " + res.key + " (" + res.bytes + " \u0628\u0627\u064A\u062A)");
  return json({ ok: true, key: res.key, bytes: res.bytes, sha: res.sha, tables: res.tables });
});

// api/admin/code.js
var onRequest5 = guard(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const env2 = ctx.env;
  const b = await readJson(ctx.request);
  const id = clean(b.request_id, 20);
  const requests = await getJson(env2, "vipreq:list", []);
  const list = Array.isArray(requests) ? requests : [];
  const req = list.find(function(r) {
    return r.id === id;
  });
  if (!req) return json({ ok: false, error: "no_request", message: "\u0627\u0644\u0637\u0644\u0628 \u062F\u0647 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F." }, 404);
  const plan = req.plan === "year" ? "year" : "month";
  let code = randCode(8);
  for (let i = 0; i < 5; i++) {
    if (!await getJson(env2, "vipcode:" + code, null)) break;
    code = randCode(8);
  }
  await putJson(env2, "vipcode:" + code, { plan, at: Date.now(), for: req.phone, used: false });
  const codes = await getJson(env2, "vipcode:list", []);
  const arr = Array.isArray(codes) ? codes : [];
  arr.unshift({ code, plan, at: Date.now(), for: req.phone });
  await putJson(env2, "vipcode:list", arr.slice(0, 300));
  req.status = "code";
  req.code = code;
  req.code_at = Date.now();
  await putJson(env2, "vipreq:list", list);
  await audit(env2, ctx.request, "code", "\u0643\u0648\u062F " + code + " \u0644\u0644\u0631\u0642\u0645 " + req.phone + " (" + plan + ")");
  return json({ ok: true, code, plan, request_id: req.id });
});

// api/admin/data.js
function ms(t) {
  return Number(t) || 0;
}
__name(ms, "ms");
var onRequest6 = guard(async function(ctx) {
  const env2 = ctx.env;
  const requests = await getJson(env2, "vipreq:list", []);
  const feedback = await getJson(env2, "fb:list", []);
  const codes = await getJson(env2, "vipcode:list", []);
  const seen = await getJson(env2, "admin:seen", { fb: 0, vip: 0 });
  const auditList = await getJson(env2, "audit:list", []);
  const flagList = await getJson(env2, "cheat:flags", []);
  const users = [];
  const db = env2.DB;
  if (db && typeof db.prepare === "function") {
    try {
      const res = await db.prepare("SELECT k, v FROM kv WHERE k LIKE 'u:%' LIMIT 500").all();
      const rows = res && res.results || [];
      for (let i = 0; i < rows.length; i++) {
        let u = null;
        try {
          u = JSON.parse(rows[i].v);
        } catch (e) {
          u = null;
        }
        if (!u || !u.username) continue;
        users.push({
          username: u.username,
          rating: u.rating || 1200,
          games: u.games || 0,
          puzzles: u.puzzles || 0,
          created_at: u.created_at || null,
          migrated: !!u.migrated
        });
      }
      users.sort(function(a, b) {
        return (b.rating || 0) - (a.rating || 0);
      });
    } catch (e) {
    }
  }
  const reqs = (Array.isArray(requests) ? requests : []).map(function(r) {
    return {
      id: r.id,
      phone: r.phone,
      plan: r.plan,
      ref: r.ref,
      at: r.at,
      status: r.status || "pending",
      code: r.code || "",
      seen: ms(r.at) <= ms(seen.vip)
    };
  });
  const fbs = (Array.isArray(feedback) ? feedback : []).map(function(f) {
    return {
      id: f.id,
      kind: f.kind,
      msg: f.msg,
      name: f.name || "",
      contact: f.contact || "",
      page: f.page || "",
      at: f.at,
      seen: ms(f.at) <= ms(seen.fb)
    };
  });
  return json({
    ok: true,
    counts: {
      vip_pending: reqs.filter(function(r) {
        return r.status !== "active";
      }).length,
      vip_total: reqs.length,
      fb_unread: fbs.filter(function(f) {
        return !f.seen;
      }).length,
      fb_total: fbs.length,
      codes_unused: (Array.isArray(codes) ? codes : []).length
    },
    requests: reqs.slice(0, 100),
    feedback: fbs.slice(0, 100),
    codes: (Array.isArray(codes) ? codes : []).slice(0, 100),
    seen: { fb: ms(seen.fb), vip: ms(seen.vip) },
    audit: (Array.isArray(auditList) ? auditList : []).slice(0, 50),
    flags: (Array.isArray(flagList) ? flagList : []).slice(0, 50),
    flags_total: (Array.isArray(flagList) ? flagList : []).length,
    users,
    users_total: users.length
  });
});

// api/admin/db.js
var onRequest7 = guard(async function(ctx) {
  const db = ctx.env.DB;
  if (!db || typeof db.prepare !== "function") {
    return json({ ok: false, error: "no_db", message: "\u0645\u0641\u064A\u0634 \u0631\u0628\u0637 \u0642\u0627\u0639\u062F\u0629 \u0628\u064A\u0627\u0646\u0627\u062A." }, 500);
  }
  const tables = [];
  try {
    const res = await db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
    const rows = res && res.results || [];
    for (let i = 0; i < rows.length; i++) {
      const name = rows[i].name;
      if (!/^[A-Za-z0-9_]+$/.test(name)) continue;
      let count4 = null;
      let cols = [];
      try {
        const c = await db.prepare('SELECT COUNT(*) AS n FROM "' + name + '"').first();
        count4 = c ? Number(c.n) : null;
      } catch (e) {
        count4 = null;
      }
      try {
        const info3 = await db.prepare('PRAGMA table_info("' + name + '")').all();
        cols = (info3 && info3.results || []).map(function(r) {
          return r.name;
        });
      } catch (e) {
        cols = [];
      }
      tables.push({ name, rows: count4, columns: cols });
    }
  } catch (e) {
    return json({ ok: false, error: "query", message: "\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u0642\u0631\u0623 \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A: " + String(e && e.message || e) }, 500);
  }
  let userSample = [];
  try {
    const u = await db.prepare("SELECT username, pass_iter, length(pass_hash) AS hash_len, rating, created_at FROM users LIMIT 5").all();
    userSample = u && u.results || [];
  } catch (e) {
    userSample = [];
  }
  return json({ ok: true, tables, userSample });
});

// api/admin/delete.js
var onRequest8 = guard(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const env2 = ctx.env;
  const b = await readJson(ctx.request);
  const id = clean(b.id, 24);
  const kind = b.kind === "feedback" ? "feedback" : b.kind === "vip" ? "vip" : "request";
  if (kind === "vip") {
    const phone = String(b.phone || "").replace(/[^\d]/g, "");
    if (!/^01[0125]\d{8}$/.test(phone)) return fail("phone", "\u0631\u0642\u0645 \u0627\u0644\u0645\u0648\u0628\u0627\u064A\u0644 \u0645\u0634 \u0635\u062D.");
    const before = await getJson(env2, "vip:" + phone, null);
    await del(env2, "vip:" + phone);
    let legacy = 0;
    const db = env2.DB;
    if (db && typeof db.prepare === "function") {
      try {
        const r = await db.prepare("DELETE FROM vip WHERE replace(replace(replace(phone,' ',''),'-',''),'+','') = ?1").bind(phone).run();
        legacy = r && r.meta && Number(r.meta.changes) || 0;
      } catch (e) {
        legacy = 0;
      }
    }
    await audit(env2, ctx.request, "delete_vip", "\u062D\u0630\u0641 VIP \u0644\u0644\u0631\u0642\u0645 " + phone + " (\u0643\u0627\u0646: " + (before ? (before.plan || "") + " " + (before.until || "") : "\u0645\u0641\u064A\u0634") + ") \xB7 \u0635\u0641\u0648\u0641 \u0627\u0644\u062C\u062F\u0648\u0644 \u0627\u0644\u0642\u062F\u064A\u0645: " + legacy);
    return json({ ok: true, phone, had_record: !!before, legacy_rows: legacy });
  }
  if (!id) return fail("missing", "\u0645\u0641\u064A\u0634 \u0631\u0642\u0645.");
  if (kind === "request") {
    const list = await getJson(env2, "vipreq:list", []);
    const arr2 = Array.isArray(list) ? list : [];
    const row = arr2.find(function(r) {
      return r.id === id;
    });
    if (!row) return json({ ok: false, error: "no_request", message: "\u0627\u0644\u0637\u0644\u0628 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F." }, 404);
    if (row.code) {
      const rec = await getJson(env2, "vipcode:" + row.code, null);
      if (rec && !rec.used) {
        rec.revoked = true;
        await putJson(env2, "vipcode:" + row.code, rec);
      }
      const codes = await getJson(env2, "vipcode:list", []);
      await putJson(env2, "vipcode:list", (Array.isArray(codes) ? codes : []).filter(function(c) {
        return c.code !== row.code;
      }));
    }
    await putJson(env2, "vipreq:list", arr2.filter(function(r) {
      return r.id !== id;
    }));
    await audit(env2, ctx.request, "delete_request", "\u062D\u0630\u0641 \u0637\u0644\u0628 " + row.phone + " (" + row.id + ")");
    return json({ ok: true });
  }
  const fbs = await getJson(env2, "fb:list", []);
  const arr = Array.isArray(fbs) ? fbs : [];
  if (!arr.some(function(f) {
    return f.id === id;
  })) {
    return json({ ok: false, error: "no_feedback", message: "\u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0629 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F\u0629." }, 404);
  }
  await putJson(env2, "fb:list", arr.filter(function(f) {
    return f.id !== id;
  }));
  await audit(env2, ctx.request, "delete_feedback", "\u062D\u0630\u0641 \u0645\u0644\u0627\u062D\u0638\u0629 " + id);
  return json({ ok: true });
});

// api/admin/dump.js
var SKIP2 = ["_cf_KV", "sqlite_sequence"];
var onRequest9 = guard(async function(ctx) {
  const db = ctx.env.DB;
  if (!db || typeof db.prepare !== "function") {
    return json({ ok: false, error: "no_db", message: "\u0645\u0641\u064A\u0634 \u0631\u0628\u0637 \u0642\u0627\u0639\u062F\u0629 \u0628\u064A\u0627\u0646\u0627\u062A." }, 500);
  }
  const url = new URL(ctx.request.url);
  const q = url.searchParams;
  if (q.get("meta") === "1") {
    const res = await db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
    const rows = res && res.results || [];
    const tables = [];
    for (let i = 0; i < rows.length; i++) {
      const name = rows[i].name;
      if (!/^[A-Za-z0-9_]+$/.test(name) || SKIP2.indexOf(name) >= 0) continue;
      let n = null;
      try {
        const c = await db.prepare('SELECT COUNT(*) AS n FROM "' + name + '"').first();
        n = c ? Number(c.n) : null;
      } catch (e) {
        n = null;
      }
      tables.push({ name, rows: n });
    }
    return json({ ok: true, tables });
  }
  const table3 = String(q.get("table") || "");
  if (!table3 || !/^[A-Za-z0-9_]+$/.test(table3) || SKIP2.indexOf(table3) >= 0) {
    return fail("table", "\u0627\u0633\u0645 \u0627\u0644\u062C\u062F\u0648\u0644 \u0645\u0637\u0644\u0648\u0628 \u0648\u0635\u062D\u064A\u062D.", 400);
  }
  const limit = Math.min(Math.max(Number(q.get("limit") || 500) || 500, 1), 500);
  const offset = Math.max(Number(q.get("offset") || 0) || 0, 0);
  try {
    const r = await db.prepare('SELECT * FROM "' + table3 + '" LIMIT ' + limit + " OFFSET " + offset).all();
    const rows = r && r.results || [];
    return json({ ok: true, table: table3, offset, limit, rows, next: rows.length === limit ? offset + limit : null });
  } catch (e) {
    return json({ ok: false, error: "query", message: "\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u0642\u0631\u0623 \u0627\u0644\u062C\u062F\u0648\u0644: " + String(e && e.message || e) }, 500);
  }
});

// api/admin/kv.js
var onRequest10 = guard(async function(ctx) {
  const env2 = ctx.env;
  const url = new URL(ctx.request.url);
  if (ctx.request.method === "GET") {
    const prefix = String(url.searchParams.get("prefix") || "");
    if (prefix.length < 3) return fail("prefix", "\u0627\u0643\u062A\u0628 \u0663 \u062D\u0631\u0648\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0645\u0646 \u0623\u0648\u0644 \u0627\u0644\u0645\u0641\u062A\u0627\u062D.", 400);
    const db = env2.DB;
    if (!db || typeof db.prepare !== "function") return json({ ok: false, error: "no_db" }, 500);
    const r = await db.prepare("SELECT k FROM kv WHERE k LIKE ?1 ORDER BY k LIMIT 200").bind(prefix.replace(/[%_]/g, "") + "%").all();
    const rows = r && r.results || [];
    return json({ ok: true, prefix, count: rows.length, keys: rows.map(function(x) {
      return x.k;
    }) });
  }
  if (ctx.request.method === "PUT") {
    const pb = await readJson(ctx.request);
    const items = Array.isArray(pb.items) ? pb.items.slice(0, 200) : [];
    if (!items.length) return fail("items", "\u0645\u0641\u064A\u0634 \u0639\u0646\u0627\u0635\u0631.", 400);
    let n2 = 0;
    const failed2 = [];
    for (let i = 0; i < items.length; i++) {
      const k = String(items[i] && items[i].k || "");
      const v = items[i] && items[i].v;
      if (!k || typeof v !== "string") {
        failed2.push(k);
        continue;
      }
      try {
        await setRaw(env2, k, v, Number(items[i].ttl) || 0);
        n2++;
      } catch (e) {
        failed2.push(k);
      }
    }
    await audit(env2, ctx.request, "kv_restore", "\u0627\u0633\u062A\u0631\u062C\u0627\u0639 " + n2 + " \u0645\u0641\u062A\u0627\u062D (\u0623\u0648\u0644\u0647\u0645: " + items.slice(0, 3).map(function(x) {
      return x.k;
    }).join(", ") + ")");
    return json({ ok: true, written: n2, failed: failed2 });
  }
  if (ctx.request.method !== "POST") return fail("method", "GET \u0623\u0648 POST \u0623\u0648 PUT \u0628\u0633.", 405);
  const b = await readJson(ctx.request);
  const keys = Array.isArray(b.keys) ? b.keys.slice(0, 200) : [];
  if (!keys.length) return fail("keys", "\u0645\u0641\u064A\u0634 \u0645\u0641\u0627\u062A\u064A\u062D.", 400);
  let n = 0;
  const failed = [];
  for (let i = 0; i < keys.length; i++) {
    const k = String(keys[i] || "");
    if (!k || k.length > 200) {
      failed.push(k);
      continue;
    }
    try {
      await del(env2, k);
      n++;
    } catch (e) {
      failed.push(k);
    }
  }
  await audit(env2, ctx.request, "kv_delete", "\u062D\u0630\u0641 " + n + " \u0645\u0641\u062A\u0627\u062D \u0645\u0646 \u0627\u0644\u062A\u062E\u0632\u064A\u0646 (\u0623\u0648\u0644\u0647\u0645: " + keys.slice(0, 3).join(", ") + ")");
  return json({ ok: true, deleted: n, failed });
});

// api/admin/login.js
var onRequest11 = /* @__PURE__ */ __name(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const res = await tryLogin(ctx.request, ctx.env);
  if (res.error === "unset") return json({ ok: false, error: "unset", message: "\u0643\u0644\u0645\u0629 \u0633\u0631 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0645\u0634 \u0645\u062A\u0638\u0628\u0637\u0629 \u0641\u064A \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0645\u0634\u0631\u0648\u0639." }, 500);
  if (res.error === "rate") return json({ ok: false, error: "rate", message: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062A\u064A\u0631. \u0627\u0633\u062A\u0646\u0649 \u0634\u0648\u064A\u0629 \u0648\u062C\u0631\u0651\u0628 \u062A\u0627\u0646\u064A." }, 429);
  if (res.error) return json({ ok: false, error: "bad", message: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063A\u0644\u0637." }, 401);
  await audit(ctx.env, ctx.request, "login", "\u062F\u062E\u0648\u0644 \u0644\u0644\u0648\u062D\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u0629");
  return json({ ok: true }, 200, { "set-cookie": adminCookie(res.token) });
}, "onRequest");

// api/admin/logout.js
var onRequest12 = /* @__PURE__ */ __name(async function(ctx) {
  await endAdmin(ctx.request, ctx.env);
  return json({ ok: true }, 200, { "set-cookie": adminKillCookie() });
}, "onRequest");

// api/admin/migrate.js
var onRequest13 = guard(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(ctx.request);
  if (b.confirm !== true) return json({ ok: false, error: "confirm", message: "\u0627\u0644\u062A\u0631\u062D\u064A\u0644 \u0645\u062D\u062A\u0627\u062C \u062A\u0623\u0643\u064A\u062F." }, 400);
  const db = ctx.env.DB;
  if (!db) return json({ ok: false, error: "no_db" }, 500);
  const report2 = await migrate(db, ctx.env);
  await audit(ctx.env, ctx.request, "migrate", "\u062A\u0631\u062D\u064A\u0644: \u062D\u0633\u0627\u0628\u0627\u062A " + report2.users + " \xB7 \u0623\u0643\u0648\u0627\u062F " + report2.codes + " \xB7 VIP " + report2.vip + " \xB7 \u0645\u0644\u0627\u062D\u0638\u0627\u062A " + report2.feedback + " \xB7 \u0645\u0628\u0627\u0631\u064A\u0627\u062A " + report2.games);
  return json({ ok: true, report: report2 });
});

// _lib/auth.js
var SESS_COOKIE = "sc_sess";
var SESS_TTL = 60 * 60 * 24 * 30;
var ITER = 1e4;
async function hashPassword(password, saltHex) {
  const salt = saltHex || randHex(16);
  const hash = await pbkdf2(password, salt, ITER);
  return { salt, hash, iter: ITER };
}
__name(hashPassword, "hashPassword");
async function session(req, env2) {
  const t = cookie(req, SESS_COOKIE);
  if (!t) return null;
  const s = await getJson(env2, "sess:" + t, null);
  if (!s || !s.u) return null;
  if (s.exp && s.exp < Date.now()) return null;
  const u = await getJson(env2, "u:" + s.u, null);
  if (!u) return null;
  if ((u.pv || 0) !== (s.pv || 0)) return null;
  return { key: s.u, user: u, token: t };
}
__name(session, "session");
async function startSession(env2, key, pv) {
  const token = randHex(24);
  await putJson(env2, "sess:" + token, {
    u: key,
    pv: pv || 0,
    exp: Date.now() + SESS_TTL * 1e3
  }, { ttl: SESS_TTL });
  return token;
}
__name(startSession, "startSession");
function sessionCookie(token) {
  return setCookie(SESS_COOKIE, token, SESS_TTL);
}
__name(sessionCookie, "sessionCookie");
function killCookie() {
  return clearCookie(SESS_COOKIE);
}
__name(killCookie, "killCookie");
async function endSession(req, env2) {
  const t = cookie(req, SESS_COOKIE);
  if (t) {
    try {
      await delRaw(env2, "sess:" + t);
    } catch (e) {
    }
  }
}
__name(endSession, "endSession");
function pub(u) {
  return {
    username: u.username,
    rating: u.rating,
    avatar: u.avatar || 0,
    country: u.country || "",
    created_at: u.created_at,
    games: u.games || 0,
    wins: u.wins || 0,
    draws: u.draws || 0,
    losses: u.losses || 0,
    puzzles: u.puzzles || 0,
    analyses: u.analyses || 0,
    email: u.email || ""
  };
}
__name(pub, "pub");
function pubPublic(u) {
  const p = pub(u);
  delete p.email;
  return p;
}
__name(pubPublic, "pubPublic");
function checkPassword(u, password) {
  return pbkdf2(password, u.salt, u.iter || ITER).then(function(h) {
    return eqHex(h, u.hash);
  });
}
__name(checkPassword, "checkPassword");
async function recoveryCode(u) {
  const code = randHex(5).toUpperCase();
  const h = await sha256hex(code + "|" + u.salt);
  return { code, hash: h };
}
__name(recoveryCode, "recoveryCode");

// api/admin/password-reset.js
var WORDS = ["\u0646\u0645\u0631", "\u0635\u0642\u0631", "\u0641\u0647\u062F", "\u0623\u0633\u062F", "\u0646\u0633\u0631", "\u0630\u0626\u0628", "\u062D\u0635\u0627\u0646", "\u062A\u0627\u062C", "\u0633\u064A\u0641", "\u0642\u0645\u0631", "\u0646\u062C\u0645", "\u0628\u062D\u0631"];
function makePassword() {
  const n = parseInt(randHex(2), 16) % 9e3 + 1e3;
  const w = WORDS[parseInt(randHex(1), 16) % WORDS.length];
  return w + "-" + n + "-" + randHex(2);
}
__name(makePassword, "makePassword");
var onRequest14 = guard(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const env2 = ctx.env;
  const b = await readJson(ctx.request);
  const username = clean(b.username, 20).toLowerCase();
  if (!username) return fail("missing", "\u0627\u0643\u062A\u0628 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645.");
  const u = await getJson(env2, "u:" + username, null);
  if (!u) return json({ ok: false, error: "no_user", message: "\u0627\u0644\u062D\u0633\u0627\u0628 \u062F\u0647 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F." }, 404);
  const pw = makePassword();
  const h = await hashPassword(pw);
  u.salt = h.salt;
  u.hash = h.hash;
  u.iter = h.iter;
  u.pv = (u.pv || 0) + 1;
  u.updated_at = Math.floor(Date.now() / 1e3);
  u.password_reset_at = Date.now();
  await putJson(env2, "u:" + username, u);
  await audit(env2, ctx.request, "password_reset", "\u0643\u0644\u0645\u0629 \u0633\u0631 \u062C\u062F\u064A\u062F\u0629 \u0644\u0644\u062D\u0633\u0627\u0628 " + u.username);
  return json({ ok: true, username: u.username, password: pw });
});

// api/admin/revoke.js
var onRequest15 = guard(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const env2 = ctx.env;
  const b = await readJson(ctx.request);
  const code = clean(b.code, 12).toUpperCase();
  const rec = await getJson(env2, "vipcode:" + code, null);
  if (!rec) return json({ ok: false, error: "no_code", message: "\u0627\u0644\u0643\u0648\u062F \u062F\u0647 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F." }, 404);
  rec.revoked = true;
  await putJson(env2, "vipcode:" + code, rec);
  const codes = await getJson(env2, "vipcode:list", []);
  const arr = (Array.isArray(codes) ? codes : []).filter(function(c) {
    return c.code !== code;
  });
  await putJson(env2, "vipcode:list", arr);
  await audit(env2, ctx.request, "revoke", "\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0643\u0648\u062F " + code);
  return json({ ok: true });
});

// api/admin/seen.js
var onRequest16 = guard(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  await putJson(ctx.env, "admin:seen", { fb: Date.now(), vip: Date.now() });
  return json({ ok: true });
});

// api/admin/set-credential.js
var onRequest17 = guard(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const env2 = ctx.env;
  const b = await readJson(ctx.request);
  const username = clean(b.username, 20).toLowerCase();
  const salt = String(b.salt || "");
  const hash = String(b.hash || "");
  const iter = parseInt(b.iter, 10);
  if (!username) return fail("missing", "\u0627\u0643\u062A\u0628 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645.");
  if (!/^[0-9a-f]{32}$/.test(salt)) return fail("salt", "\u0627\u0644\u0645\u0644\u062D \u0644\u0627\u0632\u0645 \u064A\u0643\u0648\u0646 hex \u0628\u0637\u0648\u0644 32.");
  if (!/^[0-9a-f]{64}$/.test(hash)) return fail("hash", "\u0627\u0644\u0647\u0627\u0634 \u0644\u0627\u0632\u0645 \u064A\u0643\u0648\u0646 hex \u0628\u0637\u0648\u0644 64.");
  if (!(iter >= 1e4 && iter <= 2e4)) return fail("iter", "\u0639\u062F\u062F \u0627\u0644\u062F\u0648\u0631\u0627\u062A \u0644\u0627\u0632\u0645 \u0628\u064A\u0646 10000 \u064820000.");
  const u = await getJson(env2, "u:" + username, null);
  if (!u) return json({ ok: false, error: "no_user", message: "\u0627\u0644\u062D\u0633\u0627\u0628 \u062F\u0647 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F." }, 404);
  u.salt = salt;
  u.hash = hash;
  u.iter = iter;
  u.pv = (u.pv || 0) + 1;
  u.updated_at = Math.floor(Date.now() / 1e3);
  u.password_reset_at = Date.now();
  await putJson(env2, "u:" + username, u);
  await audit(env2, ctx.request, "password_reset", "\u0643\u0644\u0645\u0629 \u0633\u0631 \u062C\u062F\u064A\u062F\u0629 \u0644\u0644\u062D\u0633\u0627\u0628 " + u.username);
  return json({ ok: true, username: u.username });
});

// api/admin/vipreq.js
var onRequest18 = guard(async function(ctx) {
  const env2 = ctx.env;
  if (ctx.request.method === "GET") {
    const list2 = await getJson(env2, "vipreq:list", []);
    const arr2 = Array.isArray(list2) ? list2 : [];
    const out = [];
    for (let i = 0; i < arr2.length; i++) {
      const r = arr2[i];
      const proof = r && r.has_proof ? await getJson(env2, "vipreq:proof:" + r.id, null) : null;
      out.push({
        id: r.id,
        phone: r.phone,
        plan: r.plan,
        ref: r.ref,
        at: r.at,
        status: r.status,
        active_at: r.active_at || null,
        proof: proof && proof.data ? { mime: proof.mime, data: proof.data } : null
      });
    }
    return json({ ok: true, count: out.length, requests: out });
  }
  if (ctx.request.method !== "POST") return fail("method", "GET \u0623\u0648 POST \u0628\u0633.", 405);
  const b = await readJson(ctx.request);
  const id = clean(b.id, 20);
  const action = String(b.action || "");
  if (!id) return fail("id", "\u0631\u0642\u0645 \u0627\u0644\u0637\u0644\u0628 \u0645\u0637\u0644\u0648\u0628.", 400);
  const list = await getJson(env2, "vipreq:list", []);
  const arr = Array.isArray(list) ? list : [];
  const req = arr.find(function(r) {
    return r.id === id;
  });
  if (!req) return json({ ok: false, error: "no_request", message: "\u0627\u0644\u0637\u0644\u0628 \u062F\u0647 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F." }, 404);
  if (action === "reject") {
    req.status = "rejected";
    req.rejected_at = Date.now();
    req.note = clean(b.note, 200);
    await putJson(env2, "vipreq:list", arr);
    await audit(env2, ctx.request, "vip_reject", "\u0631\u0641\u0636 \u0637\u0644\u0628 " + id + (req.note ? " \u2014 " + req.note : ""));
    return json({ ok: true, id, status: "rejected" });
  }
  if (action !== "activate") return fail("action", "action \u0644\u0627\u0632\u0645 \u062A\u0643\u0648\u0646 activate \u0623\u0648 reject.", 400);
  const plan = req.plan === "year" ? "year" : "month";
  const days = plan === "year" ? 365 : 30;
  const until = new Date(Date.now() + days * 864e5).toISOString();
  await putJson(env2, "vip:" + req.phone, { until, plan, by: "admin", at: Date.now() });
  req.status = "active";
  req.active_at = Date.now();
  req.until = until;
  await putJson(env2, "vipreq:list", arr);
  await audit(env2, ctx.request, "vip_activate", "\u062A\u0641\u0639\u064A\u0644 " + plan + " \u0644\u0644\u0631\u0642\u0645 " + req.phone + " \u0644\u062D\u062F " + until.slice(0, 10) + " (\u0637\u0644\u0628 " + id + ")");
  return json({ ok: true, id, status: "active", phone: req.phone, until, plan });
});

// api/arena/join.js
var onRequest19 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const cid = clean(b.cid, 40);
  if (!cid) return fail("cid", "\u0645\u0641\u064A\u0634 \u062A\u0639\u0631\u064A\u0641 \u0644\u0644\u0627\u0639\u0628.");
  const now = Date.now();
  const slot = slotInfo(now);
  let a = await loadArena(env2, slot.id);
  if (!a) {
    a = newArena(slot);
  }
  if (a.status === "closed" || now >= a.end) {
    return json({ ok: false, error: "closed", message: "\u0627\u0644\u0628\u0637\u0648\u0644\u0629 \u062F\u064A \u062E\u0644\u0635\u062A. \u0627\u0644\u0644\u064A \u062C\u0627\u064A\u0629 \u0628\u0639\u062F \u0634\u0648\u064A\u0629." }, 409);
  }
  if (now < a.start - 15 * 60 * 1e3) {
    return json({ ok: false, error: "too_early", message: "\u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0628\u064A\u0641\u062A\u062D \u0642\u0628\u0644 \u0627\u0644\u0628\u062F\u0627\u064A\u0629 \u0628\u0631\u0628\u0639 \u0633\u0627\u0639\u0629." }, 409);
  }
  const s = await session(request, env2);
  const name = s && s.user && s.user.username || clean(b.name, 24) || "\u0644\u0627\u0639\u0628";
  if (!a.players[cid]) {
    a.players[cid] = { name, joined: now, score: 0, games: 0, wins: 0, draws: 0, losses: 0, room: "", freeAt: now };
  } else {
    a.players[cid].name = name;
  }
  await saveArena(env2, a);
  return json({ ok: true, id: a.id, status: a.status, start: a.start, end: a.end, players: Object.keys(a.players).length });
}, "onRequest");

// api/arena/state.js
var onRequest20 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "GET") return fail("method", "GET only", 405);
  const url = new URL(request.url);
  const cid = clean(url.searchParams.get("cid"), 40);
  const now = Date.now();
  const slot = slotInfo(now);
  let a = await loadArena(env2, slot.id);
  if (!a) {
    a = newArena(slot);
    await saveArena(env2, a);
  }
  a = await tick(env2, slot.id, cid);
  const me = cid && a.players[cid] ? a.players[cid] : null;
  return json({
    ok: true,
    now,
    arena: {
      id: a.id,
      label: a.label,
      day: a.day,
      start: a.start,
      end: a.end,
      status: a.status,
      minutes: a.minutes,
      inc: a.inc,
      players: Object.keys(a.players || {}).length
    },
    joinOpen: a.status === "open" && now >= a.start - 15 * 60 * 1e3,
    joined: !!me,
    me: me ? { score: me.score || 0, games: me.games || 0, room: me.room || "", token: me.token || "", color: me.color || "" } : null,
    standings: standings(a).slice(0, 50),
    upcoming: upcoming(now, 4).map(function(s) {
      return { id: s.id, label: s.label, day: s.day, start: s.start };
    })
  });
}, "onRequest");

// api/live/chat.js
var onRequest21 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const room = await loadRoom(env2, code);
  if (!room) return json({ ok: false, error: "no_room" }, 404);
  const side = sideOf(room, String(b.token || ""));
  if (!side) return json({ ok: false, error: "auth" }, 403);
  const text = clean(b.text, 200);
  if (!text) return json({ ok: false, error: "empty", message: "\u0627\u0643\u062A\u0628 \u0631\u0633\u0627\u0644\u0629." }, 400);
  addChat(room, side, text);
  await saveRoom(env2, room);
  return json({ ok: true, chat: (room.chat || []).slice(-20) });
}, "onRequest");

// api/live/create.js
var onRequest22 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const minutes = int(b.minutes, 1, 60, 3);
  const inc = int(b.inc, 0, 60, 0);
  const name = clean(b.name, 24) || "\u0644\u0627\u0639\u0628";
  let code = newCode();
  for (let i = 0; i < 5; i++) {
    if (!await getJson(env2, roomKey(code), null)) break;
    code = newCode();
  }
  const s = await session(request, env2);
  const wu = s && s.user && s.user.username ? String(s.user.username).toLowerCase() : "";
  const room = newRoom({ code, minutes, inc, white: s && s.user && s.user.username || name, wt: newToken(), wu });
  await saveRoom(env2, room);
  await indexUpdate(env2, room);
  return json({ ok: true, code: room.code, token: room.wt, minutes, inc });
}, "onRequest");

// api/live/join.js
var onRequest23 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const name = clean(b.name, 24) || "\u0644\u0627\u0639\u0628";
  if (code.length < 4) return fail("code", "\u0627\u0643\u062A\u0628 \u0643\u0648\u062F \u0627\u0644\u063A\u0631\u0641\u0629.");
  const room = await loadRoom(env2, code);
  if (!room) return json({ ok: false, error: "no_room", message: "\u0645\u0641\u064A\u0634 \u063A\u0631\u0641\u0629 \u0628\u0627\u0644\u0643\u0648\u062F \u062F\u0647." }, 404);
  if (room.status !== "waiting" || room.bt) {
    return json({ ok: false, error: "full", message: "\u0627\u0644\u063A\u0631\u0641\u0629 \u062F\u064A \u0641\u064A\u0647\u0627 \u0644\u0627\u0639\u0628\u064A\u0646 \u062E\u0644\u0627\u0635. \u0627\u0639\u0645\u0644 \u063A\u0631\u0641\u0629 \u062C\u062F\u064A\u062F\u0629." }, 409);
  }
  const s = await session(request, env2);
  const bu = s && s.user && s.user.username ? String(s.user.username).toLowerCase() : "";
  if (bu && bu === String(room.wu || "").toLowerCase()) {
    return json({ ok: false, error: "self", message: "\u0645\u0634 \u0645\u0645\u0643\u0646 \u062A\u0644\u0639\u0628 \u0636\u062F \u0646\u0641\u0633\u0643 \u0641\u064A \u0646\u0641\u0633 \u0627\u0644\u063A\u0631\u0641\u0629." }, 409);
  }
  room.bt = newToken();
  room.black = s && s.user && s.user.username || name;
  room.bu = bu;
  room.status = "playing";
  room.last = Date.now();
  await saveRoom(env2, room);
  await indexUpdate(env2, room);
  return json({ ok: true, code: room.code, token: room.bt, minutes: room.minutes, inc: room.inc });
}, "onRequest");

// api/live/lobby.js
var LIVE_WINDOW = 15 * 60 * 1e3;
var onRequest24 = /* @__PURE__ */ __name(async function(ctx) {
  const now = Date.now();
  const list = await indexClean(ctx.env, function(r) {
    if (!r || !r.code) return false;
    if (r.status === "waiting") return true;
    return r.status === "playing" && !!r.last && now - r.last < LIVE_WINDOW;
  });
  const waiting = list.filter(function(r) {
    return r.status === "waiting";
  });
  const playing = list.filter(function(r) {
    return r.status === "playing";
  });
  const present = await count3(ctx.env);
  const inQueue = await queuedCount(ctx.env);
  const fromRooms = playing.length * 2 + waiting.length;
  return json({
    ok: true,
    online: Math.max(present, fromRooms),
    playing: playing.length,
    queued: Math.max(waiting.length, inQueue),
    challenges: waiting.slice(0, 30).map(function(r) {
      return { code: r.code, name: r.name, minutes: r.minutes, inc: r.inc };
    })
  });
}, "onRequest");

// _lib/rating.js
var LB_KEY = "lb:list";
async function lbUpsert(env2, u) {
  const list = await getJson(env2, LB_KEY, []);
  const arr = Array.isArray(list) ? list : [];
  const row = {
    username: u.username,
    rating: u.rating || 1200,
    avatar: u.avatar || 0,
    country: u.country || "",
    games_played: u.games || 0,
    puzzles_solved: u.puzzles || 0
  };
  const i = arr.findIndex(function(r) {
    return String(r.username).toLowerCase() === String(u.username).toLowerCase();
  });
  if (i >= 0) arr[i] = row;
  else arr.push(row);
  arr.sort(function(a, b) {
    return (b.rating || 0) - (a.rating || 0);
  });
  await putJson(env2, LB_KEY, arr.slice(0, 50));
}
__name(lbUpsert, "lbUpsert");
async function addGame(env2, key, u, info3) {
  const before = u.rating || 1200;
  const score = info3.outcome === "win" ? 1 : info3.outcome === "loss" ? 0 : 0.5;
  const delta = eloDelta(before, info3.oppRating, score, info3.k || 24);
  const after = Math.max(400, before + delta);
  u.rating = after;
  u.games = (u.games || 0) + 1;
  if (info3.outcome === "win") u.wins = (u.wins || 0) + 1;
  else if (info3.outcome === "loss") u.losses = (u.losses || 0) + 1;
  else u.draws = (u.draws || 0) + 1;
  u.updated_at = Math.floor(Date.now() / 1e3);
  const entry = {
    outcome: info3.outcome,
    opp_label: info3.oppLabel,
    plies: info3.plies || 0,
    time_control: info3.timeControl || "",
    rating_before: before,
    rating_after: after,
    created_at: u.updated_at
  };
  const glist = await getJson(env2, "glist:" + key, []);
  const arr = Array.isArray(glist) ? glist : [];
  arr.unshift(entry);
  await putJson(env2, "glist:" + key, arr.slice(0, 40));
  await putJson(env2, "u:" + key, u);
  await lbUpsert(env2, u);
  await bump(env2, "c:games:total");
  return { rating: after, delta: after - before, entry };
}
__name(addGame, "addGame");

// _lib/liveRate.js
var FLAG_KEY = "cheat:flags";
var PAIR_DAY = 3;
var FAST_MS = 1200;
var FAST_SHARE = 0.85;
var MIN_PLIES = 24;
function outcomeFor(room, side) {
  if (room.result === null || room.result === "") return "draw";
  return room.result === side ? "win" : "loss";
}
__name(outcomeFor, "outcomeFor");
function sideTimes(room, side) {
  const t = Array.isArray(room.times) ? room.times : [];
  const out = [];
  for (let i = 0; i < t.length; i++) {
    const mover = i % 2 === 0 ? "w" : "b";
    if (mover === side && Number(t[i]) > 0) out.push(Number(t[i]));
  }
  return out;
}
__name(sideTimes, "sideTimes");
function screen(room, side) {
  const times = sideTimes(room, side);
  if (times.length < MIN_PLIES / 2) return null;
  const fast = times.filter(function(x) {
    return x < FAST_MS;
  }).length;
  const share = fast / times.length;
  const won = room.result === side;
  const score = Math.round(share * 100);
  if (share >= FAST_SHARE && won) {
    return {
      score,
      why: "fast_win",
      note: "\u0643\u0633\u0628 \u0628\u0645\u0639\u062F\u0644 " + score + "% \u0646\u0642\u0644\u0627\u062A \u062A\u062D\u062A " + FAST_MS / 1e3 + " \u062B\u0627\u0646\u064A\u0629"
    };
  }
  return null;
}
__name(screen, "screen");
async function flag(env2, room, key, user, f) {
  const list = await getJson(env2, FLAG_KEY, []);
  const arr = Array.isArray(list) ? list : [];
  const at = Date.now();
  arr.unshift({
    code: room.code,
    user: key,
    name: user && user.username || "",
    score: f.score,
    why: f.why,
    note: f.note,
    plies: (room.moves || []).length,
    result: room.result,
    at
  });
  await putJson(env2, FLAG_KEY, arr.slice(0, 200));
  await bump(env2, "c:cheat:flags");
}
__name(flag, "flag");
async function settleLive(env2, room) {
  if (!room || room.status !== "over" || room.settled || room.result === void 0) return null;
  const wKey = String(room.wu || "").toLowerCase();
  const bKey = String(room.bu || "").toLowerCase();
  room.rated = false;
  room.settled = true;
  if (!wKey || !bKey || wKey === bKey) {
    room.rating_note = "guest";
    try {
      await saveRoom(env2, room);
    } catch (e) {
    }
    return null;
  }
  const w = await getJson(env2, "u:" + wKey, null);
  const b = await getJson(env2, "u:" + bKey, null);
  if (!w || !b) {
    room.rating_note = "missing_user";
    try {
      await saveRoom(env2, room);
    } catch (e) {
    }
    return null;
  }
  const pairId = [wKey, bKey].sort().join("|");
  const day = Math.floor(Date.now() / 864e5);
  const pair2 = await getJson(env2, "pair:" + pairId, null) || { day, n: 0 };
  const n = pair2.day === day ? (Number(pair2.n) || 0) + 1 : 1;
  await putJson(env2, "pair:" + pairId, { day, n }, { ttl: 7 * 86400 });
  if (n > PAIR_DAY) {
    room.rating_note = "pair_limit";
    try {
      await saveRoom(env2, room);
    } catch (e) {
    }
    return null;
  }
  const wOut = outcomeFor(room, "w");
  const bOut = outcomeFor(room, "b");
  const wBefore = w.rating || 1200;
  const bBefore = b.rating || 1200;
  const plies = (room.moves || []).length;
  const tc = String(room.minutes || "") + "+" + String(room.inc || 0);
  const wRes = await addGame(env2, wKey, w, {
    outcome: wOut,
    oppRating: bBefore,
    oppLabel: b.username || "\u0644\u0627\u0639\u0628",
    plies,
    timeControl: tc
  });
  const bRes = await addGame(env2, bKey, b, {
    outcome: bOut,
    oppRating: wBefore,
    oppLabel: w.username || "\u0644\u0627\u0639\u0628",
    plies,
    timeControl: tc
  });
  room.rated = true;
  room.rating_note = "rated";
  room.rating = {
    w: { user: wKey, before: wBefore, after: wRes.rating, delta: wRes.delta },
    b: { user: bKey, before: bBefore, after: bRes.rating, delta: bRes.delta }
  };
  const fw = screen(room, "w");
  const fb = screen(room, "b");
  if (fw) await flag(env2, room, wKey, w, fw);
  if (fb) await flag(env2, room, bKey, b, fb);
  return room.rating;
}
__name(settleLive, "settleLive");

// api/live/move.js
var onRequest25 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const room = await loadRoom(env2, code);
  if (!room) return json({ ok: false, error: "no_room", message: "\u0627\u0644\u063A\u0631\u0641\u0629 \u062F\u064A \u0645\u0634 \u0645\u0648\u062C\u0648\u062F\u0629." }, 404);
  const side = sideOf(room, String(b.token || ""));
  if (!side) return json({ ok: false, error: "auth", message: "\u0645\u0634 \u0645\u0633\u0645\u0648\u062D \u062A\u0646\u0642\u0644 \u0641\u064A \u0627\u0644\u063A\u0631\u0641\u0629 \u062F\u064A." }, 403);
  const from = String(b.from || "").toLowerCase();
  const to = String(b.to || "").toLowerCase();
  if (!/^[a-h][1-8]$/.test(from) || !/^[a-h][1-8]$/.test(to)) {
    return json({ ok: false, error: "illegal", message: "\u0627\u0644\u0646\u0642\u0644\u0629 \u0645\u0634 \u0645\u0641\u0647\u0648\u0645\u0629." }, 400);
  }
  const res = applyMove(room, side, from, to, b.promo);
  if (res.error) {
    if (res.error === "illegal") return json({ ok: false, error: "illegal", message: "\u0627\u0644\u0646\u0642\u0644\u0629 \u0645\u0634 \u0642\u0627\u0646\u0648\u0646\u064A\u0629." }, 400);
    if (res.error === "turn") return json({ ok: false, error: "turn", message: "\u0645\u0634 \u062F\u0648\u0631\u0643." }, 409);
    if (res.error === "timeout") {
      await saveRoom(env2, room);
      await indexUpdate(env2, room);
      return json(Object.assign({ ok: false, error: "timeout" }, stateOf(room)));
    }
    return json({ ok: false, error: res.error, message: "\u0627\u0644\u0644\u0639\u0628\u0629 \u0645\u0634 \u0634\u063A\u0627\u0644\u0629 \u062F\u0644\u0648\u0642\u062A\u064A." }, 409);
  }
  if (room.status === "over") await settleLive(env2, room);
  await saveRoom(env2, room);
  if (room.status === "over") await indexUpdate(env2, room);
  return json(stateOf(room));
}, "onRequest");

// api/live/presence.js
var onRequest26 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const cid = clean(b.cid, 40);
  if (!cid) return fail("cid", "\u0645\u0641\u064A\u0634 \u062A\u0639\u0631\u064A\u0641 \u0644\u0644\u0627\u0639\u0628.");
  const s = await session(request, env2);
  const name = s && s.user && s.user.username || clean(b.name, 24) || "\u0644\u0627\u0639\u0628";
  const online = await touch(env2, cid, name);
  return json({ ok: true, online });
}, "onRequest");

// api/live/quick.js
var WAIT = 90 * 1e3;
var onRequest27 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  const url = new URL(request.url);
  if (request.method === "GET") {
    const cid2 = clean(url.searchParams.get("cid"), 40);
    if (!cid2) return json({ ok: true, matched: false });
    const m = await getJson(env2, "match:" + cid2, null);
    if (m && Date.now() - (m.at || 0) < 10 * 60 * 1e3) {
      return json({ ok: true, matched: true, code: m.code, color: m.color, token: m.token || "" });
    }
    return json({ ok: true, matched: false });
  }
  if (request.method !== "POST") return fail("method", "GET or POST", 405);
  const b = await readJson(request);
  const cid = clean(b.cid, 40);
  if (!cid) return fail("cid", "\u0645\u0641\u064A\u0634 \u062A\u0639\u0631\u064A\u0641 \u0644\u0644\u0627\u0639\u0628.");
  const minutes = int(b.minutes, 1, 60, 5);
  const inc = int(b.inc, 0, 60, 0);
  const name = clean(b.name, 24) || "\u0644\u0627\u0639\u0628";
  const s = await session(request, env2);
  const meKey = s && s.user && s.user.username ? String(s.user.username).toLowerCase() : "";
  const meName = s && s.user && s.user.username || name;
  const key = "q:" + minutes + "+" + inc;
  const already = await getJson(env2, "match:" + cid, null);
  if (already && Date.now() - (already.at || 0) < 10 * 60 * 1e3) {
    return json({ ok: true, matched: true, code: already.code, color: already.color, token: already.token || "" });
  }
  const list = await getJson(env2, key, []);
  const queue = (Array.isArray(list) ? list : []).filter(function(q) {
    return q && q.cid && Date.now() - (q.at || 0) < WAIT;
  });
  const other = queue.filter(function(q) {
    return q.cid !== cid;
  })[0];
  if (other) {
    const rest = queue.filter(function(q) {
      return q.cid !== other.cid && q.cid !== cid;
    });
    await putJson(env2, key, rest, { ttl: 3600 });
    let code = newCode();
    for (let i = 0; i < 5; i++) {
      if (!await getJson(env2, roomKey(code), null)) break;
      code = newCode();
    }
    const same = meKey && String(other.k || "").toLowerCase() === meKey;
    const room = newRoom({ code, minutes, inc, white: other.name || "\u0644\u0627\u0639\u0628", wt: newToken(), wu: same ? "" : other.k || "" });
    room.bt = newToken();
    room.black = meName;
    room.bu = same ? "" : meKey;
    room.status = "playing";
    room.last = Date.now();
    await saveRoom(env2, room);
    await indexUpdate(env2, room);
    await touch(env2, other.cid, other.name, { queued: false });
    await touch(env2, cid, meName, { queued: false });
    await putJson(env2, "match:" + other.cid, { code, color: "w", token: room.wt, at: Date.now() }, { ttl: 900 });
    await putJson(env2, "match:" + cid, { code, color: "b", token: room.bt, at: Date.now() }, { ttl: 900 });
    return json({ ok: true, matched: true, code, color: "b", token: room.bt });
  }
  await touch(env2, cid, meName, { queued: true });
  queue.push({ cid, name: meName, k: meKey, at: Date.now() });
  await putJson(env2, key, queue.slice(-50), { ttl: 3600 });
  return json({ ok: true, matched: false, code: "Q" + newCode() });
}, "onRequest");

// api/live/resign.js
var onRequest28 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const room = await loadRoom(env2, code);
  if (!room) return json({ ok: false, error: "no_room", message: "\u0627\u0644\u063A\u0631\u0641\u0629 \u062F\u064A \u0645\u0634 \u0645\u0648\u062C\u0648\u062F\u0629." }, 404);
  const side = sideOf(room, String(b.token || ""));
  if (!side) return json({ ok: false, error: "auth", message: "\u0645\u0634 \u0645\u0633\u0645\u0648\u062D." }, 403);
  if (room.status === "playing") {
    finish(room, side === "w" ? "b" : "w", "resign");
    await settleLive(env2, room);
    await saveRoom(env2, room);
    await indexUpdate(env2, room);
  }
  return json(stateOf(room));
}, "onRequest");

// api/live/state.js
var onRequest29 = /* @__PURE__ */ __name(async function(ctx) {
  const url = new URL(ctx.request.url);
  const code = String(url.searchParams.get("code") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const room = await loadRoom(ctx.env, code);
  if (!room) return json({ ok: false, error: "no_room", message: "\u0627\u0644\u063A\u0631\u0641\u0629 \u062F\u064A \u0645\u0634 \u0645\u0648\u062C\u0648\u062F\u0629 \u0623\u0648 \u0642\u0641\u0644\u062A." }, 404);
  var dirty = false;
  if (checkTimeout(room)) dirty = true;
  if (room.status === "over" && !room.settled) {
    await settleLive(ctx.env, room);
    dirty = true;
  }
  if (dirty) {
    await saveRoom(ctx.env, room);
    await indexUpdate(ctx.env, room);
  }
  return json(stateOf(room));
}, "onRequest");

// api/my/games.js
var onRequest30 = /* @__PURE__ */ __name(async function(ctx) {
  const s = await session(ctx.request, ctx.env);
  if (!s) return fail("auth", "\u0644\u0627\u0632\u0645 \u062A\u062F\u062E\u0644 \u0628\u062D\u0633\u0627\u0628\u0643 \u0627\u0644\u0623\u0648\u0644.", 401);
  const list = await getJson(ctx.env, "glist:" + s.key, []);
  const games2 = (Array.isArray(list) ? list : []).map(function(g) {
    return {
      outcome: g.outcome,
      opp_label: g.opp_label,
      mode: g.opp_label,
      rating_after: g.rating_after,
      plies: g.plies,
      created_at: new Date((g.created_at || 0) * 1e3).toISOString()
    };
  });
  return json({ ok: true, games: games2 });
}, "onRequest");

// api/puzzle/attempt.js
function blank() {
  return { rating: 1200, total: 0, correct: 0, streak: 0, best: 0, last: "", days: {} };
}
__name(blank, "blank");
async function recordAttempt(env2, key, u, opts) {
  const st = Object.assign(blank(), await getJson(env2, "pzstats:" + key, blank()));
  const id = String(opts.id || "").slice(0, 40);
  const solved = await getJson(env2, "pzsolved:" + key, []);
  const seen = Array.isArray(solved) ? solved : [];
  if (id && seen.indexOf(id) >= 0) {
    return { counted: false, rating: st.rating, streak: st.streak, best: st.best, total: st.total, correct: st.correct };
  }
  const ok = !!opts.ok;
  const prating = int(opts.prating, 400, 3200, 1500);
  const k = st.total < 30 ? 32 : 24;
  const delta = opts.noRate ? 0 : eloDelta(st.rating || 1200, prating, ok ? 1 : 0, k);
  st.rating = Math.max(400, (st.rating || 1200) + delta);
  st.total = (st.total || 0) + 1;
  if (ok) st.correct = (st.correct || 0) + 1;
  const day = cairoDay();
  if (!st.days || typeof st.days !== "object") st.days = {};
  const d = st.days[day] || { n: 0, ok: 0 };
  d.n += 1;
  if (ok) d.ok += 1;
  st.days[day] = d;
  const keep = Object.keys(st.days).sort().slice(-30);
  const trimmed = {};
  keep.forEach(function(k2) {
    trimmed[k2] = st.days[k2];
  });
  st.days = trimmed;
  if (ok) {
    if (st.last === day) {
    } else if (st.last === dayShift(day, -1)) st.streak = (st.streak || 0) + 1;
    else st.streak = 1;
    st.last = day;
  } else {
    st.streak = 0;
  }
  if ((st.streak || 0) > (st.best || 0)) st.best = st.streak;
  await putJson(env2, "pzstats:" + key, st);
  if (id) {
    seen.unshift(id);
    await putJson(env2, "pzsolved:" + key, seen.slice(0, 300));
  }
  if (ok) {
    u.puzzles = (u.puzzles || 0) + 1;
    await putJson(env2, "u:" + key, u);
    const plist = await getJson(env2, "plist:" + key, []);
    const arr = Array.isArray(plist) ? plist : [];
    arr.unshift({ puzzle_id: id, rating_gain: delta, solved_at: Math.floor(Date.now() / 1e3) });
    await putJson(env2, "plist:" + key, arr.slice(0, 40));
  }
  return { counted: true, rating: st.rating, streak: st.streak, best: st.best, delta, total: st.total, correct: st.correct };
}
__name(recordAttempt, "recordAttempt");
var onRequest31 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const s = await session(request, env2);
  if (!s) return json({ ok: false, counted: false });
  const b = await readJson(request);
  const id = clean(b.id, 40);
  if (!id) return fail("missing", "\u0645\u0641\u064A\u0634 \u0631\u0642\u0645 \u0644\u063A\u0632.");
  const res = await recordAttempt(env2, s.key, s.user, {
    id,
    ok: !!b.ok,
    prating: b.prating,
    noRate: false
  });
  return json(Object.assign({ ok: true }, res));
}, "onRequest");

// _lib/gate.js
var DEV = "sc_dev";
var DAY_TTL = 2 * 86400;
var FREE = { puzzle: 10, hint: 3 };
async function who(ctx) {
  const s = await session(ctx.request, ctx.env);
  if (s && s.user && s.key) return { kind: "u", id: s.key, user: s.user };
  let d = cookie(ctx.request, DEV);
  let fresh2 = false;
  if (!d || !/^[a-f0-9]{24,64}$/i.test(d)) {
    d = randHex(16);
    fresh2 = true;
  }
  return { kind: "d", id: d, device: d, fresh: fresh2 };
}
__name(who, "who");
function deviceCookie(id) {
  return setCookie(DEV, id, 400 * 86400);
}
__name(deviceCookie, "deviceCookie");
async function isVip(env2, user) {
  if (!user) return false;
  if (user.vipUntil && Date.parse(user.vipUntil) > Date.now()) return true;
  const phone = String(user.phone || "").replace(/[^\d]/g, "");
  if (phone) {
    const rec = await getJson(env2, "vip:" + phone, null);
    if (rec && Date.parse(rec.until) > Date.now()) return true;
  }
  return false;
}
__name(isVip, "isVip");
async function take(ctx, kind) {
  const env2 = ctx.env;
  const w = await who(ctx);
  const day = cairoDay();
  const vip = w.kind === "u" ? await isVip(env2, w.user) : false;
  const limit = FREE[kind] || 0;
  const key = "g:" + kind + ":" + w.kind + ":" + w.id + ":" + day;
  const used = await getNum(env2, key);
  if (vip) {
    return { allowed: true, vip: true, used, limit: 0, day, who: w.kind, fresh: w.fresh, device: w.device };
  }
  if (limit > 0 && used >= limit) {
    return { allowed: false, vip: false, used, limit, day, who: w.kind, fresh: w.fresh, device: w.device };
  }
  const n = used + 1;
  await setRaw(env2, key, String(n), DAY_TTL);
  return { allowed: true, vip: false, used: n, limit, day, who: w.kind, fresh: w.fresh, device: w.device };
}
__name(take, "take");

// api/puzzle/hint.js
var onRequest32 = /* @__PURE__ */ __name(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const r = await take(ctx, "hint");
  const headers = r.fresh && r.device ? { "set-cookie": deviceCookie(r.device) } : void 0;
  return json({
    ok: true,
    allowed: r.allowed,
    vip: r.vip,
    used: r.used,
    limit: r.limit,
    free_limit: FREE.hint,
    day: r.day
  }, 200, headers);
}, "onRequest");

// api/puzzle/stats.js
var onRequest33 = /* @__PURE__ */ __name(async function(ctx) {
  const s = await session(ctx.request, ctx.env);
  if (!s) return json({ ok: false });
  const st = await getJson(ctx.env, "pzstats:" + s.key, null);
  if (!st) return json({ ok: true, rating: 1200, total: 0, correct: 0, streak: 0, best: 0, days: [] });
  const days = Object.keys(st.days || {}).sort().map(function(d) {
    return { d, n: st.days[d].n || 0, ok: st.days[d].ok || 0 };
  });
  return json({
    ok: true,
    rating: st.rating || 1200,
    total: st.total || 0,
    correct: st.correct || 0,
    streak: st.streak || 0,
    best: st.best || 0,
    days
  });
}, "onRequest");

// api/puzzle/ticket.js
var onRequest34 = /* @__PURE__ */ __name(async function(ctx) {
  if (ctx.request.method !== "POST") return fail("method", "POST only", 405);
  const r = await take(ctx, "puzzle");
  const headers = r.fresh && r.device ? { "set-cookie": deviceCookie(r.device) } : void 0;
  return json({
    ok: true,
    allowed: r.allowed,
    vip: r.vip,
    used: r.used,
    limit: r.limit,
    free_limit: FREE.puzzle,
    day: r.day
  }, 200, headers);
}, "onRequest");

// api/vip/config.js
var onRequest35 = /* @__PURE__ */ __name(async function() {
  return json({
    ok: true,
    wallet: "01015484014",
    whatsapp: "201015484014",
    prices: { month: 50, year: 399 }
  }, 200, { "cache-control": "public, max-age=3600, s-maxage=86400" });
}, "onRequest");

// api/vip/redeem.js
var MSG = {
  code: "\u0627\u0644\u0643\u0648\u062F \u062F\u0647 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F. \u0627\u062A\u0623\u0643\u062F \u0645\u0646 \u0627\u0644\u062D\u0631\u0648\u0641 \u0648\u0627\u0644\u0623\u0631\u0642\u0627\u0645.",
  code_used: "\u0627\u0644\u0643\u0648\u062F \u062F\u0647 \u0627\u062A\u0639\u0645\u0644 \u0628\u0647 \u0642\u0628\u0644 \u0643\u062F\u0647.",
  code_revoked: "\u0627\u0644\u0643\u0648\u062F \u062F\u0647 \u0627\u062A\u0644\u063A\u0649. \u0643\u0644\u0645\u0646\u0627 \u0639\u0644\u0649 \u0648\u0627\u062A\u0633\u0627\u0628.",
  phone: "\u0627\u0643\u062A\u0628 \u0631\u0642\u0645 \u0645\u0648\u0628\u0627\u064A\u0644 \u0645\u0635\u0631\u064A \u0635\u062D\u064A\u062D (11 \u0631\u0642\u0645).",
  json: "\u0627\u0644\u0637\u0644\u0628 \u0645\u0634 \u0645\u0641\u0647\u0648\u0645."
};
var onRequest36 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  return json({ ok: false, error: "closed", message: "\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0645\u0634 \u0645\u0641\u062A\u0648\u062D \u062F\u0644\u0648\u0642\u062A\u064A." }, 503);
  const b = await readJson(request);
  const phone = String(b.phone || "").replace(/[^\d]/g, "");
  const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!/^01[0125]\d{8}$/.test(phone)) return json({ ok: false, error: "phone", message: MSG.phone }, 400);
  if (code.length < 6) return json({ ok: false, error: "code", message: MSG.code }, 400);
  const rec = await getJson(env2, "vipcode:" + code, null);
  if (!rec) return json({ ok: false, error: "code", message: MSG.code }, 404);
  if (rec.revoked) return json({ ok: false, error: "code_revoked", message: MSG.code_revoked }, 400);
  if (rec.used) return json({ ok: false, error: "code_used", message: MSG.code_used }, 400);
  const days = rec.plan === "year" ? 365 : 30;
  const until = new Date(Date.now() + days * 864e5).toISOString();
  rec.used = true;
  rec.used_by = phone;
  rec.used_at = Date.now();
  await putJson(env2, "vipcode:" + code, rec);
  await putJson(env2, "vip:" + phone, { until, plan: rec.plan, code, at: Date.now() });
  const list = await getJson(env2, "vipcode:list", []);
  await putJson(env2, "vipcode:list", (Array.isArray(list) ? list : []).filter(function(c) {
    return c.code !== code;
  }));
  return json({ ok: true, until, plan: rec.plan });
}, "onRequest");

// api/vip/request.js
var onRequest37 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const phone = String(b.phone || "").replace(/[^\d]/g, "");
  if (!/^01[0125]\d{8}$/.test(phone)) return fail("phone", "\u0627\u0643\u062A\u0628 \u0631\u0642\u0645 \u0645\u0648\u0628\u0627\u064A\u0644 \u0645\u0635\u0631\u064A \u0635\u062D\u064A\u062D (11 \u0631\u0642\u0645).");
  const plan = b.plan === "year" ? "year" : "month";
  const ref2 = clean(b.ref, 40).replace(/[^0-9A-Za-z]/g, "");
  if (ref2.length < 3) return fail("ref", "\u0627\u0643\u062A\u0628 \u0631\u0642\u0645 \u0639\u0645\u0644\u064A\u0629 \u0627\u0644\u062A\u062D\u0648\u064A\u0644 \u0645\u0646 \u0641\u0648\u062F\u0627\u0641\u0648\u0646 \u0643\u0627\u0634 (3 \u0623\u0631\u0642\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644).");
  const proof = String(b.proof || "");
  let proofOk = false, proofMime = "";
  if (proof) {
    const m = /^data:(image\/(png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(proof);
    if (!m) return fail("proof", "\u0627\u0644\u0635\u0648\u0631\u0629 \u0644\u0627\u0632\u0645 \u062A\u0643\u0648\u0646 PNG \u0623\u0648 JPG.");
    proofMime = m[1];
    if (m[3].length > 4e5) return fail("proof", "\u0627\u0644\u0635\u0648\u0631\u0629 \u0643\u0628\u064A\u0631\u0629. \u0635\u0648\u0651\u0631\u0647\u0627 \u0628\u062C\u0648\u062F\u0629 \u0623\u0642\u0644 \u0648\u062C\u0631\u0628 \u062A\u0627\u0646\u064A.");
    proofOk = true;
  }
  const item = {
    id: "R" + randCode(6),
    phone,
    plan,
    ref: ref2,
    at: Date.now(),
    status: "pending",
    has_proof: proofOk
  };
  if (proofOk) {
    const m = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(proof);
    await putJson(env2, "vipreq:proof:" + item.id, { mime: proofMime, data: m[2], at: Date.now() });
  }
  const list = await getJson(env2, "vipreq:list", []);
  const arr = Array.isArray(list) ? list : [];
  arr.unshift(item);
  await putJson(env2, "vipreq:list", arr.slice(0, 300));
  await bump(env2, "c:vipreq:total");
  return json({ ok: true, id: item.id });
}, "onRequest");

// api/analysis.js
var onRequest38 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const s = await session(request, env2);
  if (!s) return json({ ok: true, counted: false });
  const day = cairoDay();
  const capKey = "ac:" + s.key + ":" + day;
  const used = await getNum(env2, capKey);
  if (used >= 300) return json({ ok: true, counted: false });
  await bump(env2, capKey, 1, 86400 * 2);
  s.user.analyses = (s.user.analyses || 0) + 1;
  await putJson(env2, "u:" + s.key, s.user);
  return json({ ok: true, counted: true, analyses: s.user.analyses });
}, "onRequest");

// api/count.js
var TYPES = ["view", "daily", "download", "play", "share"];
var onRequest39 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  const url = new URL(request.url);
  let type = clean(url.searchParams.get("type"), 20).toLowerCase();
  if (TYPES.indexOf(type) < 0) type = "view";
  const day = cairoDay();
  const dayKey = "c:" + type + ":" + day;
  const totKey = "c:" + type + ":total";
  if (request.method === "POST") {
    const today = await bump(env2, dayKey, 1, 86400 * 3);
    const total = await bump(env2, totKey, 1);
    return json({ ok: true, type, today, total });
  }
  return json({
    ok: true,
    type,
    today: await getNum(env2, dayKey),
    total: await getNum(env2, totKey)
  }, 200, { "cache-control": "public, max-age=60, s-maxage=300" });
}, "onRequest");

// api/delete.js
var onRequest40 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const s = await session(request, env2);
  if (!s) return fail("auth", "\u0644\u0627\u0632\u0645 \u062A\u062F\u062E\u0644 \u0628\u062D\u0633\u0627\u0628\u0643 \u0627\u0644\u0623\u0648\u0644.", 401);
  const b = await readJson(request);
  const ok = await checkPassword(s.user, String(b.password || ""));
  if (!ok) return fail("bad", "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063A\u0644\u0637.");
  await del(env2, "u:" + s.key);
  await del(env2, "glist:" + s.key);
  await del(env2, "plist:" + s.key);
  await del(env2, "pzstats:" + s.key);
  await del(env2, "pzsolved:" + s.key);
  const lb = await getJson(env2, "lb:list", []);
  const keep = (Array.isArray(lb) ? lb : []).filter(function(r) {
    return String(r.username).toLowerCase() !== String(s.user.username).toLowerCase();
  });
  await putJson(env2, "lb:list", keep);
  await endSession(request, env2);
  await bump(env2, "c:accounts:total", -1);
  return json({ ok: true }, 200, { "set-cookie": killCookie() });
}, "onRequest");

// api/feedback.js
var KINDS = ["suggestion", "bug", "content", "other"];
var onRequest41 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const msg = clean(b.msg, 2e3);
  if (msg.length < 5) return fail("msg", "\u0627\u0643\u062A\u0628 \u0631\u0633\u0627\u0644\u0629 \u0623\u0637\u0648\u0644 \u0634\u0648\u064A\u0629.");
  const ip = await ipHash(request);
  const rlKey = "fbrl:" + ip.slice(0, 24);
  const hits = await getNum(env2, rlKey);
  if (hits >= 6) return fail("rate", "\u0628\u0639\u062A\u0647 \u0643\u062A\u064A\u0631 \u062F\u0644\u0648\u0642\u062A\u064A. \u062C\u0631\u0651\u0628 \u062A\u0627\u0646\u064A \u0628\u0639\u062F \u0633\u0627\u0639\u0629.");
  await bump(env2, rlKey, 1, 3600);
  const item = {
    id: "F" + randCode(6),
    kind: KINDS.indexOf(String(b.kind)) >= 0 ? String(b.kind) : "other",
    msg,
    name: clean(b.name, 60),
    contact: clean(b.contact, 80),
    page: clean(b.page, 200),
    at: Date.now(),
    ip: ip.slice(0, 10)
  };
  const list = await getJson(env2, "fb:list", []);
  const arr = Array.isArray(list) ? list : [];
  arr.unshift(item);
  await putJson(env2, "fb:list", arr.slice(0, 300));
  return json({ ok: true, id: item.id });
}, "onRequest");

// api/game.js
var onRequest42 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const s = await session(request, env2);
  if (!s) return fail("auth", "\u0644\u0627\u0632\u0645 \u062A\u062F\u062E\u0644 \u0628\u062D\u0633\u0627\u0628\u0643 \u0627\u0644\u0623\u0648\u0644.", 401);
  const b = await readJson(request);
  if (b && (b.code || b.room || b.vs === "human")) return json({ ok: true, counted: false });
  const outcome = b.outcome === "win" ? "win" : b.outcome === "loss" ? "loss" : "draw";
  const plies = int(b.plies, 0, 600, 0);
  if (plies < 6) return json({ ok: true, counted: false });
  const level = int(b.level, 1, 20, 1);
  const day = cairoDay();
  const capKey = "gc:" + s.key + ":" + day;
  const played = await getNum(env2, capKey);
  if (played >= 60) return json({ ok: true, counted: false });
  await bump(env2, capKey, 1, 86400 * 2);
  const res = await addGame(env2, s.key, s.user, {
    outcome,
    oppRating: 600 + level * 100,
    oppLabel: "\u0627\u0644\u062D\u0627\u0633\u0628 \u2014 \u0645\u0633\u062A\u0648\u0649 " + level,
    plies,
    timeControl: clean(b.tc, 20),
    k: 24
  });
  return json({ ok: true, counted: true, rating: res.rating, delta: res.delta });
}, "onRequest");

// api/history.js
var onRequest43 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  const url = new URL(request.url);
  const s = await session(request, env2);
  const who2 = clean(url.searchParams.get("u"), 20).toLowerCase() || (s ? s.key : "");
  if (!who2) return json({ ok: true, games: [], puzzles: [] });
  const games2 = await getJson(env2, "glist:" + who2, []);
  const puzzles = await getJson(env2, "plist:" + who2, []);
  return json({
    ok: true,
    games: Array.isArray(games2) ? games2 : [],
    puzzles: Array.isArray(puzzles) ? puzzles : []
  });
}, "onRequest");

// api/leaderboard.js
async function seedFromAccounts(env2) {
  const db = env2 && env2.DB;
  if (!db || typeof db.prepare !== "function") return [];
  let rows = [];
  try {
    const res = await db.prepare("SELECT v FROM kv WHERE k LIKE 'u:%' LIMIT 500").all();
    rows = res && res.results || [];
  } catch (e) {
    return [];
  }
  const out = [];
  for (let i = 0; i < rows.length; i++) {
    let u = null;
    try {
      u = JSON.parse(rows[i].v);
    } catch (e) {
      u = null;
    }
    if (!u || !u.username) continue;
    out.push({
      username: u.username,
      rating: u.rating || 1200,
      avatar: u.avatar || 0,
      country: u.country || "",
      games_played: u.games || 0,
      puzzles_solved: u.puzzles || 0
    });
  }
  out.sort(function(a, b) {
    return (b.rating || 0) - (a.rating || 0);
  });
  return out.slice(0, 50);
}
__name(seedFromAccounts, "seedFromAccounts");
async function liveRows(env2, rows) {
  if (!rows.length) return [];
  const keys = rows.map(function(r) {
    return "u:" + String(r.username).toLowerCase();
  });
  const found = await getJsonMany(env2, keys);
  return rows.filter(function(r) {
    return !!found["u:" + String(r.username).toLowerCase()];
  });
}
__name(liveRows, "liveRows");
var onRequest44 = /* @__PURE__ */ __name(async function(ctx) {
  const env2 = ctx.env;
  const list = await getJson(env2, "lb:list", []);
  const rows = Array.isArray(list) ? list : [];
  let players = await liveRows(env2, rows);
  if (!players.length) {
    const seeded = await seedFromAccounts(env2);
    if (seeded.length) {
      await putJson(env2, "lb:list", seeded);
      players = await liveRows(env2, seeded);
    }
  }
  return json({ ok: true, players }, 200, { "cache-control": "public, max-age=300, s-maxage=3600" });
}, "onRequest");

// api/live-board.js
var BASE = "https://lichess.org";
function headersOf(block) {
  const out = {};
  const re = /\[(\w+)\s+"([^"]*)"\]/g;
  let m;
  while (m = re.exec(block)) out[m[1]] = m[2];
  return out;
}
__name(headersOf, "headersOf");
function movetextOf(block) {
  const i = block.lastIndexOf("]");
  return i >= 0 ? block.slice(i + 1) : "";
}
__name(movetextOf, "movetextOf");
function games(pgn2) {
  const out = [];
  const parts = String(pgn2 || "").split(/(?=\[Event\s)/);
  for (let i = 0; i < parts.length; i++) {
    const block = parts[i];
    if (block.indexOf("[Event") < 0) continue;
    out.push({ h: headersOf(block), text: movetextOf(block) });
  }
  return out;
}
__name(games, "games");
async function pgn(roundId) {
  const r = await fetch(BASE + "/api/broadcast/round/" + roundId + ".pgn", { cf: { cacheTtl: 20 } });
  if (!r.ok) return "";
  return await r.text();
}
__name(pgn, "pgn");
async function findRound(env2) {
  const fixed = await getJson(env2, "liveboard:round", null);
  if (fixed && fixed.round) return fixed.round;
  try {
    const r = await fetch(BASE + "/api/broadcast?nb=30", {
      headers: { accept: "application/x-ndjson" },
      cf: { cacheTtl: 60 }
    });
    if (!r.ok) return "";
    const text = await r.text();
    const now = Date.now();
    const cands = [];
    const lines = text.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      let d = null;
      try {
        d = JSON.parse(line);
      } catch (e) {
        continue;
      }
      const t = d && d.tour;
      if (!t) continue;
      const name = String(t.name || "");
      if (!/world championship|fide/i.test(name)) continue;
      const dates = t.dates || [];
      const running = dates.length === 2 && now >= dates[0] && now <= dates[1] + 864e5;
      cands.push({ running, start: dates[0] || 0, rounds: d.rounds || [] });
    }
    if (!cands.length) return "";
    cands.sort(function(a, b) {
      if (a.running !== b.running) return a.running ? -1 : 1;
      return b.start - a.start;
    });
    const rounds = cands[0].rounds || [];
    const last = rounds[rounds.length - 1];
    return last && last.id ? last.id : "";
  } catch (e) {
    return "";
  }
}
__name(findRound, "findRound");
var onRequest45 = /* @__PURE__ */ __name(async function(ctx) {
  try {
    return await handle(ctx);
  } catch (e) {
    return new Response(JSON.stringify({
      ok: false,
      error: "no_broadcast",
      message: "\u0645\u0641\u064A\u0634 \u0628\u062B \u0634\u063A\u0627\u0644 \u062F\u0644\u0648\u0642\u062A\u064A.",
      fetchedAt: (/* @__PURE__ */ new Date()).toISOString()
    }), {
      status: 200,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=20" }
    });
  }
}, "onRequest");
var handle = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  const url = new URL(request.url);
  const asked = (url.searchParams.get("round") || "").replace(/[^A-Za-z0-9]/g, "");
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const cacheKey = new Request("https://mawso3at-alshatranj.pages.dev/__cache/live-board?r=" + (asked || "auto"), { method: "GET" });
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }
  const roundId = asked.length === 8 ? asked : await findRound(env2);
  let body = { ok: false, error: "no_broadcast", message: "\u0645\u0641\u064A\u0634 \u0628\u062B \u0634\u063A\u0627\u0644 \u062F\u0644\u0648\u0642\u062A\u064A.", fetchedAt: (/* @__PURE__ */ new Date()).toISOString() };
  if (roundId) {
    const text = await pgn(roundId);
    const list = games(text);
    const g = list[list.length - 1];
    if (g) {
      const startFen = g.h.FEN || void 0;
      const res = replay(g.text, startFen);
      const m = /(\d+)/.exec(String(g.h.Round || ""));
      body = {
        ok: true,
        fen: res.fen,
        moves: res.moves,
        round: g.h.Round ? /(\d+)/.test(g.h.Round) ? "Game " + /(\d+)/.exec(g.h.Round)[1] : g.h.Round : "",
        white: g.h.White || "",
        black: g.h.Black || "",
        result: g.h.Result || "*",
        live: (g.h.Result || "*") === "*" && res.moves.length > 0,
        roundId,
        url: g.h.BroadcastURL || "",
        fetchedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
    }
  }
  const resp = new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=20"
    }
  });
  if (cache) {
    try {
      ctx.waitUntil(cache.put(cacheKey, resp.clone()));
    } catch (e) {
    }
  }
  return resp;
}, "handle");

// api/live-video.js
var onRequest46 = /* @__PURE__ */ __name(async function(ctx) {
  const pinned = await getJson(ctx.env, "livevideo", null);
  if (pinned && pinned.id) {
    return json({ ok: true, id: String(pinned.id), provisional: false, official: true });
  }
  return json({ ok: true, id: "", provisional: true, official: true, channel: "https://www.youtube.com/@FIDE_chess/live" });
}, "onRequest");

// api/login.js
var onRequest47 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const username = clean(b.username, 20).toLowerCase();
  const password = String(b.password || "");
  if (!username || !password) return fail("missing", "\u0627\u0643\u062A\u0628 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0648\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631.");
  const u = await getJson(env2, "u:" + username, null);
  if (!u) return fail("bad", "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063A\u0644\u0637.");
  const ok = await checkPassword(u, password);
  if (!ok) return fail("bad", "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063A\u0644\u0637.");
  const token = await startSession(env2, username, u.pv || 0);
  return json({ ok: true, user: pub(u) }, 200, { "set-cookie": sessionCookie(token) });
}, "onRequest");

// api/logout.js
var onRequest48 = /* @__PURE__ */ __name(async function(ctx) {
  await endSession(ctx.request, ctx.env);
  return json({ ok: true }, 200, { "set-cookie": killCookie() });
}, "onRequest");

// api/me.js
var onRequest49 = /* @__PURE__ */ __name(async function(ctx) {
  const s = await session(ctx.request, ctx.env);
  return json({ ok: true, user: s ? pub(s.user) : null });
}, "onRequest");

// api/news.js
var FEED = "https://www.fide.com/feed/";
var KEY2 = "news:cache";
var TTL3 = 20 * 60 * 1e3;
function unCdata(s) {
  return String(s || "").replace(/<!\[CDATA\[/g, "").replace(/\]\]>/g, "");
}
__name(unCdata, "unCdata");
function unEnt(s) {
  return unCdata(s).replace(/&#8217;|&rsquo;/g, "\u2019").replace(/&#8216;|&lsquo;/g, "\u2018").replace(/&#8220;|&ldquo;/g, "\u201C").replace(/&#8221;|&rdquo;/g, "\u201D").replace(/&#8211;|&ndash;/g, "\u2013").replace(/&#8212;|&mdash;/g, "\u2014").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/<[^>]*>/g, "").trim();
}
__name(unEnt, "unEnt");
function parse(xml) {
  const items = [];
  const re = /<item\b[\s\S]*?<\/item>/gi;
  let m;
  while ((m = re.exec(xml)) && items.length < 20) {
    const block = m[0];
    const pick = /* @__PURE__ */ __name(function(tag) {
      const r = new RegExp("<" + tag + "[^>]*>([\\s\\S]*?)</" + tag + ">", "i");
      const x = r.exec(block);
      return x ? unEnt(x[1]) : "";
    }, "pick");
    const title2 = pick("title");
    const link = pick("link");
    if (!title2 || !link) continue;
    const date = pick("pubDate");
    let iso = "";
    if (date) {
      const d = new Date(date);
      if (!isNaN(d.getTime())) iso = d.toISOString();
    }
    items.push({ t: title2, u: link, d: iso, s: "FIDE" });
  }
  return items;
}
__name(parse, "parse");
var onRequest50 = /* @__PURE__ */ __name(async function(ctx) {
  const env2 = ctx.env;
  let cache = await getJson(env2, KEY2, null);
  if (!cache || !cache.at || Date.now() - cache.at > TTL3 || !cache.items || !cache.items.length) {
    let items = null;
    try {
      const r = await fetch(FEED, { headers: { accept: "application/rss+xml, application/xml" }, cf: { cacheTtl: 600 } });
      if (r.ok) items = parse(await r.text());
    } catch (e) {
      items = null;
    }
    if (items && items.length) {
      cache = { at: Date.now(), items, fetchedAt: (/* @__PURE__ */ new Date()).toISOString() };
      try {
        await putJson(env2, KEY2, cache);
      } catch (e) {
      }
    }
  }
  if (!cache || !cache.items) return json({ ok: false, items: [], fetchedAt: null }, 200, { "cache-control": "public, max-age=300, s-maxage=1200" });
  return json({ ok: true, items: cache.items, fetchedAt: cache.fetchedAt || new Date(cache.at).toISOString() }, 200, { "cache-control": "public, max-age=300, s-maxage=1200" });
}, "onRequest");

// api/password.js
var onRequest51 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const s = await session(request, env2);
  if (!s) return fail("auth", "\u0644\u0627\u0632\u0645 \u062A\u062F\u062E\u0644 \u0628\u062D\u0633\u0627\u0628\u0643 \u0627\u0644\u0623\u0648\u0644.", 401);
  const b = await readJson(request);
  const current = String(b.current || "");
  const next = String(b.password || "");
  if (next.length < 8) return fail("password", "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u0644\u0627\u0632\u0645 8 \u062D\u0631\u0648\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644.");
  const ok = await checkPassword(s.user, current);
  if (!ok) return fail("bad", "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u063A\u0644\u0637.");
  const h = await hashPassword(next);
  const u = s.user;
  u.salt = h.salt;
  u.hash = h.hash;
  u.iter = h.iter;
  u.pv = (u.pv || 0) + 1;
  await putJson(env2, "u:" + s.key, u);
  const token = await startSession(env2, s.key, u.pv);
  return json({ ok: true, message: "\u0627\u062A\u063A\u064A\u0651\u0631\u062A \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u2713 \u0648\u062E\u0631\u062C\u0646\u0627 \u0627\u0644\u0623\u062C\u0647\u0632\u0629 \u0627\u0644\u062A\u0627\u0646\u064A\u0629." }, 200, { "set-cookie": sessionCookie(token) });
}, "onRequest");

// api/profile.js
var onRequest52 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  const url = new URL(request.url);
  if (request.method === "GET") {
    const who2 = clean(url.searchParams.get("u"), 20).toLowerCase();
    const s2 = await session(request, env2);
    if (!who2 || s2 && s2.key === who2) {
      if (!s2) return json({ ok: false, user: null });
      return json({ ok: true, user: pub(s2.user) });
    }
    const u2 = await getJson(env2, "u:" + who2, null);
    return json({ ok: true, user: u2 ? pubPublic(u2) : null });
  }
  if (request.method !== "POST") return fail("method", "GET or POST", 405);
  const s = await session(request, env2);
  if (!s) return fail("auth", "\u0644\u0627\u0632\u0645 \u062A\u062F\u062E\u0644 \u0628\u062D\u0633\u0627\u0628\u0643 \u0627\u0644\u0623\u0648\u0644.", 401);
  const b = await readJson(request);
  const u = s.user;
  if (b.country !== void 0) u.country = /^[A-Za-z]{2}$/.test(String(b.country)) ? String(b.country).toUpperCase() : "";
  if (b.email !== void 0) u.email = clean(b.email, 100);
  if (b.avatar !== void 0) u.avatar = int(b.avatar, 0, 11, 0);
  u.updated_at = Math.floor(Date.now() / 1e3);
  await putJson(env2, "u:" + s.key, u);
  return json({ ok: true, user: pub(u) });
}, "onRequest");

// api/puzzle.js
var onRequest53 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const s = await session(request, env2);
  if (!s) return json({ ok: false, counted: false });
  const b = await readJson(request);
  const id = clean(b.id, 40);
  if (!id) return fail("missing", "\u0645\u0641\u064A\u0634 \u0631\u0642\u0645 \u0644\u063A\u0632.");
  const st = await getJson(env2, "pzstats:" + s.key, null);
  const res = await recordAttempt(env2, s.key, s.user, {
    id,
    ok: true,
    prating: st && st.rating ? st.rating : 1200,
    noRate: true
  });
  return json({ ok: true, counted: res.counted, rating: res.rating, delta: res.delta || 0, streak: res.streak, best: res.best });
}, "onRequest");

// api/recover.js
var onRequest54 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const username = clean(b.username, 20).toLowerCase();
  const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const password = String(b.password || "");
  if (!username || !code) return fail("missing", "\u0627\u0643\u062A\u0628 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0648\u0643\u0648\u062F \u0627\u0644\u0627\u0633\u062A\u0631\u062C\u0627\u0639.");
  if (password.length < 8) return fail("password", "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u0644\u0627\u0632\u0645 8 \u062D\u0631\u0648\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644.");
  const u = await getJson(env2, "u:" + username, null);
  if (!u || !u.recovery) return fail("bad", "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0627\u0644\u0643\u0648\u062F \u0645\u0634 \u0635\u062D.");
  const want = await sha256hex(code + "|" + u.salt);
  if (want !== u.recovery) return fail("bad", "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0627\u0644\u0643\u0648\u062F \u0645\u0634 \u0635\u062D.");
  const h = await hashPassword(password);
  u.salt = h.salt;
  u.hash = h.hash;
  u.iter = h.iter;
  u.pv = (u.pv || 0) + 1;
  const rc = await recoveryCode(u);
  u.recovery = rc.hash;
  await putJson(env2, "u:" + username, u);
  const token = await startSession(env2, username, u.pv);
  return json({ ok: true, user: pub(u), recovery_code: rc.code }, 200, { "set-cookie": sessionCookie(token) });
}, "onRequest");

// api/recovery-code.js
var onRequest55 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const s = await session(request, env2);
  if (!s) return fail("auth", "\u0644\u0627\u0632\u0645 \u062A\u062F\u062E\u0644 \u0628\u062D\u0633\u0627\u0628\u0643 \u0627\u0644\u0623\u0648\u0644.", 401);
  const b = await readJson(request);
  const ok = await checkPassword(s.user, String(b.password || ""));
  if (!ok) return fail("bad", "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063A\u0644\u0637.");
  const rc = await recoveryCode(s.user);
  s.user.recovery = rc.hash;
  await putJson(env2, "u:" + s.key, s.user);
  return json({ ok: true, recovery_code: rc.code });
}, "onRequest");

// api/register.js
var onRequest56 = /* @__PURE__ */ __name(async function(ctx) {
  const { request, env: env2 } = ctx;
  if (request.method !== "POST") return fail("method", "POST only", 405);
  const b = await readJson(request);
  const username = clean(b.username, 20);
  const password = String(b.password || "");
  if (!/^[\p{L}\p{N}_-]{3,20}$/u.test(username)) return fail("username", "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0644\u0627\u0632\u0645 \u0645\u0646 3 \u0644\u064020 \u062D\u0631\u0641: \u062D\u0631\u0648\u0641 \u0648\u0623\u0631\u0642\u0627\u0645 \u0648\u0634\u0631\u0637\u0629.");
  if (password.length < 8) return fail("password", "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u0644\u0627\u0632\u0645 8 \u062D\u0631\u0648\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644.");
  if (password.length > 128) return fail("password", "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u0637\u0648\u064A\u0644\u0629 \u0623\u0648\u064A.");
  const key = username.toLowerCase();
  const existing = await getJson(env2, "u:" + key, null);
  if (existing) return fail("taken", "\u0627\u0644\u0627\u0633\u0645 \u062F\u0647 \u0645\u062D\u062C\u0648\u0632. \u062C\u0631\u0651\u0628 \u0627\u0633\u0645 \u062A\u0627\u0646\u064A.");
  const country = /^[A-Za-z]{2}$/.test(String(b.country || "")) ? String(b.country).toUpperCase() : "";
  const email = clean(b.email, 100);
  const avatar = int(b.avatar, 0, 11, 0);
  const h = await hashPassword(password);
  const now = Math.floor(Date.now() / 1e3);
  const u = {
    username,
    salt: h.salt,
    hash: h.hash,
    iter: h.iter,
    rating: 1200,
    games: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    puzzles: 0,
    analyses: 0,
    country,
    email,
    avatar,
    created_at: now,
    updated_at: now,
    pv: 0
  };
  const rc = await recoveryCode(u);
  u.recovery = rc.hash;
  await putJson(env2, "u:" + key, u);
  await bump(env2, "c:accounts:total");
  if (country) {
    const set = await getJson(env2, "c:countries", []);
    const arr = Array.isArray(set) ? set : [];
    if (arr.indexOf(country) < 0) {
      arr.push(country);
      await putJson(env2, "c:countries", arr.slice(0, 200));
    }
  }
  const token = await startSession(env2, key, u.pv);
  return json({ ok: true, user: pub(u), recovery_code: rc.code }, 200, { "set-cookie": sessionCookie(token) });
}, "onRequest");

// api/stats.js
var EXT = "https://sami-counters.samisaleh875.workers.dev/api/count";
var SNAP = "stats:ext";
var TTL4 = 30 * 60 * 1e3;
async function ext(site) {
  try {
    const r = await fetch(EXT + "?site=" + encodeURIComponent(site), { cf: { cacheTtl: 60 } });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) {
    return null;
  }
}
__name(ext, "ext");
var onRequest57 = /* @__PURE__ */ __name(async function(ctx) {
  const env2 = ctx.env;
  let snap = await getJson(env2, SNAP, null);
  if (!snap || !snap.at || Date.now() - snap.at > TTL4) {
    const v = await ext("shatranj");
    const d = await ext("shatranj-dl");
    const views2 = v && !v.error ? { today: Number(v.today) || 0, total: Number(v.real || v.views) || 0 } : null;
    const downloads2 = d && !d.error ? { total: Number(d.downloads || d.total) || 0 } : null;
    snap = { at: Date.now(), views: views2, downloads: downloads2 };
    try {
      await putJson(env2, SNAP, snap);
    } catch (e) {
    }
  }
  const views = snap && snap.views || {
    today: await getNum(env2, "c:view:" + cairoDay()),
    total: await getNum(env2, "c:view:total")
  };
  const downloads = snap && snap.downloads || { total: await getNum(env2, "c:download:total") };
  const countries = await getJson(env2, "c:countries", []);
  return json({
    ok: true,
    views,
    downloads,
    accounts: await getNum(env2, "c:accounts:total"),
    games: await getNum(env2, "c:games:total"),
    countries: Array.isArray(countries) ? countries.length : 0
  }, 200, { "cache-control": "public, max-age=300, s-maxage=1800" });
}, "onRequest");

// api/vip/index.js
var onRequest58 = /* @__PURE__ */ __name(async function(ctx) {
  const url = new URL(ctx.request.url);
  const phone = String(url.searchParams.get("phone") || "").replace(/[^\d]/g, "");
  if (!/^01[0125]\d{8}$/.test(phone)) return json({ ok: true, active: false, until: null });
  const rec = await getJson(ctx.env, "vip:" + phone, null);
  if (!rec) return json({ ok: true, active: false, until: null });
  const active = Date.parse(rec.until) > Date.now();
  return json({ ok: true, active, until: rec.until, plan: rec.plan });
}, "onRequest");

// vip-admin.js
var HTML = [
  "<!doctype html>",
  '<html lang="ar" dir="rtl"><head>',
  '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1">',
  '<meta name="robots" content="noindex,nofollow">',
  "<title>\u0644\u0648\u062D\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u2014 \u0645\u0648\u0633\u0648\u0639\u0629 \u0627\u0644\u0634\u0637\u0631\u0646\u062C</title>",
  "<style>",
  ":root{--bg:#07090b;--panel:#111820;--line:#2c3d4a;--txt:#ffffff;--dim:#c9d4dc;--gold:#ffd166;--ok:#5ee0a8;--bad:#ff9b9b}",
  "*{box-sizing:border-box}",
  "html,body{margin:0;padding:0;background:var(--bg);color:var(--txt);font-size:19px;line-height:1.7}",
  'body{font-family:system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif;padding:14px 14px 60px}',
  "h1{font-size:26px;margin:6px 0 4px}h2{font-size:23px;margin:26px 0 10px;color:var(--gold)}",
  ".wrap{max-width:760px;margin:0 auto}",
  ".card{background:var(--panel);border:2px solid var(--line);border-radius:14px;padding:16px;margin:12px 0}",
  ".row{display:flex;gap:12px;flex-wrap:wrap;align-items:center}",
  ".num{font-size:34px;font-weight:800;color:var(--gold);line-height:1.2}",
  ".lbl{font-size:16px;color:var(--dim)}",
  "input{font:inherit;font-size:19px;padding:14px;border-radius:12px;border:2px solid var(--line);background:#0c1319;color:#fff;width:100%}",
  "button{font:inherit;font-size:19px;font-weight:700;padding:16px 18px;border-radius:14px;border:2px solid #3b5464;background:#16232d;color:#fff;cursor:pointer;min-height:56px}",
  "button.primary{background:var(--gold);color:#1a1200;border-color:var(--gold)}",
  "button.ok{background:#12402f;border-color:var(--ok);color:#c9ffe8}",
  "button:active{transform:translateY(1px)}",
  ".btnrow{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}",
  ".btnrow button{flex:1 1 150px}",
  ".phone{direction:ltr;display:inline-block;font-size:23px;font-weight:800;letter-spacing:1px}",
  ".badge{display:inline-block;font-size:15px;font-weight:700;padding:4px 12px;border-radius:999px;border:2px solid}",
  ".b-new{color:#ffd166;border-color:#ffd166}.b-code{color:#8ecbff;border-color:#8ecbff}",
  ".b-ok{color:var(--ok);border-color:var(--ok)}",
  ".muted{color:var(--dim);font-size:16px}",
  ".code{font-size:30px;font-weight:800;letter-spacing:3px;color:var(--ok);direction:ltr;display:inline-block}",
  ".msg{background:#0c1319;border:2px solid var(--line);border-radius:12px;padding:12px;margin-top:10px;white-space:pre-wrap;word-break:break-word}",
  ".empty{color:var(--dim);font-size:17px;padding:8px 0}",
  ".state{font-size:17px;margin-top:10px;min-height:22px}",
  ".state.bad{color:var(--bad)}.state.good{color:var(--ok)}",
  ".top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}",
  ".tabs{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 4px}",
  ".tab{flex:1 1 120px;min-height:54px;font-size:17px}",
  ".tab.on{background:var(--gold);color:#1a1200;border-color:var(--gold)}",
  ".logrow{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border-bottom:2px solid var(--line);padding:12px 0;font-size:17px}",
  ".logrow:last-child{border-bottom:0}",
  ".logact{font-weight:800;color:var(--gold)}",
  ".note{font-size:16px;color:var(--dim);border-inline-start:5px solid var(--gold);padding:10px 12px;background:#0f1720;border-radius:10px;margin-top:24px}",
  '</style></head><body><div class="wrap">',
  '<div class="top"><h1>\u0644\u0648\u062D\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u0629</h1><button id="out" style="display:none">\u062E\u0631\u0648\u062C</button></div>',
  '<div id="login" class="card" style="display:none">',
  '<h2 style="margin-top:0">\u0643\u0644\u0645\u0629 \u0633\u0631 \u0627\u0644\u0625\u062F\u0627\u0631\u0629</h2>',
  '<input id="pw" type="password" autocomplete="current-password" placeholder="\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631">',
  '<div class="btnrow"><button class="primary" id="go">\u062F\u062E\u0648\u0644</button></div>',
  '<p class="state" id="lstate"></p></div>',
  '<div id="app" style="display:none">',
  '<div class="card"><div class="row" style="justify-content:space-between">',
  '<div><div class="num" id="cVip">0</div><div class="lbl">\u0637\u0644\u0628 \u0644\u0633\u0647 \u0645\u062D\u062A\u0627\u062C \u0625\u062C\u0631\u0627\u0621</div></div>',
  '<div><div class="num" id="cFb">0</div><div class="lbl">\u0645\u0644\u0627\u062D\u0638\u0629 \u062C\u062F\u064A\u062F\u0629</div></div>',
  '<div><div class="num" id="cCodes">0</div><div class="lbl">\u0643\u0648\u062F \u0645\u062A\u0627\u062D</div></div>',
  '</div><div class="btnrow"><button id="seen">\u0639\u0644\u0651\u0645 \u0627\u0644\u0643\u0644 \u0643\u0645\u0642\u0631\u0648\u0621</button><button id="reload">\u062A\u062D\u062F\u064A\u062B</button></div>',
  '<div class="btnrow"><button id="bk">\u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629</button><button id="mg">\u062A\u0631\u062D\u064A\u0644 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0628\u0627\u0643-\u0625\u0646\u062F \u0627\u0644\u0642\u062F\u064A\u0645</button></div>',
  '<div class="card" style="margin-top:0"><div class="lbl">\u0643\u0644\u0645\u0629 \u0633\u0631 \u062C\u062F\u064A\u062F\u0629 \u0644\u062D\u0633\u0627\u0628 \u0642\u062F\u064A\u0645</div>',
  '<input id="pwuser" placeholder="\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645" autocapitalize="none" autocorrect="off" style="margin-top:8px">',
  '<div class="btnrow"><button id="pwgo">\u0627\u0639\u0645\u0644 \u0643\u0644\u0645\u0629 \u0633\u0631 \u062C\u062F\u064A\u062F\u0629</button></div>',
  '<div id="pwout" class="msg" style="display:none"></div></div>',
  '<div class="card" style="margin-top:0"><div class="lbl">\u0625\u0644\u063A\u0627\u0621 \u0627\u0634\u062A\u0631\u0627\u0643 VIP \u0644\u0631\u0642\u0645</div>',
  '<input id="vipoffphone" placeholder="01xxxxxxxxx" inputmode="numeric" autocapitalize="none" autocorrect="off" style="margin-top:8px">',
  '<div class="btnrow"><button id="vipoffgo">\u0623\u0644\u063A\u0650 VIP \u0644\u0644\u0631\u0642\u0645 \u062F\u0647</button></div>',
  '<div id="vipoffout" class="msg" style="display:none"></div></div>',
  '<p class="state" id="toolstate"></p></div>',
  '<div class="tabs">',
  '<button class="tab on" data-tab="req">\u0637\u0644\u0628\u0627\u062A VIP</button>',
  '<button class="tab" data-tab="codes">\u0627\u0644\u0623\u0643\u0648\u0627\u062F</button>',
  '<button class="tab" data-tab="fb">\u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0627\u062A</button>',
  '<button class="tab" data-tab="log">\u0627\u0644\u0633\u062C\u0644</button>',
  "</div>",
  '<div id="sec-req"><h2>\u0637\u0644\u0628\u0627\u062A VIP</h2><div id="reqs"></div></div>',
  '<div id="sec-codes" style="display:none"><h2>\u0623\u0643\u0648\u0627\u062F \u0627\u0644\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u0645\u062A\u0627\u062D\u0629</h2><div id="codes"></div></div>',
  '<div id="sec-fb" style="display:none"><h2>\u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0648\u0627\u0644\u0627\u0642\u062A\u0631\u0627\u062D\u0627\u062A</h2><div id="fbs"></div></div>',
  '<div id="sec-log" style="display:none"><h2>\u0622\u062E\u0631 \u0665\u0660 \u0639\u0645\u0644\u064A\u0629</h2><div id="log"></div></div>',
  '<div class="note" id="note"></div>',
  "</div>",
  '<p class="state" id="gstate"></p>',
  "</div>",
  "<script>",
  "var $=function(id){return document.getElementById(id)};",
  'function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]})}',
  'function when(t){if(!t)return "";try{return new Intl.DateTimeFormat("ar-EG-u-nu-latn",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Cairo"}).format(new Date(t))}catch(e){return ""}}',
  'function state(el,txt,bad){el.textContent=txt||"";el.className="state"+(bad?" bad":" good")}',
  'function show(authed){$("login").style.display=authed?"none":"block";$("app").style.display=authed?"block":"none";$("out").style.display=authed?"inline-block":"none"}',
  'function planName(p){return p==="year"?"\u0633\u0646\u0629 (399 \u062C)":"\u0634\u0647\u0631 (50 \u062C)"}',
  "async function load(){",
  ' var r=await fetch("/api/admin/data",{cache:"no-store"});',
  " if(r.status===401){show(false);return}",
  " var d=await r.json();show(true);",
  ' if(!d||!d.ok){state($("gstate"),(d&&d.message)||"\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u062D\u0645\u0651\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A.",1);return}',
  ' $("cVip").textContent=d.counts.vip_pending;$("cFb").textContent=d.counts.fb_unread;$("cCodes").textContent=d.counts.codes_unused;',
  ' var rq=$("reqs");rq.textContent="";',
  ' if(!d.requests.length){rq.innerHTML="<p class=\\"empty\\">\u0645\u0641\u064A\u0634 \u0637\u0644\u0628\u0627\u062A \u0644\u0633\u0647.</p>"}',
  " d.requests.forEach(function(x){",
  '  var box=document.createElement("div");box.className="card";',
  '  var st=x.status==="pending"?"<span class=\\"badge b-new\\">\u0645\u0633\u062A\u0646\u064A</span>":(x.status==="code"?"<span class=\\"badge b-code\\">\u0627\u062A\u0639\u0645\u0644 \u0643\u0648\u062F</span>":"<span class=\\"badge b-ok\\">\u0645\u062A\u0641\u0639\u0651\u0644</span>");',
  '  box.innerHTML="<div class=\\"row\\" style=\\"justify-content:space-between\\"><span class=\\"phone\\">"+esc(x.phone)+"</span>"+st+"</div>"+',
  '   "<div class=\\"muted\\">"+planName(x.plan)+" \xB7 "+when(x.at)+" \xB7 \u0631\u0642\u0645 \u0627\u0644\u062A\u062D\u0648\u064A\u0644: <b>"+esc(x.ref)+"</b></div>"+',
  '   (x.code?"<div class=\\"muted\\">\u0627\u0644\u0643\u0648\u062F: <span class=\\"code\\">"+esc(x.code)+"</span></div>":"")+',
  '   "<div class=\\"btnrow\\"><button data-code=\\""+esc(x.id)+"\\">\u0643\u0648\u062F \u062A\u0641\u0639\u064A\u0644</button><button class=\\"ok\\" data-act=\\""+esc(x.id)+"\\">\u0641\u0639\u0651\u0644 \u0639\u0644\u0649 \u0637\u0648\u0644</button></div>"+',
  '   "<div class=\\"btnrow\\"><button data-del=\\"req:"+esc(x.id)+"\\">\u062D\u0630\u0641 \u0627\u0644\u0637\u0644\u0628</button></div>"+',
  '   "<p class=\\"state\\"></p>";',
  "  rq.appendChild(box);",
  " });",
  ' var cd=$("codes");cd.textContent="";',
  ' if(!d.codes.length){cd.innerHTML="<p class=\\"empty\\">\u0645\u0641\u064A\u0634 \u0623\u0643\u0648\u0627\u062F \u0645\u062A\u0627\u062D\u0629.</p>"}',
  " d.codes.forEach(function(c){",
  '  var box=document.createElement("div");box.className="card";',
  '  box.innerHTML="<div><span class=\\"code\\">"+esc(c.code)+"</span></div><div class=\\"muted\\">"+planName(c.plan)+" \xB7 \u0644\u0644\u0631\u0642\u0645 "+esc(c.for||"")+" \xB7 "+when(c.at)+"</div>"+',
  '   "<div class=\\"btnrow\\"><button data-rev=\\""+esc(c.code)+"\\">\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0643\u0648\u062F</button></div><p class=\\"state\\"></p>";',
  "  cd.appendChild(box);",
  " });",
  ' var fb=$("fbs");fb.textContent="";',
  ' if(!d.feedback.length){fb.innerHTML="<p class=\\"empty\\">\u0645\u0641\u064A\u0634 \u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0644\u0633\u0647.</p>"}',
  ' var KINDS={suggestion:"\u0627\u0642\u062A\u0631\u0627\u062D",bug:"\u0628\u0644\u0627\u063A \u0639\u0646 \u0639\u0637\u0644",content:"\u0645\u0644\u0627\u062D\u0638\u0629 \u0639\u0644\u0649 \u0645\u062D\u062A\u0648\u0649",other:"\u062D\u0627\u062C\u0629 \u062A\u0627\u0646\u064A\u0629"};',
  " d.feedback.forEach(function(f){",
  '  var box=document.createElement("div");box.className="card";',
  '  box.innerHTML="<div class=\\"row\\" style=\\"justify-content:space-between\\"><b>"+esc(KINDS[f.kind]||f.kind)+"</b><span class=\\"muted\\">"+when(f.at)+"</span></div>"+',
  '   "<div class=\\"msg\\">"+esc(f.msg)+"</div>"+',
  '   "<div class=\\"muted\\" style=\\"margin-top:8px\\">"+(f.name?"\u0627\u0644\u0627\u0633\u0645: "+esc(f.name)+" \xB7 ":"")+(f.contact?"\u062A\u0648\u0627\u0635\u0644: "+esc(f.contact)+" \xB7 ":"")+"\u0627\u0644\u0635\u0641\u062D\u0629: "+esc(f.page||"-")+"</div>"+',
  '   "<div class=\\"btnrow\\"><button data-del=\\"fb:"+esc(f.id)+"\\">\u062D\u0630\u0641 \u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0629</button></div>";',
  "  fb.appendChild(box);",
  " });",
  ' var lg=$("log");lg.textContent="";',
  ' var ACT={login:"\u062F\u062E\u0648\u0644 \u0644\u0644\u0625\u062F\u0627\u0631\u0629",code:"\u0643\u0648\u062F \u0627\u062A\u0639\u0645\u0644",activate:"\u062A\u0641\u0639\u064A\u0644",delete_request:"\u062D\u0630\u0641 \u0637\u0644\u0628",delete_feedback:"\u062D\u0630\u0641 \u0645\u0644\u0627\u062D\u0638\u0629",revoke:"\u0625\u0644\u063A\u0627\u0621 \u0643\u0648\u062F"};',
  ' if(!d.audit||!d.audit.length){lg.innerHTML="<p class=\\"empty\\">\u0645\u0641\u064A\u0634 \u0639\u0645\u0644\u064A\u0627\u062A \u0645\u0633\u062C\u0644\u0629 \u0644\u0633\u0647.</p>"}',
  " (d.audit||[]).forEach(function(a){",
  '  var row=document.createElement("div");row.className="logrow";',
  '  row.innerHTML="<span><span class=\\"logact\\">"+esc(ACT[a.action]||a.action)+"</span> \u2014 "+esc(a.detail||"")+"</span><span class=\\"muted\\">"+when(a.at)+"</span>";',
  "  lg.appendChild(row);",
  " });",
  ' $("note").innerHTML="\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u062F\u064A \u0645\u0646 \u0627\u0644\u0628\u0627\u0643-\u0625\u0646\u062F \u0627\u0644\u062C\u062F\u064A\u062F \u0627\u0644\u0644\u064A \u0627\u0634\u062A\u063A\u0644 \u0661\u0666 \u062F\u064A\u0633\u0645\u0628\u0631 \u0662\u0660\u0662\u0666. \u0623\u064A \u062D\u0633\u0627\u0628\u0627\u062A \u0623\u0648 \u0637\u0644\u0628\u0627\u062A \u0623\u0648 \u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0645\u0646 \u0642\u0628\u0644 \u0643\u062F\u0647 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F\u0629 \u0647\u0646\u0627.";',
  "}",
  '$("go").addEventListener("click",async function(){',
  ' state($("lstate"),"\u0628\u0646\u0633\u0623\u0644\u2026",0);',
  ' var r=await fetch("/api/admin/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({password:$("pw").value})});',
  " var d=await r.json().catch(function(){return{}});",
  ' if(d&&d.ok){$("pw").value="";state($("lstate"),"",0);load()}else{state($("lstate"),(d&&d.message)||"\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063A\u0644\u0637.",1)}',
  "});",
  '$("pw").addEventListener("keydown",function(e){if(e.key==="Enter")$("go").click()});',
  '$("out").addEventListener("click",async function(){await fetch("/api/admin/logout",{method:"POST"});show(false)});',
  '$("reload").addEventListener("click",load);',
  '$("seen").addEventListener("click",async function(){await fetch("/api/admin/seen",{method:"POST"});load()});',
  '$("bk").addEventListener("click",async function(){',
  ' state($("toolstate"),"\u0628\u0646\u0639\u0645\u0644 \u0646\u0633\u062E\u0629\u2026",0);$("bk").disabled=true;',
  ' var r=await fetch("/api/admin/backup",{method:"POST"});var d=await r.json().catch(function(){return{}});',
  ' $("bk").disabled=false;',
  ' if(d&&d.ok){state($("toolstate"),"\u0627\u062A\u0639\u0645\u0644\u062A \u0646\u0633\u062E\u0629: "+d.key+" \xB7 "+d.bytes+" \u0628\u0627\u064A\u062A",0)}else{state($("toolstate"),(d&&d.message)||"\u0627\u0644\u0646\u0633\u062E\u0629 \u0641\u0634\u0644\u062A.",1)}',
  "});",
  '$("pwgo").addEventListener("click",async function(){',
  ' var name=($("pwuser").value||"").trim();if(!name){state($("toolstate"),"\u0627\u0643\u062A\u0628 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645.",1);return}',
  ' if(!confirm("\u0643\u0644\u0645\u0629 \u0633\u0631 \u062C\u062F\u064A\u062F\u0629 \u0644\u0644\u062D\u0633\u0627\u0628 "+name+"\u061F \u0627\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u0642\u062F\u064A\u0645\u0629 \u0647\u062A\u0628\u0637\u0644 \u062A\u0634\u062A\u063A\u0644."))return;',
  ' state($("toolstate"),"\u0628\u0646\u0639\u0645\u0644 \u0643\u0644\u0645\u0629 \u0633\u0631\u2026",0);$("pwgo").disabled=true;',
  ' var r=await fetch("/api/admin/password-reset",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({username:name})});',
  ' var d=await r.json().catch(function(){return{}});$("pwgo").disabled=false;',
  ' if(d&&d.ok){var o=$("pwout");o.style.display="block";o.innerHTML="\u0627\u0644\u062D\u0633\u0627\u0628: <b>"+esc(d.username)+"</b><br>\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629: <span class=\\"code\\">"+esc(d.password)+"</span><br><span class=\\"muted\\">\u062A\u0638\u0647\u0631 \u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0628\u0633 \u2014 \u0627\u0646\u0633\u062E\u0647\u0627 \u062F\u0644\u0648\u0642\u062A\u064A.</span>";state($("toolstate"),"\u0627\u062A\u0639\u0645\u0644\u062A. \u0627\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u0642\u062F\u064A\u0645\u0629 \u0628\u0637\u0644\u062A.",0)}',
  ' else{state($("toolstate"),(d&&d.message)||"\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u0639\u0645\u0644 \u0643\u0644\u0645\u0629 \u0633\u0631.",1)}',
  "});",
  '$("vipoffgo").addEventListener("click",async function(){',
  ' var ph=($("vipoffphone").value||"").replace(/[^0-9]/g,"");',
  ' if(!/^01[0125][0-9]{8}$/.test(ph)){state($("toolstate"),"\u0627\u0643\u062A\u0628 \u0631\u0642\u0645 \u0645\u0648\u0628\u0627\u064A\u0644 \u0635\u062D (11 \u0631\u0642\u0645).",1);return}',
  ' if(!confirm("\u0625\u0644\u063A\u0627\u0621 VIP \u0644\u0644\u0631\u0642\u0645 "+ph+"\u061F \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0647\u064A\u062A\u0634\u0627\u0644 \u062E\u0644\u0627\u0635."))return;',
  ' state($("toolstate"),"\u0628\u0646\u0644\u063A\u064A \u0627\u0644\u0640VIP\u2026",0);$("vipoffgo").disabled=true;',
  ' var r=await fetch("/api/admin/delete",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({kind:"vip",phone:ph})});',
  ' var d=await r.json().catch(function(){return{}});$("vipoffgo").disabled=false;',
  ' var o=$("vipoffout");o.style.display="block";',
  ' if(d&&d.ok){o.innerHTML="\u0627\u062A\u0644\u063A\u0649: <b>"+esc(d.phone)+"</b> \xB7 "+(d.had_record?"\u0643\u0627\u0646 \u0641\u064A\u0647 \u0627\u0634\u062A\u0631\u0627\u0643 \u0627\u062A\u0634\u0627\u0644":"\u0645\u0643\u0627\u0646\u0634 \u0641\u064A\u0647 \u0627\u0634\u062A\u0631\u0627\u0643")+" \xB7 \u0635\u0641\u0648\u0641 \u0627\u0644\u062C\u062F\u0648\u0644 \u0627\u0644\u0642\u062F\u064A\u0645: "+esc(d.legacy_rows);state($("toolstate"),"\u0627\u062A\u0644\u063A\u0649.",0);load()}',
  ' else{state($("toolstate"),(d&&d.message)||"\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u0644\u063A\u064A.",1)}',
  "});",
  '$("mg").addEventListener("click",async function(){',
  ' if(!confirm("\u0646\u0631\u062D\u0651\u0644 \u0627\u0644\u062D\u0633\u0627\u0628\u0627\u062A \u0648\u0627\u0644\u0623\u0643\u0648\u0627\u062F \u0648\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0627\u0644\u0642\u062F\u064A\u0645\u0629 \u0644\u0644\u062A\u062E\u0632\u064A\u0646 \u0627\u0644\u062C\u062F\u064A\u062F\u061F"))return;',
  ' state($("toolstate"),"\u0628\u0646\u0631\u062D\u0651\u0644\u2026",0);$("mg").disabled=true;',
  ' var r=await fetch("/api/admin/migrate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({confirm:true})});',
  " var d=await r.json().catch(function(){return{}});",
  ' $("mg").disabled=false;',
  ' if(d&&d.ok){var q=d.report;state($("toolstate"),"\u0627\u062A\u0631\u062D\u0651\u0644: \u062D\u0633\u0627\u0628\u0627\u062A "+q.users+" \xB7 \u0623\u0643\u0648\u0627\u062F "+q.codes+" \xB7 VIP "+q.vip+" \xB7 \u0645\u0644\u0627\u062D\u0638\u0627\u062A "+q.feedback+" \xB7 \u0645\u0628\u0627\u0631\u064A\u0627\u062A "+q.games+" \xB7 \u0627\u062A\u062C\u0627\u0647\u0644 "+q.skipped,0);load()}else{state($("toolstate"),(d&&d.message)||"\u0627\u0644\u062A\u0631\u062D\u064A\u0644 \u0641\u0634\u0644.",1)}',
  "});",
  'document.querySelector(".tabs").addEventListener("click",function(e){',
  ' var b=e.target.closest("button.tab");if(!b)return;',
  ' var names=["req","codes","fb","log"];',
  ' names.forEach(function(n){var s=document.getElementById("sec-"+n);if(s)s.style.display=(n===b.dataset.tab)?"block":"none"});',
  ' Array.prototype.forEach.call(document.querySelectorAll("button.tab"),function(x){x.className="tab"+(x===b?" on":"")});',
  "});",
  '$("app").addEventListener("click",async function(e){',
  ' var b=e.target.closest("button");if(!b)return;',
  ' var st=b.parentNode.parentNode.querySelector(".state")||$("gstate");',
  ' if(b.dataset.code){b.disabled=true;state(st,"\u0628\u0646\u0639\u0645\u0644 \u0627\u0644\u0643\u0648\u062F\u2026",0);',
  '  var r=await fetch("/api/admin/code",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({request_id:b.dataset.code})});',
  "  var d=await r.json().catch(function(){return{}});",
  '  if(d&&d.ok){state(st,"\u0627\u0644\u0643\u0648\u062F: "+d.code,0);load()}else{state(st,(d&&d.message)||"\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u0639\u0645\u0644 \u0643\u0648\u062F.",1);b.disabled=false}return}',
  ' if(b.dataset.act){b.disabled=true;state(st,"\u0628\u0646\u0641\u0639\u0651\u0644\u2026",0);',
  '  var r2=await fetch("/api/admin/activate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({request_id:b.dataset.act})});',
  "  var d2=await r2.json().catch(function(){return{}});",
  '  if(d2&&d2.ok){state(st,"\u0627\u062A\u0641\u0639\u0651\u0644 \u0644\u062D\u062F "+String(d2.until).slice(0,10),0);load()}else{state(st,(d2&&d2.message)||"\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u0641\u0639\u0651\u0644.",1);b.disabled=false}return}',
  ' if(b.dataset.del){if(!confirm("\u062A\u062D\u0630\u0641 \u062F\u0647 \u0646\u0647\u0627\u0626\u064A\u061F"))return;var parts=b.dataset.del.split(":");',
  '  var r4=await fetch("/api/admin/delete",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({kind:parts[0]==="fb"?"feedback":"request",id:parts[1]})});',
  "  var d4=await r4.json().catch(function(){return{}});",
  '  if(d4&&d4.ok){load()}else{state(st,(d4&&d4.message)||"\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u062D\u0630\u0641.",1)}return}',
  ' if(b.dataset.rev){if(!confirm("\u062A\u0644\u063A\u064A \u0627\u0644\u0643\u0648\u062F \u062F\u0647\u061F"))return;',
  '  var r3=await fetch("/api/admin/revoke",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({code:b.dataset.rev})});',
  "  var d3=await r3.json().catch(function(){return{}});",
  '  if(d3&&d3.ok){load()}else{state(st,(d3&&d3.message)||"\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u0644\u063A\u064A \u0627\u0644\u0643\u0648\u062F.",1)}return}',
  "});",
  "load();",
  "<\/script></body></html>"
].join("\n");
var onRequest59 = /* @__PURE__ */ __name(async function() {
  return new Response(HTML, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
      "x-frame-options": "DENY",
      "referrer-policy": "no-referrer"
    }
  });
}, "onRequest");

// ../.wrangler/tmp/pages-IvwXNe/functionsRoutes-0.8408556801642508.mjs
var routes = [
  {
    routePath: "/api/live/quick/cancel",
    mountPath: "/api/live/quick",
    method: "",
    middlewares: [],
    modules: [onRequest]
  },
  {
    routePath: "/api/admin/activate",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest2]
  },
  {
    routePath: "/api/admin/arena",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest3]
  },
  {
    routePath: "/api/admin/backup",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest4]
  },
  {
    routePath: "/api/admin/code",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest5]
  },
  {
    routePath: "/api/admin/data",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest6]
  },
  {
    routePath: "/api/admin/db",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest7]
  },
  {
    routePath: "/api/admin/delete",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest8]
  },
  {
    routePath: "/api/admin/dump",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest9]
  },
  {
    routePath: "/api/admin/kv",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest10]
  },
  {
    routePath: "/api/admin/login",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest11]
  },
  {
    routePath: "/api/admin/logout",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest12]
  },
  {
    routePath: "/api/admin/migrate",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest13]
  },
  {
    routePath: "/api/admin/password-reset",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest14]
  },
  {
    routePath: "/api/admin/revoke",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest15]
  },
  {
    routePath: "/api/admin/seen",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest16]
  },
  {
    routePath: "/api/admin/set-credential",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest17]
  },
  {
    routePath: "/api/admin/vipreq",
    mountPath: "/api/admin",
    method: "",
    middlewares: [],
    modules: [onRequest18]
  },
  {
    routePath: "/api/arena/join",
    mountPath: "/api/arena",
    method: "",
    middlewares: [],
    modules: [onRequest19]
  },
  {
    routePath: "/api/arena/state",
    mountPath: "/api/arena",
    method: "",
    middlewares: [],
    modules: [onRequest20]
  },
  {
    routePath: "/api/live/chat",
    mountPath: "/api/live",
    method: "",
    middlewares: [],
    modules: [onRequest21]
  },
  {
    routePath: "/api/live/create",
    mountPath: "/api/live",
    method: "",
    middlewares: [],
    modules: [onRequest22]
  },
  {
    routePath: "/api/live/join",
    mountPath: "/api/live",
    method: "",
    middlewares: [],
    modules: [onRequest23]
  },
  {
    routePath: "/api/live/lobby",
    mountPath: "/api/live",
    method: "",
    middlewares: [],
    modules: [onRequest24]
  },
  {
    routePath: "/api/live/move",
    mountPath: "/api/live",
    method: "",
    middlewares: [],
    modules: [onRequest25]
  },
  {
    routePath: "/api/live/presence",
    mountPath: "/api/live",
    method: "",
    middlewares: [],
    modules: [onRequest26]
  },
  {
    routePath: "/api/live/quick",
    mountPath: "/api/live",
    method: "",
    middlewares: [],
    modules: [onRequest27]
  },
  {
    routePath: "/api/live/resign",
    mountPath: "/api/live",
    method: "",
    middlewares: [],
    modules: [onRequest28]
  },
  {
    routePath: "/api/live/state",
    mountPath: "/api/live",
    method: "",
    middlewares: [],
    modules: [onRequest29]
  },
  {
    routePath: "/api/my/games",
    mountPath: "/api/my",
    method: "",
    middlewares: [],
    modules: [onRequest30]
  },
  {
    routePath: "/api/puzzle/attempt",
    mountPath: "/api/puzzle",
    method: "",
    middlewares: [],
    modules: [onRequest31]
  },
  {
    routePath: "/api/puzzle/hint",
    mountPath: "/api/puzzle",
    method: "",
    middlewares: [],
    modules: [onRequest32]
  },
  {
    routePath: "/api/puzzle/stats",
    mountPath: "/api/puzzle",
    method: "",
    middlewares: [],
    modules: [onRequest33]
  },
  {
    routePath: "/api/puzzle/ticket",
    mountPath: "/api/puzzle",
    method: "",
    middlewares: [],
    modules: [onRequest34]
  },
  {
    routePath: "/api/vip/config",
    mountPath: "/api/vip",
    method: "",
    middlewares: [],
    modules: [onRequest35]
  },
  {
    routePath: "/api/vip/redeem",
    mountPath: "/api/vip",
    method: "",
    middlewares: [],
    modules: [onRequest36]
  },
  {
    routePath: "/api/vip/request",
    mountPath: "/api/vip",
    method: "",
    middlewares: [],
    modules: [onRequest37]
  },
  {
    routePath: "/api/analysis",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest38]
  },
  {
    routePath: "/api/count",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest39]
  },
  {
    routePath: "/api/delete",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest40]
  },
  {
    routePath: "/api/feedback",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest41]
  },
  {
    routePath: "/api/game",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest42]
  },
  {
    routePath: "/api/history",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest43]
  },
  {
    routePath: "/api/leaderboard",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest44]
  },
  {
    routePath: "/api/live-board",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest45]
  },
  {
    routePath: "/api/live-video",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest46]
  },
  {
    routePath: "/api/login",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest47]
  },
  {
    routePath: "/api/logout",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest48]
  },
  {
    routePath: "/api/me",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest49]
  },
  {
    routePath: "/api/news",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest50]
  },
  {
    routePath: "/api/password",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest51]
  },
  {
    routePath: "/api/profile",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest52]
  },
  {
    routePath: "/api/puzzle",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest53]
  },
  {
    routePath: "/api/recover",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest54]
  },
  {
    routePath: "/api/recovery-code",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest55]
  },
  {
    routePath: "/api/register",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest56]
  },
  {
    routePath: "/api/stats",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest57]
  },
  {
    routePath: "/api/vip",
    mountPath: "/api/vip",
    method: "",
    middlewares: [],
    modules: [onRequest58]
  },
  {
    routePath: "/vip-admin",
    mountPath: "/",
    method: "",
    middlewares: [],
    modules: [onRequest59]
  }
];

// ../../../tmp/node_modules/path-to-regexp/dist.es2015/index.js
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count4 = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count4--;
          if (count4 === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count4++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count4)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
function parse2(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse2, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse2(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");

// ../../../tmp/node_modules/wrangler/templates/pages-template-worker.ts
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env2, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context2 = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env: env2,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context2);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error3) {
      if (isFailOpen) {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error3;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
export {
  pages_template_worker_default as default
};
