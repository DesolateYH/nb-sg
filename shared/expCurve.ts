/**
 * 经验曲线变体（demo 自创）。
 *
 * 现有 constants.expToNext 是线性 100×等级。这里把「每级门槛」抽象成
 * 可切换的曲线：linear 与现有逐位一致，gentle/steep 给不同成长节奏。
 * 官方从不公布经验公式，变体全部是 demo 自创。
 *
 * 纯数据、不进协议。
 */

export type ExpCurveName = 'linear' | 'gentle' | 'steep'

/** 累计经验的计算上限（demo 自创）。官方等级上限 155，留足余量；
 * 更重要的是防止 totalExpTo(1e308) 这类有限但超大的等级让循环空转卡死 */
export const EXP_CURVE_MAX_LEVEL = 1000

/** 各曲线在等级 lv 的升级所需经验 */
export const EXP_CURVES: Record<ExpCurveName, (lv: number) => number> = {
  linear: (lv) => 100 * lv,
  gentle: (lv) => 80 * lv + 10 * lv * lv,
  steep: (lv) => 50 * lv * lv,
}

const levelOf = (v: number): number =>
  (Number.isFinite(v) ? Math.max(1, Math.floor(v)) : 1)

/** 指定曲线下升到下一级所需经验。未知曲线退回 linear */
export function expToNextWith(level: number, curve: ExpCurveName): number {
  const lv = levelOf(level)
  const fn = Object.prototype.hasOwnProperty.call(EXP_CURVES, curve)
    ? EXP_CURVES[curve] : EXP_CURVES.linear
  const out = fn(lv)
  return Number.isFinite(out) && out > 0 ? out : EXP_CURVES.linear(lv)
}

/** 从 1 级升到该级累计需要的总经验。1 级为 0，脏等级为 0 */
export function totalExpTo(level: number, curve: ExpCurveName): number {
  if (!Number.isFinite(level)) return 0
  const lv = Math.min(EXP_CURVE_MAX_LEVEL, Math.max(1, Math.floor(level)))
  let total = 0
  for (let i = 1; i < lv; i++) total += expToNextWith(i, curve)
  return Number.isFinite(total) ? total : 0
}
