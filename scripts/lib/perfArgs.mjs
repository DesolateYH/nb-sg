/**
 * perf.mjs 的入参归一化（纯函数，浏览器/网络都不碰，可单测）。
 *
 * 原来这段内联在脚本顶部：找 flag、把数值位转成 Number、布尔位转成 boolean。
 * 抽出来后参数形状有唯一出处，脚本和单测看到的是同一份逻辑；校验层
 * （validatePerfArgs / parsePerfArgsChecked）在另一个模块里叠加，本文件只负责
 * 把 argv 变成原脚本同形状的 OPT，不替调用方决定是否合法。
 */

/** 与 perf.mjs 顶部 OPT 的默认值逐字段一致。 */
export const PERF_DEFAULTS = Object.freeze({
  bots: 7,
  seconds: 20,
  browser: true,
  build: true,
  tickHzMin: 19.4,
  frameP95Max: 40,
  blockMax: 200,
  kbMax: 10,
  gapP95Max: 150,
  profile: false,
  swiftshader: false,
  remote: null,
})

/** 取 flag 的值：无下一个值或下一个又是 flag 时返回 true（布尔开关用法）。 */
function arg(argv, name, fallback = null) {
  const flag = `--${name}`
  const i = argv.indexOf(flag)
  if (i < 0) return fallback
  const v = argv[i + 1]
  return v && !v.startsWith('--') ? v : true
}

/** 数值位：不给值时返回 NaN，交给校验层说人话，绝不悄悄变成 1。 */
function numArg(argv, name, fallback) {
  const v = arg(argv, name, null)
  if (v === null) return fallback
  return v === true ? NaN : Number(v)
}

/** 把 argv 解析成 perf.mjs 用的 OPT 形状；重复 flag 取第一次出现的值。 */
export function parsePerfArgs(argv = []) {
  const args = Array.isArray(argv) ? argv : []
  return {
    bots: numArg(args, 'bots', PERF_DEFAULTS.bots),
    seconds: numArg(args, 'sec', PERF_DEFAULTS.seconds),
    browser: !arg(args, 'no-browser', false),
    build: arg(args, 'build', 'on') !== 'off',
    tickHzMin: numArg(args, 'tick-min', PERF_DEFAULTS.tickHzMin),
    frameP95Max: numArg(args, 'frame-p95-max', PERF_DEFAULTS.frameP95Max),
    blockMax: numArg(args, 'block-max', PERF_DEFAULTS.blockMax),
    kbMax: numArg(args, 'kb-max', PERF_DEFAULTS.kbMax),
    gapP95Max: numArg(args, 'gap-p95-max', PERF_DEFAULTS.gapP95Max),
    profile: !!arg(args, 'profile', false),
    swiftshader: !!arg(args, 'swiftshader', false),
    remote: arg(args, 'remote', null),
  }
}

/**
 * 校验解析后的 OPT，一次列全所有违规字段。数值写错会变成 NaN：sleep(NaN)
 * 立即返回、NaN 与阈值比恒 false —— 一整套指标和回归门全是假的，所以必须先挡。
 * --remote 不给值是 true，交给 new URL 会抛裸 Invalid URL；这里改成可读字段名。
 */
export function validatePerfArgs(opt) {
  const errors = []
  if (!opt || typeof opt !== 'object') return { ok: false, errors: ['参数对象'] }
  const positiveInt = ['bots']
  const positive = ['seconds']
  const nonnegative = ['tickHzMin', 'frameP95Max', 'blockMax', 'kbMax', 'gapP95Max']
  const flagOf = {
    bots: '--bots', seconds: '--sec', tickHzMin: '--tick-min',
    frameP95Max: '--frame-p95-max', blockMax: '--block-max',
    kbMax: '--kb-max', gapP95Max: '--gap-p95-max',
  }
  for (const key of positiveInt) {
    if (!Number.isInteger(opt[key]) || opt[key] <= 0) errors.push(flagOf[key])
  }
  for (const key of positive) {
    if (!Number.isFinite(opt[key]) || opt[key] <= 0) errors.push(flagOf[key])
  }
  for (const key of nonnegative) {
    if (!Number.isFinite(opt[key]) || opt[key] < 0) errors.push(flagOf[key])
  }
  if (opt.remote !== null) {
    let ok = typeof opt.remote === 'string'
    if (ok) {
      try {
        const url = new URL(opt.remote)
        ok = url.protocol === 'http:' || url.protocol === 'https:'
      } catch {
        ok = false
      }
    }
    if (!ok) errors.push('--remote')
  }
  return { ok: errors.length === 0, errors }
}

/** 解析 + 校验：坏参数抛一条可读错误，供脚本顶部直接用来退出。 */
export function parsePerfArgsChecked(argv = []) {
  const opt = parsePerfArgs(argv)
  const v = validatePerfArgs(opt)
  if (!v.ok) throw new Error(`参数错误：${v.errors.join('、')} 必须是有效值`)
  return opt
}

/**
 * 运行基址 —— 原本散在 perf.mjs 的服务器段，现在和参数同处一份出处：
 * 远端补尾斜杠（否则页面的相对资源会指到上级路径），http(s) 同步升级成 ws(s)。
 * 本地端口由调用方（脚本拿 startServer 的真实端口）注入，这里不猜。
 */
export function perfUrls(opt, port) {
  if (!opt || typeof opt !== 'object') throw new TypeError('参数对象')
  if (opt.remote !== null && opt.remote !== undefined) {
    if (typeof opt.remote !== 'string') throw new TypeError('--remote')
    const httpBase = opt.remote.replace(/\/?$/, '/')
    return Object.freeze({ httpBase, wsUrl: httpBase.replace(/^http/, 'ws') })
  }
  const p = Number.isInteger(port) && port >= 0 ? port : 0
  return Object.freeze({
    httpBase: `http://127.0.0.1:${p}/`,
    wsUrl: `ws://127.0.0.1:${p}/`,
  })
}

/** 远端压的是别人那一版，本机构建毫无作用 —— 这一把锁只认同一份 OPT。 */
export function perfBuildEnabled(opt) {
  return !!(opt && typeof opt === 'object' && opt.build && !opt.remote)
}

/** 启动横幅：服务器位置 / 机器人数 / 浏览器开关 / 窗口都从同一份 OPT 派生。 */
export function perfBanner(opt, urls, port) {
  const where = opt.remote ? `${urls.httpBase}（远端）` : `:${port}`
  return `服务器 ${where}  机器人 ${opt.bots}  浏览器 ${opt.browser ? '开' : '关'}  窗口 ${opt.seconds}s`
}
