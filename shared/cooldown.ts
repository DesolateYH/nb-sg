/**
 * 冷却刷新（demo 自创）。
 *
 * ARPG 常见的「击杀刷新技能」连杀手感：击杀后把指定槽位的剩余 CD 抹掉。
 * 官方没公布这类规则，全部是 demo 自创。
 *
 * 纯数据、不进协议：调用方持有 CD 数组，本文件只做刷新与净化。
 */

const num = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

/**
 * 击杀后刷新指定槽位的 CD。返回**新数组**（不就地改传入数组），
 * 未刷新的槽位逐位保留；脏读数归一为 0。
 */
export function refreshCooldownsOnKill(cds: number[], slots: number[]): number[] {
  if (!Array.isArray(cds)) return []
  const refresh = Array.isArray(slots) ? slots : []
  return cds.map((v, i) => (refresh.includes(i) ? 0 : num(v)))
}

/**
 * 按给定比例削减一份剩余 CD。ratio=1 全清、0 不变；
 * 脏 CD 归零、脏 ratio 按 0（不刷新）处理，结果不为负。
 */
export function remainingAfterRefresh(cd: number, ratio: number): number {
  const left = num(cd)
  if (!Number.isFinite(ratio) || ratio < 0) return left
  const r = Math.min(1, ratio)
  const out = left * (1 - r)
  return Number.isFinite(out) && out > 0 ? out : 0
}
