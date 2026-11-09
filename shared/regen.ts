import { REGEN_INTERVAL_S, REGEN_PER_S } from './constants'

/**
 * 脱战回血。
 *
 * **按上限的百分比回，不是按固定点数。** 固定点数对豪杰（160 血）与阴阳士
 * （90 血）快慢差一倍，而「喘一口气要多久」不该跟职业绑在一起。
 *
 * 这一条同时给玩家与怪用：怪不回血的话，「打两下跑掉、回头再打」能磨死任何
 * 东西——包括四倍血的守关精英，那会让精英那一轮的数值完全失效。
 *
 * 非法输入归零：上限非正或非有限、dt 非正或非有限时返回 0。
 * 0 上限若仍 `Math.max(1, …)` 兜底，会给已死实体凭空加 1 点；
 * 负上限或负 dt 会变成隐性扣血；NaN/Infinity 则把 hp 毒成 NaN。
 */
export function regenStep(maxHp: number, dt: number): number {
  if (!Number.isFinite(maxHp) || maxHp <= 0) return 0
  if (!Number.isFinite(dt) || dt <= 0) return 0
  return maxHp * REGEN_PER_S * dt
}

/** 一跳回多少点。**至少 1**：上限很低的东西按百分比算出来会不足 1 点，取整就是 0 */
export function regenTickAmount(maxHp: number): number {
  if (!Number.isFinite(maxHp) || maxHp <= 0) return 0
  return Math.max(1, Math.round(regenStep(maxHp, REGEN_INTERVAL_S)))
}
