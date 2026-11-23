/**
 * 击杀回血（demo 自创）。
 *
 * 长时间刷怪却一点血都不回，续航只能靠药和奶妈。这里给击杀一点按最大生命
 * 比例的回血，且连杀越多比例越高（上限 20%），鼓励连续作战。
 * 官方没有这类规则，数值全部 demo 自创。
 *
 * 纯数据、不进协议。
 */

/** 基础击杀回血比例 5%（demo 自创） */
export const KILL_HEAL_BASE = 0.05
/** 每多一杀 +2%（demo 自创） */
export const KILL_HEAL_PER_KILL = 0.02
/** 回血比例上限 20%（demo 自创） */
export const KILL_HEAL_CAP = 0.2

/**
 * 击杀回多少血：按最大生命 × 比例向下取整，不超过缺失血量。
 * 脏血量/比例返回 0。
 */
export function killHealAmount(hp: number, maxHp: number, ratio: number): number {
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0 || hp < 0) return 0
  if (!Number.isFinite(ratio) || ratio <= 0) return 0
  const missing = Math.max(0, maxHp - hp)
  if (missing <= 0) return 0
  // 先把比例量化成整数万分比再相乘：0.05+6×0.02 的 double 值是
  // 0.169999…，直接乘 1000 会 floor 成 169。量化后 1700/10000 精确。
  const basis = Math.round(Math.min(1, ratio) * 10000)
  const raw = Math.floor((maxHp * basis) / 10000)
  return Number.isFinite(raw) && raw > 0 ? Math.min(raw, missing) : 0
}

/** 连杀比例：基础 + 每杀加成，封顶 20%。脏连杀数按 0 处理 */
export function killStreakRatio(kills: number): number {
  const n = Number.isFinite(kills) && kills > 0 ? Math.floor(kills) : 0
  // 用整数百分点累加再除 100，避免 0.05+6×0.02 这类 double 误差
  const basis = Math.min(KILL_HEAL_CAP * 100, 5 + n * 2)
  const r = basis / 100
  return Number.isFinite(r) ? Math.min(KILL_HEAL_CAP, Math.max(0, r)) : KILL_HEAL_BASE
}
