/**
 * 压测频率的健壮计算。
 *
 * perf.mjs 用「首末 tick / 首末墙钟」算实际频率。机器人只有 1 个、窗口又极短时，
 * 这套除法会退化：首末 tick 相等 -> 0/窗口；墙钟没动 -> 除以 0；一个 bot 都没进来
 * -> 空样本取中位数 -> NaN。以前这些 NaN 直接进报表，`toFixed(2)` 把它原样印出来，
 * 还让「频率 ≥ 阈值」这道回归门恒假。这里把所有除法收住：坏输入一律回退 0，
 * 让报表只出现有限非负的数字。
 *
 * 纯函数、不依赖 DOM / 服务端 / 协议，压测脚本和单测共用同一份实现。
 */

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** 有限且非负才算可用频率 */
function usable(v: number): number {
  return Number.isFinite(v) && v >= 0 ? v : 0
}

/**
 * 一段窗口里的 tick 频率（Hz）。ticks 与毫秒都必须推进，否则窗口没有可测的速度，
 * 回退 0 而不是给 NaN / Infinity / 负频率。
 */
export function tickHzOf(
  firstTick: unknown, lastTick: unknown, firstAt: unknown, lastAt: unknown,
): number {
  if (!isNum(firstTick) || !isNum(lastTick) || !isNum(firstAt) || !isNum(lastAt)) return 0
  const ticks = lastTick - firstTick
  const ms = lastAt - firstAt
  if (ticks <= 0 || ms <= 0) return 0
  return usable((ticks * 1000) / ms)
}

/**
 * 已排好序（或任意顺序）的频率样本取中位数。坏样本直接丢弃；一个都没留下给 0。
 * bots=1 时样本恰好一个，这里保证它就是结果，不会经空数组路径漏成 NaN。
 */
export function medianHz(samples: unknown): number {
  if (!Array.isArray(samples)) return 0
  // 0 表示「这段窗口没测到速度」，不是一次有效样本：和旧代码过滤掉
  // lastTick<=firstTick 的 bot 一样，不让没数据的机器人把中位数拉歪。
  const hzs = samples.filter(isNum).filter((h) => h > 0).sort((a, b) => a - b)
  if (hzs.length === 0) return 0
  return usable(hzs[Math.floor((hzs.length - 1) / 2)])
}

/** 总量 / 客户端数 / 秒数。0 客户端或 0 窗口不产生 NaN，回退 0。 */
export function perClientPerSec(total: unknown, clients: unknown, wallMs: unknown): number {
  if (!isNum(total) || !isNum(clients) || !isNum(wallMs)) return 0
  if (clients <= 0 || wallMs <= 0) return 0
  return usable(total / clients / (wallMs / 1000))
}

/** 进程 CPU 占比（%）。微秒与窗口都得有效。 */
export function cpuPercent(cpuMicros: unknown, wallMs: unknown): number {
  if (!isNum(cpuMicros) || !isNum(wallMs) || wallMs <= 0 || cpuMicros < 0) return 0
  return usable((cpuMicros / 1000 / wallMs) * 100)
}

/** 比值；分母非正或坏输入回退给定值（默认 1，用于压缩率的「未知」语义）。 */
export function safeRatio(numerator: unknown, denominator: unknown, fallback = 1): number {
  if (!isNum(numerator) || !isNum(denominator) || denominator <= 0) return usable(fallback)
  return usable(numerator / denominator)
}

/** 报表里的频率文本：任何坏值都显示 0.00，绝不把 NaN 印出去。 */
export function formatRate(hz: unknown): string {
  return (isNum(hz) && hz >= 0 ? hz : 0).toFixed(2)
}
