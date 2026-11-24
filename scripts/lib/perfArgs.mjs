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
