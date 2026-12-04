/**
 * 一段战斗的单次伤害读数：命中次数、单次峰值、单次均值（向下取整）。
 *
 * 只统计带正安全整数 damage 的事件，与 companion/fightSummary 同一口径；
 * 总伤害若超出安全整数，整体退化为全 0，避免均值在精度溢出后失真。
 * 计划调用方：战斗结束面板的伤害复盘行（尚未接线）。纯函数，不进协议、不进存档。
 */
export interface FightPeak {
  readonly hits: number
  readonly peak: number
  readonly avg: number
}

const ZERO: FightPeak = Object.freeze({ hits: 0, peak: 0, avg: 0 })

export function fightPeak(events: unknown): FightPeak {
  if (!Array.isArray(events)) return ZERO
  let hits = 0
  let total = 0
  let peak = 0
  for (const e of events) {
    if (!e || typeof e !== 'object') continue
    const d = (e as Record<string, unknown>).damage
    if (!Number.isSafeInteger(d) || (d as number) <= 0) continue
    const v = d as number
    hits += 1
    total += v
    if (v > peak) peak = v
  }
  if (!Number.isSafeInteger(total)) return ZERO
  return { hits, peak, avg: hits > 0 ? Math.floor(total / hits) : 0 }
}
