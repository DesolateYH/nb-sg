/**
 * 蓄气表现的进出过渡。纯函数，node 可单测。
 *
 * 旧的 charge 直接由 `0.5 + sin(t*9)*0.5` 算出，离开 cast 的那一帧
 * 从当前值瞬间跳到 0，火苗 / 冰晶 / 弓弦会猛地缩回去。
 * 这里按帧推进：施法中跟随目标波形，离开后按较慢的时间常数退下去。
 *
 * 时间常数是 demo 自创表现参数，不改服务端蓄气时长或伤害。
 */
export const CHARGE_IN_MS = 45
export const CHARGE_OUT_MS = 110

export function chargeStep(
  prev: number, casting: boolean, tSec: number, dtMs: number,
): number {
  const p = Number.isFinite(prev) ? Math.min(1, Math.max(0, prev)) : 0
  const t = Number.isFinite(tSec) ? tSec : 0
  const dt = Number.isFinite(dtMs) && dtMs > 0 ? dtMs : 0
  const target = casting ? 0.5 + Math.sin(t * 9) * 0.5 : 0
  const tau = casting ? CHARGE_IN_MS : CHARGE_OUT_MS
  const f = 1 - Math.exp(-dt / tau)
  const next = p + (target - p) * f
  // 收敛后吸附到目标，避免长尾残余让法器一直微亮
  const settled = Math.abs(next - target) <= 1e-3 ? target : next
  return Math.min(1, Math.max(0, settled))
}
